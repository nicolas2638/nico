"""Build the portable runtime from pinned Python and installed Windows wheels."""
import hashlib, pathlib, shutil, subprocess, sys, urllib.request, zipfile
ROOT=pathlib.Path(__file__).resolve().parent
R=ROOT/"runtime"
PYTHON="3.13.12"
PY_SHA="76f238f606250c87c6beac75dccd35ee99070a13490555936abb6cb64ecce3d0"
PY_URL=f"https://www.python.org/ftp/python/{PYTHON}/python-{PYTHON}-embed-amd64.zip"
if R.exists(): shutil.rmtree(R)
R.mkdir()
zip_path=ROOT/"python-embed.zip"
urllib.request.urlretrieve(PY_URL,zip_path)
assert hashlib.sha256(zip_path.read_bytes()).hexdigest()==PY_SHA
with zipfile.ZipFile(zip_path) as z: z.extractall(R)
sp=R/"Lib"/"site-packages"
sp.mkdir(parents=True)
subprocess.run([sys.executable,"-m","pip","install","--disable-pip-version-check","--target",str(sp),"-r",str(ROOT/"requirements.txt")],check=True)
(R/"python313._pth").write_text("python313.zip\n.\nLib/site-packages\nimport site\n",encoding="utf-8")
shutil.copy2(ROOT/"backend.py",R/"backend.py")
# Branding and accessibility text only, never modify the streaming or input protocol.
viewer=sp/"pymobiledevice3"/"resources"/"serve_web"/"viewer.html"
html=viewer.read_text(encoding="utf-8")
assert "<title>pymobiledevice3 screen</title>" in html
html=html.replace("<title>pymobiledevice3 screen</title>","<title>Nico iPhone USB Control · TEST</title>").replace('<span id="brand">pymobiledevice3</span>','<span id="brand">Nico iPhone USB Control · moteur pymobiledevice3</span>')
viewer.write_text(html,encoding="utf-8")
subprocess.run([str(R/"python.exe"),str(R/"backend.py"),"--self-test"],check=True)
with zipfile.ZipFile(ROOT/"runtime.zip","w",zipfile.ZIP_DEFLATED,compresslevel=5) as z:
    for p in sorted(R.rglob("*")):
        if p.is_file() and "__pycache__" not in p.parts: z.write(p,p.relative_to(R).as_posix())
# License metadata is kept in the runtime and source provenance included with the release.
subprocess.run([sys.executable,"-m","pip","list","--path",str(sp),"--format","freeze"],stdout=(ROOT/"runtime-dependencies.txt").open("w"),check=True)
