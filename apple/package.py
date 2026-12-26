from pathlib import Path
import plistlib, subprocess, shutil,sys,json,os
root=Path(__file__).resolve().parents[1]
b=root/'build'
private_test=os.environ.get('NICOLAS_HUB_PRIVATE_TEST')=='1'
ios_filename='NicolasHub-1.1.1-PRIVATE-TEST-unsigned.ipa' if private_test else 'NicolasHub-1.0.0-unsigned.ipa'
def run(*a): subprocess.run(a,check=True)
def metadata(ios):
 p=dict(CFBundleName="Nicolas Hub",CFBundleDisplayName="Nicolas Hub",CFBundleExecutable="NicolasHub",CFBundlePackageType="APPL",
  CFBundleDevelopmentRegion="fr",CFBundleIdentifier="be.nicolashub.ios" if ios else "be.nicolashub.desktop",
  CFBundleInfoDictionaryVersion="6.0",CFBundleShortVersionString="1.0.0",CFBundleVersion="100")
 if ios:
  if private_test:
   p.update(CFBundleIdentifier='be.nicolashub.ios.test',CFBundleDisplayName='Nicolas Hub TEST',
    CFBundleShortVersionString='1.1.1',CFBundleVersion='111')
  p.update(MinimumOSVersion='16.0',CFBundleSupportedPlatforms=['iPhoneOS'],UIDeviceFamily=[1,2],LSRequiresIPhoneOS=True,
    UILaunchScreen={},UIApplicationSceneManifest={
        'UIApplicationSupportsMultipleScenes': False,
        'UISceneConfigurations': {'UIWindowSceneSessionRoleApplication': [
          {'UISceneConfigurationName':'Hub','UISceneDelegateClassName':'NicolasHubScene','UISceneClassName':'UIWindowScene'}
        ]}
    },UIUserInterfaceStyle='Dark',UIStatusBarStyle='UIStatusBarStyleLightContent',
    UISupportedInterfaceOrientations=['UIInterfaceOrientationPortrait','UIInterfaceOrientationLandscapeLeft','UIInterfaceOrientationLandscapeRight'],
    UIRequiresFullScreen=True,NSAppTransportSecurity={'NSAllowsArbitraryLoads':False},
    CFBundleIconFiles=['Icon60@2x.png','Icon60@3x.png','Icon76@2x.png','Icon83@2x.png'],
    CFBundleIcons={'CFBundlePrimaryIcon':{'CFBundleIconFiles':['Icon60']}},
    **{'CFBundleIcons~ipad':{'CFBundlePrimaryIcon':{'CFBundleIconFiles':['Icon60','Icon76','Icon83']}}})
 else: p.update(CFBundleIconFile="Hub.icns",LSMinimumSystemVersion='13.0',NSHighResolutionCapable=True,LSFileQuarantineEnabled=True,NSPrincipalClass='NSApplication')
 return p
def swift(target,out,sdk):
 path=subprocess.check_output(['xcrun','--sdk',sdk,'--show-sdk-path'],text=True).strip()
 run('xcrun','--sdk',sdk,'swiftc','-swift-version','5','-parse-as-library','-O','-sdk',path,'-target',target,root/'apple'/'Hub.swift',root/'apple'/'PrivateAPI.swift',root/'apple'/'PrivateFilesView.swift','-o',out)
def ios():
 app=b/'Payload'/'NicolasHub.app'
 app.mkdir(exist_ok=True,parents=True)
 (app/'Info.plist').write_bytes(plistlib.dumps(metadata(True)))
 for name,sz in [('60@2x',120),('60@3x',180),('76@2x',152),('83@2x',167)]:
  run('sips','-z',str(sz),str(sz),b/'square.png','--out',app/('Icon'+name+'.png'))
 shutil.copy(b/'Hub.html',app)
 swift('arm64-apple-ios16.0',app/'NicolasHub','iphoneos')
 run('plutil','-lint',app/'Info.plist')
 run('lipo',app/'NicolasHub','-verify_arch','arm64')
 subprocess.run(['zip','-qry',ios_filename,'Payload'],cwd=b,check=True)
 run('unzip','-t',b/ios_filename)
def mac():
 folder=b/'Disque'
 app=folder/'Nicolas Hub.app'
 c=app/'Contents'
 r=c/'Resources'
 r.mkdir(parents=True,exist_ok=True)
 exe=c/'MacOS'/'NicolasHub'
 exe.parent.mkdir(exist_ok=True)
 shutil.copy(b/'Hub.html',r)
 (c/'Info.plist').write_bytes(plistlib.dumps(metadata(False)))
 icons=b/'Hub.iconset'
 icons.mkdir(exist_ok=True)
 for sz in (16,32,128,256,512):
  for scale in (1,2):
   name=f"icon_{sz}x{sz}"+('@2x' if scale>1 else '')+'.png'
   run('sips','-z',str(sz*scale),str(sz*scale),b/'icon.png','--out',icons/name)
 run('iconutil','-c','icns',icons,'-o',r/'Hub.icns')
 for arch in ['arm64','x86_64']:
  swift(arch+'-apple-macosx13.0',b/arch,'macosx')
 run('lipo','-create',b/'arm64',b/'x86_64','-output',exe)
 run('lipo',exe,'-verify_arch','arm64','x86_64')
 run('codesign','--force','--sign','-','--timestamp=none',app)
 run('codesign','--verify','--strict',app)
 (folder/'Applications').symlink_to('/Applications')
 disk=b/'NicolasHub-1.0.0-universal.dmg'
 run('hdiutil','create','-volname','Nicolas Hub','-srcfolder',folder,'-ov','-format','UDZO',disk)
 run('hdiutil','verify',disk)
if __name__=='__main__': {'ios':ios,'mac':mac}[sys.argv[1]]()
