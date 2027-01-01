import Foundation
import PDFKit
import CoreGraphics
import AppKit

// Exercise the real PDFKit primitives used by the app, on generated fixtures only.
@main struct PDFKitSmoke {
    static func main()throws{
        func make(_ width:Int,_ height:Int)->Data {
            let buffer=NSMutableData()
            let consumer=CGDataConsumer(data:buffer as CFMutableData)!
            var bounds=CGRect(x:0,y:0,width:width,height:height)
            let ctx=CGContext(consumer:consumer,mediaBox:&bounds,nil)!
            ctx.beginPDFPage(nil);ctx.setFillColor(NSColor.gray.cgColor)
            ctx.fill(CGRect(x:20,y:20,width:60,height:50));ctx.endPDFPage();ctx.closePDF()
            return buffer as Data
        }
        let a=PDFDocument(data:make(300,400))!
        let b=PDFDocument(data:make(500,600))!
        let assembled=PDFDocument()
        var owners:[PDFDocument]=[]
        try PDFAssembly.append(from:a,indices:[0],to:assembled,retained:&owners)
        try PDFAssembly.append(from:b,indices:[0],to:assembled,retained:&owners)
        let merged=try withExtendedLifetime(owners){try PDFAssembly.stable(assembled,expected:2)}
        precondition(merged.pageCount==2)
        print("PDFKit merge: PASS")
        let out=try PDFAssembly.ordered(merged,indices:[1,0])
        precondition(abs(out.page(at:0)!.bounds(for:.mediaBox).width-500)<1)
        print("PDFKit reordered page dimensions: PASS")
        let page=out.page(at:0)!
        let mark=PDFAnnotation(bounds:CGRect(x:25,y:25,width:120,height:40),forType:.freeText,withProperties:nil)
        mark.contents="Texte test";mark.font=NSFont.systemFont(ofSize:14);mark.fontColor=NSColor.blue;mark.shouldPrint=true
        page.addAnnotation(mark)
        let serialized=out.dataRepresentation()!
        let reopened=PDFDocument(data:serialized)!
        precondition(reopened.pageCount==2)
        precondition(reopened.page(at:0)!.annotations.contains{$0.contents=="Texte test"})
        let extracted=try PDFAssembly.ordered(reopened,indices:[0]);precondition(extracted.pageCount==1)
        precondition(extracted.page(at:0)!.annotations.contains{$0.contents=="Texte test"})
        precondition(a.pageCount==1 && b.pageCount==1)
        print("PDFKit smoke: real merge, ordering, annotation serialization, extraction, originals unchanged — PASS")
    }
}
