import Foundation
import UIKit
import PDFKit

enum Office04Error:LocalizedError {
    case invalid,limit,empty
    var errorDescription:String? {
        switch self{case .invalid:return "Archive Office incompatible ou endommagée.";case .limit:return "Document trop volumineux (60 Mo Office, 100 pages).";case .empty:return "Aucun contenu exploitable."}
    }
}
enum ZIP04 {
    static func u16(_ d:Data,_ i:Int)->Int { Int(d[i]) | (Int(d[i+1])<<8) }
    static func u32(_ d:Data,_ i:Int)->Int { u16(d,i) | (u16(d,i+2)<<16) }
    static func add16(_ n:Int,_ d:inout Data){d.append(UInt8(n&255));d.append(UInt8((n>>8)&255))}
    static func add32(_ n:Int,_ d:inout Data){add16(n&65535,&d);add16((n>>16)&65535,&d)}
    static let table:[UInt32]=(0..<256).map{ n in
        var c=UInt32(n);for _ in 0..<8{c=(c&1)==1 ? (c>>1)^0xedb88320:c>>1};return c
    }
    static func crc(_ d:Data)->Int {
        var c:UInt32=0xffffffff
        for b in d {c=(c>>8)^table[Int((c^UInt32(b))&255)]}
        return Int(c^0xffffffff)
    }
    static func encode(_ entries:[String:Data])throws->Data {
        guard entries.count<10000,entries.values.reduce(0,{$0+$1.count})<=120_000_000 else{throw Office04Error.limit}
        var out=Data(),center=Data()
        for (name,bytes) in entries.sorted(by:{$0.key<$1.key}){
            let path=Data(name.utf8),len=bytes.count,checksum=crc(bytes),offset=out.count
            add32(0x04034b50,&out);add16(20,&out);add16(0x800,&out);add16(0,&out);add16(0,&out);add16(33,&out);add32(checksum,&out);add32(len,&out);add32(len,&out);add16(path.count,&out);add16(0,&out);out.append(path);out.append(bytes)
            add32(0x02014b50,&center);add16(20,&center);add16(20,&center);add16(0x800,&center);add16(0,&center);add16(0,&center);add16(33,&center);add32(checksum,&center);add32(len,&center);add32(len,&center);add16(path.count,&center);add16(0,&center);add16(0,&center);add16(0,&center);add16(0,&center);add32(0,&center);add32(offset,&center);center.append(path)
        }
        let offset=out.count;out.append(center);add32(0x06054b50,&out);add16(0,&out);add16(0,&out);add16(entries.count,&out);add16(entries.count,&out);add32(center.count,&out);add32(offset,&out);add16(0,&out);return out
    }
    static func decode(_ data:Data)throws->[String:Data] {
        guard data.count>=22,data.count<=120_000_000 else{throw Office04Error.limit}
        var end:Int?
        for i in stride(from:data.count-22,through:max(0,data.count-65557),by:-1) {if u32(data,i)==0x06054b50 && i+22+u16(data,i+20)==data.count{end=i;break}}
        guard let e=end,u16(data,e+4)==0,u16(data,e+6)==0 else{throw Office04Error.invalid}
        let n=u16(data,e+10);var pos=u32(data,e+16),total=0;var result:[String:Data]=[:]
        guard n<10000,pos<=e else{throw Office04Error.limit}
        for _ in 0..<n {
            guard pos+46<=e,u32(data,pos)==0x02014b50 else{throw Office04Error.invalid}
            let flags=u16(data,pos+8),method=u16(data,pos+10),checksum=u32(data,pos+16),compressed=u32(data,pos+20),length=u32(data,pos+24),nameLen=u16(data,pos+28),ext=u16(data,pos+30),comment=u16(data,pos+32),local=u32(data,pos+42)
            total+=length
            guard (flags&1)==0,length<=30_000_000,total<=180_000_000,pos+46+nameLen+ext+comment<=e,local+30<=data.count,u32(data,local)==0x04034b50 else{throw Office04Error.limit}
            let start=local+30+u16(data,local+26)+u16(data,local+28)
            guard start+compressed<=data.count,let name=String(data:data.subdata(in:pos+46..<pos+46+nameLen),encoding:.utf8),!name.contains(".."),!name.hasPrefix("/") else{throw Office04Error.invalid}
            let raw=data.subdata(in:start..<start+compressed)
            let bytes=method==0 ? raw:(method==8 ? Native04.inflate(raw,limit:30_000_000,expected:length):nil)
            guard let bytes,bytes.count==length,crc(bytes)==checksum else{throw Office04Error.invalid}
            result[name]=bytes;pos+=46+nameLen+ext+comment
        }
        return result
    }
}
final class OfficeXML04:NSObject,XMLParserDelegate {
    var values:[String]=[],current="",depth=0,mode:String
    var rows:[[String]]=[],row:[String]=[],cellType="",cellValue="",shared:[String]=[]
    init(_ mode:String,shared:[String]=[]){self.mode=mode;self.shared=shared}
    func parser(_ parser:XMLParser,didStartElement elementName:String,namespaceURI:String?,qualifiedName:String?,attributes attributeDict:[String:String]){
        if mode=="xlsx" {
            if elementName=="row"{row=[]}
            if elementName=="c"{cellType=attributeDict["t"] ?? "";cellValue=""}
            if elementName=="v" || elementName=="t"{depth=1;current=""}
        }else if elementName=="w:t" || elementName=="a:t" || elementName=="t"{depth=1;current=""}
    }
    func parser(_ parser:XMLParser,foundCharacters string:String){if depth>0{current+=string}}
    func parser(_ parser:XMLParser,didEndElement elementName:String,namespaceURI:String?,qualifiedName:String?){
        if mode=="xlsx" {
            if elementName=="v" || elementName=="t"{cellValue+=current;depth=0}
            if elementName=="c"{if cellType=="s",let i=Int(cellValue),shared.indices.contains(i){row.append(shared[i])}else{row.append(cellValue)}}
            if elementName=="row"{if rows.count<4000{rows.append(row)}}
        }else if elementName=="w:t" || elementName=="a:t" || elementName=="t"{values.append(current);depth=0}
    }
    static func read(_ data:Data,_ mode:String,shared:[String]=[])throws->OfficeXML04{
        let d=OfficeXML04(mode,shared:shared);let parser=XMLParser(data:data);parser.shouldResolveExternalEntities=false;parser.delegate=d
        guard parser.parse() else{throw Office04Error.invalid};return d
    }
}
@MainActor enum Office04 {
    static let relationship="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
    static let package="http://schemas.openxmlformats.org/package/2006/relationships"
    static let types="http://schemas.openxmlformats.org/package/2006/content-types"
    static func xml(_ s:String)->String{
        let safe=s.unicodeScalars.filter{$0.value==9 || $0.value==10 || $0.value==13 || $0.value>=32}.map{String($0)}.joined()
        return safe.replacingOccurrences(of:"&",with:"&amp;").replacingOccurrences(of:"<",with:"&lt;").replacingOccurrences(of:">",with:"&gt;").replacingOccurrences(of:"\"",with:"&quot;")
    }
    static func data(_ s:String)->Data{Data(s.utf8)}
    static func rel(_ id:String,_ type:String,_ target:String)->String{"<Relationship Id=\"\(id)\" Type=\"\(relationship)/\(type)\" Target=\"\(target)\"/>"}
    static func relations(_ s:String)->String{"<?xml version=\"1.0\" encoding=\"UTF-8\"?><Relationships xmlns=\"\(package)\">\(s)</Relationships>"}
    static func contentTypes(_ parts:String)->String{"<?xml version=\"1.0\" encoding=\"UTF-8\"?><Types xmlns=\"\(types)\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/>\(parts)</Types>"}
    static func override(_ path:String,_ type:String)->String{"<Override PartName=\"/\(path)\" ContentType=\"application/vnd.openxmlformats-officedocument.\(type)+xml\"/>"}
    static func col(_ n:Int)->String{
        var i=n+1,s="";while i>0 {let r=(i-1)%26;s=String(UnicodeScalar(65+r)!)+s;i=(i-1)/26};return s
    }
    static func export(_ document:PDFDocument,kind:String)throws->Data{
        guard document.pageCount>0,document.pageCount<=100 else{throw Office04Error.limit}
        var entries:[String:Data]=[:]
        if kind=="docx" {
            let paragraphs=(0..<document.pageCount).map { i in
                let t=document.page(at:i)?.string ?? "";return (i>0 ? "<w:p><w:r><w:br w:type=\"page\"/></w:r></w:p>":"")+t.components(separatedBy:.newlines).map{"<w:p><w:r><w:t xml:space=\"preserve\">\(xml($0))</w:t></w:r></w:p>"}.joined()
            }.joined()
            entries["_rels/.rels"]=data(relations(rel("rId1","officeDocument","word/document.xml")))
            entries["[Content_Types].xml"]=data(contentTypes(override("word/document.xml","wordprocessingml.document.main")))
            entries["word/document.xml"]=data("<w:document xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml/2006/main\"><w:body>\(paragraphs)<w:sectPr><w:pgSz w:w=\"11906\" w:h=\"16838\"/></w:sectPr></w:body></w:document>")
        }else if kind=="xlsx"{
            var sheets="",rels="",overrides=override("xl/workbook.xml","spreadsheetml.sheet.main")
            for i in 0..<document.pageCount {
                let p=document.page(at:i);let rows=p.map{Studio04.rows($0)} ?? []
                let dataRows=rows.isEmpty ? (p?.string ?? "").components(separatedBy:.newlines).map{[$0]}:rows
                var xmlRows=""
                for (j,row) in dataRows.prefix(5000).enumerated(){
                    var cells="";for (k,v) in row.prefix(30).enumerated(){cells += "<c r=\"\(col(k))\(j+1)\" t=\"inlineStr\"><is><t xml:space=\"preserve\">\(xml(v))</t></is></c>"}
                    xmlRows += "<row r=\"\(j+1)\">\(cells)</row>"
                }
                let path="xl/worksheets/sheet\(i+1).xml";entries[path]=data("<worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><sheetData>\(xmlRows)</sheetData></worksheet>")
                sheets += "<sheet name=\"Page \(i+1)\" sheetId=\"\(i+1)\" r:id=\"rId\(i+1)\"/>";rels += rel("rId\(i+1)","worksheet","worksheets/sheet\(i+1).xml");overrides += override(path,"spreadsheetml.worksheet")
            }
            entries["_rels/.rels"]=data(relations(rel("rId1","officeDocument","xl/workbook.xml")));entries["[Content_Types].xml"]=data(contentTypes(overrides))
            entries["xl/workbook.xml"]=data("<workbook xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:r=\"\(relationship)\"><sheets>\(sheets)</sheets></workbook>");entries["xl/_rels/workbook.xml.rels"]=data(relations(rels))
        }else if kind=="pptx" {
            guard let t=Data(base64Encoded:PPTXTemplate.base64,options:.ignoreUnknownCharacters)else{throw Office04Error.invalid}
            entries=try ZIP04.decode(t)
            var ids="",slideRels="",overrides=""
            for i in 0..<document.pageCount {
                guard let p=document.page(at:i)else{throw Office04Error.invalid}
                let image=p.thumbnail(of:CGSize(width:1200,height:1200),for:.cropBox)
                guard let bytes=image.jpegData(compressionQuality:0.83),image.size.width>0,image.size.height>0 else{throw Office04Error.invalid}
                let sw:CGFloat=12192000,sh:CGFloat=6858000,scale=min(sw/image.size.width,sh/image.size.height)
                let w=Int(image.size.width*scale),h=Int(image.size.height*scale),x=(Int(sw)-w)/2,y=(Int(sh)-h)/2
                let n=i+1,rid="rId\(100+n)"
                ids += "<p:sldId id=\"\(256+i)\" r:id=\"\(rid)\"/>";slideRels += rel(rid,"slide","slides/slide\(n).xml");overrides += override("ppt/slides/slide\(n).xml","presentationml.slide")
                entries["ppt/media/image\(n).jpeg"]=bytes
                entries["ppt/slides/_rels/slide\(n).xml.rels"]=data(relations(rel("rId1","slideLayout","../slideLayouts/slideLayout7.xml")+rel("rId2","image","../media/image\(n).jpeg")))
                let slide="""
                <p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="\(relationship)"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:pic><p:nvPicPr><p:cNvPr id="2" name="PDF page \(n)"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="\(x)" y="\(y)"/><a:ext cx="\(w)" cy="\(h)"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>
                """
                entries["ppt/slides/slide\(n).xml"]=data(slide)
            }
            func amend(_ key:String,_ target:String,_ value:String)throws {
                guard let a=entries[key],let s=String(data:a,encoding:.utf8),s.contains(target)else{throw Office04Error.invalid};entries[key]=data(s.replacingOccurrences(of:target,with:value+target))
            }
            try amend("ppt/presentation.xml","<p:sldSz","<p:sldIdLst>\(ids)</p:sldIdLst>")
            try amend("ppt/_rels/presentation.xml.rels","</Relationships>",slideRels)
            try amend("[Content_Types].xml","</Types>",overrides)
        }else{throw Office04Error.invalid}
        return try ZIP04.encode(entries)
    }
    static func importPDF(_ input:Data,kind:String)throws->PDFDocument{
        guard input.count<=60_000_000 else{throw Office04Error.limit}
        let files=try ZIP04.decode(input);var sections:[(String,[String],UIImage?)]=[]
        if kind=="docx",let doc=files["word/document.xml"] {
            let text=try OfficeXML04.read(doc,"docx").values;sections=[("Document Word",text,nil)]
        }else if kind=="xlsx" {
            let shared=try files["xl/sharedStrings.xml"].map{try OfficeXML04.read($0,"shared").values} ?? []
            let sheets=files.keys.filter{$0.hasPrefix("xl/worksheets/sheet") && $0.hasSuffix(".xml")}.sorted{$0.localizedStandardCompare($1 ) == .orderedAscending}
            for (i,key) in sheets.prefix(100).enumerated(){let rows=try OfficeXML04.read(files[key] ?? Data(),"xlsx",shared:shared).rows;sections.append(("Feuille \(i+1)",rows.map{$0.joined(separator:" | ")},nil))}
        }else if kind=="pptx" {
            let slides=files.keys.filter{$0.hasPrefix("ppt/slides/slide") && $0.hasSuffix(".xml")}.sorted{$0.localizedStandardCompare($1 ) == .orderedAscending}
            for (i,key) in slides.prefix(100).enumerated(){
                let text=try OfficeXML04.read(files[key] ?? Data(),"pptx").values
                // Locate a simple slide image via its relationship file.
                let name=String(key.split(separator:"/").last ?? ""),rkey="ppt/slides/_rels/\(name).rels";var image:UIImage?
                if let raw=files[rkey],let str=String(data:raw,encoding:.utf8) {
                    let s=str as NSString
                    if let m=Native04.regex(#"Target="\.\./media/([^"<>]+)""#,s).first {
                        let path="ppt/media/"+s.substring(with:m.range(at:1));if let bytes=files[path],bytes.count<30_000_000{image=UIImage(data:bytes)}
                    }
                }
                sections.append(("Diapositive \(i+1)",text,image))
            }
        }
        guard !sections.isEmpty else{throw Office04Error.empty}
        let bounds=CGRect(x:0,y:0,width:595,height:842);let renderer=UIGraphicsPDFRenderer(bounds:bounds);var count=0
        let result=renderer.pdfData{ctx in
            let font=UIFont.systemFont(ofSize:12),attrs:[NSAttributedString.Key:Any]=[.font:font,.foregroundColor:UIColor.black]
            for (title,lines,image) in sections {
                if count>=100{break};ctx.beginPage();count+=1;var y:CGFloat=44
                (title as NSString).draw(at:CGPoint(x:38,y:y),withAttributes:[.font:UIFont.boldSystemFont(ofSize:20),.foregroundColor:UIColor.black]);y+=36
                if let image {let r=CGRect(x:38,y:y,width:519,height:lines.isEmpty ? 700:300);ProPDF.drawImage(image,in:r);y+=r.height+10}
                for line in lines.prefix(4000) {
                    let txt=String(line.prefix(4000)) as NSString
                    let size=txt.boundingRect(with:CGSize(width:519,height:10000),options:[.usesLineFragmentOrigin,.usesFontLeading],attributes:attrs,context:nil).height+8
                    if y+size>805{if count>=100{break};ctx.beginPage();count+=1;y=38}
                    txt.draw(with:CGRect(x:38,y:y,width:519,height:min(size,805-y)),options:[.usesLineFragmentOrigin,.usesFontLeading],attributes:attrs,context:nil);y+=size
                }
            }
        }
        guard count>0,count<100,let d=PDFDocument(data:result)else{throw Office04Error.limit};return d
    }
}
