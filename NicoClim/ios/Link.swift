import Foundation
import SwiftUI
import CoreBluetooth
import Network
import Security

private enum Vault {
    static let base: [String:Any] = [kSecClass as String:kSecClassGenericPassword,
        kSecAttrService as String:"be.nicoclim.relay",kSecAttrAccount as String:"local-key"]
    static func get()->String? {
        var q=base; q[kSecReturnData as String]=true
        var item:CFTypeRef?
        guard SecItemCopyMatching(q as CFDictionary,&item)==errSecSuccess,let d=item as? Data else{return nil}
        return String(data:d,encoding:.utf8)
    }
    static func put(_ key:String)->Bool {
        var q=base
        let update=[kSecValueData as String:Data(key.utf8)]
        if SecItemUpdate(q as CFDictionary, update as CFDictionary)==errSecSuccess{return true}
        q[kSecAttrAccessible as String]=kSecAttrAccessibleWhenUnlockedThisDeviceOnly
        q[kSecValueData as String]=Data(key.utf8)
        return SecItemAdd(q as CFDictionary,nil)==errSecSuccess
    }
    static func remove(){SecItemDelete(base as CFDictionary)}
}

// Tous les callbacks réseau, Bluetooth et toutes les mutations d’interface passent par la file principale.
final class Link: NSObject, ObservableObject, CBCentralManagerDelegate, CBPeripheralDelegate {
    @Published private(set) var paired=false
    @Published private(set) var address=UserDefaults.standard.string(forKey:"addr") ?? ""
    @Published private(set) var bluetooth="En attente"
    @Published private(set) var wifi="En attente"
    @Published private(set) var busy=false
    @Published private(set) var message="Associe le relais pour commencer."
    @Published private(set) var success=false
    @Published private(set) var lastRoute=""
    @Published private(set) var profile=""
    @Published private(set) var scanning=false
    @Published var preference=Route(rawValue:UserDefaults.standard.string(forKey:"route") ?? "") ?? .auto {
        didSet {UserDefaults.standard.set(preference.rawValue,forKey:"route"); if paired {startBLE()}}
    }
    private var protocolKey:Wire?
    private var nonce=UInt8.random(in:0...255)
    private var manager:CBCentralManager?
    private var peer:CBPeripheral?
    private var io:CBCharacteristic?
    private var browser:NWBrowser?
    private var endpoint:NWEndpoint?
    private let monitor=NWPathMonitor(requiredInterfaceType:.wifi)
    private var wifiReady=false
    private var connection:NWConnection?
    private var backoff=Date.distantPast
    private var request=Data()
    private var action:Command = .ping
    private var detail=""
    private var choices:[Route]=[]
    private var active:Route?
    private var attempt=0
    private var timeout:DispatchWorkItem?
    private var waitingBLE=false
    private var sentBLE=false
    private var currentBLE:CBPeripheral?
    private var discoveryToken=0

    override init() {
        super.init()
        monitor.pathUpdateHandler={ [weak self] path in
            guard let self=self else{return}
            self.wifiReady=(path.status == .satisfied)
            if !self.wifiReady {self.endpoint=nil}
            self.backoff = .distantPast
            self.updateWifi()
        }
        monitor.start(queue:.main)
        if let key=Vault.get(), let w=Wire(key) { install(w) }
    }
    private func install(_ w: Wire) {
        protocolKey=w;paired=true
        message="Prêt à tester la liaison avec le Huawei."
        lastRoute="";profile="";success=false;backoff = .distantPast
        startBrowser();startBLE()
    }
    private func updateWifi(){
        if !wifiReady{wifi="Hors réseau"}
        else if endpoint != nil{wifi="Relais détecté"}
        else if !address.isEmpty{wifi="IP enregistrée"}
        else{wifi="Recherche…"}
    }
    func pair(_ secret:String,ip:String)->String? {
        let s=secret.trimmingCharacters(in:.whitespacesAndNewlines)
        let h=ip.trimmingCharacters(in:.whitespacesAndNewlines)
        guard let w=Wire(s) else{return "La clé doit contenir 32 chiffres ou lettres de A à F."}
        if !h.isEmpty && IPv4Address(h)==nil {return "Vérifie l’adresse IPv4 ou laisse le champ vide."}
        guard Vault.put(s) else{return "L’iPhone ne peut pas conserver la clé dans son trousseau."}
        reset();address=h;UserDefaults.standard.set(h,forKey:"addr")
        install(w);return nil
    }
    func forget(){
        reset();Vault.remove();address="";UserDefaults.standard.removeObject(forKey:"addr")
        message="Associe le relais pour commencer."
    }
    private func reset() {
        attempt+=1;timeout?.cancel();connection?.cancel();connection=nil;active=nil
        busy=false;paired=false;choices=[];protocolKey=nil
        browser?.cancel();browser=nil;endpoint=nil
        disconnect();updateWifi()
    }
    func foreground(){
        guard paired else{return}
        if browser==nil {startBrowser()}
        if io==nil {startBLE()}
    }
    private func startBrowser(){
        guard let w=protocolKey else{return}
        browser?.cancel()
        let p=NWParameters.tcp;p.requiredInterfaceType = .wifi
        let b=NWBrowser(for:.bonjour(type:"_nicoclim._tcp",domain:"local."),using:p)
        browser=b
        b.browseResultsChangedHandler={ [weak self,weak b] results,_ in
            guard let self=self, self.browser===b else{return}
            self.endpoint=results.first(where:{ r in
                if case let .service(name,_,_,_)=r.endpoint{return name.lowercased().hasPrefix(w.name.lowercased())}
                return false
            })?.endpoint
            self.updateWifi()
        }
        b.stateUpdateHandler={ [weak self,weak b] state in
            guard let self=self,self.browser===b else{return}
            if case .failed = state {self.browser=nil;self.endpoint=nil;self.updateWifi()}
        }
        b.start(queue:.main)
    }
    private func disconnect(){
        discoveryToken+=1
        waitingBLE=false;sentBLE=false;currentBLE=nil;io=nil
        if let m=manager,m.state == .poweredOn {
            if m.isScanning {m.stopScan()}
            if let p=peer {m.cancelPeripheralConnection(p)}
        }
        peer?.delegate=nil;peer=nil;scanning=false
        bluetooth="En attente"
    }
    private func startBLE(){
        if preference == .wifi {
            disconnect();bluetooth="Non utilisé";return
        }
        if manager==nil {manager=CBCentralManager(delegate:self,queue:.main)}
        else if let m=manager {centralManagerDidUpdateState(m)}
    }
    func centralManagerDidUpdateState(_ central:CBCentralManager) {
        guard paired,preference != .wifi else{return}
        switch central.state {
        case .poweredOn: findRelay()
        default:
            peer=nil;io=nil;currentBLE=nil;scanning=false
            bluetooth=central.state == .poweredOff ? "Désactivé" : central.state == .unauthorized ? "Accès refusé" : "Indisponible"
            if active == .ble { failAttempt() }
        }
    }
    private func findRelay() {
        guard let m=manager, m.state == .poweredOn, let w=protocolKey,preference != .wifi,peer==nil else{return}
        bluetooth="Recherche…";scanning=true
        if !m.isScanning {m.scanForPeripherals(withServices:[CBUUID(string:w.uuid)],options:nil)}
    }
    func centralManager(_ central:CBCentralManager,didDiscover peripheral:CBPeripheral,
                        advertisementData:[String:Any],rssi RSSI:NSNumber) {
        guard let w=protocolKey,preference != .wifi,peer==nil,
              let services=advertisementData[CBAdvertisementDataServiceUUIDsKey] as? [CBUUID],
              services.contains(CBUUID(string:w.uuid)) else{return}
        central.stopScan();scanning=false;peer=peripheral;peripheral.delegate=self
        bluetooth="Connexion…";central.connect(peripheral,options:nil)
        discoveryToken+=1;let token=discoveryToken
        DispatchQueue.main.asyncAfter(deadline:.now()+7){[weak self] in
            guard let self=self,self.discoveryToken==token,self.io==nil else{return}
            self.drop(peripheral)
        }
    }
    private func drop(_ p:CBPeripheral) {
        guard peer===p else{return}
        discoveryToken+=1;io=nil;peer=nil;currentBLE=nil;p.delegate=nil
        if p.state != .disconnected {manager?.cancelPeripheralConnection(p)}
        bluetooth="Déconnecté"
        if active == .ble && sentBLE {failAttempt()}
        DispatchQueue.main.asyncAfter(deadline:.now()+0.8){[weak self] in self?.findRelay()}
    }
    func centralManager(_ central:CBCentralManager,didFailToConnect peripheral:CBPeripheral,error:Error?){drop(peripheral)}
    func centralManager(_ central:CBCentralManager,didDisconnectPeripheral peripheral:CBPeripheral,error:Error?){drop(peripheral)}
    func centralManager(_ central:CBCentralManager,didConnect peripheral:CBPeripheral) {
        guard peripheral===peer,let w=protocolKey else{return}
        peripheral.discoverServices([CBUUID(string:w.uuid)])
    }
    func peripheral(_ p:CBPeripheral,didDiscoverServices error:Error?){
        guard p===peer,let w=protocolKey,error==nil,
              let service=p.services?.first(where:{$0.uuid==CBUUID(string:w.uuid)}) else{drop(p);return}
        p.discoverCharacteristics([CBUUID(string:Wire.charID)],for:service)
    }
    func peripheral(_ p:CBPeripheral,didDiscoverCharacteristicsFor service:CBService,error:Error?){
        guard p===peer,error==nil,let c=service.characteristics?.first(where:{$0.uuid==CBUUID(string:Wire.charID)}),
              c.properties.contains(.write),c.properties.contains(.read) else{drop(p);return}
        io=c;bluetooth="Connecté"
        if waitingBLE && active == .ble{writeBLE()}
    }
    private func writeBLE() {
        guard let p=peer,p.state == .connected,let c=io else{
            waitingBLE=true
            if let m=manager,m.state != .poweredOn && m.state != .unknown && m.state != .resetting {failAttempt();return}
            startBLE();return
        }
        waitingBLE=false;sentBLE=true;currentBLE=p
        p.writeValue(request,for:c,type:.withResponse)
    }
    func peripheral(_ p:CBPeripheral,didWriteValueFor characteristic:CBCharacteristic,error:Error?) {
        guard active == .ble,p===currentBLE,characteristic===io else{return}
        if error != nil {failAttempt();return}
        p.readValue(for:characteristic)
    }
    func peripheral(_ p:CBPeripheral,didUpdateValueFor characteristic:CBCharacteristic,error:Error?) {
        guard active == .ble,p===currentBLE,characteristic===io else{return}
        if error==nil,let d=characteristic.value {received(d)}else{failAttempt()}
    }
    func send(_ op:Command,_ setting:Setting=Setting(),minutes:Int?=nil) {
        guard !busy,let w=protocolKey else{return}
        action=op;nonce &+= 1
        request=w.make(op,setting,minutes:minutes,nonce:nonce)
        if op == .planOn || op == .planOff {
            if let t=minutes {detail=String(format:"%@ à %02d:%02d · enregistré",op.description,t/60,t%60)}
            else {detail="Horaire annulé"}
        } else if op == .on {
            let mode=["Froid","Déshumidification","Auto","Chauffage","Ventilation"][setting.mode]
            detail=mode+(setting.mode==4 ? "" : " \(setting.temperature) °C")+" · IR émis"
        } else {detail=op == .ping ? "Relais joignable" : op.description+" · IR émis"}
        success=false;busy=true
        choices=preference.choices(wifi:wifiReady,bluetooth:io != nil,recentWifiFailure:Date()<backoff)
        next()
    }
    private func next() {
        guard !choices.isEmpty else{
            finish("Pas de confirmation. Vérifie le relais, la portée et les autorisations.",false)
            return
        }
        attempt+=1;let ticket=attempt
        let r=choices.removeFirst();active=r
        waitingBLE=false;sentBLE=false;currentBLE=nil
        message="Envoi par "+r.rawValue+"…"
        let task=DispatchWorkItem{[weak self] in
            guard let self=self,self.attempt==ticket,self.busy else{return}
            self.failAttempt()
        }
        timeout=task
        if r == .wifi {
            let destination:NWEndpoint
            if let target=endpoint {destination=target}
            else if !address.isEmpty {destination = .hostPort(host:NWEndpoint.Host(address),port:48321)}
            else {failAttempt();return}
            let parameters=NWParameters.tcp
            parameters.requiredInterfaceType = .wifi
            let link=NWConnection(to:destination,using:parameters)
            connection=link
            link.stateUpdateHandler={ [weak self,weak link] state in
                guard let self=self,let link=link,self.attempt==ticket else{return}
                switch state {
                case .ready:
                    link.send(content:self.request,completion:.contentProcessed{[weak self,weak link] error in
                        guard let self=self,let link=link,self.attempt==ticket else{return}
                        if error != nil {self.failAttempt();return}
                        link.receive(minimumIncompleteLength:20,maximumLength:20){[weak self] data,_,_,_ in
                            guard let self=self,self.attempt==ticket else{return}
                            if let d=data,d.count==20 {self.received(d)}else{self.failAttempt()}
                        }
                    })
                case .failed: self.failAttempt()
                default:break
                }
            }
            link.start(queue:.main)
            DispatchQueue.main.asyncAfter(deadline:.now()+2.1,execute:task)
        } else {
            DispatchQueue.main.asyncAfter(deadline:.now()+(io==nil ? 5.5 : 2.6),execute:task)
            writeBLE()
        }
    }
    private func failAttempt(){
        guard busy,let r=active else{return}
        attempt+=1;active=nil;timeout?.cancel();connection?.cancel();connection=nil
        if r == .wifi {backoff=Date().addingTimeInterval(12)}
        if r == .ble && sentBLE,let p=currentBLE {drop(p)}
        next()
    }
    private func received(_ data:Data) {
        guard let w=protocolKey,let route=active,let (code,p)=w.check(data,for:request) else{failAttempt();return}
        lastRoute=route.rawValue
        if route == .wifi {backoff = .distantPast}
        profile=[0:"Coolix 24",1:"Midea 48",2:"Midea 48 B"][p] ?? "IR"
        switch code {
        case 0: finish(detail+" · "+route.rawValue,true)
        case 1: finish("Le Huawei n’a pas pu émettre. Teste le profil sur le relais.",false)
        case 2: finish("Active l’heure automatique sur les deux appareils.",false)
        case 4: finish("Relais occupé. Réessaie dans un instant.",false)
        case 5: finish("Commande déjà reçue avant le redémarrage du relais.",false)
        default: finish("Commande rejetée par le relais.",false)
        }
    }
    private func finish(_ note:String,_ ok:Bool){
        attempt+=1;timeout?.cancel();connection?.cancel();connection=nil;active=nil
        currentBLE=nil;sentBLE=false;waitingBLE=false;busy=false
        success=ok;message=note
    }
}
