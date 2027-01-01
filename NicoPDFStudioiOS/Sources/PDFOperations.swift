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
    func font(_ size:CGFloat,bold:Bool,italic:Bool=false)->UIFont {
        switch self {
        case .system:
            let base=bold ? UIFont.boldSystemFont(ofSize:size):UIFont.systemFont(ofSize:size)
            if italic,let d=base.fontDescriptor.withSymbolicTraits(base.fontDescriptor.symbolicTraits.union(.traitItalic)){return UIFont(descriptor:d,size:size)};return base
        case .serif:return UIFont(name:bold ? (italic ? "TimesNewRomanPS-BoldItalicMT":"TimesNewRomanPS-BoldMT"):(italic ? "TimesNewRomanPS-ItalicMT":"TimesNewRomanPSMT"),size:size) ?? .systemFont(ofSize:size)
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
    var italic=false
    var color=MarkColor.black
    var background=MarkColor.white
    var customColor:UIColor?=nil
    var effectiveColor:UIColor{customColor ?? color.ui}
    var autoFit=false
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
    @Published private var history:[Data]=[]
    @Published private var future:[Data]=[]
    private var nativeInput:Data?
    @Published var backupFolder:URL?
    @Published var autoBackup=false
    private var lastBackupRevision = -1
    @Published var pipette:UIColor?
    var pageCount:Int{document?.pageCount ?? 0}
    private func checkpoint(){
        let data=document?.dataRepresentation() ?? Data();nativeInput=nil;future=[];history.append(data)
        while history.count>10 || (history.count>1 && history.reduce(0,{$0+$1.count})>200_000_000){history.removeFirst()}
    }
    var canUndo:Bool{!history.isEmpty}
    var canRedo:Bool{!future.isEmpty}
    func undoLastMark(){
        guard let old=history.popLast() else{return};nativeInput=nil;future.append(document?.dataRepresentation() ?? Data());document=old.isEmpty ? nil:PDFDocument(data:old);dirty=true;revision+=1
    }
    func redo(){
        guard let next=future.popLast() else{return};nativeInput=nil;history.append(document?.dataRepresentation() ?? Data());document=next.isEmpty ? nil:PDFDocument(data:next);dirty=true;revision+=1
    }
    private func install(_ doc:PDFDocument,secure:Bool=false){
        if secure{history=[];future=[];nativeInput=nil}else{checkpoint()};document=doc;dirty=true;revision+=1
    }
    func accept(_ batch:ImportBatch,passwords:[Int:String]=[:])throws{
        let firstImport=document==nil && batch.files.count==1 && passwords.isEmpty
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
        }else if let first=all.first,!first.isEncrypted {
            staged=all.removeFirst()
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
        install(verified);if firstImport{nativeInput=batch.files.first};importedBytes+=batch.totalBytes
    }
    func move(_ from:Int,to:Int)throws{
        guard let document,from>=0,to>=0,from<pageCount,to<pageCount,from != to,
              let order=PageLogic.move(Array(0..<pageCount),from:from,to:to) else{return}
        install(try PDFAssembly.ordered(document,indices:order))
    }
    func remove(_ index:Int)throws{
        guard pageCount>1,let document,index>=0,index<pageCount else{return}
        let order=Array(0..<pageCount).filter{$0 != index}
        install(try PDFAssembly.ordered(document,indices:order))
    }
    func rotate(_ index:Int){
        guard let page=document?.page(at:index) else{return}
        checkpoint();page.rotation=((page.rotation+90)%360+360)%360;dirty=true;revision+=1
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
        case .redact:
            guard let document else{throw StudioFailure.empty}
            install(try AdvancedPDF.reconstruct(document,index:index,draft:draft),secure:true);return
        case .realReplacement:
            guard let document else{throw StudioFailure.empty}
            let region=ProRegion(rect:rect,text:draft.text,font:draft.font.font(draft.size,bold:draft.bold,italic:draft.italic),color:draft.effectiveColor,background:draft.background.ui,autoFit:draft.autoFit)
            install(try ProPDF.apply(document,index:index,region:region,erase:true));return
        case .highlight:
            added.append(square(draft.effectiveColor,alpha:0.24))
        case .note:
            guard !draft.text.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else{throw StudioFailure.unsupported}
            let marker=PDFAnnotation(bounds:CGRect(x:rect.minX,y:rect.minY,width:min(24,rect.width),height:min(24,rect.height)),forType:.text,withProperties:nil)
            marker.contents=String(draft.text.prefix(2000));marker.color=draft.effectiveColor;marker.shouldPrint=true;added.append(marker)
        case .replacement,.text:
            guard !draft.text.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else{throw StudioFailure.unsupported}
            // Visual cover only. The original PDF content is retained.
            if draft.style == .replacement{added.append(square(draft.background.ui,alpha:1))}
            let ann=PDFAnnotation(bounds:rect,forType:.freeText,withProperties:nil)
            let border=PDFBorder();border.lineWidth=0
            ann.border=border
            ann.contents=String(draft.text.prefix(1000));ann.font=draft.font.font(draft.size,bold:draft.bold,italic:draft.italic)
            ann.fontColor=draft.effectiveColor;ann.color = .clear
            ann.alignment = .left;ann.shouldDisplay=true;ann.shouldPrint=true
            added.append(ann)
        }
        checkpoint();for ann in added{page.addAnnotation(ann)}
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
        install(updated)
        return text
    }
    func protectedExport(_ password:String)throws->Data {
        guard let document else{throw StudioFailure.empty}
        return try AdvancedPDF.protected(document,password:password)
    }
    func blank(at index:Int?=nil,image:UIImage?=nil)throws {
        guard pageCount<500 else{throw StudioFailure.tooManyPages}
        let one=try ProPDF.newPage(image:image)
        if let doc=document{
            let out=PDFDocument();var retained:[PDFDocument]=[];let at=max(0,min(index ?? pageCount,pageCount))
            for i in 0...pageCount{if i==at{try PDFAssembly.append(from:one,indices:[0],to:out,retained:&retained)};if i<pageCount{try PDFAssembly.append(from:doc,indices:[i],to:out,retained:&retained)}}
            install(try withExtendedLifetime(retained){try PDFAssembly.stable(out,expected:pageCount+1)})
        }else{title="Nouveau PDF";install(one)}
    }
    func duplicate(_ index:Int)throws {
        guard let doc=document,index>=0,index<pageCount,pageCount<500 else{throw StudioFailure.unsupported}
        var order=Array(0..<pageCount);order.insert(index,at:index+1);install(try PDFAssembly.ordered(doc,indices:order))
    }
    func applyRegion(index:Int,region:ProRegion,erase:Bool)throws {
        guard let doc=document else{throw StudioFailure.empty};install(try ProPDF.apply(doc,index:index,region:region,erase:erase))
    }
    func crop(index:Int,rect:CGRect)throws {
        guard let page=document?.page(at:index),let actual=PageLogic.clamp(rect,box:page.bounds(for:.cropBox))else{throw StudioFailure.unsupported}
        checkpoint();page.setBounds(actual,for:.cropBox);dirty=true;revision+=1
    }
    func numbers()throws{
        guard let doc=document else{throw StudioFailure.empty};checkpoint()
        for i in 0..<doc.pageCount{guard let page=doc.page(at:i)else{continue};let b=page.bounds(for:.cropBox);let ann=PDFAnnotation(bounds:CGRect(x:b.midX-50,y:b.minY+8,width:100,height:22),forType:.freeText,withProperties:nil);ann.contents="\(i+1) / \(doc.pageCount)";ann.font=UIFont.systemFont(ofSize:10);ann.alignment = .center;ann.color = .clear;ann.fontColor = .black;ann.shouldPrint=true;page.addAnnotation(ann)}
        dirty=true;revision+=1
    }
    func matches(_ query:String)->[ProMatch]{guard let doc=document else{return []};return ProPDF.matches(doc,query:query)}
    func replaceAll(_ query:String,_ replacement:String)throws->(Int,Int){guard let doc=document else{throw StudioFailure.empty};let (result,count,skipped)=try ProPDF.replaceAll(doc,query:query,replacement:replacement);if count>0{install(result)};return(count,skipped)}
    var formFields:[ProFormField]{guard let doc=document else{return []};return ProPDF.forms(doc)}
    func fillForm(_ field:ProFormField,value:String)throws{
        guard let page=document?.page(at:field.index),page.annotations.indices.contains(field.annotationIndex) else{throw StudioFailure.unsupported}
        let ann=page.annotations[field.annotationIndex];guard ann.widgetFieldType == .text,!ann.isReadOnly else{throw ProFailure.unsupported};checkpoint();ann.widgetStringValue=value;dirty=true;revision+=1
    }
    func link(index:Int,rect:CGRect,url:URL)throws {
        guard let page=document?.page(at:index),let r=PageLogic.clamp(rect,box:page.bounds(for:.cropBox)),["http","https"].contains(url.scheme?.lowercased() ?? ""),url.host != nil else{throw StudioFailure.unsupported}
        checkpoint();let ann=PDFAnnotation(bounds:r,forType:.link,withProperties:nil);ann.url=url;page.addAnnotation(ann);dirty=true;revision+=1
    }
    func textExport()->Data{Data((document?.string ?? "").utf8)}
    func pngExport(index:Int)throws->Data{guard let page=document?.page(at:index)else{throw StudioFailure.empty};let (image,_)=try AdvancedPDF.raster(page);guard let data=image.pngData()else{throw StudioFailure.renderFailed};return data}
    func nativeReplace(index:Int,old:String,new:String)throws{
        guard let doc=document,let bytes=nativeInput ?? doc.dataRepresentation()else{throw StudioFailure.empty}
        let updated=try Native04.replace(bytes,index:index,old:old,new:new)
        guard let check=PDFDocument(data:updated)else{throw Native04Failure.verification}
        install(check);nativeInput=updated
    }
    func replaceDocument04(_ doc:PDFDocument,name:String)throws{
        guard doc.pageCount>0,doc.pageCount<=500 else{throw StudioFailure.tooManyPages}
        install(doc);title=name;importedBytes=doc.dataRepresentation()?.count ?? 0
    }
    func background04(index:Int,color:UIColor)throws{
        guard let doc=document,let p=doc.page(at:index)else{throw StudioFailure.empty}
        install(try ProPDF.replacePages(doc,replacements:[index:try Studio04.background(p,color:color)]))
    }
    func move04(index:Int,source:CGRect,destination:CGRect)throws{
        guard let doc=document else{throw StudioFailure.empty}
        install(try Studio04.move(doc,index:index,source:source,destination:destination))
    }
    func ocrAll04()throws->(Int,String){
        guard let doc=document,doc.pageCount<=40 else{throw ProFailure.limit}
        var current=doc;var n=0,notes:[String]=[]
        for i in 0..<doc.pageCount{
            if !(current.page(at:i)?.string ?? "").trimmingCharacters(in:.whitespacesAndNewlines).isEmpty{continue}
            do{let(new,text)=try AdvancedPDF.ocr(current,index:i);current=new;n+=1;notes.append("Page \(i+1): "+text)}
            catch{notes.append("Page \(i+1): "+error.localizedDescription)}
        }
        if n>0{install(current)};return(n,notes.joined(separator:"\n"))
    }
    func clean04()throws{
        guard let doc=document else{throw StudioFailure.empty};install(try Studio04.clean(doc))
    }
    func backup04()throws{
        guard autoBackup,revision != lastBackupRevision,document != nil else{return}
        let bytes=try normalExport();try Recovery04.save(bytes);lastBackupRevision=revision
        if let folder=backupFolder{
            let scope=folder.startAccessingSecurityScopedResource();defer{if scope{folder.stopAccessingSecurityScopedResource()}}
            let name="NicoPDF-"+String(Int(Date().timeIntervalSince1970))+"-"+String(UUID().uuidString.prefix(8))+".pdf"
            try bytes.write(to:folder.appendingPathComponent(name),options:.withoutOverwriting)
        }
    }
    func aiStage05()throws->StudioStore {
        let work=StudioStore()
        if let doc=document {
            guard let bytes=nativeInput ?? doc.dataRepresentation(),let clone=PDFDocument(data:bytes),clone.pageCount==doc.pageCount else{throw StudioFailure.renderFailed}
            work.document=clone;work.nativeInput=nativeInput;work.title=title;work.importedBytes=importedBytes
        }
        return work
    }
    func aiCommit05(_ work:StudioStore,expected:Int)throws {
        guard revision==expected else{throw AI05Error.stale}
        guard let doc=work.document else{throw StudioFailure.empty}
        let wasEmpty=document==nil
        install(doc);nativeInput=work.nativeInput
        if wasEmpty {title=work.title}
    }
    func aiInstall05(_ doc:PDFDocument){install(doc)}
    func reverse05()throws{
        guard let doc=document else{throw StudioFailure.empty}
        install(try PDFAssembly.ordered(doc,indices:Array((0..<pageCount).reversed())))
    }
    func reset(){nativeInput=nil;document=nil;title="Nico PDF Studio";dirty=false;importedBytes=0;history=[];future=[];revision+=1}
}
