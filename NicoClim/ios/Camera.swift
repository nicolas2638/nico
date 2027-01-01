import SwiftUI
import AVFoundation

struct Camera: UIViewControllerRepresentable {
    let capture:(String)->Void
    let blocked:()->Void
    func makeUIViewController(context:Context)->Reader {
        let c=Reader();c.capture=capture;c.blocked=blocked;return c
    }
    func updateUIViewController(_ vc:Reader,context:Context){}
    static func dismantleUIViewController(_ vc:Reader,coordinator:()){vc.stop()}
}

final class Reader:UIViewController, AVCaptureMetadataOutputObjectsDelegate {
    var capture:((String)->Void)?
    var blocked:(()->Void)?
    private let session=AVCaptureSession()
    private let worker=DispatchQueue(label:"be.nicoclim.camera")
    private var done=false
    private var preview:AVCaptureVideoPreviewLayer?
    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        AVCaptureDevice.requestAccess(for:.video){ [weak self] allowed in
            DispatchQueue.main.async {
                guard let self=self,!self.done else{return}
                guard allowed, let device=AVCaptureDevice.default(.builtInWideAngleCamera,for:.video,position:.back),
                    let input=try? AVCaptureDeviceInput(device:device),self.session.canAddInput(input) else{
                    self.blocked?();return
                }
                self.session.addInput(input)
                let output=AVCaptureMetadataOutput()
                guard self.session.canAddOutput(output) else{self.blocked?();return}
                self.session.addOutput(output)
                output.setMetadataObjectsDelegate(self,queue:.main)
                output.metadataObjectTypes=[.qr]
                let layer=AVCaptureVideoPreviewLayer(session:self.session)
                layer.videoGravity = .resizeAspectFill
                self.preview=layer;layer.frame=self.view.bounds
                self.view.layer.insertSublayer(layer,at:0)
                let session=self.session
                self.worker.async {session.startRunning()}
            }
        }
    }
    override func viewDidLayoutSubviews(){super.viewDidLayoutSubviews();preview?.frame=view.bounds}
    func stop(){
        done=true
        let current=session
        worker.async { if current.isRunning {current.stopRunning()} }
    }
    func metadataOutput(_ output:AVCaptureMetadataOutput,didOutput objects:[AVMetadataObject],from connection:AVCaptureConnection) {
        guard !done,let qr=objects.first as? AVMetadataMachineReadableCodeObject,
              let value=qr.stringValue, value.hasPrefix("NC1:") else{return}
        stop();capture?(value)
    }
}
