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
    func refresh(manual: Bool = false) async {
        guard !busy && paired else { return }
        busy = true; defer { busy = false }
        do {
            items = try await api.list(token())
            if manual { message = "Liste actualisée." }
        }
        catch { showError(error) }
    }
    func upload(_ url:URL) async {
        guard !busy && paired else { return }
        busy = true; defer { busy = false }
        let scoped = url.startAccessingSecurityScopedResource()
        defer { if scoped { url.stopAccessingSecurityScopedResource() } }
        do {
            try await api.upload(token(),file:url)
            message = "Fichier envoyé."
            do { items = try await api.list(token()) }
            catch PrivateFailure.server(401) { showError(PrivateFailure.server(401)) }
            catch { message = "Fichier envoyé. Actualise la liste quand la connexion revient." }
        } catch { showError(error) }
    }
    func download(_ item:PrivateRecord) async -> URL? {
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
private struct PrivateExportPicker: UIViewControllerRepresentable {
    let file: URL
    let complete: (Bool) -> Void

    func makeCoordinator() -> Coordinator { Coordinator(complete:complete) }

    func makeUIViewController(context: Context) -> UIDocumentPickerViewController {
        let picker = UIDocumentPickerViewController(forExporting:[file],asCopy:true)
        picker.delegate = context.coordinator
        return picker
    }

    func updateUIViewController(_ controller: UIDocumentPickerViewController, context: Context) {}

    final class Coordinator: NSObject, UIDocumentPickerDelegate {
        let complete: (Bool) -> Void
        init(complete: @escaping (Bool) -> Void) { self.complete = complete }
        func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
            complete(true)
        }
        func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
            complete(false)
        }
    }
}
@MainActor
struct PrivateFilesView: View {
    @StateObject private var model = PrivateModel()
    @Environment(\.dismiss) private var dismiss
    @Environment(\.scenePhase) private var scenePhase
    @State private var code = ""
    @State private var importing = false
    @State private var exporting = false
    @State private var confirmLogout = false
    @State private var exportFile: URL?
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
                        Button("Actualiser") { Task { await model.refresh(manual:true) } }.disabled(model.busy)
                        Button("Importer un fichier (\(PrivateAPI.maxMiB) Mio maximum)") { importing = true }.disabled(model.busy)
                        if model.items.isEmpty { Text("Aucun fichier disponible.") }
                        ForEach(model.items) { item in
                            Button {
                                Task {
                                    if let file = await model.download(item) {
                                        exportFile = file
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
            .task { await model.refresh() }
            .onChange(of:scenePhase) { phase in
                if phase == .active { Task { await model.refresh() } }
            }
            .confirmationDialog("Révoquer la session de cet appareil ?",isPresented:$confirmLogout,titleVisibility:.visible) {
                Button("Déconnecter",role:.destructive) { Task { await model.logout() } }
                Button("Annuler",role:.cancel) {}
            }
            .fileImporter(isPresented:$importing,allowedContentTypes:[.data]) { result in
                if case .success(let url) = result { Task { await model.upload(url) } }
            }
            .sheet(isPresented:$exporting,onDismiss:removeExport) {
                if let file = exportFile {
                    PrivateExportPicker(file:file) { exported in
                        model.message = exported ? "Fichier exporté à l’emplacement choisi." : "Export annulé."
                        exporting = false
                    }
                }
            }
        }
    }
    private func removeExport() {
        if let file = exportFile {
            try? FileManager.default.removeItem(at:file.deletingLastPathComponent())
            exportFile = nil
        }
    }
}
#endif
