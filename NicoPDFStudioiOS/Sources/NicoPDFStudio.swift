import UniformTypeIdentifiers
import SwiftUI
import PDFKit
import UIKit

@main struct NicoPDFStudioApp:App {
    @StateObject private var store=StudioStore()
    var body:some Scene{
        WindowGroup{NavigationStack{StudioHome()}.environmentObject(store).tint(.indigo).task { AdvancedSelfTest.writeResult() }}
    }
}

final class PDFBridge:ObservableObject{
    weak var view:PDFView?
    func selected() -> PageSelection? {
        guard let view,let doc=view.document,let selection=view.currentSelection,
              selection.pages.count==1,let page=selection.pages.first,
              !selection.bounds(for:page).isEmpty,
              let text=selection.string,!text.isEmpty else{return nil}
        let index=doc.index(for:page)
        guard index>=0,index<doc.pageCount else{return nil}
        return PageSelection(index:index,rect:selection.bounds(for:page),text:text)
    }
}
struct NativePDFView:UIViewRepresentable{
    let document:PDFDocument
    @Binding var index:Int
    let revision:Int
    let bridge:PDFBridge
    func makeCoordinator()->Coordinator{Coordinator(self)}
    func makeUIView(context:Context)->PDFView{
        let view=PDFView()
        view.displayMode = .singlePageContinuous
        view.displayDirection = .vertical
        view.displayBox = .cropBox
        view.autoScales=true
        view.backgroundColor = UIColor.systemGroupedBackground
        view.document=document
        bridge.view=view
        context.coordinator.identity=ObjectIdentifier(document)
        if let page=document.page(at:index){view.go(to:page)}
        context.coordinator.token=NotificationCenter.default.addObserver(forName:Notification.Name.PDFViewPageChanged,object:view,queue:.main){[weak coordinator=context.coordinator,weak view] _ in
            guard let coordinator,let view,let page=view.currentPage,let doc=view.document else{return}
            let i=doc.index(for:page)
            guard i>=0,i<doc.pageCount else{return}
            DispatchQueue.main.async{if coordinator.parent.index != i{coordinator.parent.index=i}}
        }
        return view
    }
    func updateUIView(_ view:PDFView,context:Context){
        let coord=context.coordinator
        coord.parent=self
        bridge.view=view
        if coord.identity != ObjectIdentifier(document) {
            view.document=document
            coord.identity=ObjectIdentifier(document)
            view.autoScales=true
        }
        if coord.lastRevision != revision{
            coord.lastRevision=revision
            view.setNeedsDisplay()
            view.layoutDocumentView()
        }
        if let page=document.page(at:index),view.currentPage !== page{view.go(to:page)}
    }
    static func dismantleUIView(_ uiView:PDFView,coordinator:Coordinator){
        if let token=coordinator.token{NotificationCenter.default.removeObserver(token)}
    }
    final class Coordinator{
        var parent:NativePDFView
        var token:NSObjectProtocol?
        var identity:ObjectIdentifier?
        var lastRevision = -1
        init(_ p:NativePDFView){parent=p}
        deinit{if let token{NotificationCenter.default.removeObserver(token)}}
    }
}
struct StudioHome:View{
    @EnvironmentObject private var store:StudioStore
    @StateObject private var bridge=PDFBridge()
    @State private var importOpen=false
    @State private var current=0
    @State private var busy=false
    @State private var pagesOpen=false
    @State private var extractOpen=false
    @State private var markRequest:MarkRequest?
    @State private var exportOpen=false
    @State private var exportDoc=ExportPDF()
    @State private var exportName="document-modifie"
    @State private var error:String?
    @State private var status=""
    @State private var confirmReset=false
    @State private var confirmRaster=false
    @State private var splitSecond:Data?
    @State private var splitSecondName=""
    @State private var secondPrompt=false
    @State private var passwordBatch:ImportBatch?
    @State private var passwordOpen=false
    @State private var protectedOpen=false
    @State private var protectPassword=""
    @State private var protectConfirm=""
    @State private var exportConfirm=false
    @State private var ocrOpen=false
    @State private var ocrText=""
    @State private var ocrConfirm=false
    @State private var proRequest:ProRequest?
    @State private var findOpen=false
    @State private var formsOpen=false
    @State private var importPageImage=false
    @State private var rawExportOpen=false
    @State private var rawExport=ProExport()
    @State private var rawType=UTType.plainText
    @State private var rawName="Nico-PDF-texte.txt"
    @State private var panel04=false
    @State private var ai05=false
    @State private var scanner04=false
    @State private var dark04=false
    var body:some View{dialogsContent.preferredColorScheme(dark04 ? .dark:nil).onOpenURL{handleURL04($0)}.onDrop(of:[UTType.pdf.identifier],isTargeted:nil,perform:drop04).task{while !Task.isCancelled{try? await Task.sleep(nanoseconds:30_000_000_000);if Task.isCancelled{break};do{try store.backup04()}catch{status=error.localizedDescription}}}}
    private var mainContent:some View{
        VStack(spacing:8){
            if let doc=store.document{
                HStack{
                    Button{current=max(0,current-1)}label:{Image(systemName:"chevron.left").frame(width:36,height:36)}.disabled(current<=0)
                    Spacer()
                    Text("Page \(min(current+1,store.pageCount)) / \(store.pageCount)").font(.headline.monospacedDigit())
                    Spacer()
                    Button{current=min(store.pageCount-1,current+1)}label:{Image(systemName:"chevron.right").frame(width:36,height:36)}.disabled(current>=store.pageCount-1)
                }.padding(.horizontal)
                NativePDFView(document:doc,index:$current,revision:store.revision,bridge:bridge)
                    .background(Color(uiColor:.systemGroupedBackground))
                HStack(spacing:12){
                    toolbarButton("Pages","rectangle.stack"){pagesOpen=true}
                    toolbarButton("Zone","rectangle.dashed"){manualMark()}
                    toolbarButton("Texte","character.cursor.ibeam"){selectionMark()}
                    toolbarButton("Annuler","arrow.uturn.backward"){store.undoLastMark();current=min(current,max(0,store.pageCount-1))}.disabled(!store.canUndo)
                    toolbarButton("Rétablir","arrow.uturn.forward"){store.redo();current=min(current,max(0,store.pageCount-1))}.disabled(!store.canRedo)
                }.padding(.vertical,8).padding(.horizontal,4)
                Button("Nico AI",systemImage:"sparkles"){ai05=true}.buttonStyle(.borderedProminent).padding(.bottom,4)
                Text("Sélectionne une lettre, un chiffre ou une zone. Actions : recherche, images, tableaux, OCR et protection.").font(.caption).foregroundStyle(.secondary).multilineTextAlignment(.center).padding(.horizontal)
                if !status.isEmpty{Text(status).font(.caption).foregroundStyle(.secondary)}
            }else{
                ScrollView {
                    VStack(alignment:.leading,spacing:22){
                        Image(systemName:"doc.richtext").font(.system(size:72,weight:.light)).foregroundStyle(.indigo)
                        Text("Ton PDF, tes outils.").font(.largeTitle.bold())
                        Text("Fusionne, réorganise, modifie des zones, caviarde, reconnais le texte et ouvre les PDF protégés.")
                        Label("Aucun filigrane ajouté",systemImage:"checkmark.seal")
                        Label("Tous les fichiers restent sur ton iPhone",systemImage:"lock.shield")
                        Button{importOpen=true}label:{
                            Label("Ouvrir des PDF",systemImage:"plus.circle.fill").frame(maxWidth:.infinity).padding(10)
                        }.buttonStyle(.borderedProminent)
                        Button{perform{try store.blank();current=0}}label:{Label("Créer un PDF vierge",systemImage:"doc.badge.plus").frame(maxWidth:.infinity)}.buttonStyle(.bordered)
                        Button("Nico AI",systemImage:"sparkles"){ai05=true}.buttonStyle(.borderedProminent)
                        Button{scanner04=true;panel04=true}label:{Label("Scanner un document",systemImage:"camera.viewfinder").frame(maxWidth:.infinity)}.buttonStyle(.bordered)
                        Button{importPageImage=true}label:{Label("Créer depuis une image",systemImage:"photo").frame(maxWidth:.infinity)}.buttonStyle(.bordered)
                        Text("Les originaux ne sont jamais modifiés. Les signatures numériques, formulaires, liens et signets peuvent être altérés par les transformations. Une superposition ne supprime pas le contenu PDF sous-jacent.").font(.footnote).foregroundStyle(.secondary)
                    }.padding(24)
                }
            }
        }
        .navigationTitle(store.document==nil ? "Nico PDF Studio":store.title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar{
            ToolbarItem(placement:.topBarLeading){
                if store.document != nil {
                    Button("Nouveau"){confirmReset=true}.disabled(busy)
                }
            }
            ToolbarItem(placement:.topBarTrailing){
                Menu{
                    Button("Importer / fusionner",systemImage:"doc.on.doc"){importOpen=true}
                    Button("Nico AI",systemImage:"sparkles"){ai05=true}
                    Button("Outils · conversions et assistant",systemImage:"wand.and.stars"){scanner04=false;panel04=true}
                    Button("Mode clair / sombre",systemImage:"moon"){dark04.toggle()}
                    Button("Insérer page vierge",systemImage:"doc.badge.plus"){perform{try store.blank(at:current+1);current=min(current+1,store.pageCount-1)}}
                    Button("Insérer image comme page",systemImage:"photo.on.rectangle"){importPageImage=true}
                    if store.document != nil{
                        Button("Exporter copie PDF",systemImage:"square.and.arrow.up"){exportConfirm=true}
                        Button("Exporter copie protégée",systemImage:"lock.shield"){protectPassword="";protectConfirm="";protectedOpen=true}
                        Button("OCR de cette page",systemImage:"text.viewfinder"){ocrConfirm=true}
                        Button("Chercher / remplacer",systemImage:"magnifyingglass"){findOpen=true}
                        Menu("Images et tableaux",systemImage:"photo.on.rectangle.angled"){
                            ForEach([ProTool.image,.replaceImage,.erase,.table,.replaceTable,.signature]){tool in Button(tool.rawValue){openPro(tool)}}
                        }
                        Menu("Pages et formulaire",systemImage:"doc.text"){
                            Button("Dupliquer page"){perform{try store.duplicate(current);current+=1}}
                            Button("Rogner page"){openPro(.crop)}
                            Button("Numéroter les pages"){perform{try store.numbers()}}
                            Button("Formulaires texte"){formsOpen=true}
                            Button("Lien web"){openPro(.link)}
                            Button("Exporter texte UTF-8"){rawExport=ProExport(data:store.textExport());rawType = .plainText;rawName=filename("texte")+".txt";rawExportOpen=true}
                            Button("Exporter page PNG"){perform{rawExport=ProExport(data:try store.pngExport(index:current));rawType = .png;rawName=filename("page-\(current+1)")+".png";rawExportOpen=true}}
                        }
                        Button("Extraire ou scinder",systemImage:"scissors"){extractOpen=true}
                        Button("Copie image aplatie",systemImage:"photo"){confirmRaster=true}.disabled(store.pageCount>40)
                    }
                }label:{Label("Actions",systemImage:"ellipsis.circle").labelStyle(.iconOnly)}
                .disabled(busy)
            }
        }
        .overlay {
            if busy{
                ZStack{
                    Color.black.opacity(0.28).ignoresSafeArea()
                    VStack(spacing:12){SwiftUI.ProgressView();Text("Traitement local…")}.padding(26).background(.regularMaterial,in:RoundedRectangle(cornerRadius:20))
                }
            }
        }
    }
    private var fileContent:some View{
        mainContent.fileImporter(isPresented:$importOpen,allowedContentTypes:[.pdf],allowsMultipleSelection:true){result in
            do{
                let urls=try result.get()
                let previous=store.importedBytes
                busy=true
                Task {
                    defer{busy=false}
                    do{
                        let batch=try await Importer.read(urls,previousBytes:previous)
                        if batch.files.contains(where:{PDFDocument(data:$0)?.isLocked==true}) {
                            passwordBatch=batch;passwordOpen=true
                        }else{try finishImport(batch,passwords:[:])}
                    }catch{self.error=error.localizedDescription}
                }
            }catch{self.error=error.localizedDescription}
        }
        .fileImporter(isPresented:$importPageImage,allowedContentTypes:[.image]){result in
            do{let image=try localImage(result.get());try store.blank(at:store.document==nil ? 0:current+1,image:image);current=min(current+1,store.pageCount-1)}catch{self.error=error.localizedDescription}
        }
        .fileExporter(isPresented:$rawExportOpen,document:rawExport,contentType:rawType,defaultFilename:rawName){result in
            if case .success=result{status="Fichier exporté."}else if case .failure(let e)=result{error=e.localizedDescription}
        }
        .fileExporter(isPresented:$exportOpen,document:exportDoc,contentType:.pdf,defaultFilename:exportName){result in
            if case .success = result {
                status="Copie PDF enregistrée."
                if splitSecond != nil{secondPrompt=true}
            }else{
                if splitSecond != nil{secondPrompt=true}
                if case .failure(let e)=result{error=e.localizedDescription}
            }
        }
    }
    private var proContent:some View{
        fileContent.sheet(item:$proRequest){request in
            NavigationStack{if let page=store.document?.page(at:request.index){ProZoneEditor(request:request,page:page){rect,image,table,size,url in
                perform{
                    if request.tool == .crop{try store.crop(index:request.index,rect:rect)}
                    else if request.tool == .link{guard let target=URL(string:url)else{throw ProFailure.unsupported};try store.link(index:request.index,rect:rect,url:target)}
                    else{let region=ProRegion(rect:rect,image:image,table:table,font:.systemFont(ofSize:size));try store.applyRegion(index:request.index,region:region,erase:request.tool.erase)}
                    current=request.index;proRequest=nil;status="Modification appliquée. Vérifie la copie."
                }
            }}}
        }
        .sheet(isPresented:$findOpen){NavigationStack{ProFindSheet{match in
            current=match.index;findOpen=false
            Task{@MainActor in
                try? await Task.sleep(nanoseconds:350_000_000)
                markRequest=MarkRequest(index:match.index,selection:PageSelection(index:match.index,rect:match.rect,text:match.text))
            }
        }}.environmentObject(store)}
        .sheet(isPresented:$formsOpen){NavigationStack{ProFormSheet()}.environmentObject(store)}
        .sheet(isPresented:$ai05){NavigationStack{NicoAIView05(index:current,selection:bridge.selected(),onPage:{current=$0},onRoute:{a in
            ai05=false
            Task{@MainActor in
                try? await Task.sleep(nanoseconds:350_000_000)
                switch a.kind{
                case .scan:scanner04=true;panel04=true
                case .image:openPro(.image)
                case .table:openPro(.table)
                case .sign:if a["certificate"]=="1"{scanner04=false;panel04=true}else{openPro(.signature)}
                default:break
                }
            }
        })}.environmentObject(store)}
        .sheet(isPresented:$panel04){NavigationStack{Panel04(index:current,selection:bridge.selected(),scannerInitially:scanner04)}.environmentObject(store)}
    }
    private var passwordContent:some View{
        proContent.sheet(isPresented:$passwordOpen){
            if let batch=passwordBatch {
                NavigationStack{PasswordSheet(batch:batch){passwords in
                    do{try finishImport(batch,passwords:passwords);passwordBatch=nil;passwordOpen=false}
                    catch{self.error=error.localizedDescription;passwordBatch=nil;passwordOpen=false}
                }}
            }
        }
        .sheet(isPresented:$protectedOpen){
            NavigationStack{Form{
                SecureField("Mot de passe (8 caractères minimum)",text:$protectPassword)
                SecureField("Confirmer",text:$protectConfirm)
                Text("Conserve le mot de passe. Il n’est pas enregistré par l’application.").font(.caption)
                Button("Exporter la copie protégée"){
                    do{
                        let data=try store.protectedExport(protectPassword)
                        protectPassword="";protectConfirm="";protectedOpen=false
                        Task{@MainActor in
                            try? await Task.sleep(nanoseconds:350_000_000)
                            exportDoc=ExportPDF(data:data);exportName=filename("protege");splitSecond=nil;exportOpen=true
                        }
                    }catch{self.error=error.localizedDescription}
                }.disabled(protectPassword.count<8 || protectPassword != protectConfirm)
            }.navigationTitle("Protéger la copie").toolbar{ToolbarItem(placement:.cancellationAction){Button("Annuler"){protectPassword="";protectConfirm="";protectedOpen=false}}}}
        }
        .sheet(isPresented:$ocrOpen){NavigationStack{ScrollView{Text(ocrText).textSelection(.enabled).frame(maxWidth:.infinity,alignment:.leading).padding()}.navigationTitle("Texte reconnu").toolbar{ToolbarItem(placement:.confirmationAction){Button("Terminé"){ocrOpen=false}}}}}
        .confirmationDialog("OCR de la page actuelle ?",isPresented:$ocrConfirm,titleVisibility:.visible){
            Button("Reconnaître le texte"){runOCR()}
            Button("Annuler",role:.cancel){}
        }message:{Text("Traitement local français/anglais. La page est reconstruite avec une couche de texte recherchable. Les liens, formulaires et annotations interactives de cette page seront perdus. Vérifie le résultat.")}
        .confirmationDialog("Exporter une copie sans protection ?",isPresented:$exportConfirm,titleVisibility:.visible){
            Button("Exporter"){normalExport()};Button("Annuler",role:.cancel){}
        }message:{Text("La copie standard n’est pas protégée par mot de passe. Choisis Exporter copie protégée si nécessaire.")}
    }
    private var pageContent:some View{
        passwordContent.sheet(isPresented:$pagesOpen){NavigationStack{PageOrganizer(current:$current)}}
        .sheet(isPresented:$extractOpen){
            NavigationStack{
                ExtractView(count:store.pageCount){indices,splitAfter in
                    extractOpen=false
                    Task{@MainActor in
                        try? await Task.sleep(nanoseconds:350_000_000)
                        if let splitAfter{splitExport(after:splitAfter)}else{rangeExport(indices)}
                    }
                }
            }
        }
        .sheet(item:$markRequest){request in
            NavigationStack{
                if let p=store.document?.page(at:request.index) {
                    MarkEditor(request:request,page:p){draft in
                        do{try store.addMark(draft,index:request.index);current=request.index;markRequest=nil;status=draft.style == .redact ? "Zone caviardée. Vérifie la copie avant export." : "Modification de la page \(request.index+1)."}
                        catch{self.error=error.localizedDescription}
                    }
                }
            }
        }
    }
    private var dialogsContent:some View{
        pageContent.confirmationDialog("Fermer ce document ?",isPresented:$confirmReset,titleVisibility:.visible){
            Button("Fermer la copie de travail",role:.destructive){store.reset();current=0;status=""}
            Button("Annuler",role:.cancel){}
        } message:{Text("Les modifications non exportées seront perdues. Le PDF original reste intact.")}
        .confirmationDialog("Créer une copie composée d’images ?",isPresented:$confirmRaster,titleVisibility:.visible){
            Button("Exporter la copie image"){rasterExport()}
            Button("Annuler",role:.cancel){}
        }message:{Text("Max. 40 pages. Le texte ne sera plus sélectionnable, les liens, formulaires, signets, signatures et annotations interactives seront perdus. La qualité peut diminuer. Ne pas utiliser comme garantie de caviardage sécurisé.")}
        .confirmationDialog("Exporter la deuxième partie ?",isPresented:$secondPrompt,titleVisibility:.visible){
            Button("Enregistrer partie 2"){
                if let data=splitSecond{splitSecond=nil;exportDoc=ExportPDF(data:data);exportName=splitSecondName;exportOpen=true}
            }
            Button("Ignorer partie 2",role:.cancel){splitSecond=nil}
        }
        .alert("Nico PDF Studio",isPresented:Binding(get:{error != nil},set:{if !$0{error=nil}})){
            Button("OK"){error=nil}
        }message:{Text(error ?? "")}
    }
    private func handleURL04(_ url:URL){
        if url.scheme=="nicopdf"{
            switch url.host{
            case "import":importOpen=true
            case "scan":scanner04=true;panel04=true
            case "new":if store.document==nil{perform{try store.blank();current=0}}else{confirmReset=true}
            default:break
            };return
        }
        guard url.isFileURL,url.pathExtension.lowercased()=="pdf" else{return}
        busy=true
        Task{
            defer{busy=false}
            do{let batch=try await Importer.read([url],previousBytes:store.importedBytes)
                if batch.files.contains(where:{PDFDocument(data:$0)?.isLocked==true}){passwordBatch=batch;passwordOpen=true}
                else{try finishImport(batch,passwords:[:])}
            }catch{self.error=error.localizedDescription}
        }
    }
    private func drop04(_ providers:[NSItemProvider])->Bool{
        let accepted=providers.filter{$0.hasItemConformingToTypeIdentifier(UTType.pdf.identifier)}
        for provider in accepted.prefix(10){
            let name=provider.suggestedName ?? "PDF importé"
            provider.loadDataRepresentation(forTypeIdentifier:UTType.pdf.identifier){data,err in
                Task{@MainActor in
                    do{guard let data,data.count<=120_000_000,data.count+store.importedBytes<=250_000_000 else{throw StudioFailure.tooLarge}
                        let batch=ImportBatch(files:[data],names:[name])
                        if PDFDocument(data:data)?.isLocked==true{passwordBatch=batch;passwordOpen=true}
                        else{try finishImport(batch,passwords:[:])}
                    }catch{self.error=error.localizedDescription}
                }
            }
        }
        return !accepted.isEmpty
    }
    private func perform(_ action:()throws->Void){do{try action()}catch{self.error=error.localizedDescription}}
    private func openPro(_ tool:ProTool){
        guard let page=store.document?.page(at:current),page.rotation%360==0 else{error="Tourne d’abord la page à 0° pour cet outil.";return};proRequest=ProRequest(index:current,tool:tool)
    }
    private func finishImport(_ batch:ImportBatch,passwords:[Int:String])throws {
        try store.accept(batch,passwords:passwords)
        current=min(current,max(0,store.pageCount-1));status="Import terminé · \(store.pageCount) pages"
    }
    private func runOCR(){
        busy=true
        Task{@MainActor in
            defer{busy=false}
            await Task.yield()
            do{ocrText=try store.recognize(current);ocrOpen=true;status="OCR terminé · vérifie le texte reconnu."}
            catch{self.error=error.localizedDescription}
        }
    }
    private func toolbarButton(_ title:String,_ symbol:String,action:@escaping()->Void)->some View {
        Button(action:action){
            VStack(spacing:4){Image(systemName:symbol).font(.title3);Text(title).font(.caption2)}
                .frame(maxWidth:.infinity)
        }.buttonStyle(.bordered)
    }
    private func filename(_ suffix:String)->String{
        let cleaned=store.title.components(separatedBy:CharacterSet(charactersIn:"/\\:")).joined(separator:"-")
        return String(cleaned.prefix(70))+"-"+suffix
    }
    private func normalExport(){
        do{
            splitSecond=nil;exportDoc=ExportPDF(data:try store.normalExport());exportName=filename("modifie");exportOpen=true
        }catch{self.error=error.localizedDescription}
    }
    private func rangeExport(_ indices:[Int]){
        do{splitSecond=nil;exportDoc=ExportPDF(data:try store.extracted(indices));exportName=filename("extrait");exportOpen=true}
        catch{self.error=error.localizedDescription}
    }
    private func splitExport(after:Int){
        guard let (a,b)=PageLogic.split(count:store.pageCount,after:after)else{error=StudioFailure.invalidRange.localizedDescription;return}
        do{
            let d1=try store.extracted(a),d2=try store.extracted(b)
            splitSecond=d2;splitSecondName=filename("partie-2");exportDoc=ExportPDF(data:d1);exportName=filename("partie-1");exportOpen=true
        }catch{self.error=error.localizedDescription}
    }
    private func rasterExport(){
        do{
            splitSecond=nil;exportDoc=ExportPDF(data:try store.imageExport());exportName=filename("copie-image");exportOpen=true
        }catch{self.error=error.localizedDescription}
    }
    private func manualMark(){
        guard let page=store.document?.page(at:current)else{return}
        guard page.rotation%360==0 else{error="Pour une page tournée, sélectionne le texte par appui long puis utilise Texte. La zone dessinée est prévue pour les pages non tournées.";return}
        markRequest=MarkRequest(index:current,selection:nil)
    }
    private func selectionMark(){
        guard let selected=bridge.selected() else{error="Sélectionne d’abord un texte sur une seule page par appui long, puis touche Texte. Pour un PDF scanné, utilise Zone.";return}
        markRequest=MarkRequest(index:selected.index,selection:selected)
    }
}

struct PasswordSheet:View {
    @Environment(\.dismiss) private var dismiss
    let batch:ImportBatch
    var onUnlock:([Int:String])->Void
    @State private var passwords:[Int:String]=[:]
    var body:some View {
        Form {
            ForEach(Array(batch.files.indices),id:\.self){i in
                if PDFDocument(data:batch.files[i])?.isLocked==true {
                    Section(batch.names[i]){SecureField("Mot de passe du PDF",text:Binding(get:{passwords[i] ?? ""},set:{passwords[i]=$0}))}
                }
            }
            Text("Les mots de passe restent en mémoire uniquement durant l’import. Les permissions PDF sont respectées.").font(.caption)
            Button("Déverrouiller et importer"){let values=passwords;passwords=[:];onUnlock(values)}
        }.navigationTitle("PDF protégés").toolbar{ToolbarItem(placement:.cancellationAction){Button("Annuler"){passwords=[:];dismiss()}}}
    }
}
struct PageOrganizer:View{
    @EnvironmentObject private var store:StudioStore
    @Environment(\.dismiss) private var dismiss
    @Binding var current:Int
    @State private var confirmDelete:Int?
    @State private var jump=1
    @State private var pageError:String?
    var body:some View{
        List{
            Section("Aller à une page"){
                Stepper("Page \(jump)",value:$jump,in:1...max(1,store.pageCount))
                Button("Afficher cette page"){current=jump-1;dismiss()}
            }
            Section("Réorganiser, tourner ou supprimer"){
                ForEach(Array(0..<store.pageCount),id:\.self){ i in
                    HStack{
                        if let page=store.document?.page(at:i){
                            Image(uiImage:page.thumbnail(of:CGSize(width:50,height:65),for:.cropBox)).resizable().scaledToFit().frame(width:50,height:65)
                        }
                        Button("Page \(i+1)"){current=i;dismiss()}.buttonStyle(.plain)
                        Spacer()
                        Button{movePage(i,to:i-1)}label:{Image(systemName:"arrow.up")}.disabled(i==0)
                        Button{movePage(i,to:i+1)}label:{Image(systemName:"arrow.down")}.disabled(i==store.pageCount-1)
                        Button{store.rotate(i)}label:{Image(systemName:"rotate.right")}
                        Button(role:.destructive){confirmDelete=i}label:{Image(systemName:"trash")}.disabled(store.pageCount<=1)
                    }.buttonStyle(.borderless)
                }
                .id(store.revision)
            }
        }
        .navigationTitle("Pages")
        .toolbar{ToolbarItem(placement:.confirmationAction){Button("Terminé"){dismiss()}}}
        .confirmationDialog("Supprimer cette page de la copie ?",isPresented:Binding(get:{confirmDelete != nil},set:{if !$0{confirmDelete=nil}}),titleVisibility:.visible){
            if let i=confirmDelete{
                Button("Supprimer page \(i+1)",role:.destructive){deletePage(i);confirmDelete=nil}
            }
            Button("Annuler",role:.cancel){confirmDelete=nil}
        }message:{Text("Le document original ne change pas.")}
        .alert("Opération non terminée",isPresented:Binding(get:{pageError != nil},set:{if !$0{pageError=nil}})){Button("OK"){pageError=nil}}message:{Text(pageError ?? "")}
    }
    private func movePage(_ from:Int,to:Int){
        do{
            try store.move(from,to:to)
            if current==from {current=to} else if current==to {current=from}
        }catch{pageError=error.localizedDescription}
    }
    private func deletePage(_ index:Int){
        do{
            try store.remove(index)
            if current>index{current-=1}
            current=min(current,store.pageCount-1)
        }catch{pageError=error.localizedDescription}
    }
}
struct ExtractView:View{
    @Environment(\.dismiss) private var dismiss
    let count:Int
    var onExport:([Int],Int?)->Void
    @State private var range=""
    @State private var splitAfter=1
    var body:some View{
        Form{
            Section("Extraire une sélection de pages"){
                TextField("Ex. 1-3, 5, 7-9",text:$range)
                    .textInputAutocapitalization(.never).autocorrectionDisabled()
                if let indices=PageLogic.parse(range,count:count){
                    Text("\(indices.count) page(s) dans l’ordre choisi").foregroundStyle(.secondary)
                    Button("Exporter la sélection"){onExport(indices,nil)}
                }else{Text("Numéros de 1 à \(count), plages croissantes, séparés par des virgules. Aucun doublon.").font(.caption).foregroundStyle(.secondary)}
            }
            if count>1{
                Section("Scinder en deux fichiers"){
                    Stepper("Couper après la page \(splitAfter)",value:$splitAfter,in:1...(count-1))
                    Text("Partie 1 : pages 1–\(splitAfter)\nPartie 2 : pages \(splitAfter+1)–\(count)").font(.caption)
                    Button("Exporter les deux parties"){onExport([],splitAfter)}
                }
            }
            Section{Text("Les liens entre pages, signets, formulaires et signatures peuvent ne pas être conservés. Les originaux restent inchangés.").font(.caption)}
        }
        .navigationTitle("Extraire / scinder")
        .toolbar{ToolbarItem(placement:.cancellationAction){Button("Annuler"){dismiss()}}}
    }
}
struct MarkRequest:Identifiable{
    let id=UUID()
    let index:Int
    let selection:PageSelection?
}
struct MarkEditor:View{
    @EnvironmentObject private var store:StudioStore
    @Environment(\.dismiss) private var dismiss
    let request:MarkRequest
    let page:PDFPage
    var onApply:(MarkDraft)->Void
    @State private var draft=MarkDraft()
    @State private var norm=CGRect(x:0.1,y:0.20,width:0.7,height:0.10)
    @State private var dragStart:CGPoint?
    @State private var adjusted:CGRect = .zero
    @State private var warned=false
    @State private var image:UIImage?
    private var box:CGRect{page.bounds(for:.cropBox)}
    private var rect:CGRect?{
        if request.selection==nil {return PageLogic.cropRect(norm,box:box)}
        return PageLogic.clamp(adjusted,box:box)
    }
    private var valid:Bool{
        guard let rect,rect.width>=2,rect.height>=2 else{return false}
        return draft.style == .highlight || draft.style == .redact || draft.style == .realReplacement || !draft.text.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty
    }
    var body:some View{
        Form{
            Section("Page \(request.index+1)"){
                if let s=request.selection{
                    Text("Texte sélectionné : \(String(s.text.prefix(250)))").font(.caption)
                    if page.rotation%360 != 0 {Text("Page tournée : contrôle le résultat dans l’aperçu après l’ajout. S'il ne convient pas, Annuler retire la dernière annotation.").font(.caption).foregroundStyle(.secondary)}
                    if let image{Image(uiImage:image).resizable().scaledToFit().frame(maxHeight:200)}
                    geometryControls
                } else {
                    if let image{
                        regionPreview(image)
                    }
                    Text("Trace un rectangle dans l’aperçu, puis affine sa taille et sa position.").font(.caption)
                    regionControls
                }
            }
            Section("Annotation"){
                Picker("Type",selection:$draft.style){ForEach(MarkStyle.allCases){Text($0.rawValue).tag($0)}}
                if draft.style != .highlight && draft.style != .redact{
                    TextField("Texte / note (vide = effacer en mode reconstruction)",text:$draft.text,axis:.vertical)
                }
                if draft.style == .replacement || draft.style == .text || draft.style == .realReplacement {
                    Picker("Police",selection:$draft.font){ForEach(FontChoice.allCases){Text($0.rawValue).tag($0)}}
                    Stepper("Taille \(Int(draft.size)) pt",value:$draft.size,in:6...72,step:1)
                    Toggle("Gras",isOn:$draft.bold)
                    Toggle("Italique",isOn:$draft.italic)
                    if draft.style == .realReplacement{Toggle("Ajuster automatiquement à la zone",isOn:$draft.autoFit)}
                }
                if draft.style != .redact {Picker("Couleur",selection:$draft.color){ForEach(MarkColor.allCases){Text($0.rawValue).tag($0)}}.onChange(of:draft.color){_,_ in draft.customColor=nil};if let c=store.pipette{Button("Utiliser couleur de la pipette"){draft.customColor=c};if draft.customColor != nil{Text("Couleur personnalisée sélectionnée").font(.caption)}}}
                if draft.style == .realReplacement {
                    Picker("Fond",selection:$draft.background){ForEach([MarkColor.white,.cream,.black]){Text($0.rawValue).tag($0)}}
                    Text("Efface les pixels de la sélection et écrit le nouveau texte sélectionnable. Seule la page concernée est reconstruite, les autres pages restent des PDF. Les polices et la mise en page ne sont pas automatiquement reproduites. Les liens, formulaires et texte natif de cette page peuvent disparaître.").font(.caption).foregroundStyle(.orange)
                }
                if draft.style == .redact {Text("Zone noire directement dans les pixels, sans conserver le contenu PDF source. Toutes les pages seront converties en images (max. 40 pages), sans annulation. Les instantanés sauvegardés séparément restent présents. Vérifie les autres occurrences et la zone avant export.").font(.caption).foregroundStyle(.orange)}
                if draft.style == .replacement{
                    Picker("Fond de la superposition",selection:$draft.background){ForEach([MarkColor.white,.cream,.black]){Text($0.rawValue).tag($0)}}
                    Text("Remplacement visuel seulement : le texte d’origine peut rester recherchable et extractible, et une annotation peut être retirée par un lecteur PDF. Ce n’est PAS du caviardage. N’utilise pas ce mode pour enlever un filigrane existant ou cacher des informations confidentielles.").font(.caption).foregroundStyle(.orange)
                }
                if draft.style == .note{Text("La note apparaît comme une annotation cliquable, pas comme un paragraphe imprimé.").font(.caption)}
            }
        }
        .navigationTitle("Modifier / annoter")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar{
            ToolbarItem(placement:.cancellationAction){Button("Annuler"){dismiss()}}
            ToolbarItem(placement:.confirmationAction){Button("Appliquer"){
                if draft.style == .replacement || draft.style == .realReplacement || draft.style == .redact{warned=true}else{apply()}
            }.disabled(!valid)}
        }
        .confirmationDialog(draft.style == .replacement ? "Appliquer une superposition visuelle ?" : "Reconstruire définitivement la copie ?",isPresented:$warned,titleVisibility:.visible){
            Button("Je comprends, appliquer"){apply()}
            Button("Annuler",role:.cancel){}
        }message:{Text(draft.style == .replacement ? "Le contenu d’origine reste dans ce PDF. Il peut être recherché, copié ou réaffiché." : "La zone originale est effacée des pixels. Pour le remplacement seule la page concernée est reconstruite; pour le caviardage toutes les pages sont reconstruites et l’historique effacé. Vérifie le résultat.")}
        .onAppear{
            image=page.thumbnail(of:CGSize(width:800,height:1000),for:.cropBox)
            if let s=request.selection{
                adjusted=s.rect.insetBy(dx:-1,dy:-2)
                draft.text=s.text;draft.size=min(48,max(8,s.rect.height>30 ? 12:s.rect.height-2));draft.style = .realReplacement
            }else{draft.style = .text}
        }
    }
    private func regionPreview(_ image:UIImage)->some View{
        let ratio=max(0.1,min(10,image.size.width/max(1,image.size.height)))
        return GeometryReader{geo in
            ZStack(alignment:.topLeading){
                Image(uiImage:image).resizable().frame(width:geo.size.width,height:geo.size.height)
                Rectangle().fill(Color.indigo.opacity(0.2)).overlay(Rectangle().stroke(.indigo,lineWidth:2))
                    .frame(width:norm.width*geo.size.width,height:norm.height*geo.size.height)
                    .offset(x:norm.minX*geo.size.width,y:norm.minY*geo.size.height)
            }.contentShape(Rectangle())
                .gesture(DragGesture(minimumDistance:3).onChanged{value in
                    let w=max(1,geo.size.width),h=max(1,geo.size.height)
                    let start=CGPoint(x:min(1,max(0,value.startLocation.x/w)),y:min(1,max(0,value.startLocation.y/h)))
                    let end=CGPoint(x:min(1,max(0,value.location.x/w)),y:min(1,max(0,value.location.y/h)))
                    guard abs(end.x-start.x)>=0.01,abs(end.y-start.y)>=0.01 else{return}
                    norm=CGRect(x:min(start.x,end.x),y:min(start.y,end.y),width:abs(end.x-start.x),height:abs(end.y-start.y))
                })
        }.aspectRatio(ratio,contentMode:.fit)
    }
    private var regionControls:some View{
        VStack{
            slider("X",value:Binding(get:{norm.minX},set:{norm.origin.x=min(max(0,$0),1-norm.width)}),range:0...1)
            slider("Y",value:Binding(get:{norm.minY},set:{norm.origin.y=min(max(0,$0),1-norm.height)}),range:0...1)
            slider("Largeur",value:Binding(get:{norm.width},set:{norm.size.width=max(0.01,min($0,1-norm.minX))}),range:0.01...1)
            slider("Hauteur",value:Binding(get:{norm.height},set:{norm.size.height=max(0.01,min($0,1-norm.minY))}),range:0.01...1)
        }
    }
    private func slider(_ label:String,value:Binding<CGFloat>,range:ClosedRange<CGFloat>)->some View{
        HStack{Text(label).frame(width:75,alignment:.leading).font(.caption);Slider(value:value,in:range)}
    }
    private var geometryControls:some View {
        VStack{
            Stepper("Décaler X de 1 pt",onIncrement:{adjusted.origin.x+=1},onDecrement:{adjusted.origin.x-=1})
            Stepper("Décaler Y de 1 pt",onIncrement:{adjusted.origin.y+=1},onDecrement:{adjusted.origin.y-=1})
            Stepper("Largeur \(Int(adjusted.width)) pt",onIncrement:{adjusted.size.width+=2},onDecrement:{adjusted.size.width=max(2,adjusted.size.width-2)})
            Stepper("Hauteur \(Int(adjusted.height)) pt",onIncrement:{adjusted.size.height+=2},onDecrement:{adjusted.size.height=max(2,adjusted.size.height-2)})
            if let r=rect {Text("Position \(Int(r.minX)), \(Int(r.minY)) pt").font(.caption)}
        }
    }
    private func apply(){
        guard let rect,valid else{return}
        draft.rect=rect;onApply(draft)
    }
}
