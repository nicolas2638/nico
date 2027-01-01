import SwiftUI
import PDFKit
import UIKit
import UniformTypeIdentifiers

// A fresh file export for plain text and PNG snapshots.
struct ProExport:FileDocument{
    static var readableContentTypes:[UTType]{[.plainText,.png]}
    var data=Data()
    init(data:Data=Data()){self.data=data}
    init(configuration:ReadConfiguration)throws{data=configuration.file.regularFileContents ?? Data()}
    func fileWrapper(configuration:WriteConfiguration)throws->FileWrapper{FileWrapper(regularFileWithContents:data)}
}

enum ProTool:String,Identifiable,CaseIterable{
    case image="Ajouter image",replaceImage="Remplacer image / zone",erase="Effacer une zone",table="Insérer tableau",replaceTable="Remplacer tableau",signature="Signature manuscrite",crop="Rogner page",link="Ajouter lien"
    var id:String{rawValue}
    var erase:Bool{self == .replaceImage || self == .erase || self == .replaceTable}
    var needsImage:Bool{self == .image || self == .replaceImage || self == .signature}
    var needsTable:Bool{self == .table || self == .replaceTable}
}
struct ProRequest:Identifiable{let id=UUID();let index:Int;let tool:ProTool}

@MainActor func localImage(_ url:URL)throws->UIImage{
    let scoped=url.startAccessingSecurityScopedResource();defer{if scoped{url.stopAccessingSecurityScopedResource()}}
    guard let size=try? url.resourceValues(forKeys:[.fileSizeKey]).fileSize,size<=30_000_000 else{throw StudioFailure.tooLarge}
    let data=try Data(contentsOf:url)
    guard data.count<=30_000_000,let image=UIImage(data:data),image.size.width*image.size.height*image.scale*image.scale<=30_000_000 else{throw StudioFailure.tooLarge}
    return image
}

struct ProZoneEditor:View{
    @Environment(\.dismiss) private var dismiss
    let request:ProRequest
    let page:PDFPage
    var apply:(CGRect,UIImage?,[[String]]?,CGFloat,String)->Void
    @State private var zone=CGRect(x:0.15,y:0.25,width:0.7,height:0.25)
    @State private var thumbnail:UIImage?
    @State private var image:UIImage?
    @State private var table="Colonne A;Colonne B\nValeur 1;Valeur 2"
    @State private var size:CGFloat=10
    @State private var link="https://"
    @State private var importImage=false
    @State private var signOpen=false
    @State private var error:String?
    @State private var confirm=false
    private var valid:Bool{
        (!request.tool.needsImage || image != nil) && (!request.tool.needsTable || !table.isEmpty) && (request.tool != .link || (URL(string:link)?.host != nil))
    }
    var body:some View{
        Form{
            Section("Sélection sur la page \(request.index+1)"){
                if let thumbnail{preview(thumbnail)}
                Text("Trace le rectangle à modifier. Affine-le avec les curseurs.").font(.caption).foregroundStyle(.secondary)
                slider("X",Binding(get:{zone.minX},set:{zone.origin.x=min(max(0,$0),1-zone.width)}),0...1)
                slider("Y",Binding(get:{zone.minY},set:{zone.origin.y=min(max(0,$0),1-zone.height)}),0...1)
                slider("Largeur",Binding(get:{zone.width},set:{zone.size.width=min(max(0.01,$0),1-zone.minX)}),0.01...1)
                slider("Hauteur",Binding(get:{zone.height},set:{zone.size.height=min(max(0.01,$0),1-zone.minY)}),0.01...1)
            }
            if request.tool.needsImage{
                Section("Image"){
                    if let image{Image(uiImage:image).resizable().scaledToFit().frame(maxHeight:150)}
                    if request.tool == .signature{Button("Dessiner ma signature"){signOpen=true};Text("Signature manuscrite, pas de signature cryptographique.").font(.caption)}
                    else{Button("Choisir une image"){importImage=true}}
                }
            }
            if request.tool.needsTable{
                Section("Cellules : séparateur ;"){
                    TextEditor(text:$table).frame(minHeight:120).font(.system(.body,design:.monospaced))
                    Stepper("Taille \(Int(size)) pt",value:$size,in:4...36,step:1)
                }
            }
            if request.tool == .link{Section("Lien web"){TextField("https://",text:$link).textContentType(.URL).keyboardType(.URL).textInputAutocapitalization(.never).autocorrectionDisabled()}}
            if request.tool.erase{Section{Text("Seule cette page sera reconstruite en image; les autres pages gardent leur contenu PDF. Le texte natif et les fonctions interactives de la page reconstruite peuvent disparaître. Ce n’est pas le caviardage sécurisé de tout le document.").font(.caption).foregroundStyle(.orange)}}
            else if request.tool == .crop{Section{Text("Le rognage ne supprime pas les données en dehors de la zone. Utilise le caviardage pour les données sensibles.").font(.caption).foregroundStyle(.orange)}}
            else if request.tool.needsImage || request.tool.needsTable{Section{Text("La page est recomposée dans un nouveau PDF. Vérifie les annotations et champs interactifs après l’insertion.").font(.caption).foregroundStyle(.secondary)}}
        }.navigationTitle(request.tool.rawValue)
        .toolbar{ToolbarItem(placement:.cancellationAction){Button("Annuler"){dismiss()}};ToolbarItem(placement:.confirmationAction){Button("Appliquer"){if request.tool.erase || request.tool == .crop{confirm=true}else{perform()}}.disabled(!valid)}}
        .confirmationDialog("Confirmer la modification ?",isPresented:$confirm,titleVisibility:.visible){Button("Appliquer"){perform()};Button("Annuler",role:.cancel){}}
        .onAppear{thumbnail=page.thumbnail(of:CGSize(width:900,height:1200),for:.cropBox)}
        .fileImporter(isPresented:$importImage,allowedContentTypes:[.image]){result in do{image=try localImage(result.get())}catch{self.error=error.localizedDescription}}
        .sheet(isPresented:$signOpen){NavigationStack{SignaturePad{drawing in image=drawing;signOpen=false}}}
        .alert("Modifications",isPresented:Binding(get:{error != nil},set:{if !$0{error=nil}})){Button("OK"){error=nil}}message:{Text(error ?? "")}
    }
    private func slider(_ label:String,_ value:Binding<CGFloat>,_ range:ClosedRange<CGFloat>)->some View{HStack{Text(label).font(.caption).frame(width:65,alignment:.leading);Slider(value:value,in:range)}}
    private func preview(_ image:UIImage)->some View{
        GeometryReader{geo in
            ZStack(alignment:.topLeading){Image(uiImage:image).resizable().frame(width:geo.size.width,height:geo.size.height);Rectangle().fill(Color.indigo.opacity(0.2)).overlay(Rectangle().stroke(.indigo,lineWidth:2)).frame(width:zone.width*geo.size.width,height:zone.height*geo.size.height).offset(x:zone.minX*geo.size.width,y:zone.minY*geo.size.height)}
                .contentShape(Rectangle()).gesture(DragGesture(minimumDistance:3).onChanged{v in
                    let w=max(1,geo.size.width),h=max(1,geo.size.height)
                    let a=CGPoint(x:min(1,max(0,v.startLocation.x/w)),y:min(1,max(0,v.startLocation.y/h)))
                    let b=CGPoint(x:min(1,max(0,v.location.x/w)),y:min(1,max(0,v.location.y/h)))
                    if abs(a.x-b.x)>0.01 && abs(a.y-b.y)>0.01{zone=CGRect(x:min(a.x,b.x),y:min(a.y,b.y),width:abs(a.x-b.x),height:abs(a.y-b.y))}
                })
        }.aspectRatio(max(0.1,image.size.width/max(1,image.size.height)),contentMode:.fit)
    }
    private func perform(){
        do{guard let rect=PageLogic.cropRect(zone,box:page.bounds(for:.cropBox))else{throw AdvancedFailure.region};let cells=request.tool.needsTable ? try ProPDF.parseTable(table):nil;apply(rect,image,cells,size,link)}catch{self.error=error.localizedDescription}
    }
}

struct SignaturePad:View{
    @Environment(\.dismiss) private var dismiss
    @State private var strokes:[[CGPoint]]=[]
    @State private var active:[CGPoint]=[]
    var onApply:(UIImage)->Void
    var body:some View{
        VStack(spacing:16){
            Text("Dessine ta signature").font(.headline)
            GeometryReader{geo in
                ZStack{RoundedRectangle(cornerRadius:12).fill(Color.white);Canvas{ctx,size in
                    for stroke in strokes+[active]{guard let first=stroke.first else{continue};var path=Path();path.move(to:CGPoint(x:first.x*size.width,y:first.y*size.height));for pt in stroke.dropFirst(){path.addLine(to:CGPoint(x:pt.x*size.width,y:pt.y*size.height))};ctx.stroke(path,with:.color(.blue),style:StrokeStyle(lineWidth:3,lineCap:.round,lineJoin:.round))}
                }}
                .overlay(RoundedRectangle(cornerRadius:12).stroke(Color.secondary.opacity(0.4)))
                .gesture(DragGesture(minimumDistance:0)
                    .onChanged { v in
                        let x = min(1, max(0, v.location.x / max(1, geo.size.width)))
                        let y = min(1, max(0, v.location.y / max(1, geo.size.height)))
                        active.append(CGPoint(x: x, y: y))
                    }
                    .onEnded { _ in
                        if active.count > 1 { strokes.append(active) }
                        active = []
                    })
            }.frame(height:180)
            HStack{Button("Effacer"){strokes=[];active=[]};Spacer();Button("Insérer"){export()}.buttonStyle(.borderedProminent).disabled(strokes.isEmpty)}
            Spacer()
        }.padding().navigationTitle("Signature").toolbar{ToolbarItem(placement:.cancellationAction){Button("Annuler"){dismiss()}}}
    }
    private func export(){
        let size=CGSize(width:1000,height:500);let f=UIGraphicsImageRendererFormat();f.scale=1;f.opaque=false
        let image=UIGraphicsImageRenderer(size:size,format:f).image{_ in
            UIColor.systemBlue.setStroke()
            for stroke in strokes{guard let first=stroke.first else{continue};let path=UIBezierPath();path.lineWidth=7;path.lineCapStyle = .round;path.move(to:CGPoint(x:first.x*size.width,y:first.y*size.height));for p in stroke.dropFirst(){path.addLine(to:CGPoint(x:p.x*size.width,y:p.y*size.height))};path.stroke()}
        };onApply(image)
    }
}

struct ProFindSheet:View{
    @Environment(\.dismiss) private var dismiss
    @EnvironmentObject private var store:StudioStore
    @State private var query=""
    @State private var replacement=""
    @State private var results:[ProMatch]=[]
    @State private var searched=false
    @State private var confirm=false
    @State private var status=""
    var onSelect:(ProMatch)->Void
    var body:some View{
        Form{
            Section("Rechercher le texte exact"){
                TextField("Lettres, chiffres ou mots",text:$query).autocorrectionDisabled()
                Button("Chercher"){results=store.matches(query);searched=true;status="\(results.count) résultat(s)"}.disabled(query.isEmpty)
                if searched{Text(status).font(.caption)}
            }
            if !results.isEmpty{Section("Résultats"){
                ForEach(results.prefix(200)){m in Button("Page \(m.index+1) · \(m.text)"){onSelect(m)}}
            }}
            Section("Remplacement global"){
                TextField("Nouveau texte (vide = effacer)",text:$replacement)
                Button("Remplacer toutes les occurrences compatibles"){confirm=true}.disabled(query.isEmpty)
                Text("Les pages concernées sont reconstruites, les autres restent des PDF. Les polices et la mise en page ne sont pas automatiquement reproduites. Les occurrences scannées doivent être reconnues par OCR d'abord.").font(.caption).foregroundStyle(.secondary)
            }
        }.navigationTitle("Chercher / remplacer")
        .toolbar{ToolbarItem(placement:.confirmationAction){Button("Terminé"){dismiss()}}}
        .confirmationDialog("Appliquer les remplacements ?",isPresented:$confirm,titleVisibility:.visible){
            Button("Appliquer"){
                do{let (n,k)=try store.replaceAll(query,replacement);status="\(n) modifiée(s), \(k) ignorée(s)";results=[];searched=true}catch{status=error.localizedDescription;searched=true}
            }
            Button("Annuler",role:.cancel){}
        }
    }
}

struct ProFormSheet:View{
    @Environment(\.dismiss) private var dismiss
    @EnvironmentObject private var store:StudioStore
    @State private var chosen:ProFormField?
    @State private var value=""
    @State private var status=""
    var body:some View{
        Form{
            let fields=store.formFields
            if fields.isEmpty{Text("Aucun champ texte AcroForm accessible dans ce document.")}
            else{Section("Champs texte"){ForEach(fields){f in Button("Page \(f.index+1) · \(f.name): \(f.value)"){chosen=f;value=f.value}}}}
            if let chosen{Section(chosen.name){TextField("Valeur",text:$value);Button("Enregistrer"){do{try store.fillForm(chosen,value:value);status="Champ modifié";self.chosen=nil}catch{status=error.localizedDescription}}}}
            if !status.isEmpty{Text(status).font(.caption)}
        }.navigationTitle("Formulaires").toolbar{ToolbarItem(placement:.confirmationAction){Button("Terminé"){dismiss()}}}
    }
}
