import Foundation
import Security
import CryptoKit

// CMS detached RSA/SHA-256 digital signature. Keep the exact PDF bytes in
// the same ZIP as signature.p7s. This is not an embedded PDF/PAdES signature.
enum Certificate04Error:LocalizedError {
    case key,certificate,sign
    var errorDescription:String? {
        switch self{case .key:return "Certificat RSA PKCS#12 ou mot de passe non valide.";case .certificate:return "Certificat non compatible.";case .sign:return "Signature numérique impossible."}
    }
}
enum Certificate04 {
    struct TLV{let tag:UInt8;let full:Range<Int>;let body:Range<Int>}
    static func tlv(_ d:Data,_ offset:inout Int)throws->TLV{
        let start=offset
        guard offset+2<=d.count else{throw Certificate04Error.certificate}
        let tag=d[offset];offset+=1;var length=Int(d[offset]);offset+=1
        if length>=128 {
            let count=length&127;guard count>0,count<=4,offset+count<=d.count else{throw Certificate04Error.certificate}
            length=0;for _ in 0..<count{length=(length<<8)|Int(d[offset]);offset+=1}
        }
        let begin=offset;guard length<=d.count-begin else{throw Certificate04Error.certificate};offset+=length
        return TLV(tag:tag,full:start..<offset,body:begin..<offset)
    }
    static func pack(_ tag:UInt8,_ payload:Data)->Data{
        var d=Data([tag]);let n=payload.count
        if n<128{d.append(UInt8(n))}
        else{var x=n,parts:[UInt8]=[];while x>0{parts.insert(UInt8(x&255),at:0);x>>=8};d.append(0x80|UInt8(parts.count));d.append(contentsOf:parts)}
        d.append(payload);return d
    }
    static func seq(_ data:Data...)->Data{pack(0x30,data.reduce(Data(),+))}
    static func set(_ data:Data...)->Data{pack(0x31,data.reduce(Data(),+))}
    static func oid(_ bytes:[UInt8])->Data{pack(0x06,Data(bytes))}
    static func signerID(_ certificate:Data)throws->Data{
        var i=0;let cert=try tlv(certificate,&i)
        guard cert.tag==0x30 else{throw Certificate04Error.certificate}
        i=cert.body.lowerBound;let tbs=try tlv(certificate,&i);i=tbs.body.lowerBound
        var serial=try tlv(certificate,&i)
        if serial.tag==0xa0{serial=try tlv(certificate,&i)}
        guard serial.tag==2 else{throw Certificate04Error.certificate}
        _=try tlv(certificate,&i);let issuer=try tlv(certificate,&i)
        guard issuer.tag==0x30 else{throw Certificate04Error.certificate}
        return seq(certificate.subdata(in:issuer.full),certificate.subdata(in:serial.full))
    }
    static func cms(_ pdf:Data,p12:Data,password:String)throws->Data {
        var items:CFArray?
        let status=SecPKCS12Import(p12 as CFData,[kSecImportExportPassphrase as String:password] as CFDictionary,&items)
        guard status==errSecSuccess,let list=items as? [[String:Any]],let item=list.first,let raw=item[kSecImportItemIdentity as String] else{throw Certificate04Error.key}
        let identity=raw as! SecIdentity
        var key:SecKey?,cert:SecCertificate?
        guard SecIdentityCopyPrivateKey(identity,&key)==errSecSuccess,SecIdentityCopyCertificate(identity,&cert)==errSecSuccess,let key,let cert else{throw Certificate04Error.key}
        let alg=SecKeyAlgorithm.rsaSignatureMessagePKCS1v15SHA256
        guard SecKeyIsAlgorithmSupported(key,.sign,alg),let sig=SecKeyCreateSignature(key,alg,pdf as CFData,nil) as Data? else{throw Certificate04Error.sign}
        let c=SecCertificateCopyData(cert) as Data,id=try signerID(c)
        let sha=seq(oid([0x60,0x86,0x48,0x01,0x65,0x03,0x04,0x02,0x01]),Data([5,0]))
        let rsa=seq(oid([0x2a,0x86,0x48,0x86,0xf7,0x0d,0x01,0x01,0x01]),Data([5,0]))
        let version=Data([2,1,1]),dataOID=oid([0x2a,0x86,0x48,0x86,0xf7,0x0d,0x01,0x07,0x01])
        let signer=seq(version,id,sha,rsa,pack(4,sig))
        let signed=seq(version,set(sha),seq(dataOID),pack(0xa0,c),set(signer))
        return seq(oid([0x2a,0x86,0x48,0x86,0xf7,0x0d,0x01,0x07,0x02]),pack(0xa0,signed))
    }
    static func bundle(_ pdf:Data,p12:Data,password:String)throws->Data {
        let signature=try cms(pdf,p12:p12,password:password)
        return try ZIP04.encode(["document.pdf":pdf,"signature.p7s":signature,"A_LIRE.txt":Data("Signature CMS détachée RSA/SHA-256 du fichier document.pdf. Le fichier PDF doit rester exactement identique. Vérifier avec openssl cms -verify -binary -inform DER -in signature.p7s -content document.pdf (et les certificats de confiance appropriés). La signature n'est pas intégrée au PDF.\n".utf8)])
    }
}
