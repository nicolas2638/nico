import SwiftUI

private let night=Color(red:0.032,green:0.078,blue:0.139)
private let panel=Color(red:0.073,green:0.146,blue:0.227)
private let mint=Color(red:0.41,green:0.95,blue:0.80)
private let muted=Color(red:0.68,green:0.77,blue:0.86)
private let ice=Color(red:0.34,green:0.81,blue:1)
private let warm=Color(red:1,green:0.70,blue:0.47)
private let labels=["Froid","Sec","Auto","Chaud","Ventil."]
private let symbols=["snowflake","drop","sparkles","sun.max.fill","wind"]
private let colors=[ice,Color.cyan,mint,warm,Color(red:0.72,green:0.68,blue:1.0)]

@main struct NicoClim:App {
    @StateObject private var relay=Link()
    @Environment(\.scenePhase) private var phase
    var body: some Scene {
        WindowGroup {
            Controller().environmentObject(relay).tint(mint).preferredColorScheme(.dark)
                .environment(\.locale,Locale(identifier:"fr_BE"))
                .onChange(of:phase){ state in if state == .active {relay.foreground()} }
        }
    }
}
private extension View {
    func card() -> some View {
        self.padding(16).background(panel,in:RoundedRectangle(cornerRadius:24,style:.continuous))
            .overlay(RoundedRectangle(cornerRadius:24,style:.continuous).stroke(Color.white.opacity(0.06)))
    }
    func captionTitle() -> some View {
        self.font(.caption.weight(.bold)).tracking(1.3).foregroundStyle(muted)
    }
    func action(_ color:Color=mint) -> some View {
        self.font(.headline).frame(maxWidth:.infinity,minHeight:52)
            .foregroundStyle(night).background(color,in:RoundedRectangle(cornerRadius:17,style:.continuous))
    }
}
private struct Controller: View {
    @EnvironmentObject var relay:Link
    @State private var pairing=false
    @State private var timeSheet=false
    @AppStorage("temp") private var temp=23
    @AppStorage("mode") private var mode=0
    @AppStorage("fan") private var speed=0
    private var tint:Color {colors[mode]}
    private var set:Setting {Setting(temperature:temp,mode:mode,fan:speed)}
    var body:some View {
        ZStack {
            night.ignoresSafeArea()
            RadialGradient(colors:[tint.opacity(0.14),.clear],center:.topTrailing,startRadius:10,endRadius:495).ignoresSafeArea()
            ScrollView(showsIndicators:false){
                VStack(spacing:18) {
                    title
                    if !relay.paired { intro }
                    dial
                    modes
                    airflow
                    controls
                    extras
                    Text("Les réglages affichés sont tes consignes. Le relais confirme l’émission infrarouge. Seule la clim peut confirmer le résultat.")
                        .font(.footnote).foregroundStyle(muted).padding(.horizontal,6)
                }.padding(.horizontal,18).padding(.vertical,14)
            }
        }
        .sheet(isPresented:$pairing){ Pairing().environmentObject(relay) }
        .sheet(isPresented:$timeSheet){ Schedules(setting:set).environmentObject(relay) }
    }
    var title:some View {
        HStack {
            VStack(alignment:.leading,spacing:4) {
                Text("Nico Clim").font(.largeTitle.bold()).tracking(-1)
                Text("ARISTON  /  ALYS PLUS 35").captionTitle()
            }
            Spacer()
            Button{pairing=true}label:{
                HStack(spacing:7){
                    Image(systemName:relay.paired ? "antenna.radiowaves.left.and.right":"qrcode.viewfinder")
                    Text(relay.paired ? (relay.lastRoute.isEmpty ? "Relais" : relay.lastRoute) : "Associer")
                        .font(.subheadline.bold()).lineLimit(1).minimumScaleFactor(0.8)
                }.padding(.horizontal,13).frame(minHeight:44).background(mint.opacity(0.12),in:Capsule())
            }.disabled(relay.busy)
        }
    }
    var intro:some View {
        VStack(alignment:.leading,spacing:10) {
            Label("Connecte ton Huawei",systemImage:"iphone.radiowaves.left.and.right").font(.headline)
            Text("Sur le P30 Pro, démarre le relais puis touche « Associer un iPhone ».").font(.subheadline).foregroundStyle(muted)
            Button{pairing=true}label:{Label("Scanner le code",systemImage:"qrcode.viewfinder").action()}
        }.frame(maxWidth:.infinity,alignment:.leading).card()
    }
    var dial:some View {
        HStack(spacing:0) {
            step(-1)
            ZStack {
                Circle().fill(RadialGradient(colors:[tint.opacity(0.14),.clear],center:.center,startRadius:20,endRadius:125))
                ticks
                Circle().trim(from:0,to:0.75).stroke(tint.opacity(0.16),style:StrokeStyle(lineWidth:7,lineCap:.round))
                    .rotationEffect(.degrees(135))
                Circle().trim(from:0,to:CGFloat(temp-17)/13*0.75)
                    .stroke(AngularGradient(colors:[ice,tint,tint],center:.center),style:StrokeStyle(lineWidth:7,lineCap:.round))
                    .rotationEffect(.degrees(135)).shadow(color:tint.opacity(0.55),radius:7)
                    .opacity(mode==4 ? 0 : 1)
                VStack(spacing:3) {
                    Image(systemName:symbols[mode]).font(.title2).foregroundStyle(tint)
                    if mode==4 {
                        Text("Ventilation").font(.title2.bold()).frame(height:65)
                    } else {
                        HStack(alignment:.top,spacing:0) {
                            Text("\(temp)").font(.system(size:66,weight:.semibold,design:.rounded)).monospacedDigit()
                            Text("°C").font(.title3.bold()).foregroundStyle(tint).padding(.top,12)
                        }
                    }
                    Text(mode==4 ? "AIR SEUL" : "CONSIGNE").captionTitle()
                }
            }.aspectRatio(1,contentMode:.fit).frame(maxWidth:245).padding(.horizontal,6)
                .animation(.easeOut(duration:0.24),value:temp)
        }.padding(.top,6).padding(.bottom,-10)
    }
    var ticks:some View {
        ZStack {
            ForEach(0..<40,id:\.self) { i in
                Capsule().fill(muted.opacity(i%3==0 ? 0.6:0.17)).frame(width:1.5,height:i%3==0 ? 7:4)
                    .frame(maxHeight:.infinity,alignment:.top)
                    .rotationEffect(.degrees(-135+Double(i)*270/39))
            }
        }.padding(11)
    }
    func step(_ delta:Int)->some View {
        Button{temp=min(30,max(17,temp+delta))}label:{
            Image(systemName:delta<0 ? "minus":"plus").font(.title3.bold())
                .frame(width:50,height:50).foregroundStyle(.white).background(panel,in:Circle())
                .overlay(Circle().stroke(tint.opacity(0.32)))
        }.disabled(mode==4 || !(17...30).contains(temp+delta))
            .opacity(mode==4 || !(17...30).contains(temp+delta) ? 0.32:1)
            .accessibilityLabel(delta<0 ? "Baisser d’un degré":"Monter d’un degré")
    }
    var modes:some View {
        HStack(spacing:6){
            ForEach(0..<5,id:\.self){ i in
                Button{mode=i}label:{
                    VStack(spacing:8){
                        Image(systemName:symbols[i]).font(.system(size:21,weight:.medium))
                        Text(labels[i]).font(.caption.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.8)
                    }.frame(maxWidth:.infinity,minHeight:71)
                        .background(mode==i ? colors[i] : panel,in:RoundedRectangle(cornerRadius:17))
                        .foregroundStyle(mode==i ? night : muted)
                }.accessibilityAddTraits(mode==i ? .isSelected : [])
            }
        }
    }
    var airflow:some View {
        VStack(alignment:.leading,spacing:9) {
            Text("VENTILATION").captionTitle()
            if mode==1 || mode==2 {
                Text("Vitesse automatique dans ce mode").font(.subheadline).foregroundStyle(muted)
            } else {
                Picker("Vitesse",selection:$speed) {
                    Text("Auto").tag(0);Text("Douce").tag(1);Text("Moyenne").tag(2);Text("Forte").tag(3)
                }.pickerStyle(.segmented)
            }
        }.frame(maxWidth:.infinity,alignment:.leading)
    }
    var controls:some View {
        VStack(spacing:12){
            HStack(spacing:12) {
                Button{relay.send(.on,set)}label:{Label("Appliquer",systemImage:"power").action(tint)}
                Button{relay.send(.off,set)}label:{Label("Arrêt",systemImage:"stop.fill").action(Color(red:1,green:0.76,blue:0.72))}
                    .frame(width:114)
            }.disabled(relay.busy || !relay.paired).opacity(!relay.paired ? 0.5:1)
            Receipt()
        }
    }
    var extras:some View {
        VStack(spacing:12) {
            HStack{
                Text("COMMANDES").captionTitle()
                Spacer()
                Button{ timeSheet=true }label:{Label("Horaires",systemImage:"clock").font(.subheadline.bold()).frame(height:42)}
            }
            HStack(spacing:6) {
                extra("Oscillation","arrow.up.and.down",.swing)
                extra("Turbo","bolt.fill",.turbo)
                extra("Affichage","lightbulb",.light)
            }
        }.disabled(!relay.paired || relay.busy).card()
    }
    func extra(_ title:String,_ symbol:String,_ op:Command)->some View {
        Button{relay.send(op,set)}label:{
            VStack(spacing:8){
                Image(systemName:symbol).font(.title3)
                Text(title).font(.caption.bold()).lineLimit(1).minimumScaleFactor(0.75)
            }.frame(maxWidth:.infinity,minHeight:62).foregroundStyle(.white)
                .background(.white.opacity(0.06),in:RoundedRectangle(cornerRadius:14))
        }
    }
}
private struct Receipt:View {
    @EnvironmentObject var relay:Link
    var body:some View {
        HStack(alignment:.center,spacing:8) {
            if relay.busy {ProgressView().tint(mint)}
            else {Image(systemName:relay.success ? "checkmark.circle.fill":"info.circle").foregroundStyle(relay.success ? mint:muted)}
            Text(relay.message).font(.subheadline).foregroundStyle(relay.success ? mint:muted).fixedSize(horizontal:false,vertical:true)
        }.frame(maxWidth:.infinity,alignment:.leading).accessibilityElement(children:.combine)
    }
}
private struct Schedules:View {
    @EnvironmentObject var relay:Link
    @Environment(\.dismiss) var dismiss
    var setting:Setting
    @State private var at=Date().addingTimeInterval(3600)
    @State private var on=false
    var body:some View {
        NavigationStack {
            ScrollView {
                VStack(alignment:.leading,spacing:18) {
                    Text("Le Huawei garde un horaire de marche et un d’arrêt. Un nouvel envoi remplace celui du même type.").foregroundStyle(muted)
                    Picker("Action",selection:$on){Text("Arrêt").tag(false);Text("Marche").tag(true)}.pickerStyle(.segmented)
                    DatePicker("Heure",selection:$at,displayedComponents:.hourAndMinute).datePickerStyle(.wheel).labelsHidden()
                        .frame(maxWidth:.infinity).background(panel,in:RoundedRectangle(cornerRadius:24))
                    if on {
                        Text("Marche · "+labels[setting.mode]+(setting.mode==4 ? "" : " · \(setting.temperature) °C")).font(.headline)
                    }
                    Text("Une seule fois, à la prochaine occurrence sur l’horloge du Huawei. Le relais doit rester actif.").font(.footnote).foregroundStyle(muted)
                    Button{
                        let hm=Calendar.current.dateComponents([.hour,.minute],from:at)
                        relay.send(on ? .planOn:.planOff,setting,minutes:(hm.hour ?? 0)*60+(hm.minute ?? 0))
                    } label:{Text("Programmer sur le Huawei").action()}.disabled(relay.busy)
                    Button{relay.send(on ? .planOn:.planOff,setting)}label:{
                        Text(on ? "Annuler la marche programmée":"Annuler l’arrêt programmé").frame(maxWidth:.infinity,minHeight:44)
                    }.disabled(relay.busy)
                    Receipt()
                }.padding(20)
            }.background(night).navigationTitle("Horaires").toolbar{
                ToolbarItem(placement:.confirmationAction){Button("Fermer"){dismiss()}}
            }
        }
    }
}
private struct Pairing:View {
    @EnvironmentObject var relay:Link
    @Environment(\.dismiss) var dismiss
    @State private var secret=""
    @State private var ip=""
    @State private var scan=false
    @State private var manual=false
    @State private var error=""
    @State private var confirm=false
    func apply(_ value:String,_ addr:String) {
        scan=false
        if let m=relay.pair(value,ip:addr){error=m;return}
        secret="";ip="";manual=false;error=""
    }
    var body:some View {
        NavigationStack {
            ScrollView {
                VStack(alignment:.leading,spacing:18) {
                    if relay.paired {connection}
                    VStack(alignment:.leading,spacing:14) {
                        Text(relay.paired ? "Actualiser l’association":"Associer le P30 Pro").font(.title2.bold())
                        Text("Ouvre « Associer un iPhone » sur le Huawei. Le code reste privé.").foregroundStyle(muted)
                        if scan {
                            Camera(capture:{ value in
                                let a=value.components(separatedBy:":")
                                if a.count==3 {apply(a[1],a[2])}
                                else {scan=false;error="Code non reconnu."}
                            },blocked:{scan=false;manual=true;error="Caméra indisponible. Utilise la clé manuelle."})
                            .frame(height:255).clipShape(RoundedRectangle(cornerRadius:18))
                            Button("Arrêter la caméra"){scan=false}
                        } else {
                            Button{scan=true;error=""}label:{Label("Scanner le QR code",systemImage:"qrcode.viewfinder").action()}
                        }
                        DisclosureGroup("Saisie manuelle",isExpanded:$manual){
                            VStack(alignment:.leading,spacing:10){
                                SecureField("Clé du Huawei",text:$secret).textContentType(.oneTimeCode).autocorrectionDisabled().textInputAutocapitalization(.never)
                                TextField("IPv4 du Huawei (facultatif)",text:$ip).keyboardType(.decimalPad)
                                Button{apply(secret,ip)}label:{Text("Enregistrer").frame(maxWidth:.infinity,minHeight:44)}
                            }.textFieldStyle(.roundedBorder).padding(.top,8)
                        }
                        if !error.isEmpty {Text(error).font(.footnote).foregroundStyle(warm)}
                    }.disabled(relay.busy).card()
                    if relay.paired {
                        Button("Oublier ce relais",role:.destructive){confirm=true}.disabled(relay.busy)
                        .confirmationDialog("Retirer la clé de cet iPhone ?",isPresented:$confirm,titleVisibility:.visible) {
                            Button("Oublier",role:.destructive){relay.forget()}
                        }
                    }
                    Text("Nico Clim • 0.1.0   /   Connexion locale").font(.caption).foregroundStyle(muted)
                }.padding(18)
            }.background(night).navigationTitle("Relais").toolbar{
                ToolbarItem(placement:.confirmationAction){Button("Terminé"){dismiss()}}
            }
        }.interactiveDismissDisabled(relay.busy)
    }
    var connection:some View {
        VStack(alignment:.leading,spacing:13){
            Picker("Connexion",selection:$relay.preference) {
                ForEach(Route.allCases,id:\.self){ route in Text(route.rawValue).tag(route) }
            }.pickerStyle(.segmented).disabled(relay.busy)
            if relay.preference == .auto {Text("Priorité au Wi-Fi. Si le relais ne répond pas, l’iPhone essaie le Bluetooth.").font(.footnote).foregroundStyle(muted)}
            Label("Wi-Fi   ·   "+relay.wifi,systemImage:"wifi")
            Label("Bluetooth   ·   "+relay.bluetooth,systemImage:"antenna.radiowaves.left.and.right")
            if !relay.profile.isEmpty {Label("Profil   ·   "+relay.profile,systemImage:"dot.radiowaves.right")}
            Button{relay.send(.ping)}label:{Text("Tester la liaison").action(ice)}.disabled(relay.busy)
            Receipt()
        }.card()
    }
}
