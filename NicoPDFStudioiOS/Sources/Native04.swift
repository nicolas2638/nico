import Foundation
import PDFKit
import Compression

// Limited real content-stream editing for unique, simple Latin text strings in
// classic xref PDFs. The incremental edit is NOT redaction. Unsupported
// encodings, encryption, xref streams and ambiguous matches are refused.
enum Native04Failure:LocalizedError {
    case unsupported,ambiguous,verification
    var errorDescription:String? {
        switch self {
        case .unsupported:return "Flux PDF ou police non compatible avec l’édition native. Utilise Reconstruction."
        case .ambiguous:return "Le texte doit être unique dans ce PDF. Sélectionne un bloc plus précis."
        case .verification:return "Le contrôle du texte a échoué. Aucune modification appliquée."
        }
    }
}
enum Native04 {
    static func regex(_ p:String,_ s:NSString)->[NSTextCheckingResult] {
        (try? NSRegularExpression(pattern:p))?.matches(in:s as String,range:NSRange(location:0,length:s.length)) ?? []
    }
    static func latin(_ d:Data)->NSString? {
        guard let s=String(data:d,encoding:.isoLatin1) else{return nil}
        return s as NSString
    }
    // Compression framework's zlib algorithm uses raw RFC1951 deflate.
    static func inflate(_ input:Data,limit:Int=16_000_000,expected:Int?=nil)->Data? {
        if expected==0{return Data()}
        guard !input.isEmpty,limit>0 else{return nil}
        let capacity=min(limit,expected ?? max(4096,input.count*100))
        var out=Data(count:capacity)
        let n=out.withUnsafeMutableBytes{ dst in
            input.withUnsafeBytes{src in
                compression_decode_buffer(dst.bindMemory(to:UInt8.self).baseAddress!,capacity,src.bindMemory(to:UInt8.self).baseAddress!,input.count,nil,COMPRESSION_ZLIB)
            }
        }
        guard n>0,n<capacity || expected==n,expected==nil || expected==n else{return nil}
        out.count=n;return out
    }
    static func simpleLiteral(_ old:String,_ new:String,in content:Data)->Data? {
        guard let s=latin(content) else{return nil}
        // Only plain literal operands directly followed by a Tj operator.
        let matches=regex(#"\(([^()\\\r\n]*)\)\s*Tj\b"#,s).filter{
            s.substring(with:$0.range(at:1)).contains(old)
        }
        guard matches.count==1,let m=matches.first else{return nil}
        let value=s.substring(with:m.range(at:1))
        guard value.components(separatedBy:old).count==2 else{return nil}
        let replacement=value.replacingOccurrences(of:old,with:new)
        guard let bytes=replacement.data(using:.isoLatin1) else{return nil}
        var result=content;let r=m.range(at:1);result.replaceSubrange(r.location..<r.location+r.length,with:bytes);return result
    }
    @MainActor static func replace(_ data:Data,index:Int,old:String,new:String)throws->Data {
        let safe:(String)->Bool={s in !s.isEmpty && s.utf8.count<=500 && s.utf8.allSatisfy{($0>=32 && $0<=126) && $0 != 40 && $0 != 41 && $0 != 92}}
        guard data.count<=25_000_000,safe(old),(new.isEmpty || safe(new)),new.count<=max(old.count*2,old.count+4),old != new,let source=PDFDocument(data:data),!source.isEncrypted,let original=source.page(at:index)?.string,let s=latin(data),!s.contains("/Encrypt"),!s.contains("/ByteRange"),!s.contains("/ObjStm") else{throw Native04Failure.unsupported}
        guard source.findString(old,withOptions:[]).count==1,original.contains(old) else{throw Native04Failure.ambiguous}
        let end=regex(#"startxref\s*(\d+)\s*%%EOF"#,s).last
        guard let end,let previous=Int(s.substring(with:end.range(at:1))),previous>=0,previous<end.range.location,previous+4<s.length,s.substring(with:NSRange(location:previous,length:4))=="xref" else{throw Native04Failure.unsupported}
        let tail=s.substring(with:NSRange(location:previous,length:end.range.location-previous)) as NSString
        guard let tr=regex(#"trailer\s*(<<[\s\S]*?>>)\s*$"#,tail).last else{throw Native04Failure.unsupported}
        let trailer=tail.substring(with:tr.range(at:1)) as NSString
        guard let root=regex(#"/Root\s+(\d+\s+\d+\s+R)"#,trailer).first,let sz=regex(#"/Size\s+(\d+)"#,trailer).first,let size=Int(trailer.substring(with:sz.range(at:1))) else{throw Native04Failure.unsupported}
        let rootRef=trailer.substring(with:root.range(at:1))
        // Match stream objects with a direct Length; don't inspect images or XML.
        let objects=regex(#"(?m)^(\d+)\s+(\d+)\s+obj\s*(<<(?:(?!endobj|stream)[\s\S])*?>>)\s*stream\r?\n"#,s)
        var candidates:[(Int,Int,String,Data)]=[]
        for m in objects.prefix(10000) {
            let number=Int(s.substring(with:m.range(at:1))) ?? -1,generation=Int(s.substring(with:m.range(at:2))) ?? -1
            let dict=s.substring(with:m.range(at:3)) as NSString
            guard number>0,generation>=0,number<size,!dict.contains("/Subtype"),!dict.contains("/Type"),!dict.contains("/DecodeParms"),let len=regex(#"/Length\s+(\d+)(?!\d|\s+\d+\s+R)"#,dict).first,let length=Int(dict.substring(with:len.range(at:1))),length>0,length<16_000_000 else{continue}
            let start=m.range.location+m.range.length
            guard start+length<=data.count else{continue}
            let contents=data.subdata(in:start..<start+length)
            let decoded:Data
            if dict.contains("/Filter") {
                guard regex(#"/Filter\s*/FlateDecode\b"#,dict).count==1,contents.count>6,let raw=inflate(contents.subdata(in:2..<contents.count-4)) else{continue}
                decoded=raw
            } else {decoded=contents}
            guard let changed=simpleLiteral(old,new,in:decoded) else{continue}
            var header=dict as String
            if let filter=try? NSRegularExpression(pattern:#"/Filter\s*/FlateDecode\b"#){header=filter.stringByReplacingMatches(in:header,range:NSRange(header.startIndex...,in:header),withTemplate:"")}
            if let ln=try? NSRegularExpression(pattern:#"/Length\s+\d+\b"#){header=ln.stringByReplacingMatches(in:header,range:NSRange(header.startIndex...,in:header),withTemplate:"/Length \(changed.count)")}
            candidates.append((number,generation,header,changed))
        }
        guard candidates.count==1 else{throw candidates.isEmpty ? Native04Failure.unsupported:Native04Failure.ambiguous}
        let (number,generation,header,changed)=candidates[0]
        var result=data;result.append(Data("\n".utf8));let offset=result.count
        result.append(Data("\(number) \(generation) obj\n\(header)\nstream\n".utf8));result.append(changed);result.append(Data("\nendstream\nendobj\n".utf8))
        let xref=result.count
        var info=""
        for key in ["Info","ID"] {
            let pattern=key=="Info" ? #"/Info\s+\d+\s+\d+\s+R"#: #"/ID\s*\[[^\]]+\]"#
            if let item=regex(pattern,trailer).first{info += " "+trailer.substring(with:item.range)}
        }
        let entry=String(format:"%010lld %05d n \n",Int64(offset),generation)
        result.append(Data("xref\n\(number) 1\n\(entry)trailer\n<< /Size \(size) /Root \(rootRef) /Prev \(previous)\(info) >>\nstartxref\n\(xref)\n%%EOF\n".utf8))
        guard let check=PDFDocument(data:result),check.pageCount==source.pageCount,let actual=check.page(at:index)?.string else{throw Native04Failure.verification}
        let normalize:(String)->String={$0.split(whereSeparator:{$0.isWhitespace}).joined(separator:" ")}
        guard normalize(actual)==normalize(original.replacingOccurrences(of:old,with:new)) else{throw Native04Failure.verification}
        for i in 0..<source.pageCount where i != index {guard source.page(at:i)?.string==check.page(at:i)?.string else{throw Native04Failure.verification}}
        return result
    }
    // Standards-compliant small fixture with classic xref and uncompressed Tj.
    static func fixture()->Data {
        let body="BT /F1 20 Tf 40 400 Td (ABC123) Tj 0 -80 Td (KEEP TEXT) Tj ET"
        let objects=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 400 500] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>","<< /Length \(body.utf8.count) >>\nstream\n\(body)\nendstream"]
        var data=Data("%PDF-1.4\n".utf8);var offsets=[0]
        for (i,obj) in objects.enumerated(){offsets.append(data.count);data.append(Data("\(i+1) 0 obj\n\(obj)\nendobj\n".utf8))}
        let ref=data.count;var table="xref\n0 6\n0000000000 65535 f \n"
        for off in offsets.dropFirst(){table+=String(format:"%010lld 00000 n \n",Int64(off))}
        table+="trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n\(ref)\n%%EOF\n";data.append(Data(table.utf8));return data
    }
}
