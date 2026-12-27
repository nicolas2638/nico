import UIKit
import WebKit
import AVFoundation

@main
final class Application: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        try? AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default)
        return true
    }
    func application(_ application: UIApplication, configurationForConnecting session: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Circuit", sessionRole: session.role)
        config.delegateClass = GameScene.self
        return config
    }
}
final class GameScene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let w = UIWindow(windowScene: scene)
        w.rootViewController = GameController()
        window = w
        w.makeKeyAndVisible()
    }
    func sceneWillResignActive(_ scene: UIScene) {
        (window?.rootViewController as? GameController)?.pauseGame()
        UIApplication.shared.isIdleTimerDisabled = false
    }
    func sceneDidBecomeActive(_ scene: UIScene) { UIApplication.shared.isIdleTimerDisabled = true }
}
final class GameController: UIViewController, WKNavigationDelegate {
    private var web: WKWebView!
    private var thermalObserver: NSObjectProtocol?
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { [.bottom,.left,.right] }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }
    override func loadView() {
        let cfg = WKWebViewConfiguration()
        cfg.allowsInlineMediaPlayback = true
        web = WKWebView(frame: .zero, configuration: cfg)
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.scrollView.pinchGestureRecognizer?.isEnabled = false
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = .black
        web.allowsLinkPreview = false
        view = web
        thermalObserver = NotificationCenter.default.addObserver(forName: ProcessInfo.thermalStateDidChangeNotification, object: nil, queue: .main) { [weak self] _ in self?.reportThermal() }
        openGame()
    }
    deinit { if let observer = thermalObserver { NotificationCenter.default.removeObserver(observer) } }
    private func reportThermal() {
        let level: Int
        switch ProcessInfo.processInfo.thermalState {
        case .nominal: level = 0
        case .fair: level = 1
        case .serious: level = 2
        case .critical: level = 3
        @unknown default: level = 2
        }
        web?.evaluateJavaScript("if(typeof window.ncThermal08==='function') window.ncThermal08(\(level))", completionHandler: nil)
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { reportThermal() }
    private func openGame() {
        guard let url = Bundle.main.url(forResource: "index", withExtension: "html") else { return }
        web.loadFileURL(url, allowingReadAccessTo: url)
    }
    func pauseGame() {
        web?.evaluateJavaScript("if(typeof pauseGame==='function') pauseGame()",completionHandler: nil)
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { openGame() }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.isFileURL == true ? .allow : .cancel)
    }
}
