import Foundation
import UIKit
import PDFKit

enum AI05Error:LocalizedError {
    case command(String),selection,document,unavailable,reconstruction,stale
    var errorDescription:String? {
        switch self{
        case .command(let s):return s
        case .selection:return "Sélectionne précisément le texte ou trace une zone avant cette action."
        case .document:return "Ouvre d’abord un PDF."
        case .unavailable:return "Cette action exige ton choix dans l’éditeur (fichier, signature ou caméra)."
        case .reconstruction:return "Édition native incompatible. Autorise explicitement la reconstruction si tu acceptes que la page devienne une image."
        case .stale:return "Le document a changé. Prépare à nouveau le plan."
        }
    }
}
enum AIKind05:String {
    case replace,selectionReplace,style,deleteImage,eraseZone,addText,highlight,note,link,rotate,deletePages,duplicate,move,blank,reverse,numbers,ocr,metadata,background,fillForm,spellSelection,spellAll,find,summary,question,compress,extract,export,translate,save,undo,redo,sign,scan,image,table
    var route:Bool{[.translate,.save,.undo,.redo,.sign,.scan,.image,.table].contains(self)}
    var needsZone:Bool{[.selectionReplace,.style,.deleteImage,.eraseZone,.addText,.highlight,.note,.link,.spellSelection].contains(self)}
}
struct AIAction05:Identifiable {
    let id=UUID()
    let kind:AIKind05
    let label:String
    var args:[String:String]=[:]
    subscript(_ key:String)->String{args[key] ?? ""}
}
struct AIExport05:Identifiable{let id=UUID();let name:String;let ext:String;let data:Data}
struct AIResult05{var report:[String]=[];var exports:[AIExport05]=[];var changed=false;var index=0}

enum AIPlanner05 {
    static let colors=["noir":"#000000","blanc":"#ffffff","rouge":"#d22630","bleu":"#2457ce","vert":"#148548","jaune":"#ffdd33","orange":"#f07d17","violet":"#8045bf","gris":"#777777","rose":"#e7599a","marron":"#80532e"]
    static let languages=["anglais":"en","english":"en","francais":"fr","neerlandais":"nl","italien":"it","allemand":"de","espagnol":"es","portugais":"pt"]
    static let quotePattern = #"«([^»]*)»|“([^”]*)”|"([^"]*)""#
    static func norm(_ s:String)->String{s.folding(options:[.diacriticInsensitive,.caseInsensitive],locale:Locale(identifier:"fr")).lowercased().replacingOccurrences(of:"’",with:"'").trimmingCharacters(in:.whitespacesAndNewlines)}
    static func rx(_ pattern:String,_ s:String)->[NSTextCheckingResult]{
        guard let re=try? NSRegularExpression(pattern:pattern,options:[.caseInsensitive])else{return []}
        return re.matches(in:s,range:NSRange(s.startIndex...,in:s))
    }
    static func group(_ s:String,_ m:NSTextCheckingResult,_ i:Int)->String{
        guard m.numberOfRanges>i,m.range(at:i).location != NSNotFound else{return ""}
        return (s as NSString).substring(with:m.range(at:i))
    }
    static func matches(_ s:String,_ pattern:String)->Bool{!rx(pattern,s).isEmpty}
    static func replacing(_ s:String,_ pattern:String,_ value:String)->String{
        guard let re=try? NSRegularExpression(pattern:pattern,options:[.caseInsensitive])else{return s}
        return re.stringByReplacingMatches(in:s,range:NSRange(s.startIndex...,in:s),withTemplate:value)
    }
    static func quoted(_ s:String)->[String]{
        rx(quotePattern,s).map{m in
            for i in 1..<m.numberOfRanges where m.range(at:i).location != NSNotFound{return group(s,m,i)}
            return ""
        }
    }
    static func clean(_ s:String)->String{
        let t=s.trimmingCharacters(in:.whitespacesAndNewlines)
        if let m=rx(quotePattern,t).first,m.range.length==(t as NSString).length{return quoted(t).first ?? ""}
        return t
    }
    static func clauses(_ text:String)throws->[String]{
        let quotes=rx(quotePattern,text)
        let saved=quotes.map{group(text,$0,0)}
        let buffer=NSMutableString(string:text)
        for (i,m) in quotes.enumerated().reversed(){buffer.replaceCharacters(in:m.range,with:"\u{E000}\(i)\u{E001}")}
        let protected=buffer as String
        guard !["«","»","“","”","\""].contains(where:{protected.contains($0)})else{throw AI05Error.command("Ferme les guillemets.")}
        let separators=#"\n+|;|\s+(?:puis|ensuite)\s+|\s+et\s+(?=(?:tourne|pivote|supprime|efface|ajoute|ins[eèé]re|duplique|d[eé]place|inverse|num[eé]rote|compresse|exporte|remplace|recherche|corrige|traduis|enregistre|ocr|nettoie|remplis|change)\b)"#
        let split=replacing(protected,separators,"\u{E002}").components(separatedBy:"\u{E002}")
        return split.compactMap{part in
            var value=part
            for (i,s) in saved.enumerated(){value=value.replacingOccurrences(of:"\u{E000}\(i)\u{E001}",with:s)}
            value=value.trimmingCharacters(in:CharacterSet.whitespacesAndNewlines.union(CharacterSet(charactersIn:".?!")))
            return value.isEmpty ? nil:value
        }
    }
    static func scope(_ s:String,default fallback:String="current")->String{
        let n=norm(replacing(s,quotePattern,""))
        if matches(n,#"\b(toutes les pages|tout le document|partout|globalement)\b"#){return "all"}
        if let m=rx(#"\bpages?\s+(\d+(?:\s*[-–]\s*\d+)?(?:\s*,\s*\d+(?:\s*[-–]\s*\d+)?)*)"#,n).first{return group(n,m,1).replacingOccurrences(of:"–",with:"-")}
        return fallback
    }
    static func tailScope(_ s:String)->String{
        replacing(s,#"\s+(?:sur|dans|à|a)\s+(?:la\s+)?page\s+\d+\s*$|\s+(?:dans tout le document|sur toutes les pages|partout|globalement)\s*$"#,"").trimmingCharacters(in:.whitespacesAndNewlines)
    }
    static func a(_ kind:AIKind05,_ label:String,_ args:[String:String]=[:])->AIAction05{AIAction05(kind:kind,label:label,args:args)}
    static func parse(_ raw:String)throws->AIAction05 {
        var s=replacing(raw,#"^(?:s[’']il te pla[iî]t|stp|peux-tu|tu peux|pourrais-tu|merci de)\s+"#,"")
        s=replacing(s,#"\s+(?:stp|s[’']il te pla[iî]t)$"#,"").trimmingCharacters(in:.whitespacesAndNewlines)
        let n=norm(s),q=quoted(s),target=scope(s)
        if matches(n,#"^(remplace|remplacer|change|changer|modifie|modifier)\b"#){
            if q.count==2,!q[0].isEmpty{return a(.replace,"Remplacer «\(q[0])» par «\(q[1])» (\(scope(s,default:"all")))",["old":q[0],"new":q[1],"target":scope(s,default:"all")])}
            if !matches(n,#"\b(couleur|taille|police)\b"#),let m=rx(#"^(?:remplace(?:r)?|change(?:r)?|modifie(?:r)?)\s+(.+?)\s+(?:par|en|avec)\s+(.*)$"#,s).first {
                var old=clean(group(s,m,1));let new=clean(tailScope(group(s,m,2)))
                if ["ce chiffre","ce nombre","ce mot","ce texte","cette lettre","la selection","le texte selectionne","la zone selectionnee"].contains(norm(old)){return a(.selectionReplace,"Remplacer le texte sélectionné par «\(new)»",["new":new])}
                old=replacing(old,#"^(?:toutes les occurrences de\s+|le (?:mot|texte|chiffre|nombre)\s+|la lettre\s+)"#,"")
                if !old.isEmpty{return a(.replace,"Remplacer «\(old)» par «\(new)» (\(scope(s,default:"all")))",["old":old,"new":new,"target":scope(s,default:"all")])}
            }
        }
        if matches(n,#"\b(couleur|taille|police|mets?|mettre|agrandis|reduis|style)\b"#),!matches(n,#"\b(fond|arriere-plan|compression|page vierge)\b"#){
            var args:[String:String]=[:]
            if let m=rx(#"#[0-9a-f]{6}\b"#,n).first{args["color"]=group(n,m,0)}
            else{for (k,v) in colors where matches(n,"\\b"+k+"\\b"){args["color"]=v;break}}
            if let m=rx(#"(?:taille(?:\s+(?:de|a|en))?\s*|\b)(\d+(?:[.,]\d+)?)\s*(?:pt|points?)\b"#,n).first ?? rx(#"taille\s+(?:a\s+|de\s+)?(\d+(?:[.,]\d+)?)\b"#,n).first {
                let v=group(n,m,1).replacingOccurrences(of:",",with:".")
                guard let size=Double(v),size>=4,size<=100 else{throw AI05Error.command("Taille de texte : 4 à 100 pt.")}
                args["size"]=v
            }
            if matches(n,#"\bgras\b"#){args["bold"]="1"}
            if matches(n,#"\bitalique\b"#){args["italic"]="1"}
            if matches(n,#"\b(helvetica|times|courier|monospace|serif)\b"#){args["font"]=matches(n,#"\b(courier|monospace)\b"#) ? "mono":matches(n,#"\b(times|serif)\b"#) ? "serif":"system"}
            if !args.isEmpty{return a(.style,"Modifier style du texte sélectionné : "+args.sorted(by:{$0.key<$1.key}).map{"\($0.key)=\($0.value)"}.joined(separator:", "),args)}
        }
        if matches(n,#"^(tourne|tourner|pivote|rotation)\b"#){
            let m=rx(#"(-?\d+)\s*(?:°|degres?)"#,n).first
            let angle=m.flatMap{Int(group(n,$0,1))} ?? (n.contains("gauche") ? -90:90)
            guard angle != 0,angle%90==0 else{throw AI05Error.command("Rotation en multiples de 90°.")}
            return a(.rotate,"Tourner \(target) de \(angle)°",["target":target,"angle":String(angle)])
        }
        if matches(n,#"^(supprime|supprimer|efface|enleve|retire)\b"#){
            if n.contains("image"){return a(.deleteImage,"Effacer l’image dans la zone (reconstruction de page)")}
            if n.contains("zone"){return a(.eraseZone,"Effacer la zone (reconstruction de page, pas caviardage)")}
            if n.contains("page"){return a(.deletePages,"Supprimer \(target)",["target":target])}
            if q.count==1{return a(.replace,"Supprimer «\(q[0])»",["old":q[0],"new":"","target":scope(s,default:"all")])}
        }
        if matches(n,#"^(duplique|dupliquer|copie)\b"#),n.contains("page"){return a(.duplicate,"Dupliquer \(target)",["target":target])}
        if matches(n,#"^(deplace|deplacer)\b"#),let m=rx(#"page\s+(\d+)\s+(?:en\s+position|vers\s+la\s+page|a\s+la\s+position|vers)\s+(\d+)"#,n).first{
            let from=group(n,m,1),to=group(n,m,2);return a(.move,"Déplacer page \(from) vers position \(to)",["source":from,"dest":to])
        }
        if matches(n,#"^(inverse|inverser)\b"#),n.contains("page"){return a(.reverse,"Inverser l’ordre des pages")}
        if matches(n,#"^(ajoute|ajouter|insere|inserer|cree|creer)\b"#){
            if n.contains("page vierge") || n.contains("page blanche"){return a(.blank,"Insérer page vierge après \(target)",["target":target])}
            if n.contains("image"),q.isEmpty{return a(.image,"Choisir une image puis l’insérer")}
            if n.contains("tableau"),q.isEmpty{return a(.table,"Ouvrir l’éditeur de tableau")}
            if n.contains("lien"){
                let url=q.first ?? rx(#"https?://\S+"#,s).first.map{group(s,$0,0)} ?? ""
                if matches(url,#"^https?://[^\s]+$"#){return a(.link,"Ajouter lien \(url)",["url":url])}
            }
            if q.count==1{return a(.addText,"Ajouter «\(q[0])»",["text":q[0]])}
        }
        if matches(n,#"^(surligne|surligner)\b"#){return a(.highlight,"Surligner la zone")}
        if matches(n,#"^(note|annote|annoter)\b"#),q.count==1{return a(.note,"Ajouter note «\(q[0])»",["text":q[0]])}
        if matches(n,#"^(numerote|numeroter|ajoute les numeros|numero les pages)\b"#){return a(.numbers,"Numéroter les pages")}
        if matches(n,#"\b(ocr|reconnais le texte|reconnaitre le texte)\b"#){return a(.ocr,"OCR de \(target)",["target":target])}
        if matches(n,#"\b(metadonnees|attributs du document)\b"#),matches(n,"nettoie|supprime|efface|retire"){return a(.metadata,"Nettoyer attributs document")}
        if matches(n,#"\b(fond|arriere-plan)\b"#){
            for (k,v) in colors where matches(n,"\\b"+k+"\\b"){return a(.background,"Ajouter fond \(k)",["color":v,"target":target])}
            throw AI05Error.command("Indique la couleur de fond.")
        }
        if matches(n,#"^(remplis|remplir)\b"#),q.count==2{return a(.fillForm,"Champ «\(q[0])» → «\(q[1])»",["name":q[0],"value":q[1]])}
        if matches(n,#"\b(corrige|corriger|orthographe|fautes)\b"#){
            let lang=n.contains("anglais") ? "en_US":"fr_FR"
            if matches(n,#"\b(tout|toutes|document|partout)\b"#){return a(.spellAll,"Corriger les mots compatibles (propositions à vérifier)",["language":lang])}
            return a(.spellSelection,"Corriger le texte sélectionné",["language":lang])
        }
        if matches(n,#"^(cherche|recherche|trouve)\b"#){
            let value=q.first ?? replacing(s,#"^(cherche|recherche|trouve)\s+"#,"")
            if !value.isEmpty{return a(.find,"Rechercher «\(value)»",["query":value])}
        }
        if matches(n,#"\b(resume|resumer|synthese|informations importantes)\b"#){return a(.summary,"Résumé local par extraits")}
        if matches(n,#"^(question|reponds|repondre|que |quel|quelle|combien|pourquoi|comment|qui )"#){return a(.question,"Rechercher les passages répondant à la question",["query":s])}
        if matches(n,#"^(traduis|traduire|traduction)\b"#){
            for (name,code) in languages where matches(n,"\\b"+name+"\\b"){return a(.translate,"Traduire vers \(name) dans une nouvelle copie de texte PDF",["language":name,"code":code])}
            throw AI05Error.command("Indique la langue cible, par exemple traduis en anglais.")
        }
        if matches(n,#"^(compresse|compresser|compression)\b"#){
            let q=matches(n,"fort|petit|minimum|maximal") ? "3":n.contains("haute") ? "1":n.contains("standard") ? "2":"0"
            return a(.compress,q=="0" ? "Réenregistrer une copie PDF (sans rasterisation)":"Exporter une copie PDF compressée en images",["quality":q])
        }
        if matches(n,#"^(export|exporte|exporter|convertis|convertir|conversion)\b"#){
            let types:[([String],String)]=[(["word","docx"],"docx"),(["excel","xlsx"],"xlsx"),(["powerpoint","pptx"],"pptx"),(["jpeg","jpg"],"jpg"),(["png"],"png"),(["texte","txt"],"txt"),(["pdf"],"pdf")]
            for (keys,ext) in types where keys.contains(where:{matches(n,"\\b"+$0+"\\b")}){return a(.export,"Exporter copie \(ext.uppercased())",["ext":ext])}
        }
        if matches(n,#"^(extrais|extraire)\b"#),n.contains("page"){return a(.extract,"Extraire \(target)",["target":target])}
        if matches(n,#"^(enregistre|enregistrer|sauvegarde)\b"#){return a(.save,"Enregistrer une nouvelle copie PDF")}
        if matches(n,#"^(annule|annuler)\b"#){return a(.undo,"Annuler la dernière modification")}
        if matches(n,#"^(retablis|retablir)\b"#){return a(.redo,"Rétablir la dernière modification")}
        if matches(n,#"^(signe|signer|signature)\b"#){return a(.sign,"Ouvrir la signature (geste ou certificat sous ton contrôle)",["certificate":n.contains("certificat") || n.contains("numerique") ? "1":"0"])}
        if matches(n,#"^(scan|scanne|scanner)\b"#){return a(.scan,"Ouvrir le scanner caméra")}
        if n.contains("caviard"){throw AI05Error.command("Le caviardage irréversible reste dans l’éditeur de zone et demande ta confirmation.")}
        throw AI05Error.command("Commande non reconnue : «\(raw)». Essaie « Remplace \"ancien\" par \"nouveau\" » ou « Tourne la page 2 à gauche ».")
    }
    static func plan(_ text:String)throws->[AIAction05]{
        guard !text.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else{throw AI05Error.command("Écris une commande.")}
        guard text.count<=16000 else{throw AI05Error.command("Commande trop longue pour une seule analyse. Sépare-la en plusieurs demandes.")}
        let actions=try clauses(text).map{try parse($0)}
        guard !actions.isEmpty else{throw AI05Error.command("Aucune commande.")}
        guard actions.count==1 || !actions.contains(where:{$0.kind.route})else{throw AI05Error.command("Une action interactive ou une annulation doit rester seule.")}
        return actions
    }
}

@MainActor enum AIExecutor05 {
    static func scope(_ target:String,count:Int,index:Int)throws->[Int]{
        if target=="all"{return Array(0..<count)}
        if target=="current"{guard (0..<count).contains(index) else{throw StudioFailure.invalidRange};return [index]}
        guard let indices=PageLogic.parse(target,count:count)else{throw StudioFailure.invalidRange}
        return indices
    }
    static func color(_ hex:String)->UIColor {
        let v=UInt32(hex.dropFirst(),radix:16) ?? 0
        return UIColor(red:CGFloat((v>>16)&255)/255,green:CGFloat((v>>8)&255)/255,blue:CGFloat(v&255)/255,alpha:1)
    }
    static func selected(_ page:PDFPage,rect:CGRect)throws->String{
        guard let text=page.selection(for:rect)?.string,!text.isEmpty else{throw AI05Error.selection}
        return text
    }
    static func spell(_ text:String,language:String)->[String:String]{
        let checker=UITextChecker(),ns=text as NSString
        var position=0,proposals:[String:String]=[:],scans=0
        while position<ns.length,proposals.count<100,scans<1000 {
            let r=checker.rangeOfMisspelledWord(in:text,range:NSRange(location:position,length:ns.length-position),startingAt:position,wrap:false,language:language)
            if r.location==NSNotFound || r.length==0{break}
            let word=ns.substring(with:r)
            if word.count>=3,let guess=checker.guesses(forWordRange:r,in:text,language:language)?.first,guess != word{proposals[word]=guess}
            position=r.location+r.length;scans+=1
        }
        return proposals
    }
    static func execute(_ store:StudioStore,actions:[AIAction05],index:Int,selection:PageSelection?,region:CGRect?,allowReconstruction:Bool,fixes:[String:String]=[:])throws->AIResult05{
        let expected=store.revision,work=try store.aiStage05()
        var result=AIResult05(index:index)
        var zone=region ?? (selection?.index==index ? selection?.rect:nil)
        var selectedText=region==nil && selection?.index==index ? selection?.text:nil
        func clearZone(){zone=nil;selectedText=nil}
        func requirePage()throws->PDFPage{
            guard let page=work.document?.page(at:result.index)else{throw AI05Error.document};return page
        }
        func requireZone()throws->(PDFPage,CGRect){
            let page=try requirePage()
            guard page.rotation%360==0,let zone,let r=PageLogic.clamp(zone,box:page.bounds(for:.cropBox)),r.width>=1,r.height>=1 else{throw AI05Error.selection}
            return(page,r)
        }
        func requireReconstruction()throws{if !allowReconstruction{throw AI05Error.reconstruction}}
        func replacement(_ old:String,_ new:String,_ indices:[Int])throws->String{
            guard let doc=work.document else{throw AI05Error.document}
            let matches=work.matches(old).filter{indices.contains($0.index)}
            guard !matches.isEmpty else{throw AI05Error.command("Texte introuvable dans les pages choisies : "+old)}
            if matches.count==1 {
                do{try work.nativeReplace(index:matches[0].index,old:old,new:new);return "1 remplacement natif (page \(matches[0].index+1))"}
                catch{if !allowReconstruction{throw AI05Error.reconstruction}}
            }
            try requireReconstruction()
            let (changed,n,skipped)=try ProPDF.replaceAll(doc,query:old,replacement:new,indices:indices)
            guard n>0,skipped==0 else{throw AI05Error.command("Remplacement impossible pour toutes les occurrences. Aucune modification du document.")}
            work.aiInstall05(changed);return "\(n) remplacement(s), pages reconstruites"
        }
        func export(_ ext:String,_ data:Data,_ suffix:String){result.exports.append(AIExport05(name:work.title+"-"+suffix,ext:ext,data:data))}
        for action in actions{
            guard !action.kind.route else{throw AI05Error.unavailable}
            if work.document==nil && action.kind != .blank{throw AI05Error.document}
            let target=action["target"].isEmpty ? "current":action["target"]
            let indices=work.document==nil ? []:try scope(target,count:work.pageCount,index:result.index)
            switch action.kind{
            case .replace:
                result.report.append(try replacement(action["old"],action["new"],indices));clearZone()
            case .selectionReplace,.spellSelection,.style:
                let (page,rect)=try requireZone()
                let old=try selectedText ?? selected(page,rect:rect)
                let new=action.kind == .spellSelection ? Studio04.correct(old,language:action["language"]):action.kind == .style ? old:action["new"]
                if action.kind == .spellSelection && old==new{result.report.append("Aucune correction proposée.");continue}
                var native=false
                if action.kind != .style,work.matches(old).filter({$0.index==result.index}).count==1{
                    do{try work.nativeReplace(index:result.index,old:old,new:new);native=true}catch{}
                }
                if native{result.report.append("Modification native de la sélection.")}
                else{
                    try requireReconstruction()
                    let original=page.selection(for:rect)?.attributedString
                    let attrs=original.flatMap{$0.length>0 ? $0.attributes(at:0,effectiveRange:nil):nil} ?? [:]
                    let originalFont=attrs[.font] as? UIFont
                    let size=Double(action["size"]).map{CGFloat($0)} ?? originalFont?.pointSize ?? max(5,rect.height*0.68)
                    let font:FontChoice=action["font"]=="mono" ? .mono:action["font"]=="serif" ? .serif:.system
                    let changedFont=(!action["font"].isEmpty || !action["bold"].isEmpty || !action["italic"].isEmpty) ? font.font(size,bold:action["bold"]=="1",italic:action["italic"]=="1"):(originalFont?.withSize(size) ?? font.font(size,bold:false))
                    let c=action["color"].isEmpty ? (attrs[.foregroundColor] as? UIColor ?? .black):color(action["color"])
                    guard let r=PageLogic.clamp(rect.insetBy(dx:-1,dy:-2),box:page.bounds(for:.cropBox))else{throw AI05Error.selection}
                    try work.applyRegion(index:result.index,region:ProRegion(rect:r,text:new,font:changedFont,color:c,autoFit:action["size"].isEmpty),erase:true)
                    result.report.append("Sélection modifiée par reconstruction de la page.")
                };clearZone()
            case .deleteImage,.eraseZone:
                try requireReconstruction()
                let (_,r)=try requireZone();try work.applyRegion(index:result.index,region:ProRegion(rect:r),erase:true);clearZone()
                result.report.append("Zone effacée : page reconstruite. Ce n’est pas un caviardage sécurisé.")
            case .addText,.highlight,.note,.link:
                let (_,r)=try requireZone()
                if action.kind == .link{guard let url=URL(string:action["url"])else{throw StudioFailure.unsupported};try work.link(index:result.index,rect:r,url:url)}
                else{
                    var mark=MarkDraft();mark.rect=r;mark.text=action["text"];mark.style=action.kind == .addText ? .text:action.kind == .note ? .note:.highlight
                    if action.kind == .highlight{mark.color = .yellow}
                    try work.addMark(mark,index:result.index)
                };result.report.append(action.label)
            case .rotate:
                let a=Int(action["angle"]) ?? 90
                for i in indices{for _ in 0..<((a%360+360)%360/90){work.rotate(i)}};clearZone();result.report.append(action.label)
            case .deletePages:
                guard indices.count<work.pageCount else{throw AI05Error.command("Garde au moins une page.")}
                for i in indices.sorted(by:>){try work.remove(i)}
                result.index=min(result.index,work.pageCount-1);clearZone();result.report.append(action.label)
            case .duplicate:
                for i in indices.sorted(by:>){try work.duplicate(i)};clearZone();result.report.append(action.label)
            case .move:
                guard let a=Int(action["source"]),let b=Int(action["dest"]),(1...work.pageCount).contains(a),(1...work.pageCount).contains(b)else{throw StudioFailure.invalidRange}
                try work.move(a-1,to:b-1);result.index=b-1;clearZone();result.report.append(action.label)
            case .blank:
                if indices.isEmpty{try work.blank();result.index=0}
                else{for i in indices.sorted(by:>){try work.blank(at:i+1)}}
                clearZone();result.report.append(action.label)
            case .reverse:try work.reverse05();clearZone();result.report.append(action.label)
            case .numbers:try work.numbers();result.report.append(action.label)
            case .ocr:
                guard indices.count<=40 else{throw ProFailure.limit}
                var n=0
                for i in indices {
                    if !(work.document?.page(at:i)?.string ?? "").trimmingCharacters(in:.whitespacesAndNewlines).isEmpty{continue}
                    _ = try work.recognize(i);n+=1
                };clearZone();result.report.append("OCR : \(n) page(s) traitée(s); pages avec texte ignorées.")
            case .metadata:try work.clean04();result.report.append(action.label)
            case .background:
                guard indices.count<=40 else{throw ProFailure.limit}
                for i in indices{try work.background04(index:i,color:color(action["color"]))}
                clearZone();result.report.append(action.label)
            case .fillForm:
                let fields=work.formFields.filter{$0.name==action["name"]}
                guard fields.count==1 else{throw AI05Error.command("Champ introuvable ou nom ambigu.")}
                try work.fillForm(fields[0],value:action["value"]);result.report.append(action.label)
            case .spellAll:
                guard !fixes.isEmpty else{result.report.append("Aucune proposition approuvée.");continue}
                var done=0,skipped=0
                for (word,guess) in fixes.sorted(by:{$0.key<$1.key}){
                    let found=work.matches(word)
                    guard found.count==1,let m=found.first,let p=work.document?.page(at:m.index),let source=p.string else{skipped+=1;continue}
                    let escaped=NSRegularExpression.escapedPattern(for:word)
                    guard AIPlanner05.rx("(?<![\\p{L}\\p{N}])"+escaped+"(?![\\p{L}\\p{N}])",source).count==1 else{skipped+=1;continue}
                    do{try work.nativeReplace(index:m.index,old:word,new:guess);done+=1}catch{skipped+=1}
                }
                clearZone();result.report.append("Correction : \(done) mot(s) modifiés nativement, \(skipped) incompatibles ou ambigus. Les autres restent inchangés.")
            case .find:
                let found=work.matches(action["query"])
                result.report.append("Recherche : \(found.count) occurrence(s)"+(found.isEmpty ? "":", pages "+Array(Set(found.map{$0.index+1})).sorted().map{String($0)}.joined(separator:", ")))
                if let first=found.first{result.index=first.index;clearZone()}
            case .summary,.question:
                let content=work.document?.string ?? ""
                guard !content.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty else{throw AI05Error.command("Aucun texte : lance d’abord l’OCR.")}
                result.report.append(Studio04.extract(content,query:action.kind == .question ? action["query"]:"",limit:8))
            case .compress:
                guard let doc=work.document else{throw AI05Error.document}
                export("pdf",try Studio04.compress(doc,quality:Int(action["quality"]) ?? 0),"compresse");result.report.append(action.label)
            case .extract:export("pdf",try work.extracted(indices),"extrait");result.report.append(action.label)
            case .export:
                guard let doc=work.document else{throw AI05Error.document};let ext=action["ext"]
                switch ext{
                case "pdf":export(ext,try work.normalExport(),"copie")
                case "txt":export(ext,work.textExport(),"texte")
                case "jpg":export(ext,try Studio04.jpeg(try requirePage()),"page-\(result.index+1)")
                case "png":export(ext,try work.pngExport(index:result.index),"page-\(result.index+1)")
                case "docx","xlsx","pptx":export(ext,try Office04.export(doc,kind:ext),"conversion")
                default:throw StudioFailure.unsupported
                };result.report.append(action.label)
            default:throw AI05Error.unavailable
            }
        }
        if work.revision>0{try store.aiCommit05(work,expected:expected);result.changed=true}
        return result
    }
}
