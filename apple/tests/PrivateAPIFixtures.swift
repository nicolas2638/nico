import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

final class MockNativeHTTP: URLProtocol {
    static var responder: ((URLRequest) throws -> (Int, Data, URL?))?
    override class func canInit(with request:URLRequest) -> Bool { true }
    override class func canonicalRequest(for request:URLRequest) -> URLRequest { request }
    override func startLoading() {
        do {
            let (status,data,finalURL) = try Self.responder!(request)
            let response = HTTPURLResponse(url:finalURL ?? request.url!,statusCode:status,httpVersion:"HTTP/1.1",headerFields:[
                "Content-Type":"application/json",
                "X-Content-SHA1":"a9993e364706816aba3e25717850c26c9cd0d89d"
            ])!
            client?.urlProtocol(self,didReceive:response,cacheStoragePolicy:.notAllowed)
            client?.urlProtocol(self,didLoad:data)
            client?.urlProtocolDidFinishLoading(self)
        } catch { client?.urlProtocol(self,didFailWithError:error) }
    }
    override func stopLoading() {}
}
@main
struct NativeProtocolTests {
    static func main() async throws {
        let api = PrivateAPI(protocolClasses:[MockNativeHTTP.self])
        let token = String(repeating:"a",count:64)
        let id = "12345678-1234-1234-1234-123456789012"
        let entry = PrivateRecord(id:id,name:"demo.txt",size:3,created_at:123)
        let large = PrivateRecord(id:id,name:"archive.apk",size:32 * 1024 * 1024,created_at:123)
        let fixtures = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString,isDirectory:true)
        try FileManager.default.createDirectory(at:fixtures,withIntermediateDirectories:false)
        defer { try? FileManager.default.removeItem(at:fixtures) }
        let source = fixtures.appendingPathComponent(entry.name)
        try Data("abc".utf8).write(to:source)
        let remote = PrivateSession(device_id:id,token:token,expires_at:Int(Date().timeIntervalSince1970)+300)
        precondition(!PrivateAPI.validToken("1234"))
        precondition(!PrivateAPI.validName("../foo"))
        precondition(PrivateAPI.validName("École.txt"))
        MockNativeHTTP.responder = { req in
            precondition(req.url?.scheme == "https" && req.url?.host == PrivateAPI.host)
            precondition(req.value(forHTTPHeaderField:"Origin") == nil)
            switch (req.httpMethod,req.url!.path) {
            case ("POST","/v1/pair"):
                precondition(req.value(forHTTPHeaderField:"Authorization") == nil)
                return (201,try JSONEncoder().encode(remote),nil)
            case ("GET","/v1/files"):
                precondition(req.value(forHTTPHeaderField:"Authorization") == "Bearer "+token)
                precondition(req.url?.query == "large=1")
                let payload = try JSONSerialization.jsonObject(with:JSONEncoder().encode([large]))
                return (200,try JSONSerialization.data(withJSONObject:["files":payload]),nil)
            case ("POST","/v1/files"):
                precondition(req.url?.query == nil)
                precondition(req.value(forHTTPHeaderField:"X-File-Name")?.removingPercentEncoding == "demo.txt")
                precondition(req.value(forHTTPHeaderField:"Authorization") == "Bearer "+token)
                precondition(req.value(forHTTPHeaderField:"Content-Length") == "3")
                precondition(req.value(forHTTPHeaderField:"X-Content-SHA1") == "a9993e364706816aba3e25717850c26c9cd0d89d")
                return (201,try JSONEncoder().encode(entry),nil)
            case ("GET","/v1/files/"+id):
                precondition(req.value(forHTTPHeaderField:"Authorization") == "Bearer "+token)
                return (200,Data("abc".utf8),nil)
            case ("POST","/v1/device/logout"):
                precondition(req.value(forHTTPHeaderField:"Authorization") == "Bearer "+token)
                return (200,Data(#"{"ok":true}"#.utf8),nil)
            default: preconditionFailure("Unexpected request")
            }
        }
        let paired = try await api.pair(token)
        precondition(paired.token == token)
        let items = try await api.list(token)
        precondition(items.count == 1 && items.first?.size == large.size)
        try await api.upload(token,file:source)
        let file = try await api.download(token,item:entry)
        defer { try? FileManager.default.removeItem(at:file.deletingLastPathComponent()) }
        let downloaded = try Data(contentsOf:file)
        precondition(downloaded == Data("abc".utf8) && file.lastPathComponent == entry.name)
        try await api.logout(token)
        let oversized = fixtures.appendingPathComponent("bad.txt")
        try Data().write(to:oversized)
        let handle = try FileHandle(forWritingTo:oversized)
        try handle.truncate(atOffset:UInt64(PrivateAPI.maxBytes+1))
        try handle.close()
        do {
            try await api.upload(token,file:oversized)
            preconditionFailure("Accepted oversized file")
        } catch PrivateFailure.limit {}
        MockNativeHTTP.responder = { _ in (503,Data(),nil) }
        do { _ = try await api.list(token); preconditionFailure("Accepted failed server") }
        catch PrivateFailure.server(503) {}
        MockNativeHTTP.responder = { _ in (200,Data(),URL(string:"https://other.invalid/v1/files")!) }
        do { _ = try await api.list(token); preconditionFailure("Accepted incorrect response host") }
        catch PrivateFailure.response {}
        print("Native request/response fixtures passed")
    }
}
