import Foundation
import SwiftUI
import PDFKit
import UIKit
import UniformTypeIdentifiers
import VisionKit

struct Export04:FileDocument {
    static var readableContentTypes:[UTType]{[.data,.pdf,.jpeg,.zip,.plainText]+["docx","xlsx","pptx"].compactMap{UTType(filenameExtension:$0)}}
    var data=Data()
    init(data:Data=Data()){self.data=data}
    init(configuration:ReadConfiguration)throws{data=configuration.file.regularFileContents ?? Data()}
    func fileWrapper(configuration:WriteConfiguration)throws->FileWrapper{FileWrapper(regularFileWithContents:data)}
}
enum Incoming04:Equatable {case office,compare,scan,batch,certificate,folder}
struct Panel04:View{
    @Environment(\.dismiss) private var dismiss
    @EnvironmentObject private var store:StudioStore
    let index:Int
    let selection:PageSelection?
    var scannerInitially=false
    @State private var old=""
    @State private var replacement=""
    @State private var report=""
    @State private var query=""
    @State private var table=""
    @State private var password=""
    @State private var color=Color.white
    @State private var sourceX:CGFloat=0.15
    @State private var sourceY:CGFloat=0.2
    @State private var sourceW:CGFloat=0.35
    @State private var sourceH:CGFloat=0.2
    @State private var destX:CGFloat=0.5
    @State private var destY:CGFloat=0.55
    @State private var destW:CGFloat=0.35
    @State private var destH:CGFloat=0.2
    @State private var quality=0
    @State private var mode:Incoming04 = .office
    @State private var importer=false
    @State private var exporter=false
    @State private var scanner=false
    @State private var translation=false
    @State private var export=Export04()
    @State private var exportType=UTType.data
    @State private var exportName="NicoPDF"
    @State private var p12:Data?
    @State private var recovery:[URL]=[]
    @State private var trashed:[URL]=[]
    @State private var confirmation=false
    @State private var clearConfirmation=false
    @State private var error:String?
    @State private var autoChoice=false
    private var page:PDFPage?{store.document?.page(at:min(index,max(0,store.pageCount-1)))}
    private var current:Int{min(index,max(0,store.pageCount-1))}
    private var region:CGRect?{
        guard let p=page else{return nil}
        if let s=selection,s.index==current{return s.rect}
        return PageLogic.cropRect(CGRect(x:sourceX,y:sourceY,width:min(sourceW,1-sourceX),height:min(sourceH,1-sourceY)),box:p.bounds(for:.cropBox))
    }
    private var importTypes:[UTType]{
        switch mode{
        case .office:return ["docx","xlsx","pptx"].compactMap{UTType(filenameExtension:$0)}
        case .compare,.batch:return [.pdf]
        case .scan:return [.image]
        case .certificate:return ["p12","pfx"].compactMap{UTType(filenameExtension:$0)}+[.data]
        case .folder:return [.folder]
        }
    }
    var body:some View {
        Form{
            scannerSection
            if store.document != nil {
                nativeSection
                regionSection
                conversionSection
                toolsSection
                assistantSection
                certificateSection
            }
            recoverySection
            if !report.isEmpty{Section("Résultat"){Text(report).textSelection(.enabled);Button("Exporter le résultat TXT"){prepare(Data(report.utf8),kind:"txt")}}}
        }
        .navigationTitle("Outils 0.4")
        .toolbar{ToolbarItem(placement:.confirmationAction){Button("Terminé"){dismiss()}}}
        .onAppear{
            old=selection?.text ?? "";replacement=old;refreshRecovery()
            if scannerInitially{if VNDocumentCameraViewController.isSupported{scanner=true}else{choose(.scan)}}
        }
        .fileImporter(isPresented:$importer,allowedContentTypes:importTypes,allowsMultipleSelection:mode == .batch){result in perform{try handle(result.get())}}
        .fileExporter(isPresented:$exporter,document:export,contentType:exportType,defaultFilename:exportName){result in if case .failure(let e)=result{error=e.localizedDescription}else{report="Copie exportée."}}
        .fullScreenCover(isPresented:$scanner){Camera04(completed:{images in
            scanner=false;perform{for image in images{try store.blank(image:image)};report="\(images.count) pages scannées."}
        },cancelled:{scanner=false})}
        .sheet(isPresented:$translation){NavigationStack{if #available(iOS 18.0,*){Translation04(source:store.document?.string ?? "")}else{Text("Traduction Apple disponible à partir d’iOS 18.")}}}
        .confirmationDialog("Activer la sauvegarde automatique ?",isPresented:$autoChoice,titleVisibility:.visible){Button("Activer"){store.autoBackup=true;perform{try store.backup04();refreshRecovery()}};Button("Annuler",role:.cancel){}}message:{Text("Jusqu’à 5 copies locales protégées par le système; elles ne sont pas chiffrées par mot de passe PDF. Les anciennes copies persistent même après caviardage.")}
        .confirmationDialog("Restaurer le document ?",isPresented:$confirmation,titleVisibility:.visible){Button("Restaurer"){perform{if let selectedRecovery,let doc=PDFDocument(url:selectedRecovery){try store.replaceDocument04(doc,name:"Copie récupérée");report="Instantané restauré."}}};Button("Annuler",role:.cancel){}}
        .confirmationDialog("Effacer instantanés et corbeille ?",isPresented:$clearConfirmation,titleVisibility:.visible){Button("Effacer",role:.destructive){Recovery04.clear();refreshRecovery()};Button("Annuler",role:.cancel){}}
        .alert("Nico PDF Studio",isPresented:Binding(get:{error != nil},set:{if !$0{error=nil}})){Button("OK"){error=nil}}message:{Text(error ?? "")}
    }
    @State private var selectedRecovery:URL?
    private var scannerSection:some View{
        Section("Scanner et importer"){
            Button("Scanner un document avec la caméra"){if VNDocumentCameraViewController.isSupported{scanner=true}else{error="Scanner caméra non disponible ici. Utilise une photo."}}
            Button("Corriger une photo et créer une page"){choose(.scan)}
            Button("Importer Word, Excel ou PowerPoint"){choose(.office)}
            Text("Scanner caméra : contours/perspective automatiques avec VisionKit; photo : estimation du rectangle et atténuation des ombres. Import Office simplifié, pas la mise en page complète.").font(.caption).foregroundStyle(.secondary)
        }
    }
    private var nativeSection:some View{
        Section("Édition native (PDF compatibles)"){
            TextField("Texte original unique",text:$old);TextField("Nouveau texte",text:$replacement)
            Button("Modifier le flux de texte natif"){perform{try store.nativeReplace(index:current,old:old,new:replacement);report="Texte natif modifié et vérifié. Les autres pages restent intactes."}}.disabled(old.isEmpty)
            Button("Détecter police et couleur"){if let p=page,let r=region{report=Studio04.font(p,rect:r)}}
            Button("Proposer correction orthographique FR"){replacement=Studio04.correct(old,language:"fr_FR");report="Vérifie la proposition avant application."}.disabled(old.isEmpty)
            Button("Proposer correction orthographique EN"){replacement=Studio04.correct(old,language:"en_US");report="Vérifie la proposition avant application."}.disabled(old.isEmpty)
            Text("Édition réelle uniquement pour chaînes latines simples, uniques, PDF classiques non chiffrés. Pas de police complexe ni texte scanné. En cas de refus, utilise l’éditeur de zone. Ce n’est pas le caviardage.").font(.caption).foregroundStyle(.secondary)
        }
    }
    private var regionSection:some View{
        Section("Zones et tableaux"){
            if let p=page{
                Image(uiImage:p.thumbnail(of:CGSize(width:650,height:850),for:.cropBox)).resizable().scaledToFit().frame(maxHeight:200)
                if selection==nil {
                    slider("Source X",$sourceX);slider("Source Y",$sourceY);slider("Source L",$sourceW);slider("Source H",$sourceH)
                }else{Text("Source : sélection du PDF").font(.caption)}
                Button("Pipette (centre de zone)"){perform{guard let r=region else{throw AdvancedFailure.region};let picked=try Studio04.color(p,at:CGPoint(x:r.midX,y:r.midY));store.pipette=picked;color=Color(uiColor:picked);report="Couleur mémorisée pour le prochain éditeur de texte."}}
                ColorPicker("Arrière-plan",selection:$color,supportsOpacity:false)
                Button("Ajouter un fond sous la page"){perform{try store.background04(index:current,color:UIColor(color));report="Fond ajouté sous le PDF (masqué si fond d’origine opaque)."}}
                Button("Détecter les cellules"){perform{table=try Studio04.tableText(p,rect:region);report="Vérifie les cellules détectées."}}
                TextEditor(text:$table).frame(minHeight:90).font(.system(.body,design:.monospaced))
                Button("Reconstruire le tableau dans la zone"){perform{guard let r=region else{throw AdvancedFailure.region};let cells=try ProPDF.parseTable(table.trimmingCharacters(in:.whitespacesAndNewlines));try store.applyRegion(index:current,region:ProRegion(rect:r,table:cells,font:.systemFont(ofSize:10)),erase:true);report="Tableau reconstruit."}}.disabled(table.isEmpty)
                slider("Destination X",$destX);slider("Destination Y",$destY);slider("Destination L",$destW);slider("Destination H",$destH)
                Button("Déplacer / redimensionner la zone"){perform{guard let src=region,let dst=PageLogic.cropRect(CGRect(x:destX,y:destY,width:min(destW,1-destX),height:min(destH,1-destY)),box:p.bounds(for:.cropBox))else{throw AdvancedFailure.region};try store.move04(index:current,source:src,destination:dst);report="Zone déplacée."}}
                Text("Le déplacement et le remplacement de tableau reconstruisent uniquement la page (image + nouveau contenu). Ils peuvent supprimer les éléments interactifs et le texte de cette page. Annuler est disponible.").font(.caption).foregroundStyle(.orange)
            }
        }
    }
    private var conversionSection:some View{
        Section("Conversions"){
            Button("Exporter Word (.docx)"){office("docx")}
            Button("Exporter Excel (.xlsx)"){office("xlsx")}
            Button("Exporter PowerPoint (.pptx)"){office("pptx")}
            Button("Exporter cette page JPEG"){perform{guard let page else{throw StudioFailure.empty};prepare(try Studio04.jpeg(page),kind:"jpg")}}
            Picker("Compression",selection:$quality){Text("PDF réenregistré").tag(0);Text("Haute qualité (image)").tag(1);Text("Standard (image)").tag(2);Text("Petite taille (image)").tag(3)}
            Button("Exporter copie compressée"){perform{guard let doc=store.document else{throw StudioFailure.empty};prepare(try Studio04.compress(doc,quality:quality),kind:"pdf")}}
            Text("Word : texte éditable simplifié; Excel : cellules estimées; PowerPoint : image par page. OCR préalable pour les scans. La compression image perd texte, liens et formulaires; la taille finale peut ne pas diminuer.").font(.caption).foregroundStyle(.secondary)
        }
    }
    private var toolsSection:some View{
        Section("Document"){
            Button("OCR des pages sans texte (max. 40)"){perform{let (n,text)=try store.ocrAll04();report="\(n) pages reconnues.\n"+text}}
            Button("Comparer avec un autre PDF"){choose(.compare)}
            Button("Nettoyer attributs document"){perform{try store.clean04();report="Attributs principaux nettoyés. Les métadonnées cachées, pièces jointes et texte visible nécessitent d’autres contrôles."}}
            Button("Compresser un lot de PDF"){choose(.batch)}
            Button("Imprimer avec AirPrint"){perform{let data=try store.normalExport();let ctrl=UIPrintInteractionController.shared;ctrl.printingItem=data;ctrl.present(animated:true,completionHandler:nil)}}
        }
    }
    private var assistantSection:some View{
        Section("Assistant local"){
            TextField("Question ou mots-clés",text:$query)
            Button("Résumé par extraits"){report=Studio04.extract(store.document?.string ?? "")}
            Button("Répondre par passages correspondants"){report=Studio04.extract(store.document?.string ?? "",query:query)}.disabled(query.isEmpty)
            Button("Informations importantes"){report=Studio04.extract(store.document?.string ?? "",limit:8)}
            if #available(iOS 18.0,*){Button("Traduire (Apple sur appareil)"){translation=true}}
            Text("Résumé et questions par sélection des passages, sans modèle génératif. Ne répond pas en inventant des informations.").font(.caption)
        }
    }
    private var certificateSection:some View{
        Section("Signature numérique détachée"){
            Button(p12==nil ? "Choisir mon certificat P12/PFX":"Certificat chargé"){choose(.certificate)}
            SecureField("Mot de passe du certificat",text:$password)
            Button("Signer le PDF et exporter ZIP"){perform{guard let p12 else{throw Certificate04Error.key};defer{self.p12=nil;password=""};let data=try store.normalExport();prepare(try Certificate04.bundle(data,p12:p12,password:password),kind:"zip")}}.disabled(p12==nil)
            Text("Signature CMS RSA/SHA-256 séparée (.p7s), avec le PDF original de la signature dans le ZIP. Pour signature intégrée PAdES, utilise Windows.").font(.caption)
        }
    }
    private var recoverySection:some View{
        Section("Sauvegardes et récupération"){
            Button(store.autoBackup ? "Désactiver sauvegarde automatique":"Activer sauvegarde automatique"){if store.autoBackup{store.autoBackup=false}else{autoChoice=true}}
            Button("Choisir un dossier de copies (iCloud ou local)"){choose(.folder)}
            if let folder=store.backupFolder{Text(folder.lastPathComponent).font(.caption);Button("Désactiver copie vers ce dossier"){store.backupFolder=nil}}
            Text("Les copies supplémentaires sont écrites si la sauvegarde est activée, pendant cette session. Sélection d’un dossier iCloud facultative; pas de synchronisation en arrière-plan permanente.").font(.caption)
            Button("Actualiser l’historique"){refreshRecovery()}
            ForEach(recovery,id:\.self){url in HStack{Button(url.lastPathComponent){selectedRecovery=url;confirmation=true};Spacer();Button{perform{try Recovery04.remove(url);refreshRecovery()}}label:{Image(systemName:"trash")}.buttonStyle(.borderless)}}
            ForEach(trashed,id:\.self){url in Button("Restaurer : "+url.lastPathComponent){perform{try Recovery04.restore(url);refreshRecovery()}}}
            Button("Effacer toutes les copies locales",role:.destructive){clearConfirmation=true}
        }
    }
    private func slider(_ label:String,_ v:Binding<CGFloat>)->some View{HStack{Text(label).font(.caption).frame(width:105,alignment:.leading);Slider(value:v,in:0.01...0.98)}}
    private func refreshRecovery(){recovery=Recovery04.list();trashed=Recovery04.list(true)}
    private func choose(_ m:Incoming04){mode=m;importer=true}
    private func perform(_ f:()throws->Void){do{try f()}catch{self.error=error.localizedDescription}}
    private func prepare(_ data:Data,kind ext:String){export=Export04(data:data);exportType=UTType(filenameExtension:ext) ?? .data;exportName="NicoPDF-0.4."+ext;exporter=true}
    private func office(_ kind:String){perform{guard let doc=store.document else{throw StudioFailure.empty};prepare(try Office04.export(doc,kind:kind),kind:kind)}}
    private func read(_ url:URL,limit:Int=120_000_000)throws->Data{
        let scope=url.startAccessingSecurityScopedResource();defer{if scope{url.stopAccessingSecurityScopedResource()}}
        guard let size=try url.resourceValues(forKeys:[.fileSizeKey]).fileSize,size<=limit else{throw Office04Error.limit}
        let data=try Data(contentsOf:url);guard data.count<=limit else{throw Office04Error.limit};return data
    }
    private func handle(_ urls:[URL])throws{
        guard let url=urls.first else{return}
        switch mode{
        case .office:
            let doc=try Office04.importPDF(read(url,limit:60_000_000),kind:url.pathExtension.lowercased());try store.replaceDocument04(doc,name:url.deletingPathExtension().lastPathComponent);report="Conversion Office simplifiée ouverte."
        case .compare:
            guard let doc=store.document else{throw StudioFailure.empty};let other=try AdvancedPDF.unlocked(read(url),password:nil);report=Studio04.compare(doc,other)
        case .scan:
            let image=try localImage(url);let corrected=try Studio04.enhance(image);try store.blank(image:corrected);report="Photo corrigée ajoutée comme page. Vérifie les contours."
        case .certificate:p12=try read(url,limit:10_000_000);report="Certificat chargé en mémoire; aucun envoi."
        case .folder:store.backupFolder=url;report="Dossier choisi. Active la sauvegarde automatique pour y écrire des copies."
        case .batch:
            var output:[String:Data]=[:],notes:[String]=[]
            for (i,u) in urls.prefix(20).enumerated(){
                do{let d=try AdvancedPDF.unlocked(read(u),password:nil);output["PDF-\(i+1)-compresse.pdf"]=try Studio04.compress(d,quality:0);notes.append(u.lastPathComponent+": OK")}
                catch{notes.append(u.lastPathComponent+": "+error.localizedDescription)}
            }
            output["bilan.txt"]=Data(notes.joined(separator:"\n").utf8);prepare(try ZIP04.encode(output),kind:"zip")
        }
    }
}
