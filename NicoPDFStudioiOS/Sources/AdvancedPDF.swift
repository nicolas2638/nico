import Foundation
import PDFKit
import UIKit
import Vision
import CoreText

enum AdvancedFailure: LocalizedError {
    case rotated, region, textTooLong, noText, password, permission, limit
    var errorDescription:String? {
        switch self {
        case .rotated: return "Tourne la page à 0° avant le remplacement ou le caviardage."
        case .region: return "Zone non valide ou hors page."
        case .textTooLong: return "Le texte ne tient pas dans la zone. Agrandis-la ou réduis la taille."
        case .noText: return "Aucun texte reconnu. Essaie une page plus nette."
        case .password: return "Mot de passe absent ou incorrect."
        case .permission: return "Ce mot de passe ne donne pas les permissions d’édition requises."
        case .limit: return "La reconstruction sécurisée est limitée à 40 pages."
        }
    }
}

@MainActor enum AdvancedPDF {
    static func raster(_ page:PDFPage)throws -> (UIImage,CGSize) {
        let box=page.bounds(for:.cropBox)
        guard box.width.isFinite,box.height.isFinite,box.width>0,box.height>0,box.width<16000,box.height<16000 else{throw StudioFailure.renderFailed}
        let rotation=((page.rotation%360)+360)%360
        let rotated=rotation==90 || rotation==270
        let size=CGSize(width:rotated ? box.height:box.width,height:rotated ? box.width:box.height)
        let scale=min(3,3000/max(size.width,size.height))
        let wanted=CGSize(width:max(1,ceil(size.width*scale)),height:max(1,ceil(size.height*scale)))
        let thumbnail=page.thumbnail(of:wanted,for:.cropBox)
        guard let cg=thumbnail.cgImage,cg.width>0,cg.height>0 else{throw StudioFailure.renderFailed}
        // Force a new opaque RGB raster; no source PDF graph is copied to the output.
        let format=UIGraphicsImageRendererFormat();format.scale=1;format.opaque=true
        let image=UIGraphicsImageRenderer(size:wanted,format:format).image { _ in
            UIColor.white.setFill();UIRectFill(CGRect(origin:.zero,size:wanted))
            thumbnail.draw(in:CGRect(origin:.zero,size:wanted))
        }
        return (image,size)
    }
    static func visualRect(_ area:CGRect,page:PDFPage,size:CGSize)throws->CGRect {
        guard page.rotation%360==0 else{throw AdvancedFailure.rotated}
        let box=page.bounds(for:.cropBox)
        guard let r=PageLogic.clamp(area,box:box),r.width>=2,r.height>=2 else{throw AdvancedFailure.region}
        return CGRect(x:(r.minX-box.minX)*size.width/box.width,y:(box.maxY-r.maxY)*size.height/box.height,width:r.width*size.width/box.width,height:r.height*size.height/box.height)
    }
    static func painted(_ image:UIImage,rect:CGRect,fill:UIColor)->UIImage {
        let format=UIGraphicsImageRendererFormat();format.scale=1;format.opaque=true
        return UIGraphicsImageRenderer(size:image.size,format:format).image { _ in
            UIColor.white.setFill();UIRectFill(CGRect(origin:.zero,size:image.size))
            image.draw(in:CGRect(origin:.zero,size:image.size))
            fill.setFill(); UIRectFill(rect.integral.insetBy(dx:-1,dy:-1))
        }
    }
    // Entirely fresh PDF graph; the redacted pixels are painted before embedding.
    // For replacement a new vector text line is drawn after the original pixels have been removed.
    static func reconstruct(_ source:PDFDocument,index:Int,draft:MarkDraft)throws->PDFDocument {
        guard source.pageCount>0,source.pageCount<=40 else{throw AdvancedFailure.limit}
        guard let target=source.page(at:index) else{throw AdvancedFailure.region}
        let redact=draft.style == .redact
        let nativeBox=target.bounds(for:.cropBox)
        let textFont=draft.font.font(draft.size,bold:draft.bold)
        let attrs:[NSAttributedString.Key:Any]=[.font:textFont,.foregroundColor:draft.color.ui]
        let text=draft.text as NSString
        let rect=try visualRect(draft.rect,page:target,size:nativeBox.size)
        if !redact {
            let needed=text.size(withAttributes:attrs)
            guard !draft.text.contains("\n"),!draft.text.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty,needed.width+3<=rect.width,needed.height<=rect.height else{throw AdvancedFailure.textTooLong}
        }
        let format=UIGraphicsPDFRendererFormat();format.documentInfo=[:]
        let renderer=UIGraphicsPDFRenderer(bounds:CGRect(x:0,y:0,width:595,height:842),format:format)
        var failure:Error?
        let bytes=renderer.pdfData{ context in
            for i in 0..<source.pageCount {
                autoreleasepool {
                    do {
                        guard let page=source.page(at:i) else{throw StudioFailure.renderFailed}
                        let (original,size)=try raster(page)
                        let bounds=CGRect(origin:.zero,size:size)
                        var bitmap=original
                        if i==index {
                            let v=try visualRect(draft.rect,page:page,size:bitmap.size)
                            bitmap=painted(bitmap,rect:v,fill:redact ? .black : draft.background.ui)
                        }
                        context.beginPage(withBounds:bounds,pageInfo:[:]); bitmap.draw(in:bounds)
                        if i==index && !redact {
                            let v=try visualRect(draft.rect,page:page,size:size)
                            let textSize=text.size(withAttributes:attrs)
                            text.draw(at:CGPoint(x:v.minX+1,y:v.midY-textSize.height/2),withAttributes:attrs)
                        }
                    }catch{failure=error}
                }
                if failure != nil{break}
            }
        }
        if let failure{throw failure}
        guard let result=PDFDocument(data:bytes),result.pageCount==source.pageCount else{throw StudioFailure.renderFailed}
        return result
    }
    static func ocr(_ source:PDFDocument,index:Int)throws->(PDFDocument,String) {
        guard let page=source.page(at:index)else{throw AdvancedFailure.region}
        let (image,size)=try raster(page);guard let cg=image.cgImage else{throw StudioFailure.renderFailed}
        let request=VNRecognizeTextRequest();request.recognitionLevel = .accurate
        request.recognitionLanguages=["fr-FR","en-US"];request.usesLanguageCorrection=true
        #if targetEnvironment(simulator)
        request.usesCPUOnly=true
        #endif
        try VNImageRequestHandler(cgImage:cg,orientation:.up).perform([request])
        let lines=(request.results ?? []).compactMap{ observation -> (String,CGRect)? in
            guard let text=observation.topCandidates(1).first?.string,!text.isEmpty else{return nil}
            return (text,observation.boundingBox)
        }
        guard !lines.isEmpty else{throw AdvancedFailure.noText}
        let bounds=CGRect(origin:.zero,size:size)
        let renderer=UIGraphicsPDFRenderer(bounds:bounds)
        let data=renderer.pdfData { context in
            context.beginPage();image.draw(in:bounds)
            let g=context.cgContext
            g.saveGState(); g.translateBy(x:0,y:size.height);g.scaleBy(x:1,y:-1);g.textMatrix = .identity;g.setTextDrawingMode(.invisible)
            for (word,box) in lines {
                let font=UIFont.systemFont(ofSize:max(1,box.height*size.height*0.85))
                let line=CTLineCreateWithAttributedString(NSAttributedString(string:word,attributes:[.font:font]) as CFAttributedString)
                let width=CGFloat(CTLineGetTypographicBounds(line,nil,nil,nil))
                guard width>0 else{continue}
                g.saveGState();g.translateBy(x:box.minX*size.width,y:box.minY*size.height);g.scaleBy(x:box.width*size.width/width,y:1)
                g.textPosition = .zero; CTLineDraw(line,g);g.restoreGState()
            }
            g.restoreGState()
        }
        guard let single=PDFDocument(data:data),single.pageCount==1,let text=single.page(at:0)?.string,!text.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else{throw StudioFailure.renderFailed}
        let out=PDFDocument();var retained:[PDFDocument]=[]
        for i in 0..<source.pageCount{
            if i==index{try PDFAssembly.append(from:single,indices:[0],to:out,retained:&retained)}
            else{try PDFAssembly.append(from:source,indices:[i],to:out,retained:&retained)}
        }
        return (try withExtendedLifetime(retained){try PDFAssembly.stable(out,expected:source.pageCount)},lines.map{$0.0}.joined(separator:"\n"))
    }
    static func unlocked(_ data:Data,password:String?)throws->PDFDocument {
        guard let doc=PDFDocument(data:data) else{throw StudioFailure.unreadable}
        if doc.isLocked {guard let password,doc.unlock(withPassword:password),!doc.isLocked else{throw AdvancedFailure.password}}
        guard doc.pageCount>0 else{throw StudioFailure.unreadable}
        guard doc.allowsCopying,doc.allowsDocumentAssembly,doc.allowsDocumentChanges,doc.allowsCommenting,doc.allowsPrinting else{throw AdvancedFailure.permission}
        return doc
    }
    static func protected(_ document:PDFDocument,password:String)throws->Data {
        guard password.count>=8 else{throw AdvancedFailure.password}
        guard let data=document.dataRepresentation(options:[PDFDocumentWriteOption.userPasswordOption:password as NSString,PDFDocumentWriteOption.ownerPasswordOption:password as NSString]),let verify=PDFDocument(data:data),verify.isLocked,verify.unlock(withPassword:password),verify.pageCount==document.pageCount else{throw StudioFailure.renderFailed}
        return data
    }
}
