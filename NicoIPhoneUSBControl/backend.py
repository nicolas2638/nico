"""Nico iPhone USB Control 0.1 TEST — local and explicitly USB-only."""
import asyncio
import base64
import contextlib
import http.client
import logging
import os
import secrets
import site
import socket
import sys
import webbrowser
from pathlib import Path

site.addsitedir(str(Path(__file__).resolve().parent / "Lib" / "site-packages"))
VERSION = "0.1.0"
BIND = "127.0.0.1"

def select_usb(devices):
    ids = [d.serial for d in devices if d.is_usb]
    if len(ids) != 1:
        raise RuntimeError("Branche un seul iPhone USB et débranche les autres appareils Apple.")
    return ids[0]

def check_ios(info):
    if info.get("DeviceClass") != "iPhone":
        raise RuntimeError("Connecte un iPhone.")
    from packaging.version import Version
    if Version(info.get("ProductVersion") or "0") < Version("27"):
        raise RuntimeError("iOS 27 ou ultérieur est requis pour la vidéo en direct.")

def choose_port():
    with socket.socket() as sock:
        sock.bind((BIND, 0))
        return sock.getsockname()[1]

def auth_headers(port, password):
    token = base64.b64encode(("nico:" + password).encode()).decode()
    return {"Host": f"{BIND}:{port}", "Authorization": "Basic " + token}

def is_ready(port, password):
    try:
        conn = http.client.HTTPConnection(BIND, port, timeout=1)
        try:
            conn.request("GET", "/", headers=auth_headers(port, password))
            resp = conn.getresponse()
            # Verify content from our own authenticated viewer, not another local server.
            return resp.status == 200 and b'Nico iPhone USB Control' in resp.read(128_000)
        finally:
            conn.close()
    except OSError:
        return False

def secure_viewer(port):
    from pymobiledevice3.remote.core_device.screen_stream import ScreenStreamServer
    class LocalScreen(ScreenStreamServer):
        def _refuse_request(self, headers):
            expected = f"{BIND}:{port}"
            if headers.get("host") != expected or headers.get("origin") not in (None, "http://" + expected):
                return b"HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"
            return super()._refuse_request(headers)
    return LocalScreen

async def main():
    from pymobiledevice3 import usbmux
    from pymobiledevice3.lockdown import create_using_usbmux
    from pymobiledevice3.remote.userspace_tunnel import UserspaceRsdTunnel, TunnelProvider
    from pymobiledevice3.remote.tunnel_service import CoreDeviceTunnelProxy
    from pymobiledevice3.services.mobile_image_mounter import auto_mount
    from pymobiledevice3.exceptions import AlreadyMountedError

    serial = select_usb(await usbmux.list_devices())
    # Pair only the one physical USB device after a user-initiated connection.
    print("Autorise cet ordinateur sur l'iPhone déverrouillé, si iOS le demande.", flush=True)
    async def open_usb():
        if select_usb(await usbmux.list_devices()) != serial:
            raise RuntimeError("L'appareil USB a changé. Relance la session.")
        return await create_using_usbmux(serial=serial, connection_type="USB", autopair=True)

    device = await open_usb()
    try:
        info = device.short_info
        check_ios(info)
        if not await device.get_developer_mode_status():
            raise RuntimeError("Active le mode développeur dans Réglages > Confidentialité et sécurité, redémarre, confirme puis relance.")
        print(f"iPhone détecté — iOS {info['ProductVersion']}", flush=True)
    finally:
        await device.close()

    async def usb_provider():
        lockdown = await open_usb()
        try:
            return TunnelProvider(await CoreDeviceTunnelProxy.create(lockdown), lockdown)
        except BaseException:
            await lockdown.close()
            raise

    # iOS 27 uses a personalized, Apple-signed developer image over RSD.
    # No replacement, uninstall or automatic changes to Developer Mode.
    print("Préparation de l'image développeur Apple. Internet peut être requis pour cette étape.", flush=True)
    async with UserspaceRsdTunnel(provider_factory=usb_provider, remotepairing_fallback=False) as rsd:
        try:
            await auto_mount(rsd, replace=False)
        except AlreadyMountedError:
            pass

    # Fresh RSD service enumeration after installing the image.
    port, password = choose_port(), secrets.token_urlsafe(24)
    async with UserspaceRsdTunnel(provider_factory=usb_provider, remotepairing_fallback=False) as rsd:
        server = secure_viewer(port)(rsd, bind=BIND, http_port=port, password=password, audio_default_on=False)
        async def watch_usb():
            while True:
                await asyncio.sleep(1)
                devices = await usbmux.list_devices()
                if not any(d.is_usb and d.serial == serial for d in devices):
                    print("Câble débranché : arrêt de la session.", flush=True)
                    return
        async def open_viewer():
            for _ in range(120):
                if await asyncio.to_thread(is_ready, port, password):
                    url = f"http://{BIND}:{port}/"
                    print("\nSession locale prête. Ouvre le navigateur, identifiant : nico", flush=True)
                    print("Code TEMPORAIRE de cette session : " + password, flush=True)
                    print("Adresse : " + url + "\nCtrl+C ou débranche le câble pour arrêter.", flush=True)
                    await asyncio.to_thread(webbrowser.open, url)
                    return
                await asyncio.sleep(0.5)
            raise RuntimeError("Le serveur vidéo ne répond pas. Ferme l'appareil photo/micro et réessaie.")
        server_task = asyncio.create_task(server.serve())
        usb_task = asyncio.create_task(watch_usb())
        viewer_task = asyncio.create_task(open_viewer())
        try:
            pending = {server_task, usb_task, viewer_task}
            while pending:
                done, pending = await asyncio.wait(pending, return_when=asyncio.FIRST_COMPLETED)
                for task in done:
                    task.result()
                if server_task in done or usb_task in done:
                    break
        finally:
            for task in (server_task, usb_task, viewer_task):
                if not task.done():
                    task.cancel()
            await asyncio.gather(server_task, usb_task, viewer_task, return_exceptions=True)

def self_test():
    from types import SimpleNamespace
    from importlib.metadata import version
    from pymobiledevice3.remote.userspace_tunnel import UserspaceRsdTunnel, TunnelProvider
    from pymobiledevice3.remote.tunnel_service import CoreDeviceTunnelProxy
    from pymobiledevice3.services.mobile_image_mounter import auto_mount
    assert version("pymobiledevice3") == "11.84.0"
    assert select_usb([SimpleNamespace(serial="wired",is_usb=True), SimpleNamespace(serial="wifi",is_usb=False)]) == "wired"
    for devices in ([], [SimpleNamespace(serial="wifi",is_usb=False)], [SimpleNamespace(serial="one",is_usb=True), SimpleNamespace(serial="two",is_usb=True)]):
        try: select_usb(devices)
        except RuntimeError: pass
        else: raise AssertionError("ambiguous device accepted")
    check_ios({"DeviceClass":"iPhone","ProductVersion":"27.2.3"})
    for info in ({"DeviceClass":"iPhone","ProductVersion":"26.5"}, {"DeviceClass":"iPad","ProductVersion":"27.2"}):
        try: check_ios(info)
        except RuntimeError: pass
        else: raise AssertionError("unsupported device accepted")
    p = choose_port()
    cls = secure_viewer(p)
    # Test the actual request guard, without connecting a phone.
    instance = cls.__new__(cls)
    instance._password = "test-password"
    h = auth_headers(p, "test-password")
    h = {k.lower():v for k,v in h.items()}
    assert instance._refuse_request(h) is None
    assert b"401" in instance._refuse_request({"host":f"{BIND}:{p}"})
    assert b"403" in instance._refuse_request({**h,"origin":"https://example.org"})
    assert b"403" in instance._refuse_request({**h,"host":"example.org"})
    assert b"403" in instance._refuse_request({**h,"origin":"null"})
    print("NICO_SELF_TEST_OK: imports, USB selection, iOS version, localhost authentication and origin checks.", flush=True)

if __name__ == "__main__":
    logging.basicConfig(level=logging.WARNING, format="%(levelname)s: %(message)s")
    if sys.argv[1:] == ["--self-test"]:
        self_test()
    else:
        print("Nico iPhone USB Control 0.1 TEST — aucune connexion Internet pour la recopie elle-même.", flush=True)
        print("Branche un seul iPhone avec un câble de données. Windows doit avoir Appareils Apple.", flush=True)
        print("Cette session permet de contrôler réellement ton iPhone. Ne connecte que ton propre appareil.", flush=True)
        try:
            if input("Appuie sur Entrée pour connecter, ou écris stop : ").strip():
                sys.exit(0)
            asyncio.run(main())
        except KeyboardInterrupt:
            print("\nSession arrêtée.")
        except Exception as exc:
            # Do not dump device identifiers or pairing material.
            print("\nConnexion interrompue :", type(exc).__name__, flush=True)
            if isinstance(exc, RuntimeError):
                print(str(exc), flush=True)
            else:
                print("Vérifie le câble, Appareils Apple, le mode développeur et l'iPhone déverrouillé. Quitte les apps caméra/micro. Réessaie.", flush=True)
            sys.exit(1)
