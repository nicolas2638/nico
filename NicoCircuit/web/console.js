// Accessoires du véhicule, rendus dans le même espace que le circuit.
function accessories(interior,stage){
 const beams=[-1,1].map(side=>({side,beam:new T.SpotLight(0xfff4db,0,55,.48,.76,1.25)}));
 for(const {beam} of beams)stage.scene.add(beam,beam.target);
 const target=interior.mirrors?.length?new T.WebGLRenderTarget(544,164,{depthBuffer:true}):null;
 if(target)for(const {mirror,d} of interior.mirrors){
  const pos=mirror.geometry.attributes.position,uv=mirror.geometry.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,(d<0?.02:.50)+(pos.getX(i)/.211+.5)*.48,pos.getY(i)/.106+.5);
  uv.needsUpdate=true;mirror.material.map=target.texture;mirror.material.color.setHex(0xf8fcff)
 }
 const parking=interior.custom?new T.WebGLRenderTarget(640,350,{depthBuffer:true}):null;
 const dashCam=parking?new T.PerspectiveCamera(73,640/350,.09,500):null;
 if(parking)interior.custom.feed.material.map=parking.texture;
 let lastCam=-5,oldMode=-1,lastCamPosition=null;
 function cameraFeed(renderer,p,a,h,c){
  const stopped=lastCamPosition&&Math.hypot(p.x-lastCamPosition[0],p.z-lastCamPosition[1])<.018&&Math.abs(a-lastCamPosition[2])<.003;
  if(!parking||!c.cam||!c.on||c.tablet!==5||c.cam===oldMode&&c.elapsed-lastCam<(stopped?.45:.083))return;
  lastCamPosition=[p.x,p.z,a];lastCam=c.elapsed;oldMode=c.cam;
  const mode=c.cam,angle=a+[0,Math.PI,0,-A,A,0][mode];
  const overhead=mode===5,dist=mode<=2?2.16:.97;
  dashCam.position.set(p.x+(overhead?0:Math.sin(angle)*dist),p.y+(overhead?9:mode===1?.93:h-.14),p.z-(overhead?0:Math.cos(angle)*dist));
  dashCam.rotation.set(overhead?-A:-.214,-angle,0,'YXZ');
  dashCam.fov=overhead?46:73;dashCam.updateProjectionMatrix();if(mode===1)dashCam.projectionMatrix.elements[0]*=-1;
  const visible=stage.driver?.visible;
  if(stage.driver)stage.driver.visible=overhead;
  const shadowUpdate=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(parking);renderer.clear();renderer.render(stage.scene,dashCam);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=shadowUpdate;
  if(stage.driver)stage.driver.visible=visible
 }
 const glass=sheet(896,428),g=glass.ctx,rand=randomStream(404);
 const drop=Array.from({length:450},()=>[rand()*896,rand()*428,.65+rand()*2.4,rand()]);
 const pane=panel(interior.scene,.17,.02,-1.27,2.38,1.05,glass.texture);
 pane.visible=false;pane.renderOrder=-2;glass.texture.generateMipmaps=false;glass.texture.minFilter=T.LinearFilter;
 let last=-1,previous=-1,lastRain=false,wipe=0,previousPosition=null;
 function rain(ctrl){
  pane.visible=ctrl.rain||!!ctrl.spray||ctrl.fog>.012;
  if(!pane.visible){lastRain=false;return}
  if(ctrl.elapsed-last<.043&&lastRain===ctrl.rain)return;
  last=ctrl.elapsed;lastRain=ctrl.rain;g.clearRect(0,0,896,428);
  if(ctrl.rain||ctrl.spray>0){
   const sweep=ctrl.wiper===1&&!ctrl.wipeOnce?Math.min(1,ctrl.phase*2.7):ctrl.phase;
   const theta=.15+.83*(1-Math.cos(sweep*TAU));
   for(const p of drop){
    let [x,y,r,k]=p;y=(y+last*(5+k*k*58))%428;
    const passed=(ctrl.wiper||ctrl.wipeOnce)&&[287,531].some(origin=>{
     const h=327-y,dx=x-origin,a=Math.atan2(h,dx);
     return Math.hypot(dx,h)<269&&a>=Math.min(wipe,theta)-.1&&a<=Math.max(wipe,theta)+.1
    });
    if(passed)p[4]=last+1.4*k+.38;
    if(last<p[4])continue;
    g.beginPath();g.ellipse(x,y,r*.79,r*1.14,k*.22,0,TAU);g.fillStyle='rgba(20,46,74,.22)';g.fill();
    g.beginPath();g.arc(x+r*.16,y+r*.4,r*.54,0,TAU);g.fillStyle='rgba(236,251,255,.62)';g.fill()
   }
   wipe=theta
  }
  g.fillStyle='rgba(190,213,225,'+ctrl.fog+')';g.fillRect(0,0,896,428);glass.texture.needsUpdate=true
 }
 function update(renderer,rear,p,a,eyeH,ctrl,inside){
  const fx=Math.sin(a),fz=-Math.cos(a);
  const level=ctrl.highFlash?2:ctrl.lamp;for(const {side,beam} of beams){beam.intensity=[0,290,740][level];beam.angle=level===2?.34:.53;const dx=Math.cos(a)*side*.66,dz=Math.sin(a)*side*.66;beam.position.set(p.x+fx*2+dx,p.y+.76,p.z+fz*2+dz);const reach=level===2?27:13;beam.target.position.set(p.x+fx*reach+dx,p.y+reach*Math.sin(p.grade),p.z+fz*reach+dz)}
  stage.scene.fog.density=ctrl.rain?.0064:.0031;
  if(!inside)return;
  rain(ctrl);cameraFeed(renderer,p,a,eyeH,ctrl);
  if(!target)return;
  for(const {mirror,d} of interior.mirrors){
   mirror.visible=ctrl.mirror;
   if(d===0){
    if(!mirror.userData.center){
     const pos=mirror.geometry.attributes.position,uv=mirror.geometry.attributes.uv;
     for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getX(i)/.254*.79,.5+pos.getY(i)/.073*.77);
     uv.needsUpdate=true;mirror.userData.center=true
    }
    mirror.material.color.setScalar(1-.8*(ctrl.rearFog||0));continue
   }
   if(!ctrl.model)continue;
   const [mx,my]=ctrl.angles[d<0?0:1],pos=mirror.geometry.attributes.position,uv=mirror.geometry.attributes.uv;
   if(mirror.userData.mx!==mx||mirror.userData.my!==my){
    for(let i=0;i<pos.count;i++)uv.setXY(i,(d<0?.125:.525)+mx*.48+(pos.getX(i)/.211+.5)*.352,.158+my*.9+(pos.getY(i)/.106+.5)*.684);
    uv.needsUpdate=true;mirror.userData.mx=mx;mirror.userData.my=my
   }
   mirror.material.color.setScalar(1-.8*ctrl.rearFog)
  }
  const stopped=previousPosition&&Math.hypot(p.x-previousPosition[0],p.z-previousPosition[1])<.018&&Math.abs(a-previousPosition[2])<.003;
  if(!ctrl.mirror||ctrl.elapsed-previous<(stopped?.45:.095))return;
  previousPosition=[p.x,p.z,a];previous=ctrl.elapsed;
  rear.aspect=target.width/target.height;rear.fov=35;rear.updateProjectionMatrix();rear.projectionMatrix.elements[0]*=-1;
  rear.position.set(p.x-fx*.69,p.y+eyeH+.14,p.z-fz*.69);rear.rotation.set(-p.grade-.041,-a+Math.PI,0,'YXZ');
  const driverVisible=stage.driver?.visible;if(stage.driver)stage.driver.visible=false;
  const shadowUpdate=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(target);renderer.clear();renderer.render(stage.scene,rear);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=shadowUpdate;if(stage.driver)stage.driver.visible=driverVisible
 }
 function release(){
  if(parking){interior.custom.feed.material.map=null;parking.dispose()}
  if(!target)return;
  for(const {mirror} of interior.mirrors)mirror.material.map=null;
  target.dispose()
 }
 return {update,release,mirrorTexture:target?.texture,parkingTexture:parking?.texture}
}
function playHorn(){
 if(!pref.sound||!audio||sim.control.silent)return;
 const t=audio.ctx.currentTime;
 for(const f of [404,506]){
  const tone=audio.ctx.createOscillator(),env=audio.ctx.createGain();
  tone.type='triangle';tone.frequency.value=f;
  env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(.001*sim.control.volume,t+.021);
  env.gain.setTargetAtTime(.0001,t+.26,.035);tone.connect(env);env.connect(audio.ctx.destination);tone.start();tone.stop(t+.46)
 }
}
function useControl(key){
 if(!sim||sim.done)return;
 if(key==='camera'){cycleCamera();return}
 if(key==='controls'){controlMenu();return}
 const feedback=act(sim,key);
 if(sim.control.focus&&['gearPage','mirrorPage','camToggle','phone','assistant','climate','settings','vehicle','energy','pit'].includes(key))zoomCabin(2);
 if(sim.control.focus&&key==='door'&&sim.control.openDoor)zoomCabin(0);
 if(key==='horn'){audioStart();playHorn()}
 if(key==='mute'&&!pref.sound){pref.sound=true;sim.control.silent=false;save();audioStart();message('Son rétabli');return}
 if(feedback)message(feedback,1.65)
}
function controlMenu(tab=0){
 if(!sim||sim.done)return;
 paused=true;mute();const c=sim.control;
 dialog('controls',sim.car.key+' · '+c.gear);
 const nav=$('filters');
 (c.model?['Conduite','Visibilité','Confort',sim.car.plaid16?'Détails Plaid':'Détails 2023']:['Conduite','Visibilité','Confort']).forEach((value,i)=>btn(value,()=>controlMenu(i),nav,tab===i?'chosen':''));
 btn('Reprendre',resume,nav,'go');
 $('list').className='console';
 const on=b=>b?'Actif':'Arrêt';
 function key(id,title,value='',active=false){
  const button=btn(title,()=>{resume();useControl(id)},$('list'),active?'chosen':'');
  button.dataset.command=id;
  const indicator=document.createElement('span');indicator.textContent=value;button.append(indicator)
 }
 if(tab===0){
  for(const [letter,label,id] of [['P','Stationnement','park'],['R','Marche arrière','reverse'],['N','Point mort','neutral'],['D','Marche avant','drive']])key(id,letter,label,c.gear===letter);
  key('power','Contact',on(c.on),c.on);key('parking','Frein de parking',c.parking?'Serré':'Libre',c.parking);key('driveMode','Mode',modeNames[c.driveMode],c.driveMode===2);
  if(sim.car.ev)key('regen','Récupération',['Faible','Standard','Forte'][c.regen]);
  key('requestPit','Arrêt aux stands',sim.sport.pitRequested?'Demandé':'Non');key('pitTyre','Pneus aux stands',tyreLabels07[sim.sport.nextTyre]);
  key('cruise','Régulateur',c.cruise?c.target+' km/h':'Dès 20 km/h',c.cruise);
  key('slower','Vitesse −','−5 km/h');key('faster','Vitesse +','+5 km/h');key('horn','Klaxon','H');
 }else if(tab===1){
  key('left','Gauche','Clignotant',c.ind===-1);key('right','Droite','Clignotant',c.ind===1);key('hazards','Détresse','B',c.ind===2);
  key('lamps','Phares',['Arrêt','Croisement','Route'][c.lamp],!!c.lamp);
  key('weather','Météo',c.rain?'Pluie':'Temps sec',c.rain);key('dynamicWeather','Météo dynamique',sim.sport.override===null&&sim.sport.weather==='dynamic'?'Active':'Relancer');key('night07','Jour / nuit',sim.params.light==='night'?'Nuit':'Jour');key('wiper','Essuie-glaces',['Arrêt','Intermittent','Lent','Rapide'][c.wiper],!!c.wiper);
  key('demist','Désembuage',on(c.demist),c.demist);key('mirror','Rétroviseurs',on(c.mirror),c.mirror);
  key('camera','Caméra',labels[view]);if(!sim.car.f1)key('cabin','Plafonnier',on(c.light),c.light);
  if(!sim.car.f1)key('hints','Repères','Boutons 3D',c.showHints);
 }else if(tab===2){
  key('cool','Moins chaud',c.temp+' °C');key('warm','Plus chaud',c.temp+' °C');
  key('air','Climatisation',on(c.air),c.air);key('fan','Ventilation',c.fan+' / 5');
  key('mute','Son',c.silent||!pref.sound?'Muet':c.volume+' %',c.silent);key('quieter','Volume −','−10 %');key('louder','Volume +','+10 %');
  if(sim.car.brand==='BYD')key('rotate','Pivoter',c.rotated?'Vertical':'Horizontal');
  if(interior.displays?.some(v=>['tesla','nav','byd','mini','vertical'].includes(v.format)))key('screen','Affichage',['Carte','Chrono','Température'][c.tablet]);
  key('driveMode','Mode',modeNames[c.driveMode])
 }else{
  key('vehicle','Véhicule','Écran central');key('climate','Climatisation',c.temp+' °C');key('energy','Énergie',c.battery.toFixed(1)+' %');key('camToggle','Caméras',feeds23[c.cam],!!c.cam);
  key('door','Porte',c.openDoor?'Ouverte':'Fermée',c.openDoor);key('lock','Verrouillage',on(c.locked),c.locked);key('windowLock','Sécu. arrière',on(c.inhibit),c.inhibit);key('windowsAll','Vitres','Toutes');
  for(let i=0;i<4;i++)key('win'+i,'Vitre '+['AV gauche','AV droite','AR gauche','AR droite'][i],c.targetWindow[i]?'Ouverte':'Fermée',c.targetWindow[i]);
  key('autoLights','Feux auto',on(c.autoLights),c.autoLights);key('flash','Appel de phares','0,65 s');key('wash','Lave-glace','Avant');
  if(c.model==='D')key('rearWiper','Balai arrière',on(c.rearWiper),c.rearWiper);
  key('mirrorPage','Rétroviseurs','Réglages');key('backHeat','Lunette',on(c.rearHeat),c.rearHeat);key('glove','Boîte à gants',c.box?'Ouverte':'Fermée',c.box);
  key('center','Centrage',on(c.centering),c.centering);key('distanceMinus','Distance −',c.gap+' crans');key('distancePlus','Distance +',c.gap+' crans');
  key('hold','Auto Hold',on(c.hold),c.hold);key('resumeCruise','Reprendre',c.target+' km/h');key('heatL','Siège gauche',c.seats[0]+'/3');key('heatR','Siège droit',c.seats[1]+'/3');
  key('wheelHeat','Volant chauffant',on(c.heatedWheel),c.heatedWheel);key('settings','Réglages','Écran central');key('pit','Stands','Simulation');key('assistant','Assistant','Raccourcis');
  if(c.model==='D'){key('snow','Neige',on(c.snow),c.snow);key('traction','Stabilité',on(c.esc),c.esc)}
 }
 note(['À l’arrêt, sélectionne R ou D et accélère. Freiner coupe le régulateur.','Active la pluie puis les essuie-glaces pour dégager le pare-brise.','L’affichage du tableau de bord se change aussi en touchant la carte.','Zoom + agrandit les commandes. Les appels et le micro ouvrent des raccourcis locaux de jeu. Aucun téléphone ni micro réel n’est connecté.'][tab],'msg tip')
}
