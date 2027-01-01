import Foundation
import UIKit
import PDFKit
@MainActor enum SelfTest04 {
    enum Failure:Error{case check(String)}
    static func check(_ ok:Bool,_ s:String)throws{if !ok{throw Failure.check(s)}}
    static func run()throws{
        let data=Native04.fixture()
        guard let source=PDFDocument(data:data),let page=source.page(at:0)else{throw Failure.check("fixture 04")}
        let changed=try Native04.replace(data,index:0,old:"123",new:"124")
        let nativeText=PDFDocument(data:changed)?.string ?? ""
        try check(nativeText.contains("ABC124") && nativeText.contains("KEEP TEXT") && !nativeText.contains("ABC123"),"native stream edit")
        let store=StudioStore();try store.accept(ImportBatch(files:[data],names:["native fixture"]));try store.nativeReplace(index:0,old:"123",new:"124")
        try check(store.document?.string?.contains("ABC124")==true,"store native edit");store.undoLastMark()
        try check(store.document?.string?.contains("ABC123")==true,"native undo")
        try check(Studio04.rows(page).contains(where:{$0.joined().contains("ABC123")}),"spatial text rows")
        let bg=try Studio04.background(page,color:.yellow);try check(bg.string?.contains("ABC123")==true,"background text preserved")
        let jpg=try Studio04.jpeg(page);try check(jpg.prefix(2)==Data([255,216]),"jpeg")
        let compressed=try Studio04.compress(source,quality:2);try check(PDFDocument(data:compressed)?.pageCount==1,"raster compression")
        let clean=try Studio04.clean(source);try check(clean.pageCount==1,"clean metadata")
        try check(Studio04.compare(source,source).contains("Aucune différence"),"compare identical")
        try check(Studio04.extract("Peter signed this document. The other page is empty.",query:"Peter").contains("Peter"),"local extraction")
        let directory=FileManager.default.urls(for:.documentDirectory,in:.userDomainMask)[0]
        for kind in ["docx","xlsx","pptx"]{
            let exported=try Office04.export(source,kind:kind);let zip=try ZIP04.decode(exported)
            try check(zip["[Content_Types].xml"] != nil,"office ZIP \(kind)")
            let restored=try Office04.importPDF(exported,kind:kind)
            try check(restored.pageCount>0,"office roundtrip \(kind)")
            if kind=="docx"{try check(restored.string?.contains("ABC123")==true,"Word text")}
            if kind=="xlsx"{try check(restored.string?.contains("ABC123")==true,"Excel text")}
            try exported.write(to:directory.appendingPathComponent("test04."+kind))
        }
        let photo=UIGraphicsImageRenderer(size:CGSize(width:400,height:500)).image{_ in UIColor.darkGray.setFill();UIRectFill(CGRect(x:0,y:0,width:400,height:500));UIColor.white.setFill();UIRectFill(CGRect(x:35,y:35,width:330,height:430))}
        let corrected=try Studio04.enhance(photo);try check(corrected.size.width>0,"scanner photo")
        let (n,_)=try store.ocrAll04();try check(n==0,"OCR skip native text")
        Recovery04.clear();try Recovery04.save(data);try check(Recovery04.list().count==1,"snapshot");try Recovery04.remove(Recovery04.list()[0]);try check(Recovery04.list(true).count==1,"trash");try Recovery04.restore(Recovery04.list(true)[0]);try check(Recovery04.list().count==1,"restore");Recovery04.clear()
        if let certificate=try? Data(contentsOf:directory.appendingPathComponent("test04.p12")){
            let signature=try Certificate04.cms(data,p12:certificate,password:"testpass")
            try signature.write(to:directory.appendingPathComponent("test04.p7s"));try data.write(to:directory.appendingPathComponent("test04-signed.pdf"))
        }
    }
}
