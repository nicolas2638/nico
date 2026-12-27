// Accessoires du véhicule, rendus dans le même espace que le circuit.
function accessories(interior,stage){
 const beam=new T.SpotLight(0xfff4db,0,45,.48,.76,1.32);
 stage.scene.add(beam,beam.target);
 const target=interior.mirrors?.length?new T.WebGLRenderTarget(544,164,{depthBuffer:true}):null;
 if(target)for(const {mirror,d} of interior.mirrors){
  const pos=mirror.geometry.attributes.position,uv=mirror.geometry.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,(d<0?.02:.50)+(pos.getX(i)/.211+.5)*.48,pos.getY(i)/.106+.5);
  uv.needsUpdate=true;mirror.material.map=target.texture;mirror.material.color.setHex(0xf8fcff)
 }
 const glass=sheet(896,428),g=glass.ctx,rand=randomStream(404);
 const drop=Array.from({length:450},()=>[rand()*896,rand()*428,.65+rand()*2.4,rand()]);
 const pane=panel(interior.scene,.17,.02,-1.27,2.38,1.05,glass.texture);
 pane.visible=false;pane.renderOrder=-2;glass.texture.generateMipmaps=false;glass.texture.minFilter=T.LinearFilter;
 let last=-1,previous=-1,lastRain=false,wipe=0;
 function rain(ctrl){
  pane.visible=ctrl.rain||ctrl.fog>.012;
  if(!pane.visible){lastRain=false;return}
  if(ctrl.elapsed-last<.043&&lastRain===ctrl.rain)return;
  last=ctrl.elapsed;lastRain=ctrl.rain;g.clearRect(0,0,896,428);
  if(ctrl.rain){
   const sweep=ctrl.wiper===1?Math.min(1,ctrl.phase*2.7):ctrl.phase;
   const theta=.15+.83*(1-Math.cos(sweep*TAU));
   for(const p of drop){
    let [x,y,r,k]=p;y=(y+last*(5+k*k*58))%428;
    const passed=ctrl.wiper&&[287,531].some(origin=>{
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
  beam.intensity=[0,370,960][ctrl.lamp];beam.angle=ctrl.lamp===2?.37:.55;
  beam.position.set(p.x+fx*2,p.y+.88,p.z+fz*2);
  const reach=ctrl.lamp===2?21:10;
  beam.target.position.set(p.x+fx*reach,p.y+reach*Math.sin(p.grade),p.z+fz*reach);
  stage.scene.fog.density=ctrl.rain?.0064:.0031;
  if(!inside)return;
  rain(ctrl);
  if(!target)return;
  for(const item of interior.mirrors)item.mirror.visible=ctrl.mirror;
  if(!ctrl.mirror||ctrl.elapsed-previous<.079)return;
  previous=ctrl.elapsed;
  rear.aspect=target.width/target.height;rear.fov=35;rear.updateProjectionMatrix();rear.projectionMatrix.elements[0]*=-1;
  rear.position.set(p.x-fx*.69,p.y+eyeH+.14,p.z-fz*.69);rear.rotation.set(-p.grade-.041,-a+Math.PI,0,'YXZ');
  renderer.setRenderTarget(target);renderer.clear();renderer.render(stage.scene,rear);renderer.setRenderTarget(null)
 }
 function release(){
  if(!target)return;
  for(const {mirror} of interior.mirrors)mirror.material.map=null;
  target.dispose()
 }
 return {update,release}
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
 if(key==='horn'){audioStart();playHorn()}
 if(key==='mute'&&!pref.sound){pref.sound=true;sim.control.silent=false;save();audioStart();message('Son rétabli');return}
 if(feedback)message(feedback,1.65)
}
function controlMenu(tab=0){
 if(!sim||sim.done)return;
 paused=true;mute();const c=sim.control;
 dialog('controls',sim.car.key+' · '+c.gear);
 const nav=$('filters');
 ['Conduite','Visibilité','Confort'].forEach((value,i)=>btn(value,()=>controlMenu(i),nav,tab===i?'chosen':''));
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
  key('cruise','Régulateur',c.cruise?c.target+' km/h':'Dès 20 km/h',c.cruise);
  key('slower','Vitesse −','−5 km/h');key('faster','Vitesse +','+5 km/h');key('horn','Klaxon','H');
 }else if(tab===1){
  key('left','Gauche','Clignotant',c.ind===-1);key('right','Droite','Clignotant',c.ind===1);key('hazards','Détresse','B',c.ind===2);
  key('lamps','Phares',['Arrêt','Croisement','Route'][c.lamp],!!c.lamp);
  key('weather','Météo',c.rain?'Pluie':'Temps sec',c.rain);key('wiper','Essuie-glaces',['Arrêt','Intermittent','Lent','Rapide'][c.wiper],!!c.wiper);
  key('demist','Désembuage',on(c.demist),c.demist);key('mirror','Rétroviseurs',on(c.mirror),c.mirror);
  key('camera','Caméra',labels[view]);if(!sim.car.f1)key('cabin','Plafonnier',on(c.light),c.light);
  if(!sim.car.f1)key('hints','Repères','Boutons 3D',c.showHints);
 }else{
  key('cool','Moins chaud',c.temp+' °C');key('warm','Plus chaud',c.temp+' °C');
  key('air','Climatisation',on(c.air),c.air);key('fan','Ventilation',c.fan+' / 5');
  key('mute','Son',c.silent||!pref.sound?'Muet':c.volume+' %',c.silent);key('quieter','Volume −','−10 %');key('louder','Volume +','+10 %');
  if(sim.car.brand==='BYD')key('rotate','Pivoter',c.rotated?'Vertical':'Horizontal');
  if(interior.displays.some(v=>['tesla','nav','byd','mini','vertical'].includes(v.format)))key('screen','Affichage',['Carte','Chrono','Température'][c.tablet]);
  key('driveMode','Mode',modeNames[c.driveMode])
 }
 note(['À l’arrêt, sélectionne R ou D et accélère. Freiner coupe le régulateur.','Active la pluie puis les essuie-glaces pour dégager le pare-brise.','L’affichage du tableau de bord se change aussi en touchant la carte.'][tab],'msg tip')
}
