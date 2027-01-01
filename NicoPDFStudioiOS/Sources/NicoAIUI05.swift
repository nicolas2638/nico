import SwiftUI
import PDFKit
import UIKit
import UniformTypeIdentifiers
import Translation
import CoreText

struct NicoAIView05:View{
    @EnvironmentObject private var store:StudioStore
    @Environment(\.dismiss) private var dismiss
    let index:Int
    let selection:PageSelection?
    let onPage:(Int)->Void
    let onRoute:(AIAction05)->Void
    @State private var command=""
    @State private var plan:[AIAction05]=[]
    @State private var revision = -1
    @State private var report=""
    @State private var error:String?
    @State private var allowReconstruction=false
    @State private var confirm=false
    @State private var busy=false
    @State private var zone:CGRect?
    @State private var dragStart:CGPoint?
    @State private var fixes:[String:String]=[:]
    @State private var rejected:Set<String>=[]
    @State private var exports:[AIExport05]=[]
    @State private var exporting=false
    @State private var exportDoc=Export04()
    @State private var exportType=UTType.data
    @State private var exportName=""
    @State private var translation:AIAction05?
    private let examples=["Remplace «123» par «250»","Remplace ce chiffre par 250","Tourne la page 2 à gauche puis numérote les pages","Corrige toutes les fautes","Résume le document","Traduis en anglais","Compresse puis exporte en Word"]
    var body:some View{
        Form{
            Section{
                Label("Nico AI · local",systemImage:"sparkles").font(.headline)
                Text("Écris ce que tu veux faire. Le moteur prépare un plan sans envoyer ton PDF. Aucune inscription, aucun quota et aucun filigrane ajouté.").font(.caption).foregroundStyle(.secondary)
                TextEditor(text:$command).frame(minHeight:90).accessibilityLabel("Commande Nico AI")
                    .onChange(of:command){_,_ in plan=[];report="";fixes=[:];rejected=[]}
                Menu("Exemples",systemImage:"text.bubble"){ForEach(examples,id:\.self){example in Button(example){command=example}}}
                Button("Comprendre la commande",systemImage:"sparkles"){prepare()}.disabled(busy || command.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty)
            }
            if !plan.isEmpty{
                Section("Plan à vérifier"){
                    ForEach(plan){a in Label(a.label,systemImage:"checklist")}
                    if plan.contains(where:{$0.kind.needsZone}){zoneEditor}
                    Toggle("Autoriser la reconstruction de pages",isOn:$allowReconstruction)
                    Text("Désactivée par défaut : les opérations natives sont privilégiées. Si activée, le texte non concerné et les liens de certaines pages reconstruites peuvent ne plus être sélectionnables.").font(.caption).foregroundStyle(.secondary)
                }
                if !fixes.isEmpty{
                    Section("Suggestions orthographiques – décoche les noms ou mots corrects"){
                        ForEach(fixes.keys.sorted(),id:\.self){word in
                            Toggle(word+" → "+(fixes[word] ?? ""),isOn:Binding(get:{!rejected.contains(word)},set:{accepted in if accepted{rejected.remove(word)}else{rejected.insert(word)}}))
                        }
                        Text("Seuls les mots uniques modifiables nativement seront corrigés.").font(.caption)
                    }
                }
                Section{Button("Exécuter le plan",systemImage:"play.fill"){confirm=true}.buttonStyle(.borderedProminent).disabled(busy || revision != store.revision)}
            }
            if busy{ProgressView("Traitement local…")}
            if !report.isEmpty{Section("Résultat"){Text(report).textSelection(.enabled)}}
            if let error{Section("À vérifier"){Text(error).foregroundStyle(.red).textSelection(.enabled)}}
        }
        .navigationTitle("Nico AI 0.5")
        .toolbar{ToolbarItem(placement:.confirmationAction){Button("Fermer"){dismiss()}.disabled(busy)}}
        .confirmationDialog("Appliquer le plan vérifié ?",isPresented:$confirm,titleVisibility:.visible){
            Button("Exécuter"){run()};Button("Annuler",role:.cancel){}
        }message:{Text("Les changements sont appliqués à une copie de travail. En cas d’erreur, les modifications du plan sont annulées. Les exports sont des copies.")}
        .fileExporter(isPresented:$exporting,document:exportDoc,contentType:exportType,defaultFilename:exportName){outcome in
            if case .failure(let e)=outcome{error=e.localizedDescription}
            if !exports.isEmpty{Task{@MainActor in try? await Task.sleep(nanoseconds:500_000_000);nextExport()}}
        }
        .sheet(item:$translation){a in
            NavigationStack{if #available(iOS 18.0,*){AITranslate05(pages:(0..<store.pageCount).map{store.document?.page(at:$0)?.string ?? ""},target:a["code"])}
                else{Text("Traduction intégrée disponible avec iOS 18 ou ultérieur.")}}
        }
    }
    @ViewBuilder private var zoneEditor:some View{
        if let page=store.document?.page(at:index),page.rotation%360==0{
            let box=page.bounds(for:.cropBox)
            if let selection,selection.index==index{Text("Sélection : "+selection.text).font(.caption)}
            Text("Trace une zone précise si nécessaire, page \(index+1).").font(.caption)
            GeometryReader{geo in
                let h=geo.size.height,w=geo.size.width
                let r=zone ?? (selection?.index==index ? selection.map{CGRect(x:($0.rect.minX-box.minX)/box.width,y:(box.maxY-$0.rect.maxY)/box.height,width:$0.rect.width/box.width,height:$0.rect.height/box.height)}:nil)
                ZStack(alignment:.topLeading){
                    Image(uiImage:page.thumbnail(of:CGSize(width:w*2,height:h*2),for:.cropBox)).resizable().frame(width:w,height:h)
                    if let r{Rectangle().fill(.blue.opacity(0.18)).overlay(Rectangle().stroke(.blue,lineWidth:2)).frame(width:r.width*w,height:r.height*h).offset(x:r.minX*w,y:r.minY*h)}
                }.clipped().contentShape(Rectangle()).gesture(DragGesture(minimumDistance:3).onChanged{value in
                    let a=dragStart ?? value.startLocation;dragStart=a
                    let x1=min(1,max(0,a.x/w)),y1=min(1,max(0,a.y/h)),x2=min(1,max(0,value.location.x/w)),y2=min(1,max(0,value.location.y/h))
                    zone=CGRect(x:min(x1,x2),y:min(y1,y2),width:abs(x2-x1),height:abs(y2-y1))
                }.onEnded{_ in dragStart=nil})
            }.aspectRatio(box.width/box.height,contentMode:.fit)
            if zone != nil{Button("Reprendre la sélection du document"){zone=nil}}
        }else{Text("Sélectionne une page non tournée pour les opérations de zone.").font(.caption)}
    }
    private func prepare(){
        do{
            plan=try AIPlanner05.plan(command);revision=store.revision;error=nil;report="";fixes=[:];rejected=[]
            if let a=plan.first(where:{$0.kind == .spellAll}){fixes=AIExecutor05.spell(String((store.document?.string ?? "").prefix(200_000)),language:a["language"])}
        }catch{plan=[];self.error=error.localizedDescription}
    }
    private func nextExport(){
        guard !exports.isEmpty else{return}
        let a=exports.removeFirst();exportDoc=Export04(data:a.data);exportType=UTType(filenameExtension:a.ext) ?? .data;exportName=a.name+"."+a.ext;exporting=true
    }
    private func run(){
        guard store.revision==revision else{error=AI05Error.stale.localizedDescription;return}
        error=nil;report=""
        if let a=plan.first,plan.count==1,a.kind.route{
            do{
                switch a.kind{
                case .undo:store.undoLastMark();onPage(min(index,max(0,store.pageCount-1)));report="Annulation terminée."
                case .redo:store.redo();onPage(min(index,max(0,store.pageCount-1)));report="Rétablissement terminé."
                case .save:exports=[AIExport05(name:store.title+"-copie",ext:"pdf",data:try store.normalExport())];nextExport()
                case .translate:guard store.pageCount>0 else{throw AI05Error.document};translation=a
                default:onRoute(a)
                };plan=[]
            }catch{self.error=error.localizedDescription};return
        }
        busy=true
        Task{@MainActor in
            await Task.yield()
            defer{busy=false}
            do{
                let actual=zone.flatMap{r in store.document?.page(at:index).flatMap{PageLogic.cropRect(r,box:$0.bounds(for:.cropBox))}}
                let r=try AIExecutor05.execute(store,actions:plan,index:min(index,max(0,store.pageCount-1)),selection:selection,region:actual,allowReconstruction:allowReconstruction,fixes:fixes.filter{!rejected.contains($0.key)})
                report=r.report.joined(separator:"\n\n")+(r.changed ? "\n\nModification terminée : annulation possible.":"")
                plan=[];onPage(r.index);exports=r.exports
                if !exports.isEmpty{nextExport()}
            }catch{self.error=error.localizedDescription}
        }
    }
}

@available(iOS 18.0,*) struct AITranslate05:View{
    let pages:[String]
    let target:String
    @State private var from="fr"
    @State private var result=""
    @State private var working=false
    @State private var configuration:TranslationSession.Configuration?
    @State private var exportDoc=Export04()
    @State private var exporting=false
    var body:some View{
        Form{
            TextField("Langue source (fr, en…)",text:$from)
            Text("Langue cible : "+target)
            Text("La traduction utilise les modèles Apple sur l’iPhone. Le téléchargement initial des langues peut être nécessaire. Les pages sans texte nécessitent d’abord un OCR. La copie traduite est un PDF texte, sans conservation de la mise en page.").font(.caption)
            Button("Traduire toutes les pages"){
                guard !pages.contains(where:{$0.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty})else{result="Une ou plusieurs pages n’ont pas de texte. Lance l’OCR ou retire les pages vides.";return}
                guard from != target else{result="Choisis une langue source différente.";return}
                working=true;result="";configuration=TranslationSession.Configuration(source:Locale.Language(identifier:from),target:Locale.Language(identifier:target))
            }.disabled(working)
            if working{ProgressView("Traduction locale…")}
            if !result.isEmpty{Text(result).textSelection(.enabled)}
            Button("Exporter traduction PDF"){do{exportDoc=Export04(data:try Self.pdf(result));exporting=true}catch{result=error.localizedDescription}}.disabled(result.isEmpty || working || !result.hasPrefix("Page 1\n"))
        }.navigationTitle("Traduction locale").translationTask(configuration){session in
            do{
                try await session.prepareTranslation()
                var translated:[String]=[]
                for (i,page) in pages.enumerated(){
                    var rest=page[...],chunks:[String]=[]
                    while !rest.isEmpty{
                        try Task.checkCancellation()
                        let chunk=String(rest.prefix(3000));rest=rest.dropFirst(chunk.count)
                        let response=try await session.translate(chunk);chunks.append(response.targetText)
                    }
                    translated.append("Page \(i+1)\n"+chunks.joined(separator:"\n"))
                }
                result=translated.joined(separator:"\n\n")
            }catch{result=error.localizedDescription}
            working=false;configuration=nil
        }.fileExporter(isPresented:$exporting,document:exportDoc,contentType:.pdf,defaultFilename:"Nico-PDF-traduction.pdf"){_ in}
    }
    static func pdf(_ text:String)throws->Data{
        let rect=CGRect(x:0,y:0,width:595,height:842)
        let attr=NSAttributedString(string:text,attributes:[.font:UIFont.systemFont(ofSize:13),.foregroundColor:UIColor.black])
        let framesetter=CTFramesetterCreateWithAttributedString(attr)
        var location=0
        let data=UIGraphicsPDFRenderer(bounds:rect).pdfData{ctx in
            while location<attr.length{
                ctx.beginPage()
                let cg=ctx.cgContext;cg.saveGState();cg.translateBy(x:0,y:rect.height);cg.scaleBy(x:1,y:-1)
                let path=CGPath(rect:rect.insetBy(dx:36,dy:36),transform:nil)
                let frame=CTFramesetterCreateFrame(framesetter,CFRange(location:location,length:0),path,nil)
                CTFrameDraw(frame,cg);cg.restoreGState()
                let visible=CTFrameGetVisibleStringRange(frame)
                guard visible.length>0 else{break};location+=visible.length
            }
        }
        guard location==attr.length,(PDFDocument(data:data)?.pageCount ?? 0)>0 else{throw StudioFailure.renderFailed}
        return data
    }
}
