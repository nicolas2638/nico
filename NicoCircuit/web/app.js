const $=id=>document.getElementById(id),canvas=$('world');
const labels={race:'Course',time:'Contre-la-montre',free:'Essais libres',guide:'Guidé',normal:'Sport',pro:'Manuel',cockpit:'Habitacle interactif',source:'Habitacle 3D Tesla',chase:'Poursuite',hood:'Capot',day:'Journée',dusk:'Crépuscule',night:'Nuit',dry:'Sec',rain:'Pluie',dynamic:'Dynamique',auto:'Auto',high:'Élevée',ultra:'Ultra (iPhone 16 Pro / PC)',eco:'Éco'};
const icons={
 camera:'<rect x="2" y="6" width="20" height="15" rx="3"/><circle cx="12" cy="13" r="4"/><path d="M7 6l2-3h6l2 3"/>',
 backLook:'<path d="M3 9l5-5M3 9l5 5M3 9h12a6 6 0 010 12H9"/>',
 on:'<path d="M3 9v6h4l5 4V5L7 9zM15 8q5 4 0 8M18 5q8 7 0 14"/>',
 off:'<path d="M3 9v6h4l5 4V5L7 9zM16 9l6 6M22 9l-6 6"/>'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>'}
const paints=['#af2029','#e7effa','#18202c','#1d69ff','#84babc','#e6b024','#26947b','#a456ff'];
const pref={car:0,track:0,paint:0,mode:'race',laps:1,assist:'guide',view:'cockpit',light:'day',weather:'dynamic',sound:true,quality:'auto',fpsTarget:60,showPerf:false,touch:'auto',mirror:true,immersive14:false,original17:false};
function getData(k){try{return JSON.parse(localStorage.getItem('nc01.'+k))}catch{return null}}
function putData(k,v){try{localStorage.setItem('nc01.'+k,JSON.stringify(v))}catch{}}
let wheelMap07=getData('wheel07');Object.assign(pref,getData('pref')||{});const save=()=>putData('pref',pref);
const paintFor=(car,i)=>car.plaid16&&i===4?'#84a4bf':paints[i];
const current=()=>cars[pref.car],route=()=>ROUTES[pref.track],color=()=>current().film==='charger'?'#161819':current().film==='skyline'?'#b9bec5':current().filmPaint||paintFor(current(),pref.paint);
let renderer;
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.autoClear=false;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;photo06.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
}catch(e){$('loading').hidden=false;$('loading').textContent='La 3D WebGL est indisponible. Vérifie l’accélération graphique et relance le jeu.';throw e}
let width,height,sim=null,stage,room,player,rivals=[],paused=false,view=pref.view,interior,angleX=0,angleY=0,rearView=false,prevLap=0,msgUntil=0,modalType='',lastFrame=0,carry=0,gamepadActive=false;
let kit=null,visiting=false,alternate17=null;
let galleryAngle=.58,drag=null,spin=0;
const camera=new T.PerspectiveCamera(61,1,.075,1000),rearCamera=new T.PerspectiveCamera(40,3,.18,600);
function resize(){
 width=innerWidth;height=innerHeight;const ratio=resolution08(width,height,devicePixelRatio||1,pref.quality,graphics08.scale,graphics08.thermal);graphics08.ratio=ratio;
 renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);
 camera.aspect=width/height;camera.fov=sourcePerspective13(camera.aspect,false);camera.updateProjectionMatrix();
 if(room)setRoomCamera()
}
addEventListener('resize',resize);resize();
function visualSize17(){return room?.car?.userData.visual17||current().size}
function sourceAvailable17(){return sim.car.mesh11==='mustang'||sim.car.sourceCabin12}
// Use the fitted interior in its own camera, even with an original exterior.
// Create the alternate mesh only when that view is first requested.
function switchBody17(sourceInside){
 if(!pref.original17||!sourceAvailable17()||sourceInside!==!!player.userData.coach17)return;
 if(!alternate17){
  alternate17=buildCar(sim.car,color());
  markCarShadow06(alternate17);stage.scene.add(alternate17);
  if(sim.car.sourceCabin12)attachSourceScreen12(alternate17,sim.car,sim.track,color(),kit)
 }
 player.visible=false;
 [player,alternate17]=[alternate17,player];stage.driver=player
}
function hasDedicatedBody(car){return !!(car.mesh11||car.dolphin15||car.plaid16)}
function setRoomCamera(){
 const eye=room.eye;eye.aspect=width/height;eye.fov=28;
 if(room.inspect){
  const [length,span,heightM]=visualSize17();
  eye.clearViewOffset();
  const dist=Math.max((length+.3*span)/(.426*eye.aspect),heightM*3.13)*room.zoom;
  eye.position.set(0,heightM*.47+dist*Math.sin(room.pitch),dist*Math.cos(room.pitch));
  eye.lookAt(0,heightM*.47,0);eye.updateProjectionMatrix();return
 }
 eye.setViewOffset(width,height,-.132*width,.046*height,width,height);
 const sz=visualSize17(),dist=Math.max((sz[0]*.91+sz[1]*.27)/(Math.min(width/height,1.94)*.235)*.83,sz[2]*4.01);
 eye.position.set(0,sz[2]*.49+dist*.146,dist);eye.lookAt(0,sz[2]*.47,0);eye.updateProjectionMatrix()
}
function garageScene(){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(28,1,.1,95);
 const sun=lighting(scene);scene.environment=environment06('forest');scene.add(sun.target);dynamicShadow06(sun,pref.quality);positionSun06(sun,0,0,0,false);const key=new T.DirectionalLight(0xffefdf,1.32);key.position.set(3,3,4);scene.add(key);
 const b=new Batch();
 const floor=sheet(1024,1024),g=floor.ctx;
 g.fillStyle='#283544';g.fillRect(0,0,1024,1024);
 const rand=randomStream(351);
 for(let i=0;i<19000;i++){g.fillStyle=rand()<.4?'#ffffff0d':'#02091420';g.fillRect(rand()*1024,rand()*1024,1+rand()*2,1.8)}
 for(let i=0;i<1024;i+=512){g.fillStyle='#1b2734';g.fillRect(i,0,3,1024);g.fillRect(0,i,1024,3)}
 const t=floor.texture;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(13,13);
 const plane=new T.Mesh(new T.PlaneGeometry(90,90),new T.MeshPhongMaterial({map:t,specular:0x343d4a,shininess:24}));
 plane.rotation.x=-A;plane.receiveShadow=true;scene.add(plane);
 b.box(0,.01,-5,50,.02,.08,0xff653e);b.box(0,.01,-5.24,50,.02,.025,0xe29264);
 for(const d of [-1,1]){
  b.box(d*3.27,.015,0,.052,.025,4.2,0xa0b9ca);
  b.box(d*2.99,.015,2.1,.61,.025,.052,0xa0b9ca);
  for(let i=0;i<12;i++)b.box(d*3.62,.015,1.87-i*.33,.37,.025,.07,0x59748b,d*.39)
 }
 const markings=b.mesh(scene,'flat');
 const studioFloor=cyclorama15(scene);
 const backdrop=sheet(2048,512),bg=backdrop.ctx,gr=bg.createRadialGradient(1070,365,25,1000,310,820);
 gr.addColorStop(0,'#91a6b9');gr.addColorStop(.24,'#526b85');gr.addColorStop(.51,'#293d53');gr.addColorStop(1,'#0e1929');bg.fillStyle=gr;bg.fillRect(0,0,2048,512);
 bg.fillStyle='#b8d7f309';for(let i=0;i<24;i++)bg.fillRect(i*96,0,2,512);
 for(let i=0;i<3;i++){
  bg.save();bg.translate(1295+i*79,0);bg.transform(1,0,-.45,1,0,0);bg.fillStyle='#fffffe0c';bg.fillRect(0,0,43,512);bg.restore()
 }
 bg.fillStyle='#d5efffbb';bg.fillRect(0,442,2048,3);bg.fillStyle='#0c1525';bg.fillRect(0,478,2048,34);
 const wall=panel(scene,0,5.2,-11,42,10.5,backdrop.texture);wall.material.transparent=false;wall.material.depthWrite=true;
 scene.fog=new T.FogExp2(0x41516b,.018);
 return {scene,eye,car:null,plane,markings,wall,studioFloor,sun,key,hemi:scene.children.find(o=>o.isHemisphereLight)}
}
function displayHome(reset=true){
 if(!room)room=garageScene();
 if(room.car)dispose(room.car);
 room.car=buildCar(current(),color(),false,pref.original17);room.scene.add(room.car);markCarShadow06(room.car);setRoomCamera();
 if(reset){galleryAngle=.78;spin=0}
 const c=current(),r=route(),studio=!!room.car.userData.wheels11;
 room.scene.environment=environment06(studio?'studio14':'forest');
 room.studioFloor.visible=studio;room.plane.visible=room.wall.visible=!studio;
 if(room.markings)room.markings.visible=!studio;
 room.sun.intensity=studio?.90:2.27;room.key.intensity=studio?.51:1.32;room.hemi.intensity=studio?.53:1.04;
 if(studio)studioShadows15(room.car,c);
 $('showroom').hidden=!studio;
 $('paints').hidden=!!(c.film||c.filmPaint);$('brandName').textContent=c.brand;$('carName').textContent=c.name;
 $('carName').style.fontSize=c.name.length>26?'min(2.87vw,5.1vh)':c.name.length>14?'min(3.47vw,6.1vh)':'';
 $('className').textContent=types[c.shape]+'   ·   '+(c.ev?'Électrique':'Thermique / hybride')+'   ·   '+(room.car.userData.coach17?'Carrosserie 3D · '+cockpitTitles[cabinType(c)]:hero17(c)?'Carrosserie et habitacle 3D':c.plaid16?'3 moteurs · 1 020 ch · Pack circuit':c.sourceBase12?c.sourceBase12+' · simulation':c.dolphin15?'Modèle 3D dédié · habitacle 2023':c.mesh11?'Modèle 3D dédié · habitacle simulé':c.cinema11?'Cinéma · modèle provisoire':c.film?'Livrée cinéma · performances estimées':model23(c)?'Habitacle 2023 détaillé':isMini24(c)?'Habitacle MINI 2024 détaillé':cockpitTitles[cabinType(c)]+' · stylisé');
 $('top').textContent=c.vmax;$('accel').textContent=c.vmax>=100?c.zero.toFixed(1).replace('.',','):'–';
 $('garage').textContent='Garage  ·  '+cars.length;$('trackName').textContent=r.name;
 $('dist').textContent=(r.length/1000).toFixed(3).replace('.',',')+' km   ·   '+labels[pref.light];
 $('modeName').textContent=labels[pref.mode];$('modeDetails').textContent=(pref.mode==='free'?'Illimité':pref.laps+' tour'+(pref.laps>1?'s':''))+'   ·   '+labels[pref.assist];
 $('sound').innerHTML=icon(pref.sound?'on':'off');
 const g=$('preview').getContext('2d');g.clearRect(0,0,216,130);drawMap(g,{data:r},null,0,0,216,130,6);
 [...$('paints').children].forEach((el,i)=>{
  el.classList.toggle('active',i===pref.paint);
  if(i===4){el.style.setProperty('--paint',paintFor(c,i));el.ariaLabel=c.plaid16?'Bleu givré':'Ciel'}
 });save()
}
function btn(text,fn,parent,cls=''){
 const e=document.createElement('button');e.textContent=text;e.className=cls;e.onclick=fn;parent.append(e);return e
}
paints.forEach((v,i)=>{const b=btn('',()=>{pref.paint=i;displayHome(false)},$('paints'));b.style.setProperty('--paint',v);b.ariaLabel=['Vermillon','Blanc','Graphite','Bleu','Ciel','Or','Vert','Violet'][i]});
function cycle(d){pref.car=mod(pref.car+d,cars.length);displayHome();}
$('next').onclick=()=>cycle(1);$('previous').onclick=()=>cycle(-1);
$('sound').onclick=()=>{pref.sound=!pref.sound;save();$('sound').innerHTML=icon(pref.sound?'on':'off');if(pref.sound)audioStart();else mute()};
function dialog(type,title){
 modalType=type;$('heading').textContent=title;$('filters').replaceChildren();$('list').replaceChildren();$('list').className='';$('list').scrollTop=0;
 $('modal').hidden=false;$('close').hidden=type==='finish';clearInput()
}
function dismiss(){if(modalType==='finish')return;if(sim&&paused){resume();return}$('modal').hidden=true;modalType=''}
$('close').onclick=dismiss;$('modal').addEventListener('click',e=>{if(e.target===$('modal'))dismiss()});
function note(s,cls='msg'){let p=document.createElement('div');p.className=cls;p.textContent=s;$('list').append(p);return p}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function picker(isCar){
 dialog('pick',isCar?'Garage · '+cars.length+' véhicules':'Circuits · '+ROUTES.length+' tracés');
 const search=document.createElement('input');search.placeholder=isCar?'Marque ou modèle…':'Ville ou circuit…';search.type='search';search.autocomplete='off';$('filters').append(search);
 const brands=document.createElement('select');brands.ariaLabel='Marque';
 if(isCar){['Toutes les marques',...new Set(cars.map(c=>c.brand))].forEach(v=>brands.append(new Option(v,v)));$('filters').append(brands)}
 const list=$('list');list.className='grid';const items=isCar?cars:ROUTES;
 function fill(){
  const q=norm(search.value).trim();list.replaceChildren();list.scrollTop=0;
  items.forEach((it,i)=>{
   if(isCar&&brands.selectedIndex>0&&it.brand!==brands.value)return;
   if(!norm(isCar?it.key+(it.cinema11?' Fast Furious cinema':'')+(hasDedicatedBody(it)?' modele 3d detaille':' carrosserie 3d'):it.name+' '+it.full+' '+it.id).includes(q))return;
   const b=btn('',()=>{if(isCar)pref.car=i;else pref.track=i;dismiss();displayHome()},list,i===(isCar?pref.car:pref.track)?'chosen':'');
   if(isCar&&it.film&&(q==='charger'||q==='skyline'||q==='r34'))list.prepend(b);
   if(isCar&&it.plaid16){
    // Put the refresh first in search results without changing stored vehicle indices.
    b.classList.add('plaid');if(q||brands.selectedIndex>0)list.prepend(b)
   }
   if(!isCar){let m=document.createElement('canvas');m.width=348;m.height=138;b.append(m);drawMap(m.getContext('2d'),{data:it},null,0,0,348,138,5)}
   const caption=document.createElement('small'),title=document.createElement('b'),ex=document.createElement('em');
   caption.textContent=isCar?(it.plaid16?'Tesla  ·  Nouveauté':it.brand):it.id.slice(0,2).toUpperCase()+'  ·  '+(it.length/1000).toFixed(3).replace('.',',')+' km';
   title.textContent=it.name;ex.textContent=isCar?types[it.shape]+'  ·  '+it.vmax+' km/h  ·  '+(hasDedicatedBody(it)?'Modèle 3D dédié':'Carrosserie 3D'):it.full;b.append(caption,title,ex)
  });if(!list.childElementCount)note('Aucun résultat pour cette recherche.')
 }
 search.oninput=fill;brands.onchange=fill;fill()
}
$('garage').onclick=()=>picker(true);$('chooseTrack').onclick=()=>picker(false);
function group(title,key,values){
 const row=note('','row'),h=document.createElement('h3');h.textContent=title;row.append(h);
 values.forEach(([val,label])=>btn(label,()=>{pref[key]=val;save();for(const b of row.querySelectorAll('button'))b.classList.remove('chosen');row.children[values.findIndex(v=>v[0]===val)+1].classList.add('chosen');if(key==='quality'||key==='fpsTarget'){graphics08.scale=1;graphics08.avg=1000/(Number(pref.fpsTarget)||60);graphics08.jitter=0;graphics08.renderCredit=0;graphics08.renderLast=0;resize();}if(!sim)displayHome(false)},row,pref[key]===val?'chosen':''))
}
const menu=(title,key,values)=>group(title,key,values.split(' ').map(k=>[k,labels[k]]));
function settings(event){
 dialog('settings',event?'Épreuve et pilotage':'Réglages');
 if(event){
  menu('Épreuve','mode','race time free');group('Tours en course ou chrono','laps',[1,3,5,12,25].map(x=>[x,String(x)]));
  menu('Pilotage','assist','guide normal pro');menu('Lumière','light','day dusk night');menu('Météo','weather','dry rain dynamic');
  note('Les pneus, carburant/énergie, dommages et arrêts aux stands sont simulés. Pour un arrêt, demande les stands puis immobilise-toi dans la baie bleue à gauche entre 54 et 82 m après la ligne. Les adversaires gèrent également leurs pneus. En course, cinq adversaires de niveau comparable prennent le départ. Les essais libres sont illimités. En chrono, seuls les tours propres comptent.');
  note('Guidé centre la voiture et freine avant les virages. Utilise les flèches pour dépasser. Sport suit les courbes et te laisse gérer le freinage et la trajectoire. Manuel te laisse tout piloter.');
  btn('Valider',dismiss,$('list'),'hot')
 }else{
  menu('Caméra de départ','view','source cockpit chase hood');btn('Volant PXN V99 · calibration Windows',wheelMenu07,$('list'),'hot');menu('Qualité 3D','quality','auto eco high ultra');group('Fluidité cible','fpsTarget',[[30,'30 i/s'],[60,'60 i/s'],[120,'120 i/s (si possible)']]);group('Affichage performances','showPerf',[[true,'Oui'],[false,'Non']]);note('Ultra privilégie la résolution native. La cadence est limitée à 30, 60 ou 120 i/s selon le choix; le WebView et le GPU peuvent fournir moins. Une cadence stable à 60 n’entraîne plus une baisse inutile si 120 est choisi. La température réduit toujours la charge.');
  group('Carrosseries','original17',[[false,'Sélection du garage'],[true,'Créations du jeu']]);
  note('Le garage privilégie les maillages dédiés. « Créations du jeu » remplace aussi les bases sous licence par les carrosseries dessinées pour le jeu. En caméra intérieure 3D, les Tesla compatibles et la Mustang conservent leur habitacle dédié.');
  group('Touches à l’écran','touch',[['auto','Auto'],['yes','Oui'],['no','Non']]);
  group('Rétroviseurs','mirror',[[true,'Oui'],[false,'Non']]);group('Immersion Tesla (HUD réduit)','immersive14',[[true,'Oui'],[false,'Non']]);
  note('Flèches, ZQSD ou WASD pour piloter. O ouvre les commandes. À l’arrêt, sélectionne R puis accélère pour reculer. Les touches 1 à 4 sélectionnent P, R, N et D. C change la caméra, V regarde derrière, R remet en piste et Échap ouvre la pause. Fais glisser la vue pour tourner la tête. Touche l’écran du tableau de bord pour afficher le chrono. Manette standard avec stick gauche et gâchettes.');
  note('Model Y, Model 3, Model S Plaid 2026 et Dolphin 2023 · choisis Habitacle puis Zoom +. Sur PC, E change la zone et Échap revient à la route. Fais glisser le sélecteur vers le bas pour D ou vers le haut pour R. Un appui long sur les essuie-glaces déclenche le lavage.');
  note('Les véhicules, les habitacles et les performances sont des interprétations de jeu. Les tracés suivent des coordonnées géographiques. La largeur, le relief, les obstacles et les décors sont simplifiés. Jeu indépendant sans affiliation aux marques ou aux championnats.');
  const d=document.createElement('details');d.innerHTML='<summary>Crédits et licences</summary><pre></pre>';d.lastChild.textContent=CREDITS;$('list').append(d)
 }
}
$('mode').onclick=()=>settings(true);$('options').onclick=()=>settings(false);
let audio=null;
function audioStart(){
 if(!pref.sound)return;
 try{
  if(!audio){
   const ctx=new (window.AudioContext||window.webkitAudioContext)(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=820;
   const os=[ctx.createOscillator(),ctx.createOscillator()];gain.gain.value=0;
   os.forEach(o=>{o.connect(filter);o.start()});filter.connect(gain);gain.connect(ctx.destination);audio={ctx,gain,os,filter}
  }
  audio.ctx.resume()
 }catch{}
}
function mute(){if(audio)audio.gain.gain.setTargetAtTime(0,audio.ctx.currentTime,.015)}
function soundFX(){
 if(!pref.sound||!audio||!sim)return;
 const {ctx,gain,os,filter}=audio,t=ctx.currentTime,car=sim.car,
 hz=car.ev?80+Math.abs(sim.v)*7.4:car.film==='charger'?31+sim.rpm*99:car.film==='skyline'?46+sim.rpm*205:(car.f1?98:39)+sim.rpm*(car.f1?360:136);
 os.forEach((o,j)=>{o.type=car.ev?'sine':car.film==='skyline'&&j?'sine':j?'triangle':'sawtooth';o.frequency.setTargetAtTime(hz*(j?(car.film==='charger'?2:car.film==='skyline'?2.63:1.506):1),t,.037)});
 filter.frequency.setTargetAtTime(hz*(car.ev?2:3+sim.gas*1.5),t,.03);
 gain.gain.setTargetAtTime((car.ev?.025:.043)*(.18+sim.gas*.55+sim.rpm*.22)*(sim.green<0?.45:1)*(1+(sim.control.breeze||0)*.6)*(!sim.control.on||sim.control.silent?0:sim.control.volume/65),t,.04)
}
const keys={},touches=new Map();
function clearInput(){for(const k in keys)keys[k]=false;touches.clear();for(const e of document.querySelectorAll('.down'))e.classList.remove('down');rearView=false;drag=null;angleX=angleY=0}
for(const e of document.querySelectorAll('[data-key],#backLook')){
 const key=e.dataset.key||'back';
 e.onpointerdown=v=>{v.preventDefault();e.setPointerCapture(v.pointerId);e.classList.add('down');touches.set(v.pointerId,key);audioStart()};
 const end=v=>{touches.delete(v.pointerId);e.classList.remove('down')};e.onlostpointercapture=e.onpointercancel=e.onpointerup=end
}
function zoomCabin(id){
 if(!sim?.control.model||view!=='cockpit')return;
 angleX=angleY=0;sim.control.focus=id;drag=null;
 [...$('viewDock').children].forEach((el,i)=>el.classList.toggle('chosen',i===id));
 $('notice').textContent='';msgUntil=0
}
views23.forEach((v,i)=>btn(i===0?'‹ Route':v,()=>zoomCabin(i),$('viewDock')));
btn('Repères',()=>useControl('hints'),$('viewDock'));
$('focusBtn').onclick=()=>zoomCabin(1);
function inspectAt(e){
 if(sim&&view==='source'&&!rearView&&!paused){const h=sourceScreenHit12(e.clientX/width*2-1,1-e.clientY/height*2);return h?{key:h.key,label:'Écran central'}:null}
 if(!sim||(!sim.control.model&&!sim.car.film&&sim.car.mesh11!=='skyline')||view!=='cockpit'||rearView||paused||!interior)return null;
 return interior.probe(2*e.clientX/width-1,1-2*e.clientY/height)
}
$('showroom').onclick=()=>focusStudio15(!room.inspect);
canvas.onwheel=e=>{
 if(!room?.inspect)return;
 e.preventDefault();
 room.zoom=clamp(room.zoom*Math.exp(e.deltaY*.001),.7,1.35);setRoomCamera()
};
canvas.onpointerdown=e=>{
 if(modalType)return;
 const key=inspectAt(e)?.key;
 const swipe=['gearPage','park','reverse','neutral','drive','left','right','wiper','louder','quieter','mute','faster','slower','assistant','rotate','setCruise'].includes(key);
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,px:e.clientX,py:e.clientY,time:performance.now(),key,swipe};
 canvas.setPointerCapture(e.pointerId)
};
canvas.onpointermove=e=>{
 if(!drag){const hit=inspectAt(e);canvas.style.cursor=hit?'pointer':'grab';canvas.title=hit?.label||'';return}
 if(drag.id!==e.pointerId||drag.swipe)return;
 const dx=(e.clientX-drag.x)/width,dy=(e.clientY-drag.y)/height;drag.x=e.clientX;drag.y=e.clientY;
 if(sim){angleX=clamp(angleX-dx*3.1,-.77,1.01);angleY=clamp(angleY+dy*1.7,-.48,.19)}
 else{
  galleryAngle+=dx*5;spin=dx*1.54;
  if(room?.inspect){room.pitch=clamp(room.pitch+dy*1.3,-.03,.75);setRoomCamera()}
 }
};
canvas.onpointerup=e=>{
 if(drag&&drag.id===e.pointerId&&sim&&(view==='cockpit'||view==='source')&&!paused&&!rearView){
  const dx=e.clientX-drag.px,dy=e.clientY-drag.py,k=drag.key,hold=performance.now()-drag.time>495;
  if(drag.swipe&&Math.abs(dy)>11){
   if(['gearPage','park','reverse','neutral','drive'].includes(k))useControl(dy>0?'drive':'reverse');
   else if(['left','right'].includes(k))useControl(dy>0?'left':'right');
   else if(['louder','quieter','mute'].includes(k))useControl(dy>0?'quieter':'louder');
   else if(['faster','slower','assistant','setCruise'].includes(k))useControl(dy>0?'slower':'faster');
   else useControl(k)
  }else if(Math.hypot(dx,dy)<11){
   if(hold&&k==='wiper')useControl('wash');
   else if(hold&&['left','right'].includes(k))useControl('flash');
   else if(hold&&k==='gearPage')useControl('neutral');
   else if(hold&&k==='setCruise')useControl('resumeCruise');
   else if(view==='source'){const h=sourceScreenHit12(e.clientX/width*2-1,1-e.clientY/height*2);if(h)useControl(h.key)}
   else interior.tap(e.clientX/width*2-1,1-e.clientY/height*2)
  }
 }
 drag=null
};
canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
function cycleCamera(){if(!sim||paused)return;if(sim.control.model)zoomCabin(0);view={cockpit:'chase',chase:'hood',hood:sourceAvailable17()?'source':'cockpit',source:'cockpit'}[view];angleX=angleY=0;message(view==='source'?(sim.car.sourceCabin12?'Habitacle maillage · écran tactile simulé':'Vue de maillage · boutons via Commandes'):labels[view])}
function resetCar(){if(sim&&!paused){sim.resetLine();sim.control.cruise=false;message('Replacé sur la piste · tour invalidé',2)}}
function message(s,t=1.5){$('notice').textContent=s;msgUntil=performance.now()+t*1000}
$('camera').innerHTML=icon('camera');$('backLook').innerHTML=icon('backLook');
$('controlsBtn').onclick=()=>controlMenu();$('pitBtn').onclick=()=>useControl('requestPit');$('camera').onclick=cycleCamera;$('reset').onclick=resetCar;$('pause').onclick=pauseGame;
addEventListener('keydown',e=>{
 if(room?.inspect&&e.key==='Escape'){focusStudio15(false);return}
 if(sim?.control.focus&&!modalType&&e.key==='Escape'){zoomCabin(0);return}
 if(e.key==='Escape'){if(e.repeat)return;if(modalType)dismiss();else pauseGame();return}
 if(modalType)return;
 if(!sim){if(e.code==='ArrowRight')cycle(1);if(e.code==='ArrowLeft')cycle(-1);return}
 if(!e.repeat&&sim.control.model&&e.code==='KeyE'){zoomCabin((sim.control.focus+1)%views23.length);return}
 if(!e.repeat){if(commandKeys[e.code]){useControl(commandKeys[e.code]);e.preventDefault();return}if(e.code==='KeyC')cycleCamera();if(e.code==='KeyR')resetCar();if(e.code==='KeyP')pauseGame()}
 keys[e.code]=true;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{clearInput();pauseGame()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
let gpLast=[];
function inputs(){
 const a=[...touches.values()],pressed=(k,...codes)=>+(a.includes(k)||codes.some(c=>keys[c]));
 const input={gas:pressed('gas','ArrowUp','KeyW','KeyZ'),brake:pressed('brake','ArrowDown','KeyS','Space'),steer:pressed('right','ArrowRight','KeyD')-pressed('left','ArrowLeft','KeyA','KeyQ')};
 rearView=!!pressed('back','KeyV');
 if(wheelMap07){
  const d=wheelDevices07().find(x=>x.id===wheelMap07.id),mapped=mappedWheel07(d,wheelMap07);
  if(mapped){
   input.gas=Math.max(input.gas,mapped.gas);input.brake=Math.max(input.brake,mapped.brake);if(Math.abs(mapped.steer)>.02)input.steer=mapped.steer;
   input.clutch=mapped.clutch;
   if(sim&&!sim.car.ev&&mapped.manual){
    sim.sport.manual=true;sim.sport.manualGear=mapped.gear;
    if(mapped.reverse){if(sim.control.gear!=='R'&&Math.abs(sim.v)<.4)selectDrive(sim,'R')}
    else if(mapped.gear>0&&sim.control.gear==='R'&&Math.abs(sim.v)<.4)selectDrive(sim,'D');
   }else if(sim&&mapped.reverse&&Math.abs(sim.v)<.4&&sim.control.gear!=='R')selectDrive(sim,'R');
   return input
  }
  if(sim?.sport?.manual){sim.sport.manual=false;sim.sport.manualGear=0}
  return input
 }
 let gp;try{gp=navigator.getGamepads?.().find(g=>g&&g.connected)}catch{}
 if(gp){
  const b=i=>gp.buttons[i]?.value||0,axis=gp.axes[0]||0;
  if(Math.abs(axis)>.08)input.steer=axis;
  input.gas=Math.max(input.gas,b(7),b(0));input.brake=Math.max(input.brake,b(6),b(1));rearView||=!!b(4);
  if(b(3)&&!gpLast[3])cycleCamera();if(b(2)&&!gpLast[2])resetCar();if(b(9)&&!gpLast[9])pauseGame();
  gpLast=gp.buttons.map(x=>x.pressed)
 }
 return input
}
function freeWorld(){
 if(!stage)return;
 for(const body of [player,alternate17]){
  const tablet=body?.userData.sourceScreen12;
  if(tablet){for(const m of tablet.mirrors)m.material.map=null;if(tablet.feed)tablet.feed.material.map=null}
 }
 alternate17=null;kit?.release();kit=null;stage.geo?.texture?.dispose();dispose(stage.scene);dispose(interior.scene);stage=interior=null;player=null;rivals=[];sim=null
}
function home(){
 mute();freeWorld();paused=false;clearInput();modalType='';$('modal').hidden=true;$('hud').hidden=true;$('home').hidden=false;
 displayHome()
}
function startGame(visit=false){
 visiting=visit===true;
 audioStart();mute();save();clearInput();$('loading').hidden=false;$('modal').hidden=true;modalType='';paused=true;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{
   freeWorld();if(room){room.scene.background=null;dispose(room.scene);room=null}
   const track=buildTrack(route()),car=current();sim=new Session(track,car,visiting?{...pref,mode:'free'}:pref);sim.control.mirror=pref.mirror;if(car.sourceCabin12&&sim.params.light==='night')sim.control.night=true;stage=world(track,pref.light==='dusk',pref.quality);
   interior=cockpit(car,color(),track,useControl);cabinShadows08(interior,pref.quality);kit=accessories(interior,stage);player=buildCar(car,color(),false,pref.original17);stage.scene.add(player);stage.driver=player;markCarShadow06(player);if(car.sourceCabin12&&!player.userData.coach17)attachSourceScreen12(player,car,track,color(),kit);
   rivals=sim.bots.map((bot,i)=>{const m=buildCar(bot.car,paints[(pref.paint+1+i)%paints.length],true);stage.scene.add(m);return m});
   view=visiting?'cockpit':pref.view==='source'?(sourceAvailable17()?'source':'cockpit'):pref.view;prevLap=0;carry=0;lastFrame=performance.now();paused=false;
   $('hud').hidden=false;$('home').hidden=true;$('loading').hidden=true;
   const buttons=pref.touch==='yes'||pref.touch==='auto'&&navigator.maxTouchPoints>0;
   $('steering').hidden=$('pedals').hidden=!buttons;
   message(visiting?sim.control.model?'Zoom + pour examiner les commandes':'Touche le volant, les boutons ou l’écran':sim.race?'':buttons?'Maintiens GAZ pour démarrer':'Accélère avec ↑, Z ou W',2.4);
   renderRace(0)
  }catch(e){console.error(e);$('loading').textContent='Démarrage impossible. '+e.message;$('loading').hidden=false}
 }))
}
$('launch').onclick=()=>startGame();$('visit').onclick=()=>startGame(true);
function resume(){if(!sim||sim.done)return;clearInput();paused=false;modalType='';$('modal').hidden=true;lastFrame=performance.now();audioStart()}
function pauseGame(){
 if(!sim||paused||sim.done)return;paused=true;mute();dialog('pause','Pause');
 note(current().key+'   ·   '+route().name+'   ·   '+labels[sim.params.mode]);
 const actions=note('','row');
 btn('Reprendre',resume,actions,'hot');btn('Recommencer',()=>startGame(visiting),actions);btn('Commandes',()=>controlMenu(),actions);btn('Retour au garage',home,actions);
 note('À l’arrêt, ouvre Commandes et sélectionne R pour reculer ou D pour avancer. Glisse le doigt ou la souris sur la piste pour regarder autour de toi. C change la vue, V regarde derrière, R replace la voiture.');
 note('Le guidage et la caméra de départ se choisissent au garage. Les tours coupés ou avec remise en piste ne comptent pas pour le record.');
 btn(pref.sound?'Couper le son':'Activer le son',()=>{$('sound').click();resume()},$('list'))
}
function bestKey(){return ['physics07',current().id,route().id,pref.assist,sim?.params?.weather||pref.weather,sim?.params?.light||pref.light].join('.')}
function finish(){
 paused=true;mute();dialog('finish',sim.race?'Arrivée à '+route().name:'Session terminée');
 note(sim.race?(sim.place===1?'Victoire !':sim.place+'ᵉ sur 6'):'Chrono · '+clock(sim.time),'result');
 note(current().key+'   ·   '+labels[pref.assist]+'   ·   Meilleur tour propre  '+clock(getData(bestKey())||Infinity));
 const actions=note('','row');btn('Rejouer',startGame,actions,'hot');btn('Garage',home,actions);
 sim.results.forEach((r,i)=>note('Tour '+(i+1)+'     '+clock(r.time)+(r.valid?'':'     ·     invalidé'),'row'))
}
function moveCar(m,obj,h){
 const p=sim.track.atS(obj.s,obj.d),yaw=obj.yaw||0;
 m.position.set(p.x,p.y+.024,p.z);
 m.rotation.order='YXZ';m.rotation.set(p.grade+(obj.bodyPitch||0),-p.a-yaw,obj.bodyRoll??-clamp((obj.v**2)*p.k*.002,-.046,.046),'YXZ');
 m.userData.update(clamp((obj.turn||0)*.59+p.k*20,-1,1),obj.v,h,obj.decel||0,obj.control);damageVisual07(m,obj.sport)
}
function renderRace(h){
 const {track:t,s,d,v,car}=sim,p=t.atS(s,d),a=p.a+sim.yaw,fx=Math.sin(a),fz=-Math.cos(a),
 driver=car.f1?0:car.size[1]*(car.mesh11==='skyline'?.207:-.207),eyeH=car.f1?.87:car.size[2]*.795;
 const inside=view==='cockpit'&&!rearView,sourceInside=view==='source'&&!rearView,follow=view==='chase'&&!rearView,mirror=inside&&sim.control.mirror&&!sim.control.model&&!interior?.mirrors?.some(m=>m.d===0);
 const custom=inside&&sim.control.model;
 $('hud').classList.toggle('immersive14',!!(sourceInside&&car.sourceCabin12&&pref.immersive14));
 const desiredFov=sourcePerspective13(camera.aspect,sourceInside&&!!car.sourceCabin12)+(sourceInside&&car.mesh11==='model3'?5:0);if(camera.fov!==desiredFov){camera.fov=desiredFov;camera.updateProjectionMatrix()}
 $('hud').classList.toggle('zoomed',!!(custom&&sim.control.focus));$('hud').classList.toggle('inspecting',!!custom);
 $('focusBtn').hidden=!custom||!!sim.control.focus;$('viewDock').hidden=!custom||!sim.control.focus;
 switchBody17(sourceInside);
 player.visible=follow||sourceInside;if(player.userData.sourceCabinLight11){player.userData.sourceCabinLight11.visible=sourceInside;player.userData.sourceCabinLight11.intensity=car.sourceCabin12?(sim.params.light==='night'?.3:.72):1.3;}updateSourceScreen12(player,sim,sourceInside);updateGI14(player,sim,sourceInside);moveCar(player,sim,h);
 rivals.forEach((m,i)=>{const b=sim.bots[i];m.visible=Math.abs(mod(b.s-s+t.length/2,t.length)-t.length/2)<440;if(m.visible)moveCar(m,b,h)});
 if(!drag&&!(visiting&&Math.abs(v)<.2&&inside)){angleX=ease(angleX,0,8,h);angleY=ease(angleY,0,7,h)}
 if(sourceInside){
  const eye=sourceEye12(car);
  // Follow the seat through grade, body pitch and roll. The camera's
  // viewing direction still uses the damped suspension response below.
  if(car.sourceCabin12)camera.position.fromArray(eye).applyQuaternion(player.quaternion).add(player.position);
  else camera.position.set(p.x+eye[0]*Math.cos(a)-fx*eye[2],p.y+eye[1]+eye[2]*Math.sin(p.grade),p.z+eye[0]*Math.sin(a)-fz*eye[2]);
  camera.rotation.set(p.grade-(car.sourceCabin12?.205:.165)+angleY,-a-angleX,0,'YXZ');
 }else if(follow){
  const [length,,heightM]=player.userData.visual17||car.size,z=length*.61+3.45;
  camera.position.set(p.x-fx*z,p.y+heightM+2.14-z*Math.sin(p.grade),p.z-fz*z);
  camera.rotation.set(p.grade-.229+angleY,-a-angleX,0,'YXZ')
 }else{
  const side=inside?driver:0,dir=rearView?-1:1;
  camera.position.set(p.x+side*Math.cos(a),p.y+(inside?eyeH:car.size[2]*.862),p.z+side*Math.sin(a));
  camera.rotation.set(dir*p.grade+(inside?-.079:-.098)+angleY,-a-angleX+(rearView?Math.PI:0),0,'YXZ')
 }
 if(!sim.control.focus&&Math.abs(v)>.2){camera.rotation.x+=sim.bodyPitch*.75;camera.rotation.z=sim.bodyRoll*.66;camera.position.y+=sim.roadVibration||0}
 if(sim.hit>0)camera.position.y+=Math.sin(sim.time*74)*.031;
 if(inside&&sim.control.model){
  interior.update(sim,camera,angleX,angleY);
  camera.rotation.y=-a+interior.eye.rotation.y;camera.rotation.x=p.grade+interior.eye.rotation.x+.074+(sim.control.focus?0:sim.bodyPitch*.75);
  camera.zoom=sim.control.focus?Math.tan(camera.fov*Math.PI/360)/Math.tan(interior.eye.fov*Math.PI/360):1;
  camera.updateProjectionMatrix()
 }else if(camera.zoom!==1){camera.zoom=1;camera.updateProjectionMatrix()}
 stage.sun.castShadow=(!sourceInside||!!car.sourceCabin12)&&sim.params.light!=='night'&&pref.quality!=='eco'&&(follow||['high','ultra'].includes(pref.quality)||graphics08.scale>.72);
 stage.sky.position.copy(camera.position);positionSun06(stage.sun,p.x,p.y,p.z,sim.params.light==='dusk');
 updateWorld07(stage,sim,camera,inside);stage.forest?.update(camera,graphics08.scale);
 kit.update(renderer,rearCamera,p,a,eyeH,sim.control,inside||sourceInside);
 renderer.setViewport(0,0,width,height);renderer.setScissorTest(false);renderer.clear();renderer.render(stage.scene,camera);
 if(inside){
  cockpitLight07(interior,sim);if(interior.light08)interior.light08.castShadow=sim.params.light!=='night'&&graphics08.scale>.58;renderer.clearDepth();if(!sim.control.model)interior.update(sim,camera,angleX,angleY);renderer.render(interior.scene,interior.eye)
 }
 $('mirror').hidden=!mirror;$('speedo').hidden=inside;
 if(mirror){
  const w=Math.round(width*.24),h=Math.round(height*.12),x=Math.round(width*.38),y=Math.round(height*.85);
  rearCamera.fov=40;rearCamera.aspect=w/h;rearCamera.updateProjectionMatrix();rearCamera.projectionMatrix.elements[0]*=-1;
  rearCamera.position.set(p.x-fx*.69,p.y+eyeH+.14,p.z-fz*.69);
  rearCamera.rotation.set(-p.grade-.041,-a+Math.PI,0,'YXZ');
  renderer.setScissor(x,y,w,h);renderer.setViewport(x,y,w,h);renderer.setScissorTest(true);renderer.clear();
  renderer.render(stage.scene,rearCamera);renderer.setScissorTest(false);renderer.setViewport(0,0,width,height)
 }
 const ctrl=sim.control;
 $('perf08').hidden=!pref.showPerf;$('perf08').textContent=Math.round(graphics08.fps)+' i/s · '+Math.round(renderer.domElement.width)+'×'+Math.round(renderer.domElement.height)+' · '+(stage.forest?.counts.reduce((a,b)=>a+b,0)||0)+' arbres 3D'+(graphics08.thermal>=2?' · chaleur':'')+(pref.fpsTarget===120&&graphics08.effectiveTarget===60?' · cadence 60 stable':'')+(stage.geo?' · Ortho SPW 2024':'');
 $('raceStatus').textContent=sportHUD07(sim).join('  ·  ');
 $('raceStatus').classList.toggle('danger',sim.sport.hydro>.12||sim.sport.damage>.4);
 $('pitBtn').textContent=sim.sport.pitRequested?'Annuler stands':'Stands';$('pitBtn').disabled=sim.sport.pitPhase==='service';
 $('damageShade').style.opacity=sim.sport.impact>0?Math.min(.4,sim.sport.impact*.4):0;
 $('signals').textContent=[!ctrl.on?'Contact coupé':'',ctrl.gear!=='D'?ctrl.gear:ctrl.parking?'(P)':'',ctrl.pulse?ctrl.ind===2?'◀  ▶':ctrl.ind===1?'▶':'◀':'',ctrl.lamp===2?'Pleins phares':ctrl.lamp?'Feux':'',ctrl.cruise?ctrl.target+' km/h':''].filter(Boolean).join('   ·   ');
 const lap=sim.completed+1;
 $('raceLap').textContent='Tour '+lap+(sim.params.mode==='free'?'':' / '+pref.laps)+(sim.badLap?'  ×':'');
 $('time').textContent=clock(sim.lapTime);
 $('pos').textContent=sim.race?'Position '+sim.place+' / 6':t.data.name+' · '+Math.round(sim.tireLoad*100)+'% charge pneus';
 $('speed').textContent=Math.round(Math.abs(v)*3.6);$('gear').textContent=gearLabel(sim);$('rpm').style.width=100*sim.rpm+'%';
 $('flash').textContent=sim.green<0?Math.ceil(-sim.green):sim.race&&sim.green<.69?'GO !':'';
 if(sim.completed>prevLap){
  prevLap=sim.completed;const lapInfo=sim.results.at(-1),record=getData(bestKey())||Infinity;
  if(lapInfo.valid&&lapInfo.time<record)putData(bestKey(),lapInfo.time);
  message(clock(lapInfo.time)+(lapInfo.valid?lapInfo.time<record?' · Record !':'':' · Tour invalidé'),3)
 }
 if(performance.now()>msgUntil)$('notice').textContent=v<-1?'Marche arrière':sim.decel>.3&&pref.assist==='guide'&&sim.gas===0?'Freinage':'';
 const map=$('mini').getContext('2d');map.clearRect(0,0,350,216);drawMap(map,t,sim,0,0,350,216,7);
 if(sim.done)finish()
}
function frame(now){
 const rawMs=now-lastFrame,h=clamp(rawMs/1000,0,.1);lastFrame=now;
 if(!paused){
  // Keep the 120 Hz physics clock independent of drawn frames and preserve controls.
  const due=frameDue09(graphics08,rawMs,Number(pref.fpsTarget)||60);
  if(sim){
   const input=inputs();if(sim.control.focus&&input.gas)zoomCabin(0);carry+=h;while(carry>=1/120){sim.tick(1/120,input);carry-=1/120}
   if(due){
    const elapsed=graphics08.renderLast?now-graphics08.renderLast:rawMs;graphics08.renderLast=now;
    if(tune08(now,elapsed)){resize();stage?.forest?.update(camera,graphics08.scale,true)}
    renderRace(clamp(elapsed/1000,0,.1));
   }
   soundFX()
  }else if(room&&due){
   graphics08.renderLast=now;
   if(!drag){galleryAngle+=spin;spin*=.92}
   room.car.rotation.y=galleryAngle+Math.PI;
   renderer.clear();renderer.render(room.scene,room.eye)
  }
 }else{graphics08.renderLast=0;graphics08.renderCredit=0}
 requestAnimationFrame(frame)
}
$('launch').disabled=$('visit').disabled=true;$('loading').hidden=false;$('loading').textContent='Chargement des textures…';
loadPhoto06().then(()=>{
 $('launch').disabled=$('visit').disabled=false;$('loading').hidden=true;$('loading').textContent='Préparation du circuit…';
 displayHome();requestAnimationFrame(frame);
}).catch(e=>{console.error(e);$('loading').hidden=false;$('loading').textContent='Textures : '+e.message});
