import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

enum PrivateFailure: LocalizedError {
    case response, limit, invalidCode, invalidName, notPaired, storage, server(Int)
    var errorDescription: String? {
        switch self {
        case .response: return "Réponse du serveur non conforme."
        case .limit: return "Ce fichier dépasse la limite de 5 Mio."
        case .invalidCode: return "Le code doit contenir 64 caractères hexadécimaux."
        case .invalidName: return "Nom de fichier refusé."
        case .notPaired: return "Appareil non associé."
        case .storage: return "Stockage sécurisé inaccessible."
        case .server(let code):
            switch code {
            case 401: return "Code ou session refusé. Associe de nouveau ton appareil."
            case 403: return "Accès privé refusé."
            case 409: return "La limite d’appareils ou de stockage est atteinte."
            case 413: return "Fichier trop volumineux."
            case 429: return "Trop de tentatives. Réessaie plus tard."
            case 503: return "Serveur privé non configuré ou indisponible."
            default: return "Erreur du serveur (\(code))."
            }
        }
    }
}
struct PrivateSession: Codable {
    let device_id: String
    let token: String
    let expires_at: Int
}
struct PrivateRecord: Codable, Identifiable {
    let id: String
    let name: String
    let size: Int
    let created_at: Int
}
private struct PrivateList: Decodable { let files: [PrivateRecord] }
private struct PairBody: Encodable { let code: String }
private final class NoRedirect: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask,
        willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest,
        completionHandler: @escaping (URLRequest?) -> Void) { completionHandler(nil) }
}
struct PrivateAPI {
    static let maxBytes = 5 * 1024 * 1024
    static let host = "nicolas-hub-private.nicolasdagostino00.workers.dev"
    private let session: URLSession
    init(protocolClasses: [AnyClass]? = nil) {
        let config = URLSessionConfiguration.ephemeral
        config.urlCache = nil
        config.httpCookieStorage = nil
        config.httpShouldSetCookies = false
        config.urlCredentialStorage = nil
        config.requestCachePolicy = .reloadIgnoringLocalCacheData
        config.timeoutIntervalForRequest = 20
        config.timeoutIntervalForResource = 60
        if let classes = protocolClasses { config.protocolClasses = classes }
        session = URLSession(configuration: config, delegate: NoRedirect(), delegateQueue: nil)
    }
    static func validToken(_ token: String) -> Bool {
        token.utf8.count == 64 && token.utf8.allSatisfy { (48...57).contains($0) || (97...102).contains($0) }
    }
    static func validName(_ name: String) -> Bool {
        !name.isEmpty && name != "." && name != ".." && name.utf16.count <= 120 &&
        !name.unicodeScalars.contains(where: { $0.value < 32 || $0.value == 127 || $0.value == 47 || $0.value == 92 })
    }
    private func send(_ path: String, method: String = "GET", token: String? = nil,
                      query: [URLQueryItem] = [], body: Data? = nil, mime: String? = nil,
                      maxResponse: Int = 1024 * 1024) async throws -> Data {
        var c = URLComponents()
        c.scheme = "https"; c.host = Self.host; c.path = path
        if !query.isEmpty { c.queryItems = query }
        guard let url = c.url else { throw PrivateFailure.response }
        var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData)
        req.httpMethod = method
        req.httpShouldHandleCookies = false
        if let token = token {
            guard Self.validToken(token) else { throw PrivateFailure.notPaired }
            req.setValue("Bearer " + token, forHTTPHeaderField: "Authorization")
        }
        if let mime = mime { req.setValue(mime, forHTTPHeaderField: "Content-Type") }
        req.httpBody = body
        let (data, response) = try await session.data(for: req)
        guard let http = response as? HTTPURLResponse,
              http.url?.scheme == "https", http.url?.host == Self.host,
              http.url?.port == nil, http.url?.path == url.path else { throw PrivateFailure.response }
        guard (200...299).contains(http.statusCode) else { throw PrivateFailure.server(http.statusCode) }
        guard data.count <= maxResponse else { throw PrivateFailure.response }
        return data
    }
    func pair(_ code: String) async throws -> PrivateSession {
        guard Self.validToken(code) else { throw PrivateFailure.invalidCode }
        let data = try await send("/v1/pair",method:"POST",
            body:JSONEncoder().encode(PairBody(code:code)),mime:"application/json")
        let value = try JSONDecoder().decode(PrivateSession.self,from:data)
        guard UUID(uuidString:value.device_id) != nil, Self.validToken(value.token),
              value.expires_at > Int(Date().timeIntervalSince1970) else { throw PrivateFailure.response }
        return value
    }
    func list(_ token: String) async throws -> [PrivateRecord] {
        let data = try await send("/v1/files",token:token)
        let items = try JSONDecoder().decode(PrivateList.self,from:data).files
        guard items.count <= 1000, Set(items.map(\.id)).count == items.count,
              items.allSatisfy({UUID(uuidString:$0.id) != nil && Self.validName($0.name) && (1...Self.maxBytes).contains($0.size)}) else {
            throw PrivateFailure.response
        }
        return items
    }
    func upload(_ token: String,name:String,bytes:Data) async throws {
        guard Self.validName(name) else { throw PrivateFailure.invalidName }
        guard (1...Self.maxBytes).contains(bytes.count) else { throw PrivateFailure.limit }
        let data = try await send("/v1/files",method:"POST",token:token,
                            query:[URLQueryItem(name:"name",value:name)],body:bytes,mime:"application/octet-stream")
        let record = try JSONDecoder().decode(PrivateRecord.self,from:data)
        guard UUID(uuidString:record.id) != nil, record.name == name, record.size == bytes.count else { throw PrivateFailure.response }
    }
    func download(_ token: String,item:PrivateRecord) async throws -> Data {
        guard UUID(uuidString:item.id) != nil, (1...Self.maxBytes).contains(item.size) else { throw PrivateFailure.response }
        let data = try await send("/v1/files/"+item.id,token:token,maxResponse:item.size)
        guard data.count == item.size else { throw PrivateFailure.response }
        return data
    }
    func logout(_ token: String) async throws {
        _ = try await send("/v1/device/logout",method:"POST",token:token)
    }
}
