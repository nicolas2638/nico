import Foundation
import PDFKit
import CoreGraphics

// One implementation shared by the app and macOS smoke tests. Keep each temporary
// page-document alive until serialization, then reopen. Avoid PDFKit's exchangePage
// crash on just-assembled page caches.
enum PDFAssembly {
    static func append(from source:PDFDocument,indices:[Int],to target:PDFDocument,retained:inout [PDFDocument])throws{
        for i in indices {
            guard i>=0,i<source.pageCount,let page=source.page(at:i),let bytes=page.dataRepresentation,
                  let one=PDFDocument(data:bytes),let copy=one.page(at:0) else{throw StudioFailure.renderFailed}
            retained.append(one)
            target.insert(copy,at:target.pageCount)
        }
    }
    static func stable(_ target:PDFDocument,expected:Int)throws->PDFDocument {
        guard expected>0,target.pageCount==expected,let data=target.dataRepresentation(),let verify=PDFDocument(data:data),
              verify.pageCount==expected,verify.page(at:0) != nil,verify.page(at:expected-1) != nil else{throw StudioFailure.renderFailed}
        return verify
    }
    static func ordered(_ source:PDFDocument,indices:[Int])throws->PDFDocument{
        guard !indices.isEmpty else{throw StudioFailure.invalidRange}
        var retained:[PDFDocument]=[]
        let out=PDFDocument()
        try append(from:source,indices:indices,to:out,retained:&retained)
        let result=try withExtendedLifetime(retained){try stable(out,expected:indices.count)}
        return result
    }
}
