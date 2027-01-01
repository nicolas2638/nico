import CoreGraphics
import Foundation

enum PageLogic {
    // Comma-separated, 1-based page numbers or ascending ranges.
    // Preserve requested order; reject duplicate pages and malformed input.
    static func parse(_ raw:String,count:Int)->[Int]? {
        guard count>0,raw.count<=4000 else{return nil}
        var out:[Int]=[],seen=Set<Int>()
        let tokens=raw.split(separator:",",omittingEmptySubsequences:false)
        guard !tokens.isEmpty else{return nil}
        for token in tokens {
            let parts=token.split(separator:"-",omittingEmptySubsequences:false)
            guard (1...2).contains(parts.count),
                  let a=Int(parts[0].trimmingCharacters(in:.whitespacesAndNewlines)),(1...count).contains(a) else{return nil}
            let b:Int
            if parts.count==2 {
                guard let end=Int(parts[1].trimmingCharacters(in:.whitespacesAndNewlines)),(a...count).contains(end) else{return nil}
                b=end
            } else {b=a}
            for p in a...b {
                guard seen.insert(p).inserted else{return nil}
                out.append(p-1)
            }
        }
        return out.isEmpty ? nil : out
    }
    static func move<T>(_ items:[T],from:Int,to:Int)->[T]? {
        guard items.indices.contains(from),items.indices.contains(to) else{return nil}
        var arr=items
        let value=arr.remove(at:from)
        arr.insert(value,at:to)
        return arr
    }
    static func split(count:Int,after:Int)->([Int],[Int])? {
        guard count>1,after>=1,after<count else{return nil}
        return (Array(0..<after),Array(after..<count))
    }
    // Normalized visual region, origin top-left, width and height in [0...1].
    // Only used for a non-rotated crop box; PDF-native selections use actual PDF coordinates.
    static func cropRect(_ r:CGRect,box:CGRect)->CGRect? {
        guard [r.minX,r.minY,r.width,r.height,box.minX,box.minY,box.width,box.height].allSatisfy(\.isFinite),
              box.width>0,box.height>0,r.width>0,r.height>0,
              r.minX>=0,r.minY>=0,r.maxX<=1.00001,r.maxY<=1.00001 else{return nil}
        let result=CGRect(x:box.minX+r.minX*box.width,y:box.minY+(1-r.maxY)*box.height,width:r.width*box.width,height:r.height*box.height)
        return result.intersection(box).isEmpty ? nil : result.intersection(box)
    }
    static func clamp(_ rect:CGRect,box:CGRect)->CGRect? {
        guard [rect.minX,rect.minY,rect.width,rect.height,box.minX,box.minY,box.width,box.height].allSatisfy(\.isFinite),
              rect.width>0,rect.height>0,box.width>0,box.height>0 else{return nil}
        let c=rect.intersection(box)
        return c.isNull||c.isEmpty ? nil:c
    }
}
enum StudioFailure: LocalizedError {
    case unavailable, tooLarge, unreadable, invalidRange, tooManyPages, renderFailed, empty, unsupported
    var errorDescription: String? {
        switch self {
        case .unavailable:return "Le fichier n’est pas accessible. Télécharge-le d’abord dans Fichiers."
        case .tooLarge:return "Limite du mode test : 120 Mo par PDF, 250 Mo au total importé."
        case .unreadable:return "PDF illisible, chiffré/verrouillé ou sans page. Utilise une copie PDF autorisée."
        case .invalidRange:return "Plage invalide. Exemple : 1-3, 5, 7-9 (sans doublons)."
        case .tooManyPages:return "Limite du mode test : 500 pages dans un document."
        case .renderFailed:return "Impossible d’exporter ou de copier ce PDF. L’original n’a pas été modifié."
        case .empty:return "Importe d’abord un PDF."
        case .unsupported:return "Opération indisponible sur cette page."
        }
    }
}
