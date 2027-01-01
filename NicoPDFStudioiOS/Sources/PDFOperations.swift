import Foundation
import PDFKit
import UIKit
import UniformTypeIdentifiers
import SwiftUI

enum MarkStyle: String,CaseIterable,Identifiable { 
    case realReplacement="Modifier le texte (reconstruction)",redact="Caviardage définitif",replacement="Remplacement visuel",text="Ajouter du texte",highlight="Surligner une zone",note="Note"
    var id:String{rawValue}
}
enum FontChoice: String,CaseIterable,Identifiable {
    case system="Sans sérif",serif="Sérif",mono="Monospace"
    var id:String{rawValue}
    func font(_ size:CGFloat,bold:Bool)->UIFont {
        switch self {
        case .system:return bold ? .boldSystemFont(ofSize:size):.systemFont(ofSize:size)
        case .serif:return UIFont(name:bold ? "TimesNewRomanPS-BoldMT":"TimesNewRomanPSMT",size:size) ?? .systemFont(ofSize:size)
        case .mono:return .monospacedSystemFont(ofSize:size,weight:bold ? .bold:.regular)
        }
    }
}
enum MarkColor: String,CaseIterable,Identifiable {
    case black="Noir",blue="Bleu",red="Rouge",green="Vert",yellow="Jaune",white="Blanc",cream="Crème"
    var id:String{rawValue}
    var ui:UIColor {
        switch self {
        case .black:return .black
        case .blue:return UIColor(red:0.1,green:0.25,blue:0.85,alpha:1)
        case .red:return UIColor(red:0.8,green:0.08,blue:0.12,alpha:1)
        case .green:return UIColor(red:0.1,green:0.5,blue:0.25,alpha:1)
        case .yellow:return .systemYellow
        case .white:return .white
        case .cream:return UIColor(red:0.98,green:0.96,blue:0.89,alpha:1)
        }
    }
}
struct MarkDraft {
    var style:MarkStyle = .replacement
    var text = ""
    var font = FontChoice.system
    var size:CGFloat = 14
    var bold=false
    var color=MarkColor.black
    var background=MarkColor.white
    var rect:CGRect = .zero
}
struct PageSelection {
    let index:Int
    let rect:CGRect
    let text:String
}
struct ExportPDF:FileDocument {
    static var readableContentTypes:[UTType]{[.pdf]}
    var data:Data
    init(data:Data=Data()){self.data=data}
    init(configuration:ReadConfiguration)throws{
        guard let d=configuration.file.regularFileContents else{throw StudioFailure.unreadable}
        data=d
    }
    func fileWrapper(configuration:WriteConfiguration)throws->FileWrapper{FileWrapper(regularFileWithContents:data)}
}
struct ImportBatch:Sendable {
    let files:[Data]
    let names:[String]
    var totalBytes:Int {files.reduce(0){$0+$1.count}}
}
enum Importer {
    static func read(_ urls:[URL],previousBytes:Int) async throws->ImportBatch {
        try await Task.detached(priority:.userInitiated){
            var files:[Data]=[],names:[String]=[],total=previousBytes
            for url in urls {
                try Task.checkCancellation()
                let scope=url.startAccessingSecurityScopedResource()
                defer {if scope{url.stopAccessingSecurityScopedResource()}}
                guard FileManager.default.isReadableFile(atPath:url.path) else{throw StudioFailure.unavailable}
                let size=(try? url.resourceValues(forKeys:[.fileSizeKey]).fileSize) ?? 0
                guard size<=120_000_000,total<=250_000_000-size else{throw StudioFailure.tooLarge}
                let d=try Data(contentsOf:url)
                guard d.count<=120_000_000,total<=250_000_000-d.count else{throw StudioFailure.tooLarge}
                files.append(d);names.append(url.deletingPathExtension().lastPathComponent)
                total+=d.count
            }
            guard !files.isEmpty else{throw StudioFailure.empty}
            return ImportBatch(files:files,names:names)
        }.value
    }
}

@MainActor final class StudioStore:ObservableObject {
    @Published private(set) var document:PDFDocument?
    @Published private(set) var title="Nico PDF Studio"
    @Published private(set) var revision=0
    @Published private(set) var importedBytes=0
    @Published private(set) var dirty=false
    private var undoMarks:[(PDFPage,[PDFAnnotation])]=[]
    var pageCount:Int{document?.pageCount ?? 0}
    func accept(_ batch:ImportBatch,passwords:[Int:String]=[:])throws{
        var all:[PDFDocument]=[]
        var count=pageCount
        for (index,data) in batch.files.enumerated() {
            let doc=try AdvancedPDF.unlocked(data,password:passwords[index])
            count+=doc.pageCount;guard count<=500 else{throw StudioFailure.tooManyPages}
            all.append(doc)
        }
        // Build a staging document. Keep first original copy intact as a document;
        // append later sources as independent pages so the imported files are never mutated.
        let staged:PDFDocument
        if let current=document {
            guard let bytes=current.dataRepresentation(),let clone=PDFDocument(data:bytes),clone.pageCount==current.pageCount else{throw StudioFailure.renderFailed}
            staged=clone
        }else{
            staged=PDFDocument()
        }
        var retained:[PDFDocument]=[]
        for source in all {
            try PDFAssembly.append(from:source,indices:Array(0..<source.pageCount),to:staged,retained:&retained)
        }
        let verified=try withExtendedLifetime(retained){try PDFAssembly.stable(staged,expected:count)}
        if document==nil {title=batch.names.first.map{String($0.prefix(100))} ?? "Document"}
        dirty = dirty || batch.files.count>1 || document != nil
        document=verified;importedBytes+=batch.totalBytes;revision+=1
        undoMarks=[]
    }
    func move(_ from:Int,to:Int)throws{
        guard let document,from>=0,to>=0,from<pageCount,to<pageCount,from != to,
              let order=PageLogic.move(Array(0..<pageCount),from:from,to:to) else{return}
        self.document=try PDFAssembly.ordered(document,indices:order)
        undoMarks=[];dirty=true;revision+=1
    }
    func remove(_ index:Int)throws{
        guard pageCount>1,let document,index>=0,index<pageCount else{return}
        let order=Array(0..<pageCount).filter{$0 != index}
        self.document=try PDFAssembly.ordered(document,indices:order)
        undoMarks=[];dirty=true;revision+=1
    }
    func rotate(_ index:Int){
        guard let page=document?.page(at:index) else{return}
        page.rotation=((page.rotation+90)%360+360)%360;dirty=true;revision+=1
    }
    func addMark(_ draft:MarkDraft,index:Int)throws{
        guard let page=document?.page(at:index),let rect=PageLogic.clamp(draft.rect,box:page.bounds(for:.cropBox)),rect.width>=2,rect.height>=2 else{throw StudioFailure.unsupported}
        var added:[PDFAnnotation]=[]
        func square(_ fill:UIColor,alpha:CGFloat)->PDFAnnotation{
            let annotation=PDFAnnotation(bounds:rect,forType:.square,withProperties:nil)
            let border=PDFBorder();border.lineWidth=0
            annotation.border=border
            annotation.color=fill.withAlphaComponent(alpha)
            annotation.interiorColor=fill.withAlphaComponent(alpha)
            annotation.shouldDisplay=true;annotation.shouldPrint=true
            return annotation
        }
        switch draft.style{
        case .realReplacement,.redact:
            guard let document else{throw StudioFailure.empty}
            self.document=try AdvancedPDF.reconstruct(document,index:index,draft:draft)
            undoMarks=[];dirty=true;revision+=1;return
        case .highlight:
            added.append(square(draft.color.ui,alpha:0.24))
        case .note:
            guard !draft.text.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else{throw StudioFailure.unsupported}
            let marker=PDFAnnotation(bounds:CGRect(x:rect.minX,y:rect.minY,width:min(24,rect.width),height:min(24,rect.height)),forType:.text,withProperties:nil)
            marker.contents=String(draft.text.prefix(2000));marker.color=draft.color.ui;marker.shouldPrint=true;added.append(marker)
        case .replacement,.text:
            guard !draft.text.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else{throw StudioFailure.unsupported}
            // Visual cover only. The original PDF content is retained.
            if draft.style == .replacement{added.append(square(draft.background.ui,alpha:1))}
            let ann=PDFAnnotation(bounds:rect,forType:.freeText,withProperties:nil)
            let border=PDFBorder();border.lineWidth=0
            ann.border=border
            ann.contents=String(draft.text.prefix(1000));ann.font=draft.font.font(draft.size,bold:draft.bold)
            ann.fontColor=draft.color.ui;ann.color = .clear
            ann.alignment = .left;ann.shouldDisplay=true;ann.shouldPrint=true
            added.append(ann)
        }
        for ann in added{page.addAnnotation(ann)}
        undoMarks.append((page,added));dirty=true;revision+=1
    }
    var canUndo:Bool{!undoMarks.isEmpty}
    func undoLastMark(){
        guard let last=undoMarks.popLast() else{return}
        for ann in last.1{last.0.removeAnnotation(ann)}
        dirty=true;revision+=1
    }
    func normalExport()throws->Data{
        guard let document,let data=document.dataRepresentation(),let verify=PDFDocument(data:data),verify.pageCount==pageCount else{throw StudioFailure.renderFailed}
        return data
    }
    func extracted(_ indices:[Int])throws->Data {
        guard let source=document,!indices.isEmpty,indices.allSatisfy({$0>=0&&$0<pageCount}) else{throw StudioFailure.invalidRange}
        let out=try PDFAssembly.ordered(source,indices:indices)
        guard let d=out.dataRepresentation(),let verify=PDFDocument(data:d),verify.pageCount==indices.count else{throw StudioFailure.renderFailed}
        return d
    }
    // Raster copy is deliberately separate: renders visible graphics/annotations
    // and drops vector/text/search/link/form data. Do not market as secure redaction.
    func imageExport()throws->Data{
        guard let document,pageCount>0,pageCount<=40 else{throw StudioFailure.unsupported}
        let renderer=UIGraphicsPDFRenderer(bounds:CGRect(x:0,y:0,width:595,height:842))
        var ok=true
        let data=renderer.pdfData { context in
            for i in 0..<pageCount {
                autoreleasepool {
                    guard let page=document.page(at:i) else{ok=false;return}
                    let box=page.bounds(for:.cropBox)
                    guard box.width.isFinite,box.height.isFinite,box.width>0,box.height>0,box.width<16000,box.height<16000 else{ok=false;return}
                    let rotate = ((page.rotation%360)+360)%360
                    let rotated = rotate==90 || rotate==270
                    let output=CGSize(width:rotated ? box.height:box.width,height:rotated ? box.width:box.height)
                    let scale=min(2,1800/max(output.width,output.height))
                    let im=page.thumbnail(of:CGSize(width:max(1,output.width*scale),height:max(1,output.height*scale)),for:.cropBox)
                    guard im.size.width>0,im.size.height>0 else{ok=false;return}
                    // Keep the actual rendered aspect instead of stretching rotated pages.
                    let width=min(1400,max(100,output.width))
                    let aspect=im.size.height/im.size.width
                    let height=min(1400,max(100,width*aspect))
                    let bounds=CGRect(x:0,y:0,width:width,height:height)
                    context.beginPage(withBounds:bounds,pageInfo:[:])
                    let fit=min(bounds.width/im.size.width,bounds.height/im.size.height)
                    let r=CGRect(x:(bounds.width-im.size.width*fit)/2,y:(bounds.height-im.size.height*fit)/2,width:im.size.width*fit,height:im.size.height*fit)
                    UIColor.white.setFill();UIRectFill(bounds);im.draw(in:r)
                }
                if !ok{break}
            }
        }
        guard ok,let verify=PDFDocument(data:data),verify.pageCount==pageCount else{throw StudioFailure.renderFailed}
        return data
    }
    func recognize(_ index:Int)throws->String {
        guard let document else{throw StudioFailure.empty}
        let (updated,text)=try AdvancedPDF.ocr(document,index:index)
        self.document=updated;undoMarks=[];dirty=true;revision+=1
        return text
    }
    func protectedExport(_ password:String)throws->Data {
        guard let document else{throw StudioFailure.empty}
        return try AdvancedPDF.protected(document,password:password)
    }
    func reset(){document=nil;title="Nico PDF Studio";dirty=false;importedBytes=0;undoMarks=[];revision+=1}
}
