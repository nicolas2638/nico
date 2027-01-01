import Foundation
import PDFKit
import UIKit

// Only invoked when the CI simulator passes --self-test. Synthetic fixtures, no user files.
@MainActor enum AdvancedSelfTest {
    enum Failure:Error {case check(String)}
    static func check(_ condition:Bool,_ message:String)throws{if !condition{throw Failure.check(message)}}
    static func run()throws {
        let renderer=UIGraphicsPDFRenderer(bounds:CGRect(x:0,y:0,width:400,height:500))
        let attrs:[NSAttributedString.Key:Any]=[.font:UIFont.systemFont(ofSize:26),.foregroundColor:UIColor.black]
        let raw=renderer.pdfData{ context in
            context.beginPage();("SECRET123" as NSString).draw(at:CGPoint(x:40,y:70),withAttributes:attrs)
            ("KEEP THIS TEXT" as NSString).draw(at:CGPoint(x:40,y:180),withAttributes:attrs)
        }
        guard let source=PDFDocument(data:raw),let page=source.page(at:0),let secret=source.findString("SECRET123",withOptions:[]).first else{throw Failure.check("fixture")}
        var mark=MarkDraft();mark.style = .realReplacement;mark.rect=secret.bounds(for:page).insetBy(dx:-10,dy:-10);mark.text="NOUVEAU";mark.size=18
        let edited=try AdvancedPDF.reconstruct(source,index:0,draft:mark)
        let editedText=edited.page(at:0)?.string ?? ""
        try check(editedText.contains("NOUVEAU") && !editedText.contains("SECRET123"),"replacement must be searchable and old text absent")
        mark.style = .redact
        let redacted=try AdvancedPDF.reconstruct(source,index:0,draft:mark)
        try check((redacted.page(at:0)?.string ?? "").trimmingCharacters(in:.whitespacesAndNewlines).isEmpty,"redaction retained extractable text")
        guard let redactedPage=redacted.page(at:0)else{throw Failure.check("redacted page")}
        let (redactedImage,_)=try AdvancedPDF.raster(redactedPage)
        let v=try AdvancedPDF.visualRect(mark.rect,page:page,size:redactedImage.size)
        guard let cg=redactedImage.cgImage, let center=cg.cropping(to:CGRect(x:Int(v.midX),y:Int(v.midY),width:1,height:1)) else{throw Failure.check("pixel")}
        var pixel=[UInt8](repeating:255,count:4)
        let pixelOK=pixel.withUnsafeMutableBytes{ buffer -> Bool in
            guard let c=CGContext(data:buffer.baseAddress,width:1,height:1,bitsPerComponent:8,bytesPerRow:4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)else{return false}
            c.draw(center,in:CGRect(x:0,y:0,width:1,height:1));return true
        }
        try check(pixelOK && pixel[0]<30 && pixel[1]<30 && pixel[2]<30,"redaction pixels not black")
        let encrypted=try AdvancedPDF.protected(source,password:"test-password-123")
        do{_ = try AdvancedPDF.unlocked(encrypted,password:"wrong-password");throw Failure.check("wrong password accepted")}catch AdvancedFailure.password{}
        let unlocked=try AdvancedPDF.unlocked(encrypted,password:"test-password-123")
        try check(unlocked.pageCount==1,"unlock page count")
        // Scan only: source has no selectable text, then recognize the visible remaining line.
        let (ocr,recognized)=try AdvancedPDF.ocr(redacted,index:0)
        try check(recognized.uppercased().contains("KEEP"),"OCR words: \(recognized)")
        try check((ocr.page(at:0)?.string ?? "").uppercased().contains("KEEP"),"OCR searchable layer")
        try check((source.page(at:0)?.string ?? "").contains("SECRET123"),"original changed")
    }
    static func writeResult(){
        guard ProcessInfo.processInfo.arguments.contains("--self-test") else{return}
        let dir=FileManager.default.urls(for:.documentDirectory,in:.userDomainMask)[0]
        let url=dir.appendingPathComponent("nico-pdf-test.txt")
        do{try run();try "OK: replacement, black pixel redaction, password and actual Vision OCR searchable layer".write(to:url,atomically:true,encoding:.utf8)}
        catch{try? "FAILED: \(error)".write(to:url,atomically:true,encoding:.utf8)}
    }
}
