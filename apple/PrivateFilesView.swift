#if os(iOS)
import Foundation
import Security
import SwiftUI
import UniformTypeIdentifiers
import UIKit

private enum PrivateKeychain {
    static let base: [String:Any] = [
        kSecClass as String:kSecClassGenericPassword,
        kSecAttrService as String:"be.nicolashub.ios.private-api",
        kSecAttrAccount as String:"device-session"
    ]
    static func load() throws -> PrivateSession? {
        var q = base
        q[kSecReturnData as String] = true
        q[kSecMatchLimit as String] = kSecMatchLimitOne
        var item: CFTypeRef?
        let status = SecItemCopyMatching(q as CFDictionary,&item)
        if status == errSecItemNotFound { return nil }
        guard status == errSecSuccess, let d = item as? Data else { throw PrivateFailure.storage }
        return try JSONDecoder().decode(PrivateSession.self,from:d)
    }
    static func save(_ value:PrivateSession) throws {
        let d = try JSONEncoder().encode(value)
        var q = base
        q[kSecValueData as String] = d
        q[kSecAttrAccessible as String] = kSecAttrAccessibleWhenUnlockedThisDeviceOnly
        let status = SecItemAdd(q as CFDictionary,nil)
        if status == errSecDuplicateItem {
            guard SecItemUpdate(base as CFDictionary,[
                kSecValueData as String:d,
                kSecAttrAccessible as String:kSecAttrAccessibleWhenUnlockedThisDeviceOnly
            ] as CFDictionary) == errSecSuccess else { throw PrivateFailure.storage }
        } else if status != errSecSuccess { throw PrivateFailure.storage }
    }
    static func remove() throws {
        let status = SecItemDelete(base as CFDictionary)
        guard status == errSecSuccess || status == errSecItemNotFound else { throw PrivateFailure.storage }
    }
}
@MainActor
private final class PrivateModel: ObservableObject {
    @Published private(set) var paired = false
    @Published private(set) var busy = false
    @Published private(set) var items: [PrivateRecord] = []
    @Published var message = ""
    private let api = PrivateAPI()
    private var device: PrivateSession?
    init() {
        do {
            if let local = try PrivateKeychain.load() {
                if local.expires_at <= Int(Date().timeIntervalSince1970) || !PrivateAPI.validToken(local.token) {
                    try PrivateKeychain.remove()
                } else { device = local; paired = true }
            }
        } catch { message = "Impossible d’ouvrir le stockage sécurisé." }
    }
    private func token() throws -> String {
        guard let device else { throw PrivateFailure.notPaired }
        return device.token
    }
    private func showError(_ error: Error) {
        if let failure = error as? PrivateFailure {
            if case .server(401) = failure, paired {
                do { try PrivateKeychain.remove(); device = nil; paired = false; items = [] }
                catch { message = "Session refusée ; impossible d’effacer le jeton local."; return }
            }
            message = failure.localizedDescription
        } else {
            // Do not display server response bodies, URLs or OS error details containing private information.
            message = "Opération interrompue. Vérifie la connexion et réessaie."
        }
    }
    func pair(_ code:String) async {
        guard !busy && !paired else { return }
        busy = true; defer { busy = false }
        do {
            let value = try await api.pair(code)
            do { try PrivateKeychain.save(value) }
            catch { try? await api.logout(value.token); throw PrivateFailure.storage }
            device = value; paired = true
            message = "Appareil associé."
            items = try await api.list(value.token)
        } catch { showError(error) }
    }
    func refresh() async {
        guard !busy && paired else { return }
        busy = true; defer { busy = false }
        do { items = try await api.list(token()); message = "Liste actualisée." }
        catch { showError(error) }
    }
    func upload(_ url:URL) async {
        guard !busy && paired else { return }
        busy = true; defer { busy = false }
        let scoped = url.startAccessingSecurityScopedResource()
        defer { if scoped { url.stopAccessingSecurityScopedResource() } }
        do {
            let name = url.lastPathComponent
            guard PrivateAPI.validName(name) else { throw PrivateFailure.invalidName }
            let size = try url.resourceValues(forKeys:[.fileSizeKey,.isRegularFileKey])
            guard size.isRegularFile == true, let count = size.fileSize,
                  (1...PrivateAPI.maxBytes).contains(count) else { throw PrivateFailure.limit }
            let file = try FileHandle(forReadingFrom:url)
            defer { try? file.close() }
            let bytes = try file.read(upToCount:PrivateAPI.maxBytes+1) ?? Data()
            guard bytes.count == count else { throw PrivateFailure.response }
            try await api.upload(token(),name:name,bytes:bytes)
            items = try await api.list(token())
            message = "Fichier envoyé."
        } catch { showError(error) }
    }
    func download(_ item:PrivateRecord) async -> Data? {
        guard !busy && paired else { return nil }
        busy = true; defer { busy = false }
        do { return try await api.download(token(),item:item) }
        catch { showError(error); return nil }
    }
    func logout() async {
        guard !busy && paired else { return }
        busy = true; defer { busy = false }
        do {
            try await api.logout(token())
            try PrivateKeychain.remove()
            device = nil; paired = false; items = []
            message = "Appareil déconnecté et jeton révoqué."
        } catch { showError(error) }
    }
}
private struct PrivateDocument: FileDocument {
    static var readableContentTypes: [UTType] { [.data] }
    let bytes: Data
    init(bytes:Data) { self.bytes = bytes }
    init(configuration:ReadConfiguration) throws {
        guard let d = configuration.file.regularFileContents, d.count <= PrivateAPI.maxBytes else { throw PrivateFailure.limit }
        bytes = d
    }
    func fileWrapper(configuration:WriteConfiguration) throws -> FileWrapper { FileWrapper(regularFileWithContents:bytes) }
}
@MainActor
struct PrivateFilesView: View {
    @StateObject private var model = PrivateModel()
    @Environment(\.dismiss) private var dismiss
    @State private var code = ""
    @State private var importing = false
    @State private var exporting = false
    @State private var confirmLogout = false
    @State private var document: PrivateDocument?
    @State private var filename = "fichier"
    var body: some View {
        NavigationStack {
            List {
                if !model.paired {
                    Section("Associer cet appareil") {
                        Text("Saisis ton code personnel. Le jeton d’accès reste dans le trousseau sécurisé de cet iPhone, jamais dans le site Web.")
                        SecureField("Code secret",text:$code)
                            .textInputAutocapitalization(.never).autocorrectionDisabled(true)
                        Button("Associer") {
                            let value = code.trimmingCharacters(in:.whitespacesAndNewlines).lowercased()
                            code = ""
                            Task { await model.pair(value) }
                        }.disabled(!PrivateAPI.validToken(code.trimmingCharacters(in:.whitespacesAndNewlines).lowercased()) || model.busy)
                    }
                } else {
                    Section("Fichiers") {
                        Button("Actualiser") { Task { await model.refresh() } }.disabled(model.busy)
                        Button("Importer un fichier (5 Mio maximum)") { importing = true }.disabled(model.busy)
                        if model.items.isEmpty { Text("Aucun fichier disponible.") }
                        ForEach(model.items) { item in
                            Button {
                                Task {
                                    if let data = await model.download(item) {
                                        filename = item.name
                                        document = PrivateDocument(bytes:data)
                                        exporting = true
                                    }
                                }
                            } label: {
                                VStack(alignment:.leading) {
                                    Text(item.name)
                                    Text(ByteCountFormatter.string(fromByteCount:Int64(item.size),countStyle:.file))
                                        .font(.caption).foregroundStyle(.secondary)
                                }
                            }.disabled(model.busy)
                        }
                    }
                    Section {
                        Button("Déconnecter cet appareil",role:.destructive) { confirmLogout = true }.disabled(model.busy)
                    }
                }
                if model.busy { ProgressView() }
                if !model.message.isEmpty { Section { Text(model.message).font(.footnote) } }
            }
            .navigationTitle("Mes fichiers privés")
            .toolbar { ToolbarItem(placement:.cancellationAction) { Button("Fermer") { code = ""; dismiss() }.disabled(model.busy) } }
            .interactiveDismissDisabled(model.busy)
            .task { if model.paired { await model.refresh() } }
            .confirmationDialog("Révoquer la session de cet appareil ?",isPresented:$confirmLogout,titleVisibility:.visible) {
                Button("Déconnecter",role:.destructive) { Task { await model.logout() } }
                Button("Annuler",role:.cancel) {}
            }
            .fileImporter(isPresented:$importing,allowedContentTypes:[.data]) { result in
                if case .success(let url) = result { Task { await model.upload(url) } }
            }
            .fileExporter(isPresented:$exporting,document:document,contentType:.data,defaultFilename:filename) { result in
                document = nil
                switch result {
                case .success: model.message = "Fichier exporté à l’emplacement choisi."
                case .failure: model.message = "Export annulé ou interrompu."
                }
            }
        }
    }
}
#endif
