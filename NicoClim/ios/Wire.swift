import Foundation
import CryptoKit

enum Command: Int {
    case ping = 0, on, off, swing, turbo, light, planOn, planOff
    var description: String {
        switch self {
        case .ping: return "Connexion"
        case .on: return "Réglage"
        case .off: return "Arrêt"
        case .swing: return "Oscillation"
        case .turbo: return "Turbo"
        case .light: return "Affichage"
        case .planOn: return "Marche"
        case .planOff: return "Arrêt"
        }
    }
}

struct Setting: Equatable {
    var temperature: Int = 23
    var mode: Int = 0
    var fan: Int = 0
    var bits: Int {
        let v = (mode == 1 || mode == 2) ? 0 : fan
        return (mode << 6) | (v << 4) | (temperature - 17)
    }
}
enum Route: String, CaseIterable {
    case auto = "Auto", wifi = "Wi-Fi", ble = "Bluetooth"
    func choices(wifi: Bool, bluetooth: Bool, recentWifiFailure: Bool) -> [Route] {
        if self != .auto { return [self] }
        if !wifi || (bluetooth && recentWifiFailure) {return [.ble,.wifi]}
        return [.wifi,.ble]
    }
}
struct Wire {
    static let charID="6D62ACB3-A7C4-402B-96EE-240F68ACC502"
    let key: SymmetricKey
    let uuid: String
    let name: String
    init?(_ secret: String) {
        let s=secret.filter{!$0.isWhitespace && $0 != "-"}
        guard s.utf8.count==32, s.allSatisfy({$0.isHexDigit && $0.isASCII}) else{return nil}
        var bytes=Data()
        for i in stride(from:0,to:32,by:2){
            guard let x=UInt8(s.dropFirst(i).prefix(2),radix:16) else{return nil}
            bytes.append(x)
        }
        key=SymmetricKey(data:bytes)
        let h=SHA256.hash(data:bytes).prefix(16).map{String(format:"%02x",$0)}.joined()
        uuid=[0..<8,8..<12,12..<16,16..<20,20..<32].map {String(h.dropFirst($0.lowerBound).prefix($0.count))}.joined(separator:"-")
        name="NicoClim-"+String(h.prefix(8))
    }
    private func tag(_ data:Data)->Data {
        Data(HMAC<SHA256>.authenticationCode(for:data,using:key).prefix(12))
    }
    func make(_ op:Command,_ settings:Setting=Setting(),minutes:Int?=nil,nonce:UInt8,
              now:UInt32=UInt32(Date().timeIntervalSince1970))->Data {
        let timing=(minutes.map{$0+1} ?? 0)<<10
        let v=(op.rawValue<<21) | timing | (op == .ping ? 0 : settings.bits)
        var big=now.bigEndian
        var b=withUnsafeBytes(of:&big){Data($0)}
        b.append(contentsOf:[nonce,UInt8(truncatingIfNeeded:v>>16),UInt8(truncatingIfNeeded:v>>8),UInt8(truncatingIfNeeded:v)])
        return b+tag(Data([1])+b)
    }
    func check(_ receipt:Data,for request:Data)->(Int,Int)? {
        guard receipt.count==20, request.count==20, receipt.prefix(5)==request.prefix(5), receipt[7]==1 else{return nil}
        let expect=tag(Data([2])+request.prefix(8)+receipt.prefix(8))
        var diff=UInt8(0)
        for i in 0..<12 { diff |= receipt[8+i] ^ expect[i] }
        guard diff==0 else{return nil}
        return (Int(receipt[5]),Int(receipt[6]))
    }
}
