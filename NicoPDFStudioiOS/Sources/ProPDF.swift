import Foundation
import PDFKit
import UIKit
import CoreText

enum ProFailure:LocalizedError{
    case empty,table,fit,limit,unsupported
    var errorDescription:String?{
        switch self{case .empty:return "Aucun texte ou fichier utilisable.";case .table:return "Tableau régulier : 1–40 lignes, 1–12 colonnes, séparées par ;.";case .fit:return "Le contenu ne tient pas dans la zone. Agrandis-la ou réduis la taille.";case .limit:return "Limite de traitement atteinte.";case .unsupported:return "Ce contenu PDF ne peut pas être modifié dans ce mode."}
    }
}
struct ProRegion{
    let rect:CGRect
    var text:String=""
    var image:UIImage?=nil
    var table:[[String]]?=nil
    var font:UIFont = .systemFont(ofSize:12)
    var color:UIColor = .black
    var background:UIColor = .white
    var autoFit:Bool=false
}
struct ProMatch:Identifiable{
    let id=UUID()
    let index:Int
    let rect:CGRect
    let text:String
}
struct ProFormField:Identifiable{
    let index:Int
    let annotationIndex:Int
    let name:String
    let value:String
    var id:String{"\(index)-\(annotationIndex)"}
}
@MainActor enum ProPDF{
    static func parseTable(_ text:String)throws->[[String]]{
        let rows=text.split(separator:"\n",omittingEmptySubsequences:false).map{$0.split(separator:";",omittingEmptySubsequences:false).map{String($0).trimmingCharacters(in:.whitespacesAndNewlines)}}
        guard let first=rows.first,!first.isEmpty,rows.count<=40,first.count<=12,rows.allSatisfy({$0.count==first.count}) else{throw ProFailure.table}
        return rows
    }
    static func drawTable(_ rows:[[String]],in r:CGRect,font:UIFont)throws{
        guard let columns=rows.first?.count,columns>0,!rows.isEmpty,rows.allSatisfy({$0.count==columns}) else{throw ProFailure.table}
        let cw=r.width/CGFloat(columns),rh=r.height/CGFloat(rows.count)
        guard rh>=font.lineHeight+4,cw>6 else{throw ProFailure.fit}
        for (i,row) in rows.enumerated(){for (j,value) in row.enumerated(){
            let cell=CGRect(x:r.minX+CGFloat(j)*cw,y:r.minY+CGFloat(i)*rh,width:cw,height:rh)
            let f=i==0 ? UIFont.boldSystemFont(ofSize:font.pointSize):font
            let attrs:[NSAttributedString.Key:Any]=[.font:f,.foregroundColor:UIColor(red:0.08,green:0.14,blue:0.24,alpha:1)]
            let text=value as NSString
            guard text.size(withAttributes:attrs).width+5<=cw else{throw ProFailure.fit}
            (i==0 ? UIColor(red:0.9,green:0.94,blue:0.99,alpha:1):UIColor.white).setFill();UIRectFill(cell)
            UIColor.darkGray.setStroke();UIRectFrame(cell)
            text.draw(at:CGPoint(x:cell.minX+3,y:cell.midY-f.lineHeight/2),withAttributes:attrs)
        }}
    }
    static func drawImage(_ image:UIImage,in rect:CGRect){
        let scale=min(rect.width/image.size.width,rect.height/image.size.height)
        let size=CGSize(width:image.size.width*scale,height:image.size.height*scale)
        image.draw(in:CGRect(x:rect.midX-size.width/2,y:rect.midY-size.height/2,width:size.width,height:size.height))
    }
    static func drawText(_ text:String,in rect:CGRect,font:UIFont,color:UIColor,autoFit:Bool=false)throws{
        guard !text.isEmpty else{return}
        let target=rect.insetBy(dx:1,dy:1)
        guard target.width>2,target.height>2 else{throw ProFailure.fit}
        let value=text as NSString
        var f=font
        if autoFit {
            while f.pointSize>5 {
                let b=value.boundingRect(with:CGSize(width:target.width,height:CGFloat.greatestFiniteMagnitude),options:[.usesLineFragmentOrigin,.usesFontLeading],attributes:[.font:f],context:nil)
                if ceil(b.height)<=target.height+1{break};f=f.withSize(f.pointSize-0.5)
            }
        }
        let attrs:[NSAttributedString.Key:Any]=[.font:f,.foregroundColor:color]
        let bounds=value.boundingRect(with:CGSize(width:target.width,height:CGFloat.greatestFiniteMagnitude),options:[.usesLineFragmentOrigin,.usesFontLeading],attributes:attrs,context:nil)
        guard target.width>2,target.height>2,ceil(bounds.height)<=target.height+1 else{throw ProFailure.fit}
        value.draw(with:target,options:[.usesLineFragmentOrigin,.usesFontLeading],attributes:attrs,context:nil)
    }
    static func newPage(size:CGSize=CGSize(width:595.28,height:841.89),image:UIImage?=nil)throws->PDFDocument{
        let bounds=CGRect(origin:.zero,size:size)
        let data=UIGraphicsPDFRenderer(bounds:bounds).pdfData{ ctx in
            ctx.beginPage();UIColor.white.setFill();UIRectFill(bounds)
            if let image{drawImage(image,in:bounds)}
        }
        guard let doc=PDFDocument(data:data),doc.pageCount==1 else{throw StudioFailure.renderFailed};return doc
    }
    // Reconstruct only affected pages. Redaction remains separate and rebuilds all pages.
    // When not erasing, Core Graphics draws the original PDF page into a fresh PDF context.
    static func composite(_ page:PDFPage,regions:[ProRegion],erase:Bool)throws->PDFDocument{
        guard page.rotation%360==0 else{throw AdvancedFailure.rotated}
        let box=page.bounds(for:.cropBox),size=box.size,bounds=CGRect(origin:.zero,size:size)
        guard !regions.isEmpty,size.width>0,size.height>0,size.width<16000,size.height<16000 else{throw ProFailure.empty}
        let regionRects=try regions.map{try AdvancedPDF.visualRect($0.rect,page:page,size:size)}
        var image:UIImage?
        if erase {
            var (original,_)=try AdvancedPDF.raster(page)
            for region in regions {let visual=try AdvancedPDF.visualRect(region.rect,page:page,size:original.size);original=AdvancedPDF.painted(original,rect:visual,fill:region.background)}
            image=original
        }
        let renderer=UIGraphicsPDFRenderer(bounds:bounds);var failure:Error?
        let data=renderer.pdfData{ context in
            context.beginPage();UIColor.white.setFill();UIRectFill(bounds)
            if let image {image.draw(in:bounds)}
            else if let ref=page.pageRef {
                let g=context.cgContext;g.saveGState();g.translateBy(x:0,y:size.height);g.scaleBy(x:1,y:-1)
                g.concatenate(ref.getDrawingTransform(.cropBox,rect:bounds,rotate:0,preserveAspectRatio:true));g.drawPDFPage(ref);g.restoreGState()
            }else{failure=ProFailure.unsupported;return}
            for (i,region) in regions.enumerated(){
                let r=regionRects[i]
                do{if let table=region.table{try drawTable(table,in:r,font:region.font)}
                    else if let img=region.image{drawImage(img,in:r)}
                    else{try drawText(region.text,in:r,font:region.font,color:region.color,autoFit:region.autoFit)}
                }catch{failure=error;return}
            }
        }
        if let failure{throw failure}
        guard let result=PDFDocument(data:data),result.pageCount==1 else{throw StudioFailure.renderFailed}
        return result
    }
    static func replacePages(_ doc:PDFDocument,replacements:[Int:PDFDocument])throws->PDFDocument{
        let out=PDFDocument();var retained:[PDFDocument]=[]
        for i in 0..<doc.pageCount {
            if let one=replacements[i]{try PDFAssembly.append(from:one,indices:[0],to:out,retained:&retained)}
            else{try PDFAssembly.append(from:doc,indices:[i],to:out,retained:&retained)}
        }
        return try withExtendedLifetime(retained){try PDFAssembly.stable(out,expected:doc.pageCount)}
    }
    static func apply(_ doc:PDFDocument,index:Int,region:ProRegion,erase:Bool)throws->PDFDocument{
        guard let page=doc.page(at:index) else{throw StudioFailure.unsupported}
        return try replacePages(doc,replacements:[index:try composite(page,regions:[region],erase:erase)])
    }
    static func matches(_ document:PDFDocument,query:String)->[ProMatch]{
        guard !query.isEmpty,query.count<=1000 else{return []}
        return document.findString(query,withOptions:[]).compactMap{ s in
            guard s.pages.count==1,let page=s.pages.first,!s.bounds(for:page).isEmpty else{return nil}
            return ProMatch(index:document.index(for:page),rect:s.bounds(for:page),text:s.string ?? query)
        }
    }
    static func replaceAll(_ document:PDFDocument,query:String,replacement:String,indices:[Int]?=nil)throws->(PDFDocument,Int,Int){
        guard !query.isEmpty,!query.contains("\n"),!replacement.contains("\n"),query.count<=500,replacement.count<=500 else{throw ProFailure.empty}
        let found=matches(document,query:query).filter{indices?.contains($0.index) ?? true}
        guard found.count<=200 else{throw ProFailure.limit}
        var groups:[Int:[ProRegion]]=[:];var skipped=0;var count=0
        for m in found{
            guard let page=document.page(at:m.index),page.rotation%360==0,let rect=PageLogic.clamp(m.rect.insetBy(dx:-1,dy:-2),box:page.bounds(for:.cropBox)),rect.height>=7 else{skipped+=1;continue}
            // Single-line replacement; shrink to stay in allocated region, never reflow unrelated text.
            var size=min(36,max(5,rect.height*0.68));var font=UIFont.systemFont(ofSize:size)
            while size>5 && (replacement as NSString).size(withAttributes:[.font:font]).width>rect.width-3{size-=0.5;font=UIFont.systemFont(ofSize:size)}
            if (replacement as NSString).size(withAttributes:[.font:font]).width>rect.width-3 || groups[m.index,default:[]].contains(where:{$0.rect.intersects(rect)}){skipped+=1;continue}
            groups[m.index,default:[]].append(ProRegion(rect:rect,text:replacement,font:font));count+=1
        }
        guard groups.count<=40 else{throw ProFailure.limit}
        if count==0{return (document,0,skipped)}
        var replacements:[Int:PDFDocument]=[:]
        for (index,regions) in groups{if let p=document.page(at:index){replacements[index]=try composite(p,regions:regions,erase:true)}}
        return (try replacePages(document,replacements:replacements),count,skipped)
    }
    static func forms(_ doc:PDFDocument)->[ProFormField]{
        var result:[ProFormField]=[]
        for i in 0..<doc.pageCount{guard let page=doc.page(at:i)else{continue};for (n,ann) in page.annotations.enumerated(){
            if ann.widgetFieldType == .text,!ann.isReadOnly,let name=ann.fieldName{result.append(ProFormField(index:i,annotationIndex:n,name:name,value:ann.widgetStringValue ?? ""))}
        }};return result
    }
}
