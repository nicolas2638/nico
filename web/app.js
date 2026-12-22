'use strict';
const $=id=>document.getElementById(id);
const svg={
 apps:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 star:'<path d="M12 2.4l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7-5.9-3.1-5.9 3.1 1.1-6.7-4.8-4.7 6.7-.9Z"/>',
 history:'<path d="M3 11a9 9 0 1 1 2.5 7.5M3 5v6h6M12 7v5l3 2"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.7 2.5C12.4 12.3 12 13 12 14m0 3h.01"/>',
 refresh:'<path d="M4.6 8a8.6 8.6 0 0 1 14.3-1.6L21 9m0-6v6h-6M19.4 16a8.6 8.6 0 0 1-14.3 1.6L3 15m0 6v-6h6"/>',
 cloud:'<path d="M6 18a5 5 0 0 1-1-9.9A7 7 0 0 1 18 9a4.5 4.5 0 0 1 0 9Z"/>',
 ios:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18.5h2"/>',
 android:'<path d="M3 12a9 9 0 0 1 18 0v5H3zM7 6 5 3m12 3 2-3M8 11h.2M16 11h.2M7 17v3m10-3v3"/>',
 tv:'<rect x="2" y="4" width="20" height="14" rx="3"/><path d="M9 21h6"/>',
 mac:'<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 17 2 20h20l-2-3"/>',
 windows:'<path d="M3 5 21 2v20L3 19ZM3 12h18M11 4v16"/>',
 auralis:'<path d="M9 17V6l11-3v11M9 10l11-3"/><ellipse cx="6" cy="17.5" rx="3" ry="2.7" fill="currentColor"/><ellipse cx="17" cy="14.5" rx="3" ry="2.7" fill="currentColor"/>',
 airlecteur:'<path d="M5 17H4q-2 0-2-2V5q0-2 2-2h16q2 0 2 2v10q0 2-2 2h-1"/><path d="M12 13 5 21h14Z" fill="currentColor"/>',
 sidestore:'<path d="m12 2 9 10-9 10-9-10Z"/><path d="m12 8 3.5 4-3.5 4-3.5-4Z" fill="currentColor"/>',
 tcl:'<path d="M3 8V5q0-2 2-2h15q2 0 2 2v12q0 2-2 2h-6M2 12a9 9 0 0 1 9 9M2 16a5 5 0 0 1 5 5M2 20h1v1"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M4 16q-2 0-2-3V5q0-3 3-3h8q3 0 3 2"/>',
 check:'<path d="m5 12 4 4 10-10"/>',
 shield:'<path d="m12 2 8 3v7q0 6-8 10-8-4-8-10V5Z"/><path d="m8 12 3 3 5-6"/>',
 ext:'<path d="M9 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-4M13 3h8v8M21 3 10 14"/>'
};
const ic=(k,fill=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(svg[k]||svg.apps)+'</svg>';
const esc=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('nh.'+k))??d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem('nh.'+k,JSON.stringify(v))}catch(e){}};
const labels={ios:'iPhone',android:'Android',tv:'Android TV',windows:'Windows',mac:'macOS'};
const nav={apps:'Catalogue',star:'Favoris',history:'Activité',help:'Aide'};
const files={ios:'ipa',android:'apk',tv:'apk',windows:'exe',mac:'dmg'};
const u=navigator.userAgent;
const platform=window.HUB_OS||(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?'ios':/Android TV|SmartTV/.test(u)?'tv':/Android/.test(u)?'android':/Macintosh/.test(u)?'mac':'windows');
const native=!!window.HUB_OS;
const directory='https://raw.githubusercontent.com/nicolas2638/nico/main/catalogue.json';
const base='https://github.com/nicolas2638/nico/releases/download/';
// Private access must be backed by an authenticated server; no ChatGPT redirect.
const original='https://github.com/nicolas2638/auralis-ios/raw/ccab5b15c81ab2a4334426dd2dc0635a998c4807/Distributions/Auralis-5.2.0-unsigned.ipa';
const url=x=>x.tag==='auralis-ccab5b15'&&x.file==='Auralis-5.2.0-unsigned.ipa'?original:base+x.tag+'/'+x.file;
const key=x=>x.id+'-'+x.os;
const stamp=x=>key(x)+'-'+x.sha256;
const human=n=>n<1048576?Math.ceil(n/1024)+' Ko':(n/1048576).toFixed(1).replace('.',',')+' Mo';
const when=t=>new Date(t).toLocaleString('fr-BE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const icon=x=>'<span class="art '+esc(x.id)+'">'+(x.id==='hub'?'<img alt="" src="'+HUB_ICON+'">':ic(svg[x.id]?x.id:'apps'))+'</span>';
function checked(c){
 if(!c||c.schema!==1||!Array.isArray(c.items)||c.items.length>500)throw Error('catalogue');
 const seen=new Set();
 for(const x of c.items){
  if(!x||x.tag==='auralis-ccab5b15'&&(x.id!=='auralis'||x.os!=='ios'||x.sha256!=='a0890aaaab5dddffe4563cec73001122c5f0d7825fb9c4fce887a47e86c42e7c'||x.bytes!==1289242||x.file!=='Auralis-5.2.0-unsigned.ipa')||!['id','tag','file','sha256','os','title','version','description'].every(k=>typeof x[k]==='string'&&x[k].length>0&&x[k].length<=1200)||
    !/^[a-z][a-z0-9-]{0,40}$/.test(x.id)||!Object.hasOwnProperty.call(files,x.os)||!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(x.tag)||
    !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,149}$/.test(x.file)||!x.file.endsWith('.'+files[x.os])||!/^[a-f0-9]{64}$/.test(x.sha256)||
    !Number.isSafeInteger(x.bytes)||x.bytes<=0||x.bytes>=2147483648||x.title.length>60||x.version.length>30||seen.has(key(x)))throw Error('package');
  seen.add(key(x));
 }
 return c.items;
}
let items=[];try{items=checked(get('cache',EMBED))}catch(e){items=checked(EMBED)}
let view='apps',os=platform,query='',searching=false,showAll=false,lastButton=null,active=null,lastSync=get('time',0),busy=false,fetching=false,toastTimer,timeout;
let stars=get('fav',[]),journal=get('log',[]),unseen=get('new',[]),seen=get('seen',[]);
if(platform==='tv')document.body.classList.add('tv');
function send(cmd,x={}){
 const obj={cmd,...x};
 if(!native)return false;
 if(window.HubBridge)window.HubBridge.post(JSON.stringify(obj));
 else if(window.webkit?.messageHandlers?.hub)window.webkit.messageHandlers.hub.postMessage(obj);
 else if(window.chrome?.webview)window.chrome.webview.postMessage(obj);
 else return false;
 return true;
}
function toast(msg){
 clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=msg;
 toastTimer=setTimeout(()=>$('toast').hidden=true,3900);
}
function log(x,event){
 journal=[{id:x.id,title:x.title,version:x.version,os:x.os,event,time:Date.now()},...journal].slice(0,50);put('log',journal);
}
function artInfo(x){
 const meta=[labels[x.os],x.version,human(x.bytes)];
 if(view==='apps'&&!showAll)meta.shift();
 return icon(x)+'<span class="copytext"><span class="title">'+esc(x.title)+'</span><span class="sub">'+esc(meta.join('  ·  '))+'</span>'+
 (unseen.includes(stamp(x))?'<span class="flag">Nouveauté</span>':x.id==='hub'&&x.os===platform&&x.version==='1.0.0'&&native?'<span class="flag">Version actuelle</span>':'')+'</span>';
}
function empty(title,note,k='apps',extra=''){
 return '<div class="empty">'+ic(k)+'<h3>'+esc(title)+'</h3><p>'+esc(note)+'</p>'+extra+'</div>';
}
function renderCards(){
 const list=items.filter(x=>view==='star'?stars.includes(key(x)):(showAll||x.os===os)&&(!query||[x.title,x.description,x.version,labels[x.os]].join(' ').toLowerCase().includes(query.toLowerCase())));
 $('list').innerHTML=list.map(x=>'<article class="card"><button class="item" data-item="'+key(x)+'" '+(platform==='tv'?'tabindex="-1"':'')+'>'+artInfo(x)+'</button><button class="get" aria-label="Voir '+esc(x.title)+' pour '+labels[x.os]+'" data-item="'+key(x)+'">'+(x.id==='hub'&&x.os===platform&&native&&x.version==='1.0.0'?'Détails':'Obtenir')+'</button></article>').join('')||
  (view==='star'?empty('Tes favoris apparaîtront ici','Ouvre la fiche d’une app et touche l’étoile.','star','<button class="pill" data-nav="apps">Voir le catalogue</button>'):
   query?empty('Aucun résultat','Essaie un autre nom.','search'):
   !items.length?empty(fetching?'Connexion en cours…':'Aucun fichier disponible',fetching?'Récupération du catalogue.':'Actualise le catalogue dès que la première version est publiée.','cloud','<button class="pill" data-sync>Actualiser</button>'):
   empty('Mes fichiers pour '+labels[os],'Retrouve les installateurs créés avec ChatGPT dans ton espace privé.','cloud','<button class="pill on" data-private>Ouvrir mes fichiers privés</button>'));
}
function draw(){
 const focus=document.activeElement?.dataset?.item;
 $('nav').innerHTML=Object.keys(nav).map(k=>'<button data-nav="'+k+'" class="'+(k===view?'active':'')+'" '+(k===view?'aria-current="page"':'')+'>'+ic(k)+(nav[k])+'</button>').join('');
 const main=$('main');
 if(view==='apps'){
  const n=items.filter(x=>showAll||x.os===os).length;
  main.innerHTML='<section class="hero"><span class="eyebrow">'+ic('cloud')+' Espace de téléchargement</span><h1>Mes applications</h1><p>'+n+' fichier'+(n>1?'s':'')+' '+(showAll?'tous appareils':('pour '+labels[os]))+'</p></section>'+
   '<div class="toolbar"><div class="group"><button class="pill '+(!showAll?'on':'')+'" data-devices>'+ic(os)+labels[os]+ic('down')+'</button><button class="pill '+(showAll?'on':'')+'" data-all>Tous les appareils</button></div><button id="searchButton" class="square" aria-label="'+(searching?'Fermer la recherche':'Rechercher')+'" data-search>'+ic(searching?'close':'search')+'</button></div>'+
   (searching?'<input type="search" id="query" placeholder="Rechercher une application" aria-label="Rechercher une application" value="'+esc(query)+'">':'')+
   '<div id="list" class="grid"></div><div class="extra">'+(n?'<button class="pill" data-private>'+ic('cloud')+'Mes fichiers privés</button>':'')+'<span class="sub">Catalogue public de nicolas2638</span></div>';
  if(searching)$('query').oninput=e=>{query=e.target.value;renderCards()};
  renderCards();
 }else if(view==='star'){
  main.innerHTML='<div class="heading"><h1>Mes favoris</h1></div><div class="grid" id="list"></div>';renderCards();
 }else if(view==='history'){
  main.innerHTML='<div class="page"><div class="heading"><h1>Activité</h1>'+(journal.length?'<button class="pill" data-erase>Effacer</button>':'')+'</div>'+
   (journal.map(x=>'<div class="row block">'+icon(x)+'<div class="copytext"><div class="title">'+esc(x.title)+' · '+esc(x.version)+'</div><div class="sub">'+esc(x.event)+' · '+esc(labels[x.os])+'<br>'+when(x.time)+'</div></div></div>').join('')||empty('Aucune activité','Retrouve ici les transferts lancés sur cet appareil.','history'))+
   '<p class="info">'+ic('help')+' Les installations sont confirmées par le système ou par SideStore.</p></div>';
 }else{
  const section=(k,t,b)=>'<section class="block"><h3>'+ic(k)+t+'</h3><p>'+b+'</p></section>';
  main.innerHTML='<div class="page"><div class="heading"><h1>Aide</h1><span class="sub">Nicolas Hub 1.0.0</span></div>'+
   section('cloud','Nouveaux fichiers','Ouvre « Mes fichiers privés » pour retrouver tes téléchargements avec ton compte ChatGPT. Le catalogue public cherche les publications au démarrage et au retour dans l’app. Tu peux aussi toucher le bouton d’actualisation. Seuls les fichiers ajoutés au catalogue public apparaissent ici. Dernière synchronisation '+(lastSync?when(lastSync):'en attente')+'.')+
   section('ios','iPhone et SideStore FR','Configure d’abord SideStore avec un ordinateur. Active le Wi-Fi et LocalDevVPN. Choisis l’app puis « Ouvrir dans SideStore » et confirme. Si nécessaire, copie le lien direct puis ouvre Signer › Utiliser un lien direct. Pour un IPA déjà reçu dans Fichiers, utilise Signer › Choisir un IPA. Avec un compte gratuit, renouvelle les apps avant 7 jours. Trois apps peuvent rester actives, SideStore inclus.')+
   section('android','Android et Android TV','Choisis « Installer l’APK ». À la première installation, Android peut demander l’autorisation d’installer depuis Nicolas Hub. Confirme ensuite dans l’écran du système. Sur la TV, utilise les flèches, OK et Retour.')+
   section('windows','Windows et Mac','Sur Windows, ouvre le fichier EXE dans le dossier indiqué. Sur Mac, ouvre le disque DMG puis glisse l’app dans Applications. Vérifie l’origine du fichier avant de continuer. Ces éditions personnelles ne possèdent pas de certificat commercial.')+
   section('shield','Confidentialité','Les favoris, le catalogue en cache et l’activité restent sur cet appareil. Les téléchargements passent par GitHub. Le Hub ne te demande jamais ton mot de passe Apple. Le bouton SideStore transmet le lien à SideStore, qui gère le téléchargement et la signature.')+'</div>';
 }
 if(platform==='tv'&&$('shade').hidden){
  const btn=focus&&Array.from(document.querySelectorAll('.get')).find(b=>b.dataset.item===focus);
  (btn||document.querySelector('.get')||document.querySelector('[data-private]')||document.querySelector('nav .active')).focus({preventScroll:true});
 }
}
function modal(markup,focus){
 lastButton=document.activeElement;$('shade').hidden=false;$('sheet').innerHTML=markup;
 document.body.style.overflow='hidden';$('sheet').scrollTop=0;$(focus)?.focus({preventScroll:true});
}
function closeSheet(){
 if(busy){toast('Téléchargement en cours…');return}
 $('shade').hidden=true;$('sheet').innerHTML='';document.body.style.overflow='';active=null;
 if(lastButton?.isConnected)lastButton.focus({preventScroll:true});
 else if(platform==='tv')(document.querySelector('.get')||$('refresh')).focus();
}
function devices(){
 modal('<div class="top"><h2 id="modalTitle">Choisir un appareil</h2><button class="square" aria-label="Fermer" data-close>'+ic('close')+'</button></div>'+
  Object.keys(labels).map(k=>'<button id="dev-'+k+'" class="secondary" data-os="'+k+'">'+ic(k)+labels[k]+(platform===k?' · Cet appareil':'')+(os===k&&!showAll?ic('check'):'')+'</button>').join(''),'dev-'+os);
}
function detail(x){
 if(!x)return;
 active=x;
 if(unseen.includes(stamp(x))){unseen=unseen.filter(v=>v!==stamp(x));put('new',unseen);renderCards()}
 const same=platform===x.os,ios=same&&platform==='ios',self=x.id==='sidestore',and=same&&['tv','android'].includes(x.os);
 const btn=ios&&!self?'Ouvrir dans SideStore':same&&native&&!ios?(and?'Installer l’APK':x.os==='mac'?'Télécharger le DMG':'Télécharger l’EXE'):'Télécharger le fichier';
 const hint=!same?'Ce fichier est destiné à '+labels[x.os]+'. Tu peux copier son lien sur l’appareil voulu.':ios?(self?'Pour la première installation de SideStore, utilise iloader sur ordinateur.':'Active le Wi-Fi et LocalDevVPN. Confirme ensuite dans SideStore FR.'):and?'Android te demandera de confirmer l’installation.':'Après le téléchargement, ouvre le fichier pour continuer.';
 modal('<div class="top"><button class="square" id="favorite"></button><button class="square" aria-label="Fermer" data-close>'+ic('close')+'</button></div>'+
  '<div class="row">'+icon(x)+'<div><h2 id="modalTitle">'+esc(x.title)+'</h2><span class="sub">'+esc(labels[x.os]+' · '+x.version+' · '+human(x.bytes))+'</span></div></div>'+
  '<p class="notes">'+esc(x.description)+'</p><div class="detail">Fichier<strong>'+esc(x.file)+'</strong></div>'+
  '<p class="info">'+ic('help')+'<span>'+hint+'</span></p><button id="primary" class="primary">'+ic(ios&&!self?'ext':'download')+btn+'</button>'+
  '<button class="secondary" id="copy">'+ic('copy')+'Copier le lien direct</button>'+
  (ios&&!self?'<button class="secondary" id="external">'+ic('download')+'Télécharger l’IPA</button>':'')+
  '<div id="progress" hidden><i></i></div><p class="sub" id="outcome" role="status"></p><details><summary>Empreinte SHA-256</summary><code class="hash">'+esc(x.sha256)+'</code></details>','primary');
 function star(){
  const v=stars.includes(key(x));$('favorite').innerHTML=ic('star',v);$('favorite').classList.toggle('star',v);
  $('favorite').setAttribute('aria-label',v?'Retirer des favoris':'Ajouter aux favoris');$('favorite').setAttribute('aria-pressed',String(v));
 }
 star();$('favorite').onclick=()=>{stars=stars.includes(key(x))?stars.filter(v=>v!==key(x)):[key(x),...stars];put('fav',stars);star();renderCards()};
 $('copy').onclick=async()=>{
  if(native){send('copy',{url:url(x)});return}
  try{await navigator.clipboard.writeText(url(x));toast('Lien copié')}catch(e){$('outcome').textContent=url(x)}
 };
 const external=()=>{log(x,'Lien ouvert');if(!send('open',{url:url(x)}))window.location.href=url(x)};
 if($('external'))$('external').onclick=external;
 $('primary').onclick=()=>{
  if(ios&&!self){
   log(x,'Ouverture de SideStore demandée');
   $('outcome').textContent='Si rien ne s’ouvre, utilise « Copier le lien direct » puis Signer dans SideStore FR.';
   if(!send('side',{url:url(x)}))window.location.href='sidestore://install?url='+encodeURIComponent(url(x));
  }else if(same&&native&&!ios){
   busy=true;$('primary').disabled=true;$('progress').hidden=false;$('outcome').textContent='Téléchargement…';
   send('download',{url:url(x),hash:x.sha256,size:x.bytes});
  }else external();
 };
}
function sync(){
 if(fetching||busy)return;
 fetching=true;$('refresh').disabled=true;$('status').className='';$('status').textContent='Mise à jour…';
 timeout=setTimeout(()=>synced(null),22000);
 if(!send('sync'))fetch(directory,{cache:'no-store',credentials:'omit'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(synced).catch(()=>synced(null));
}
function synced(c){
 if(!fetching)return;
 clearTimeout(timeout);fetching=false;$('refresh').disabled=false;
 try{
  items=checked(c);put('cache',c);lastSync=Date.now();put('time',lastSync);
  const known=items.map(stamp);
  if(seen.length)unseen=known.filter(s=>!seen.includes(s)||unseen.includes(s));
  seen=known;put('new',unseen);put('seen',seen);
  $('status').className='ok';$('status').textContent='En ligne';
 }catch(e){$('status').className='';$('status').textContent=items.length?'En cache':'Hors ligne'}
 if($('shade').hidden&&document.activeElement?.id!=='query')draw();
}
window.hubEvent=(kind,value)=>{
 if(kind==='feed'){synced(value);return}
 if(kind==='toast'){toast(value);return}
 if(kind==='back'){back();return}
 if(!active)return;
 if(kind==='progress'){$('progress').firstChild.style.width=Math.max(0,Math.min(100,Number(value)))+'%';$('outcome').textContent='Téléchargement · '+Number(value)+' %';return}
 busy=false;$('progress').hidden=true;$('primary').disabled=false;$('outcome').textContent=String(value);
 if(kind==='done')log(active,'Téléchargement vérifié');
};
function back(){
 if(!$('shade').hidden)closeSheet();
 else if(searching){searching=false;query='';draw()}
 else if(view!=='apps'){view='apps';draw()}
 else if(native&&['android','tv'].includes(platform))send('exit');
}
$('refresh').innerHTML=ic('refresh');$('refresh').onclick=sync;
document.addEventListener('click',e=>{
 if(e.target===$('shade')){closeSheet();return}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('private' in d){modal('<div class="top"><h2 id="modalTitle">Mes fichiers privés</h2><button class="square" aria-label="Fermer" data-close>'+ic('close')+'</button></div><p class="notes">L’accès privé par code personnel nécessite un serveur sécurisé indépendant de ChatGPT. Aucun serveur compatible n’est encore configuré. Tes fichiers ne sont pas accessibles depuis le catalogue public.</p><p class="info">'+ic('shield')+' Aucun code personnel ne doit être saisi ici avant l’activation du serveur.</p><button class="secondary" data-close>Fermer</button>','modalTitle')}
 else if(d.nav){view=d.nav;query='';searching=false;draw();window.scrollTo(0,0)}
 else if(d.item)detail(items.find(x=>key(x)===d.item));
 else if('close'in d)closeSheet();
 else if('devices'in d)devices();
 else if(d.os){os=d.os;showAll=false;closeSheet();query='';draw()}
 else if('all'in d){showAll=!showAll;draw()}
 else if('search'in d){searching=!searching;query='';draw();if(searching)$('query').focus()}
 else if('erase'in d){modal('<h2 id="modalTitle">Effacer l’activité locale ?</h2><button class="primary" id="eraseLog">Effacer</button><button id="cancel" class="secondary" data-close>Annuler</button>','cancel');$('eraseLog').onclick=()=>{journal=[];put('log',[]);closeSheet();draw()}}
 else if('sync'in d)sync();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();back();return}
 const root=$('shade').hidden?$('shell'):$('sheet');
 const list=Array.from(root.querySelectorAll('button:not(:disabled),input,summary')).filter(b=>b.tabIndex!==-1&&b.getClientRects().length);
 if(e.key==='Tab'&&!$('shade').hidden&&list.length){
  const ii=list.indexOf(document.activeElement);
  if(ii<0||(!e.shiftKey&&ii===list.length-1)||(e.shiftKey&&!ii)){e.preventDefault();list[e.shiftKey?list.length-1:0].focus()}
 }
 if(platform!=='tv'||!e.key.startsWith('Arrow')||e.target.tagName==='INPUT')return;
 e.preventDefault();
 const center=b=>{const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
 const [cx,cy]=center(document.activeElement),vertical=/Up|Down/.test(e.key),sign=/Down|Right/.test(e.key)?1:-1;
 let best=Infinity,choice=null;
 for(const b of list){
  const [x,y]=center(b),ahead=(vertical?y-cy:x-cx)*sign,off=Math.abs(vertical?x-cx:y-cy);
  const score=ahead+off*1.7;
  if(ahead>9&&score<best){best=score;choice=b}
 }
 if(choice){choice.focus();choice.scrollIntoView({block:'nearest'})}
 else if(vertical){const where=root===$('sheet')?root:window;where.scrollBy(0,sign*160)}
});
window.hubResume=()=>{if(!document.hidden&&!busy&&Date.now()-lastSync>60000)sync()};
document.addEventListener('visibilitychange',window.hubResume);
draw();sync();
