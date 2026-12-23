import Foundation
import WebKit
import CryptoKit
#if os(iOS)
import UIKit
import SwiftUI
let hubPlatform = "ios"
#else
import AppKit
let hubPlatform = "mac"
#endif

let feed = URL(string:"https://raw.githubusercontent.com/nicolas2638/nico/main/catalogue.json")!
let allowed = #"^https://github\.com/nicolas2638/nico/releases/download/[A-Za-z0-9][A-Za-z0-9._-]{0,79}/[A-Za-z0-9][A-Za-z0-9._-]{0,149}\.(ipa|apk|exe|dmg)$"#

@MainActor
final class Hub: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
    private(set) var web: WKWebView!
    private var working = false
    #if os(iOS)
    weak var privatePresenter: UIViewController?
    #endif

    override init() {
        super.init()
        let cfg = WKWebViewConfiguration()
        let controller = cfg.userContentController
        let version=(Bundle.main.object(forInfoDictionaryKey:"CFBundleShortVersionString") as? String) == "1.1.0" ? "1.1.0" : "1.0.0"
        controller.addUserScript(WKUserScript(source:"window.HUB_OS='\(hubPlatform)';window.HUB_VERSION='\(version)';",injectionTime:.atDocumentStart,forMainFrameOnly:true))
        controller.add(self,name:"hub")
        web = WKWebView(frame:.zero,configuration:cfg)
        web.navigationDelegate = self
        #if os(iOS)
        web.isOpaque = false
        web.backgroundColor = UIColor(red:12/255,green:13/255,blue:19/255,alpha:1)
        web.scrollView.contentInsetAdjustmentBehavior = .never
        #else
        web.underPageBackgroundColor = NSColor(calibratedWhite:0.06,alpha:1)
        #endif
        guard let file=Bundle.main.url(forResource:"Hub",withExtension:"html") else {fatalError("Ressource Hub manquante")}
        web.loadFileURL(file,allowingReadAccessTo:file)
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,decisionHandler: @escaping (WKNavigationActionPolicy)->Void) {
        let local = action.request.url?.isFileURL == true && action.request.url?.standardizedFileURL.resolvingSymlinksInPath() == Bundle.main.url(forResource:"Hub",withExtension:"html")?.standardizedFileURL.resolvingSymlinksInPath()
        decisionHandler(local && action.targetFrame?.isMainFrame == true ? .allow : .cancel)
    }
    private func emit(_ kind:String,_ value:Any){
        guard let json=try? JSONSerialization.data(withJSONObject:[kind,value]),
              let args=String(data:json,encoding:.utf8) else {return}
        web.evaluateJavaScript("window.hubEvent(...\(args))",completionHandler:nil)
    }
    func resume(){web.evaluateJavaScript("window.hubResume?.()", completionHandler:nil)}
    private func refresh(){
        var req = URLRequest(url:feed,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:17)
        req.setValue("application/json",forHTTPHeaderField:"Accept")
        Task {
            do {
                let (d,r)=try await URLSession.shared.data(for:req)
                guard (r as? HTTPURLResponse)?.statusCode==200,r.url?.host=="raw.githubusercontent.com",d.count<=1_500_000,
                      let obj=try JSONSerialization.jsonObject(with:d) as? [String:Any] else {throw URLError(.badServerResponse)}
                emit("feed",obj)
            } catch {emit("feed",NSNull())}
        }
    }
    func userContentController(_ c: WKUserContentController,didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame,let data=message.body as? [String:Any], let cmd=data["cmd"] as? String else {return}
        if cmd=="sync"{refresh();return}
        if cmd=="private" {
            #if os(iOS)
            guard let presenter=privatePresenter,presenter.presentedViewController==nil else {return}
            let native = UIHostingController(rootView:PrivateFilesView())
            native.modalPresentationStyle = .pageSheet
            presenter.present(native,animated:true)
            #else
            emit("error","L’accès privé natif macOS reste à intégrer.")
            #endif
            return
        }
        guard let raw=data["url"] as? String,
              (raw=="https://github.com/nicolas2638/auralis-ios/raw/ccab5b15c81ab2a4334426dd2dc0635a998c4807/Distributions/Auralis-5.2.0-unsigned.ipa" || raw.range(of:allowed,options:.regularExpression) != nil),
              let url=URL(string:raw),url.absoluteString==raw else {emit("error","Lien refusé.");return}
        switch cmd {
        case "copy":
            #if os(iOS)
            UIPasteboard.general.string=raw
            #else
            NSPasteboard.general.clearContents()
            NSPasteboard.general.setString(raw,forType:.string)
            #endif
            emit("toast","Lien copié")
        case "open":
            #if os(iOS)
            UIApplication.shared.open(url,options:[:],completionHandler:nil)
            #else
            NSWorkspace.shared.open(url)
            #endif
        #if os(iOS)
        case "side":
            guard url.pathExtension=="ipa",let encoded=raw.addingPercentEncoding(withAllowedCharacters:.alphanumerics),
                  let side=URL(string:"sidestore://install?url="+encoded) else {return}
            UIApplication.shared.open(side,options:[:]) { ok in
                if !ok {self.emit("error","SideStore est introuvable. Vérifie son installation ou copie le lien direct.")}
            }
        #else
        case "download":
            guard !working,url.pathExtension=="dmg",let hash=data["hash"] as? String,
              let size=data["size"] as? Int,size>0,size<2147483648 else {emit("error","Fichier refusé.");return}
            working=true
            Task {
                defer {working=false}
                do {
                    let result=try await Self.getDisk(url,hash,size)
                    NSWorkspace.shared.activateFileViewerSelecting([result])
                    emit("done","DMG vérifié. Ouvre le fichier sélectionné dans le Finder.")
                } catch {emit("error","Téléchargement interrompu ou fichier non conforme. Réessaie.")}
            }
        #endif
        default:break
        }
    }
    #if os(macOS)
    nonisolated static func getDisk(_ url:URL,_ hash:String,_ bytes:Int) async throws -> URL {
        let (tmp,response)=try await URLSession.shared.download(from:url)
        defer {try? FileManager.default.removeItem(at:tmp)}
        guard (response as? HTTPURLResponse)?.statusCode==200,response.url?.scheme=="https",
              let host=response.url?.host,host=="github.com" || host.hasSuffix(".githubusercontent.com"),
              try tmp.resourceValues(forKeys:[.fileSizeKey]).fileSize==bytes else {throw URLError(.badServerResponse)}
        let source=try FileHandle(forReadingFrom:tmp)
        defer {try? source.close()}
        var h=SHA256()
        while let chunk=try source.read(upToCount:1_048_576), !chunk.isEmpty {h.update(data:chunk)}
        guard h.finalize().map({String(format:"%02x",$0)}).joined()==hash else {throw URLError(.cannotDecodeContentData)}
        let folder=try FileManager.default.url(for:.downloadsDirectory,in:.userDomainMask,appropriateFor:nil,create:true)
        var dest=folder.appendingPathComponent(url.lastPathComponent)
        if FileManager.default.fileExists(atPath:dest.path){
            dest=folder.appendingPathComponent(url.deletingPathExtension().lastPathComponent+"-"+String(UUID().uuidString.prefix(6))+".dmg")
        }
        try FileManager.default.copyItem(at:tmp,to:dest)
        return dest
    }
    #endif
}

#if os(iOS)
@main
@MainActor
final class App: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication,
                     configurationForConnecting session: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Hub", sessionRole: session.role)
        config.delegateClass = HubScene.self
        config.sceneClass = UIWindowScene.self
        return config
    }
}
@MainActor
@objc(NicolasHubScene)
final class HubScene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var hub: Hub?
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let controller = Hub()
        hub = controller
        let vc = UIViewController()
        vc.view = controller.web
        controller.privatePresenter = vc
        let w = UIWindow(windowScene: scene)
        w.overrideUserInterfaceStyle = .dark
        w.rootViewController = vc
        window = w
        w.makeKeyAndVisible()
    }
    func sceneDidBecomeActive(_ scene: UIScene) { hub?.resume() }
    func sceneDidDisconnect(_ scene: UIScene) {
        hub?.web.configuration.userContentController.removeScriptMessageHandler(forName: "hub")
        window = nil
        hub = nil
    }
}
#else
@main
@MainActor
final class App: NSObject, NSApplicationDelegate {
    var win:NSWindow!
    var hub:Hub!
    static func main(){
        let a=NSApplication.shared
        let delegate=App()
        a.setActivationPolicy(.regular)
        a.delegate=delegate
        withExtendedLifetime(delegate){a.run()}
    }
    func applicationDidFinishLaunching(_ notification:Notification){
        hub=Hub()
        let menu=NSMenu()
        let appMenu=NSMenu()
        appMenu.addItem(withTitle:"Quitter Nicolas Hub",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        let appItem=NSMenuItem()
        appItem.submenu=appMenu
        menu.addItem(appItem)
        let edit=NSMenu(title:"Édition")
        for (label,action,key) in [("Couper","cut:","x"),("Copier","copy:","c"),("Coller","paste:","v"),("Tout sélectionner","selectAll:","a")] {
            edit.addItem(withTitle:label,action:Selector(action),keyEquivalent:key)
        }
        let item=NSMenuItem()
        item.submenu=edit
        menu.addItem(item)
        NSApp.mainMenu=menu
        win=NSWindow(contentRect:NSRect(x:0,y:0,width:1090,height:720), styleMask:[.titled,.resizable,.closable,.miniaturizable],backing:.buffered,defer:false)
        win.title="Nicolas Hub"
        win.minSize=NSSize(width:395,height:500)
        win.appearance=NSAppearance(named:.darkAqua)
        win.contentView=hub.web
        win.center()
        win.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps:true)
    }
    func applicationDidBecomeActive(_ n:Notification){hub?.resume()}
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool {true}
}
#endif
