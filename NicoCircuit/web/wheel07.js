// Local, configurable steering wheel input. PXN V99 can expose different axes in DInput/XInput.
let nativeWheels07=[],nativeSeen07=0;
if(typeof window!=='undefined'&&window.chrome?.webview){
 window.chrome.webview.addEventListener('message',e=>{
  const d=e.data;
  if(d?.kind==='ncWheel07'&&Array.isArray(d.devices)){
   nativeWheels07=d.devices.filter(x=>typeof x.id==='string'&&Array.isArray(x.axes)&&Array.isArray(x.buttons)).slice(0,16);
   nativeSeen07=performance.now();
  }
 })
}
function wheelDevices07(){
 let browser=[];try{browser=Array.from(navigator.getGamepads?.()||[]).filter(g=>g?.connected).map(g=>({id:'gp:'+g.index+':'+g.id,name:g.id||'Manette Web',axes:Array.from(g.axes),buttons:g.buttons.map(b=>b.value),base:g}))}catch{}
 return [...browser,...(typeof performance!=='undefined'&&performance.now()-nativeSeen07<350?nativeWheels07:[])];
}
function axisCandidate07(neutral,active,blocked=[]){
 let index=-1,change=.26;
 for(let i=0;i<Math.min(neutral.length,active.length);i++){
  if(blocked.includes(i)||!Number.isFinite(active[i]))continue;
  const delta=Math.abs(active[i]-neutral[i]);
  if(delta>change){change=delta;index=i}
 }
 return index
}
function pedal07(axis,map){
 if(!map||!Number.isFinite(axis[map.index])||Math.abs(map.full-map.rest)<.25)return 0;
 return clamp((axis[map.index]-map.rest)/(map.full-map.rest),0,1)
}
function steer07(axis,map){
 if(!map||!Number.isFinite(axis[map.index]))return 0;
 const x=axis[map.index]-map.center,deltaRight=map.right-map.center,deltaLeft=map.left-map.center;
 if(Math.abs(deltaRight)<.25||Math.abs(deltaLeft)<.25||deltaRight*deltaLeft>=0)return 0;
 const y=x*deltaRight>=0?x/deltaRight:-x/deltaLeft;
 return Math.abs(y)<.025?0:clamp(y,-1,1)
}
function mappedWheel07(dev,cfg){
 if(!dev||cfg?.id!==dev.id||!cfg.steer||!cfg.gas||!cfg.brake)return null;
 const a=dev.axes,b=dev.buttons;
 let gear=0;for(let i=1;i<=6;i++)if(Number.isInteger(cfg['gear'+i])&&b[cfg['gear'+i]]>.6){gear=i;break}
 return {steer:steer07(a,cfg.steer),gas:pedal07(a,cfg.gas),brake:pedal07(a,cfg.brake),clutch:pedal07(a,cfg.clutch),gear,manual:!!cfg.clutch&&Object.keys(cfg).some(k=>/^gear[1-6]$/.test(k)),reverse:Number.isInteger(cfg.reverse)&&b[cfg.reverse]>.6}
}
function wheelMenu07(){
 dialog('wheel','Volant PXN V99 · calibration Windows');
 note('Branche le V99 en USB sur Windows. Essaie d’abord D-input, puis X-input si aucun périphérique n’apparaît. Appuie sur un bouton pour activer la détection Web. Le retour de force spécifique au jeu n’est pas encore implémenté.');
 let devices=wheelDevices07();const row=note('','row');
 if(!devices.length)note('Aucun volant détecté. Vérifie le panneau Windows « contrôleurs de jeu », puis rafraîchis.');
 btn('Rafraîchir',wheelMenu07,row,'hot');
 btn('Utiliser clavier / manette',()=>{putData('wheel07',null);wheelMap07=null;dismiss()},row);
 const saved=wheelMap07; if(saved)note('Profil enregistré : '+(saved.name||saved.id)+' · '+(saved.clutch?'3 pédales':'2 pédales'));
 devices.forEach(dev=>btn(dev.name||dev.id,()=>calibrateWheel07(dev.id,dev.name||dev.id),$ ('list')));
}
function calibrateWheel07(id,name){
 let stage=0,neutral=[],r={id,name},held=false;
 const steps=['Relâche toutes les pédales et centre le volant','Tourne entièrement à droite et maintiens','Tourne entièrement à gauche et maintiens','Relâche le volant, écrase l’accélérateur','Relâche l’accélérateur, écrase le frein','Relâche le frein, écrase l’embrayage','Enclenche la 1re','Enclenche la 2e','Enclenche la 3e','Enclenche la 4e','Enclenche la 5e','Enclenche la 6e','Enclenche la marche arrière'];
 function draw(msg=''){
  dialog('wheel','PXN V99 · '+(stage+1)+'/'+steps.length);
  note(steps[stage]);if(msg)note(msg);
  const x=note('','row');
  btn('Mesurer',()=>{
   const d=wheelDevices07().find(x=>x.id===id);
   if(!d){draw('Volant déconnecté : reconnecte-le.');return}
   const a=d.axes;
   if(stage===0){neutral=a.slice();r.steer=null}
   else if(stage===1){const i=axisCandidate07(neutral,a);if(i<0){draw('Aucun mouvement détecté. Maintiens le volant à droite.');return}r.steer={index:i,center:neutral[i],right:a[i]}}
   else if(stage===2){const n=a[r.steer.index];if(!Number.isFinite(n)||(n-r.steer.center)*(r.steer.right-r.steer.center)>=0||Math.abs(n-r.steer.center)<.25){draw('Tourne de l’autre côté jusqu’en butée.');return}r.steer.left=n}
   else if(stage<=5){
    const i=axisCandidate07(neutral,a,[r.steer.index]);if(i<0){draw('Aucun axe détecté. Enfonce une seule pédale.');return}
    const k=['gas','brake','clutch'][stage-3];
    if(k==='clutch'&&[r.gas,r.brake].some(m=>m.index===i)){draw('Embrayage non indépendant. Ignore cette étape.');return}
    if(k==='brake'&&r.gas.index===i&&(a[i]-neutral[i])*(r.gas.full-r.gas.rest)>0){draw('Même sens que l’accélérateur. Vérifie que celui-ci est relâché.');return}
    r[k]={index:i,rest:neutral[i],full:a[i]}
   }else{
    const b=d.buttons.findIndex(x=>x>.6);const k=stage===12?'reverse':'gear'+(stage-5);
    if(b<0||Object.keys(r).some(x=>(/^gear[1-6]$/.test(x)||x==='reverse')&&r[x]===b)){draw('Aucun bouton libre détecté. Garde uniquement ce rapport enclenché ou ignore-le.');return}r[k]=b
   }
   next()
  },x,'hot');
  if(stage>=5)btn('Ignorer',next,x);
  btn('Annuler',wheelMenu07,x);
 }
 function next(){stage++;if(stage<steps.length){draw();return}if(!r.steer||!r.gas||!r.brake){wheelMenu07();return}wheelMap07=r;putData('wheel07',r);dialog('wheel','Calibration enregistrée');note('Direction, accélérateur et frein configurés. '+(r.clutch?'Embrayage configuré. ':'')+'Les rapports détectés sont utilisables sur les voitures thermiques. Teste les commandes au garage.');btn('Fermer',dismiss,$('list'),'hot')}
 draw()
}
