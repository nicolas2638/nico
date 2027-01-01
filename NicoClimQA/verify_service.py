"""Exécute le même APK que celui livré sur un émulateur éphémère. Aucun IR physique."""
import base64, hashlib, hmac, re, subprocess as sp, time, xml.etree.ElementTree as ET
def adb(*args, raw=False):
    data=sp.check_output(['adb',*args],timeout=18)
    return data if raw else data.decode().strip()
def ui():
    for attempt in range(3):
        file=f'/sdcard/screen{time.monotonic_ns()}.xml'
        try:
            adb('shell','uiautomator','dump',file)
            xml=ET.fromstring(adb('exec-out','cat',file))
            views={i.get('text'):i.get('bounds') for i in xml.iter('node') if i.get('text')}
            if views: return views
        except (ET.ParseError,sp.TimeoutExpired,sp.CalledProcessError):
            time.sleep(1)
        finally: adb('shell','rm','-f',file)
    raise RuntimeError('Lecture de l’écran impossible')
def tap(items,phrase):
    for text,where in items.items():
        if phrase in text.lower():
            x,y,r,b=map(int,re.findall('[0-9]+',where))
            adb('shell','input','tap',str((x+r)//2),str((y+b)//2));return
    raise ValueError('bouton introuvable '+phrase)
time.sleep(5)
open('Android.png','wb').write(adb('exec-out','screencap','-p',raw=True))
a=ui()
print('Accueil',list(a.keys())[:9],flush=True)
tap(a,'démarrer le relais')
time.sleep(6)
a=ui()
assert 'Relais actif' in a
open('Android.png','wb').write(adb('exec-out','screencap','-p',raw=True))
tap(a,'associer un iphone')
time.sleep(2)
b=ui()
# Lecture de la clé de test affichée, sans l'inclure dans les journaux ni les captures.
key=next((bytes.fromhex(t) for t in b if re.fullmatch(r'[0-9A-F ]{32,40}',t) and len(t.replace(' ',''))==32),None)
assert key is not None, 'code absent'
addr=next((m[0] for t in list(b)+list(a) if (m:=re.search(r'\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b',t))),None)
assert addr, 'pas de Wi-Fi virtuel'
tap(b,'terminé')
def mac(m):return hmac.digest(key,m,'sha256')[:12]
def call(op,n):
    t=int(adb('shell','date','+%s'))
    payload=t.to_bytes(4,'big')+bytes([n])+op.to_bytes(3,'big')
    blob=base64.b64encode(payload+mac(b'\x01'+payload)).decode()
    response=adb('exec-out',f'(echo {blob} | base64 -d; sleep 1) | toybox nc -w 4 {addr} 48321',raw=True)
    if len(response)!=20:
        print('Taille de la réponse',len(response),flush=True)
        if b'Unknown command' in response:print('nc indisponible')
        raise ValueError('reçu absent ou incomplet')
    assert hmac.compare_digest(response[8:],mac(b'\x02'+payload+response[:8]))
    assert response[:5]==payload[:5] and response[5]==0
call(0,1)
print('Ping Wi-Fi et reçu signé valides, écran allumé',flush=True)
adb('shell','input','keyevent','223')
time.sleep(10)
display=adb('shell','dumpsys','power')
assert 'mWakefulness=Asleep' in display or 'Display Power: state=OFF' in display or 'mWakefulness=Dozing' in display
call(0,2)
call((7<<21)|(1440<<10),3)
call(7<<21,4)
print('Ping Wi-Fi, enregistrement et annulation de la minuterie réussis, écran éteint.',flush=True)
adb('shell','input','keyevent','224')
adb('shell','input','keyevent','82')
time.sleep(2)
a=ui()
assert 'Relais actif' in a
tap(a,'arrêter le relais')
time.sleep(2)
assert 'Relais en pause' in ui()
print('Arrêt validé')
