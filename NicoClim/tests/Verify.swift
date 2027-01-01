import Foundation

@main struct Verify {
    static func main() {
        let w=Wire("000102030405060708090a0b0c0d0e0f")!
        precondition(w.uuid=="be45cb26-05bf-36be-bde6-84841a28f0fd")
        let p=w.make(.on,Setting(temperature:24),nonce:0xa5,now:0x66372800)
        precondition(p.map{String(format:"%02x",$0)}.joined()=="66372800a52000078ff5df33ceaede0b6553ff31")
        var ack=Data([0x66,0x37,0x28,0x00,0xa5,0,0,1,0x55,0x7a,0xab,0x2c,0x11,0x3f,0xb3,0x85,0xd0,0xc5,0xc6,0x71])
        precondition(w.check(ack,for:p)?.0==0)
        ack[5]=2
        precondition(w.check(ack,for:p)==nil)
        let timer=w.make(.planOff,minutes:1439,nonce:0)
        precondition((Int(timer[5]&31)<<6 | Int(timer[6]>>2))==1440)
        precondition(Route.auto.choices(wifi:true,bluetooth:true,recentWifiFailure:false)==[.wifi,.ble])
        precondition(Route.auto.choices(wifi:true,bluetooth:true,recentWifiFailure:true)==[.ble,.wifi])
        precondition(Route.auto.choices(wifi:false,bluetooth:false,recentWifiFailure:false)==[.ble,.wifi])
        precondition(Route.ble.choices(wifi:true,bluetooth:false,recentWifiFailure:false)==[.ble])
        print("OK · accord iOS/Android, accusé authentifié, minuterie et priorité des transports")
    }
}
