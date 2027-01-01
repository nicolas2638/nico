from pathlib import Path
import subprocess as sp
import os, plistlib, zipfile

os.chdir(Path(__file__).resolve().parent.parent)
def run(*a):
    sp.run(a,check=True)
run('xcodebuild','-version')
run('xcrun','--sdk','iphoneos','--show-sdk-version')
sdk=sp.check_output(['xcrun','--sdk','iphoneos','--show-sdk-path'],text=True).strip()
app=Path('build/Payload/NicoClim.app')
app.mkdir(exist_ok=True,parents=True)
Path('out').mkdir(exist_ok=True)
run('xcrun','--sdk','macosx','swiftc','-swift-version','5','-parse-as-library','ios/Wire.swift','tests/Verify.swift','-o','build/testwire')
run('./build/testwire')
info=dict(CFBundleName='Nico Clim',CFBundleDisplayName='Nico Clim',CFBundleExecutable='NicoClim',
          CFBundlePackageType='APPL',CFBundleIdentifier='be.nicoclim.remote',CFBundleDevelopmentRegion='fr',
          CFBundleInfoDictionaryVersion='6.0',CFBundleShortVersionString='0.1.0',CFBundleVersion='100',
          LSRequiresIPhoneOS=True,MinimumOSVersion='16.0',UIDeviceFamily=[1],
          CFBundleSupportedPlatforms=['iPhoneOS'],UIRequiredDeviceCapabilities=['arm64'],
          UILaunchScreen={},UIApplicationSceneManifest=dict(UIApplicationSupportsMultipleScenes=False),
          UIUserInterfaceStyle='Dark',UISupportedInterfaceOrientations=['UIInterfaceOrientationPortrait'],
          NSBluetoothAlwaysUsageDescription='Nico Clim envoie tes commandes au Huawei, y compris sans Wi-Fi.',
          NSLocalNetworkUsageDescription='Nico Clim recherche le relais Huawei et lui envoie tes commandes sur ton Wi-Fi.',
          NSCameraUsageDescription='La caméra lit uniquement le QR code du relais. Aucune photo enregistrée.',
          NSBonjourServices=['_nicoclim._tcp'],
          CFBundleIcons={'CFBundlePrimaryIcon':{'CFBundleIconFiles':['Icon60']}},
          CFBundleIconFiles=['Icon60@2x.png','Icon60@3x.png'])
(app/'Info.plist').write_bytes(plistlib.dumps(info))
for scale in (2,3):
    size=str(scale*60)
    run('sips','-z',size,size,'icon.png','--out',app/f'Icon60@{scale}x.png')
run('xcrun','--sdk','iphoneos','swiftc','-swift-version','5','-parse-as-library','-O','-whole-module-optimization',
    '-sdk',sdk,'-target','arm64-apple-ios16.0','-module-name','NicoClim',*sorted(Path('ios').glob('*.swift')),
    '-o',app/'NicoClim')
run('plutil','-lint',app/'Info.plist')
run('lipo',app/'NicoClim','-verify_arch','arm64')
run('xcrun','vtool','-show-build',app/'NicoClim')
run('otool','-L',app/'NicoClim')
# Enlever une signature locale ad hoc éventuelle. La signature Apple sera ajoutée lors de l’installation.
binary=app/'NicoClim'
if sp.run(['codesign','-d',binary],capture_output=True).returncode==0:
    run('codesign','--remove-signature',binary)
assert sp.run(['codesign','-d',binary],capture_output=True).returncode!=0
ipa=Path('out/NicoClim-0.1.0-iPhone-TEST-unsigned.ipa')
sp.run(['zip','-qry','../'+str(ipa),'Payload'],cwd='build',check=True)
with zipfile.ZipFile(ipa) as z:
    assert z.testzip() is None
    assert z.getinfo('Payload/NicoClim.app/NicoClim').external_attr >> 16 & 0o111
    assert not any('mobileprovision' in n or '_CodeSignature' in n for n in z.namelist())
run('unzip','-t',ipa)
