"""Ajoute les fichiers d'une publication GitHub existante, sans publier quoi que ce soit."""
from pathlib import Path
import re, json, argparse, urllib.request, hashlib

root=Path(__file__).resolve().parents[1]
def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('tag')
 parser.add_argument('directory',type=Path)
 parser.add_argument('app_id')
 parser.add_argument('title')
 parser.add_argument('version')
 parser.add_argument('description')
 parser.add_argument('--apk',choices=('tv','android','both'),default='android')
 a=parser.parse_args()
 if not re.fullmatch('[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}',a.tag) or a.tag=='auralis-ccab5b15':parser.error('Étiquette invalide.')
 if not re.fullmatch('[a-z][a-z0-9-]{0,40}',a.app_id):parser.error('Identifiant invalide.')
 if not all(0<len(x.strip())<=n for x,n in [(a.title,60),(a.version,30),(a.description,1200)]):parser.error('Métadonnées invalides.')
 with urllib.request.urlopen('https://api.github.com/repos/nicolas2638/nico/releases/tags/'+a.tag,timeout=20) as r: release=json.load(r)
 if release.get('draft') or release.get('prerelease') or release.get('tag_name')!=a.tag:parser.error('Publication indisponible.')
 assets={x['name']:x for x in release['assets']}
 packages={}
 for f in a.directory.iterdir():
  targets={'.exe':['windows'],'.ipa':['ios'],'.dmg':['mac'],'.apk':['android','tv'] if a.apk=='both' else [a.apk]}.get(f.suffix,[])
  if not targets:continue
  if not f.is_file() or f.is_symlink() or not re.fullmatch('[a-zA-Z0-9][a-zA-Z0-9._-]{0,149}',f.name) or 'unsigned.apk' in f.name:parser.error('Fichier invalide.')
  if not 0<f.stat().st_size<2147483648:parser.error('Taille refusée.')
  remote=assets.get(f.name,{})
  with f.open('rb') as stream: h=hashlib.file_digest(stream,'sha256').hexdigest()
  if remote.get('browser_download_url')!='https://github.com/nicolas2638/nico/releases/download/'+a.tag+'/'+f.name or remote.get('size')!=f.stat().st_size or remote.get('digest')!='sha256:'+h:
   parser.error('Intégrité de la publication non confirmée pour '+f.name)
  for os in targets:
   if os in packages:parser.error('Un seul fichier par plateforme et par version.')
   packages[os]=dict(id=a.app_id,title=a.title,os=os,version=a.version,description=a.description,tag=a.tag,file=f.name,sha256=h,bytes=f.stat().st_size,date=release['published_at'])
 if not packages:parser.error('Aucun fichier pris en charge.')
 p=root/'catalogue.json'
 data=json.loads(p.read_text())
 data['items']=list(packages.values())+[i for i in data['items'] if i['id']!=a.app_id or i['os'] not in packages]
 if len(data['items'])>500:parser.error('Limite de 500 éléments atteinte.')
 tmp=p.with_suffix('.json.tmp')
 tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 tmp.replace(p)
 print('Catalogue local mis à jour pour',', '.join(packages))
if __name__=='__main__':main()
