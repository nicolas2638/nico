import Foundation
import UIKit
import PDFKit
import CoreImage
import Vision
import CryptoKit
import VisionKit
import SwiftUI
import UniformTypeIdentifiers
import Translation

@MainActor enum Studio04 {
    static func rows(_ page:PDFPage,rect:CGRect?=nil)->[[String]] {
        guard let value=page.string else{return []}
        let s=value as NSString;let area=rect ?? page.bounds(for:.cropBox)
        var chars:[(CGRect,String)]=[]
        for i in 0..<min(page.numberOfCharacters,s.length,20000){
            let char=s.substring(with:NSRange(location:i,length:1))
            if char=="\n" || char=="\r"{continue}
            let r=page.characterBounds(at:i)
            if r.width>0,r.height>0,area.intersects(r){chars.append((r,char))}
        }
        guard !chars.isEmpty else{return []}
        let heights=chars.map{$0.0.height}.sorted();let median=heights[heights.count/2]
        var lines:[(CGFloat,[(CGRect,String)])]=[]
        for c in chars.sorted(by:{$0.0.midY>$1.0.midY}){
            if let last=lines.last,abs(last.0-c.0.midY)<=max(2,median*0.55){lines[lines.count-1].1.append(c)}
            else{lines.append((c.0.midY,[c]))}
        }
        return lines.compactMap{line in
            var cells:[String]=[],current="",prev:CGFloat?
            for (r,character) in line.1.sorted(by:{$0.0.minX<$1.0.minX}){
                let gap=prev.map{r.minX-$0} ?? 0
                if gap>max(9,median*0.9),!current.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty {cells.append(current.trimmingCharacters(in:.whitespacesAndNewlines));current=""}
                else if gap>max(2.5,median*0.4),!current.isEmpty,!current.hasSuffix(" "){current+=" "}
                current+=character;prev=r.maxX
            }
            if !current.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty{cells.append(current.trimmingCharacters(in:.whitespacesAndNewlines))}
            return cells.isEmpty ? nil:cells
        }
    }
    static func tableText(_ page:PDFPage,rect:CGRect?=nil)throws->String{
        let rows=rows(page,rect:rect).filter{$0.count>1 && $0.count<=12}
        guard !rows.isEmpty else{throw ProFailure.table}
        var counts:[Int:Int]=[:];for row in rows{counts[row.count,default:0]+=1}
        let size=counts.max(by:{$0.value<$1.value})!.key
        return rows.filter{$0.count==size}.prefix(40).map{$0.map{$0.replacingOccurrences(of:";",with:",")}.joined(separator:";")}.joined(separator:"\n")
    }
    static func font(_ page:PDFPage,rect:CGRect)->String{
        guard let a=page.selection(for:rect)?.attributedString,a.length>0 else{return "Aucun texte sélectionné."}
        let attrs=a.attributes(at:0,effectiveRange:nil);let font=attrs[.font] as? UIFont,color=attrs[.foregroundColor] as? UIColor
        var rgb="couleur non déterminée"
        if let color {var r:CGFloat=0,g:CGFloat=0,b:CGFloat=0,alpha:CGFloat=0;if color.getRed(&r,green:&g,blue:&b,alpha:&alpha){rgb=String(format:"#%02X%02X%02X",Int(r*255),Int(g*255),Int(b*255))}}
        return "\(font?.fontName ?? "Police PDF non identifiée"), \(Int(font?.pointSize ?? 0)) pt, \(rgb) (police restituée par PDFKit, peut être substituée)."
    }
    static func color(_ page:PDFPage,at point:CGPoint)throws->UIColor{
        let (image,_)=try AdvancedPDF.raster(page);let box=page.bounds(for:.cropBox)
        guard box.contains(point),let cg=image.cgImage else{throw AdvancedFailure.region}
        let x=min(cg.width-1,max(0,Int((point.x-box.minX)/box.width*CGFloat(cg.width))))
        let y=min(cg.height-1,max(0,Int((box.maxY-point.y)/box.height*CGFloat(cg.height))))
        guard let crop=cg.cropping(to:CGRect(x:x,y:y,width:1,height:1))else{throw AdvancedFailure.region}
        var bytes=[UInt8](repeating:0,count:4)
        let ok=bytes.withUnsafeMutableBytes{ b -> Bool in
            guard let c=CGContext(data:b.baseAddress,width:1,height:1,bitsPerComponent:8,bytesPerRow:4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)else{return false}
            c.draw(crop,in:CGRect(x:0,y:0,width:1,height:1));return true
        }
        guard ok else{throw AdvancedFailure.region}
        return UIColor(red:CGFloat(bytes[0])/255,green:CGFloat(bytes[1])/255,blue:CGFloat(bytes[2])/255,alpha:1)
    }
    static func background(_ page:PDFPage,color:UIColor)throws->PDFDocument{
        guard page.rotation%360==0,let ref=page.pageRef else{throw AdvancedFailure.rotated}
        let size=page.bounds(for:.cropBox).size,bounds=CGRect(origin:.zero,size:size)
        let data=UIGraphicsPDFRenderer(bounds:bounds).pdfData{ ctx in
            ctx.beginPage();color.setFill();UIRectFill(bounds)
            let g=ctx.cgContext;g.saveGState();g.translateBy(x:0,y:size.height);g.scaleBy(x:1,y:-1);g.concatenate(ref.getDrawingTransform(.cropBox,rect:bounds,rotate:0,preserveAspectRatio:true));g.drawPDFPage(ref);g.restoreGState()
        }
        guard let doc=PDFDocument(data:data)else{throw StudioFailure.renderFailed};return doc
    }
    static func move(_ document:PDFDocument,index:Int,source:CGRect,destination:CGRect)throws->PDFDocument {
        guard let page=document.page(at:index)else{throw StudioFailure.unsupported}
        let (image,_)=try AdvancedPDF.raster(page);let r=try AdvancedPDF.visualRect(source,page:page,size:image.size)
        guard let cg=image.cgImage,let cropped=cg.cropping(to:r.integral.intersection(CGRect(x:0,y:0,width:cg.width,height:cg.height)))else{throw AdvancedFailure.region}
        return try ProPDF.replacePages(document,replacements:[index:try ProPDF.composite(page,regions:[ProRegion(rect:source),ProRegion(rect:destination,image:UIImage(cgImage:cropped))],erase:true)])
    }
    static func jpeg(_ page:PDFPage)throws->Data{
        let (im,_)=try AdvancedPDF.raster(page);guard let d=im.jpegData(compressionQuality:0.92)else{throw StudioFailure.renderFailed};return d
    }
    static func compress(_ doc:PDFDocument,quality:Int)throws->Data{
        if quality==0{guard let d=doc.dataRepresentation()else{throw StudioFailure.renderFailed};return d}
        guard doc.pageCount<=40,doc.pageCount>0 else{throw ProFailure.limit}
        let cap:CGFloat=quality==1 ? 2200:quality==2 ? 1500:950,q:CGFloat=quality==1 ? 0.83:quality==2 ? 0.66:0.43
        let r=UIGraphicsPDFRenderer(bounds:CGRect(x:0,y:0,width:595,height:842));var ok=true
        let d=r.pdfData{ctx in
            for i in 0..<doc.pageCount {
                autoreleasepool{
                    guard let page=doc.page(at:i)else{ok=false;return}
                    let box=page.bounds(for:.cropBox);let size=box.size;let scale=min(1,cap/max(size.width,size.height));let image=page.thumbnail(of:CGSize(width:max(1,size.width*scale*2),height:max(1,size.height*scale*2)),for:.cropBox)
                    guard let j=image.jpegData(compressionQuality:q),let im=UIImage(data:j)else{ok=false;return}
                    let bounds=CGRect(origin:.zero,size:size);ctx.beginPage(withBounds:bounds,pageInfo:[:]);im.draw(in:bounds)
                }
                if !ok{break}
            }
        }
        guard ok,PDFDocument(data:d)?.pageCount==doc.pageCount else{throw StudioFailure.renderFailed};return d
    }
    static func clean(_ document:PDFDocument)throws->PDFDocument{
        guard let data=document.dataRepresentation(),let doc=PDFDocument(data:data)else{throw StudioFailure.renderFailed}
        doc.documentAttributes=[:]
        guard let bytes=doc.dataRepresentation(),let check=PDFDocument(data:bytes),check.pageCount==document.pageCount else{throw StudioFailure.renderFailed}
        return check
    }
    static func compare(_ a:PDFDocument,_ b:PDFDocument)->String{
        var lines=["Pages : \(a.pageCount) → \(b.pageCount)"]
        for i in 0..<min(a.pageCount,b.pageCount,100){
            guard let p=a.page(at:i),let q=b.page(at:i)else{continue}
            let text=p.string==q.string
            let t=CGSize(width:400,height:500),l=p.thumbnail(of:t,for:.cropBox).pngData(),r=q.thumbnail(of:t,for:.cropBox).pngData()
            if !text || l != r {lines.append("Page \(i+1) : texte \(text ? "identique":"différent"), aperçu \(l==r ? "identique":"différent")");if !text{lines.append("Avant : \(String((p.string ?? "").prefix(200)))\nAprès : \(String((q.string ?? "").prefix(200)))")}}
        }
        if lines.count==1{lines.append("Aucune différence textuelle ou d’aperçu détectée dans les pages comparées (pas une preuve cryptographique).")}
        if max(a.pageCount,b.pageCount)>100{lines.append("Limite : 100 pages comparées.")}
        return lines.joined(separator:"\n")
    }
    static func extract(_ text:String,query:String="",limit:Int=5)->String{
        let content=String(text.prefix(200_000));let sentences=content.components(separatedBy:CharacterSet(charactersIn:".!?\n")).map{$0.trimmingCharacters(in:.whitespacesAndNewlines)}.filter{$0.count>12}
        func tokens(_ s:String)->[String]{s.lowercased().components(separatedBy:CharacterSet.letters.inverted).filter{$0.count>=3}}
        let q=Set(tokens(query));var count:[String:Int]=[:];for w in tokens(content){count[w,default:0]+=1}
        let ranked=sentences.enumerated().map{ i,s -> (Double,Int,String) in
            let words=Set(tokens(s));let score=q.isEmpty ? Double(words.reduce(0,{$0+min(count[$1,default:0],6)}))/Double(max(1,words.count)):Double(words.intersection(q).count)
            return(score,i,s)
        }.filter{$0.0>0}.sorted{$0.0>$1.0}
        let chosen=ranked.prefix(limit).sorted{$0.1<$1.1}
        return chosen.isEmpty ? "Aucun passage correspondant.":chosen.map{"• "+$0.2}.joined(separator:"\n")
    }
    static func correct(_ text:String,language:String)->String{
        let checker=UITextChecker();let source=text as NSString;var loc=0,edits:[(NSRange,String)]=[]
        while loc<source.length,edits.count<100 {
            let range=checker.rangeOfMisspelledWord(in:text,range:NSRange(location:loc,length:source.length-loc),startingAt:loc,wrap:false,language:language)
            if range.location==NSNotFound || range.length==0{break}
            if let guess=checker.guesses(forWordRange:range,in:text,language:language)?.first{edits.append((range,guess))}
            loc=range.location+range.length
        }
        let result=NSMutableString(string:text)
        for (r,v) in edits.reversed(){result.replaceCharacters(in:r,with:v)}
        return result as String
    }
    static func enhance(_ photo:UIImage)throws->UIImage{
        let format=UIGraphicsImageRendererFormat();format.scale=1
        let s=photo.size,scale=min(1,2400/max(s.width,s.height)),size=CGSize(width:s.width*scale,height:s.height*scale)
        let normal=UIGraphicsImageRenderer(size:size,format:format).image{_ in photo.draw(in:CGRect(origin:.zero,size:size))}
        guard let cg=normal.cgImage else{return photo}
        var result=CIImage(cgImage:cg)
        let request=VNDetectRectanglesRequest();request.maximumObservations=1;request.minimumConfidence=0.6
        if (try? VNImageRequestHandler(cgImage:cg,options:[:]).perform([request])) != nil,let rect=request.results?.first {
            let ext=result.extent
            func vec(_ p:CGPoint)->CIVector{CIVector(x:p.x*ext.width,y:p.y*ext.height)}
            result=result.applyingFilter("CIPerspectiveCorrection",parameters:["inputTopLeft":vec(rect.topLeft),"inputTopRight":vec(rect.topRight),"inputBottomLeft":vec(rect.bottomLeft),"inputBottomRight":vec(rect.bottomRight)])
        }
        result=result.applyingFilter("CIHighlightShadowAdjust",parameters:["inputShadowAmount":0.8,"inputHighlightAmount":0.9]).applyingFilter("CIColorControls",parameters:["inputContrast":1.12,"inputBrightness":0.035])
        guard let output=CIContext().createCGImage(result,from:result.extent)else{return normal};return UIImage(cgImage:output)
    }
}
enum Recovery04 {
    static func root()throws->URL{
        let dir=try FileManager.default.url(for:.applicationSupportDirectory,in:.userDomainMask,appropriateFor:nil,create:true).appendingPathComponent("NicoRecovery",isDirectory:true)
        try FileManager.default.createDirectory(at:dir,withIntermediateDirectories:true)
        return dir
    }
    static func trash()throws->URL{let d=try root().appendingPathComponent("Corbeille",isDirectory:true);try FileManager.default.createDirectory(at:d,withIntermediateDirectories:true);return d}
    static func list(_ trashed:Bool=false)->[URL]{
        guard let dir=try? (trashed ? trash():root())else{return []}
        return ((try? FileManager.default.contentsOfDirectory(at:dir,includingPropertiesForKeys:nil)) ?? []).filter{$0.pathExtension=="pdf"}.sorted{$0.lastPathComponent>$1.lastPathComponent}
    }
    static func save(_ data:Data)throws{
        let name=String(Int(Date().timeIntervalSince1970))+"-"+String(UUID().uuidString.prefix(8))+".pdf"
        let url=try root().appendingPathComponent(name);try data.write(to:url,options:[.atomic,.completeFileProtection])
        for old in list().dropFirst(5){try remove(old)}
    }
    static func remove(_ url:URL)throws{
        guard url.deletingLastPathComponent()==(try root())else{throw StudioFailure.unsupported}
        try FileManager.default.moveItem(at:url,to:trash().appendingPathComponent(url.lastPathComponent))
        for old in list(true).dropFirst(10){try? FileManager.default.removeItem(at:old)}
    }
    static func restore(_ url:URL)throws{guard url.deletingLastPathComponent()==(try trash())else{throw StudioFailure.unsupported};try FileManager.default.moveItem(at:url,to:root().appendingPathComponent(url.lastPathComponent))}
    static func clear(){for url in list()+list(true){try? FileManager.default.removeItem(at:url)}}
}
struct Camera04:UIViewControllerRepresentable{
    var completed:([UIImage])->Void;var cancelled:()->Void
    func makeCoordinator()->Coordinator{Coordinator(self)}
    func makeUIViewController(context:Context)->VNDocumentCameraViewController{let c=VNDocumentCameraViewController();c.delegate=context.coordinator;return c}
    func updateUIViewController(_ uiViewController:VNDocumentCameraViewController,context:Context){}
    final class Coordinator:NSObject,VNDocumentCameraViewControllerDelegate{
        var parent:Camera04;init(_ parent:Camera04){self.parent=parent}
        func documentCameraViewController(_ controller:VNDocumentCameraViewController,didFinishWith scan:VNDocumentCameraScan){parent.completed((0..<min(40,scan.pageCount)).map{scan.imageOfPage(at:$0)})}
        func documentCameraViewControllerDidCancel(_ controller:VNDocumentCameraViewController){parent.cancelled()}
        func documentCameraViewController(_ controller:VNDocumentCameraViewController,didFailWithError error:Error){parent.cancelled()}
    }
}
@available(iOS 18.0,*) struct Translation04:View{
    let source:String
    @State private var from="fr"
    @State private var to="en"
    @State private var result=""
    @State private var working=false
    @State private var configuration:TranslationSession.Configuration?
    var body:some View {
        Form{TextField("Langue source (fr, en…)",text:$from);TextField("Langue cible",text:$to)
            Button("Traduire (langues Apple locales)"){working=true;configuration=TranslationSession.Configuration(source:Locale.Language(identifier:from),target:Locale.Language(identifier:to))}.disabled(working)
            Text("Les modèles de langue Apple peuvent nécessiter un téléchargement initial. Le texte est ensuite traduit sur l’appareil. 8 000 caractères maximum.").font(.caption)
            if working{ProgressView()};Text(result).textSelection(.enabled)
        }.translationTask(configuration){session in
            do{try await session.prepareTranslation();let response=try await session.translate(String(source.prefix(8000)));result=response.targetText}
            catch{result=error.localizedDescription};working=false;configuration=nil
        }.navigationTitle("Traduction")
    }
}
