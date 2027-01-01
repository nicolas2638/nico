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
    static func runPro()throws{
        let renderer=UIGraphicsPDFRenderer(bounds:CGRect(x:0,y:0,width:400,height:500))
        let attrs:[NSAttributedString.Key:Any]=[.font:UIFont.systemFont(ofSize:23),.foregroundColor:UIColor.black]
        let data=renderer.pdfData{ctx in
            ctx.beginPage();("ABC123" as NSString).draw(at:CGPoint(x:40,y:65),withAttributes:attrs);("ABC123" as NSString).draw(at:CGPoint(x:40,y:170),withAttributes:attrs)
            ctx.beginPage();("OTHER PAGE" as NSString).draw(at:CGPoint(x:40,y:65),withAttributes:attrs)
        }
        guard let source=PDFDocument(data:data),let page=source.page(at:0)else{throw Failure.check("pro fixture")}
        let matches=ProPDF.matches(source,query:"ABC123");try check(matches.count==2,"search matches")
        // Rewrite one selected number and preserve every other PDF page.
        guard let digit=ProPDF.matches(source,query:"123").first else{throw Failure.check("digit selection")}
        let region=ProRegion(rect:digit.rect.insetBy(dx:-1,dy:-3),text:"124",font:.systemFont(ofSize:16))
        let edited=try ProPDF.apply(source,index:0,region:region,erase:true)
        try check((edited.page(at:0)?.string ?? "").contains("124"),"char replacement selectable")
        try check((edited.page(at:1)?.string ?? "").contains("OTHER PAGE"),"unaffected page preserved")
        let (replaced,n,skipped)=try ProPDF.replaceAll(source,query:"ABC123",replacement:"ABC124")
        try check(n==2 && skipped==0 && (replaced.page(at:0)?.string ?? "").contains("ABC124"),"global replace")
        let cells=try ProPDF.parseTable("A;B\n12;34")
        let table=try ProPDF.apply(source,index:0,region:ProRegion(rect:CGRect(x:40,y:20,width:300,height:100),table:cells,font:.systemFont(ofSize:12)),erase:false)
        try check((table.page(at:0)?.string ?? "").contains("34"),"vector table text")
        try check((table.page(at:0)?.string ?? "").contains("ABC123"),"non-erasing composite preserves original text")
        let image=UIGraphicsImageRenderer(size:CGSize(width:50,height:25)).image{_ in UIColor.blue.setFill();UIRectFill(CGRect(x:0,y:0,width:50,height:25))}
        let stamped=try ProPDF.apply(source,index:0,region:ProRegion(rect:CGRect(x:220,y:170,width:110,height:80),image:image),erase:false)
        try check(stamped.pageCount==2 && (stamped.page(at:0)?.string ?? "").contains("ABC123"),"image insertion preserves text")
        let store=StudioStore();try store.accept(ImportBatch(files:[data],names:["test"]));try store.duplicate(0);try check(store.pageCount==3,"duplicate page")
        store.undoLastMark();try check(store.pageCount==2,"undo");store.redo();try check(store.pageCount==3,"redo")
        try store.blank(at:1);try check(store.pageCount==4,"blank page");try store.link(index:0,rect:CGRect(x:40,y:20,width:100,height:20),url:URL(string:"https://example.com")!);try store.numbers()
        try check(store.document?.page(at:0)?.annotations.isEmpty==false,"link and page numbers")
        let form=PDFAnnotation(bounds:CGRect(x:40,y:200,width:100,height:30),forType:.widget,withProperties:nil);form.widgetFieldType = .text;form.fieldName="Name";form.widgetStringValue="Avant"
        page.addAnnotation(form)
        let formStore=StudioStore();guard let formData=source.dataRepresentation()else{throw Failure.check("form fixture")};try formStore.accept(ImportBatch(files:[formData],names:["form"]))
        guard let field=formStore.formFields.first(where:{$0.name=="Name"})else{throw Failure.check("text form detected")};try formStore.fillForm(field,value:"Apres");try check(formStore.formFields.first(where:{$0.name=="Name"})?.value=="Apres","form filled")
        var redaction=MarkDraft();redaction.style = .redact;redaction.rect=CGRect(x:40,y:350,width:120,height:50);try store.addMark(redaction,index:0);try check(!store.canUndo && !store.canRedo,"redaction history cleared")
    }
    static func writeResult(){
        guard ProcessInfo.processInfo.arguments.contains("--self-test") else{return}
        let dir=FileManager.default.urls(for:.documentDirectory,in:.userDomainMask)[0]
        let url=dir.appendingPathComponent("nico-pdf-test.txt")
        do{try run();try runPro();try SelfTest04.run();try SelfTest05.run();try "OK: replacement, redaction, password, Vision OCR, granular text, search/replace, vector table and image, page tools, forms, undo/redo, native classic PDF stream, font/table, JPEG/compression, comparison, Office packages, scanner, recovery, Nico AI 0.5 command plan, selected digit, transaction, rollback, undo, search and export".write(to:url,atomically:true,encoding:.utf8)}
        catch{try? "FAILED: \(error)".write(to:url,atomically:true,encoding:.utf8)}
    }
}
