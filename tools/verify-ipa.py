from pathlib import Path
import plistlib, zipfile, re, sys, struct
file=Path(sys.argv[1])
with zipfile.ZipFile(file) as z:
 assert z.testzip() is None
 path='Payload/NicolasHub.app/'
 info=plistlib.loads(z.read(path+'Info.plist'))
 expected=sys.argv[2] if len(sys.argv)>2 else '1.0.0'
 bundle_id='be.nicolashub.ios.test' if expected=='1.1.1' else 'be.nicolashub.ios'
 assert info['CFBundleIdentifier']==bundle_id
 assert info['UIApplicationSceneManifest']['UISceneConfigurations']['UIWindowSceneSessionRoleApplication'][0]['UISceneDelegateClassName']=='NicolasHubScene'
 assert 'UILaunchScreen' in info
 assert info['MinimumOSVersion']=='16.0'
 assert info['CFBundleShortVersionString']==expected
 if expected=='1.1.0':
  assert info['CFBundleVersion']=='110' and info['CFBundleDisplayName']=='Nicolas Hub TEST'
 if expected=='1.1.1':
  assert info['CFBundleVersion']=='111' and info['CFBundleDisplayName']=='Nicolas Hub TEST'
 assert info['CFBundleSupportedPlatforms']==['iPhoneOS']
 exe=path+info['CFBundleExecutable']
 assert (z.getinfo(exe).external_attr>>16)&0o111
 assert struct.unpack_from('<II',z.read(exe))==(0xfeedfacf,0x100000c)
 assert not any(n.endswith(('.p12','.mobileprovision','.key')) for n in z.namelist())
 assert b'sidestore://install?url=' in z.read(path+'Hub.html')
 print('IPA arm64, identifiant, version minimale, droits et ressources valides.')
