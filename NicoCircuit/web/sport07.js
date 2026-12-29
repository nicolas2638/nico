// Extended race simulation. All values are illustrative model parameters, not measured tyre telemetry.
const tyre07={soft:{grip:1.07,wear:1.6,wet:.54},medium:{grip:1,wear:1,wet:.63},hard:{grip:.96,wear:.65,wet:.69},wet:{grip:.91,wear:1.1,wet:1.12}};
function raceState07(car,params={}){
 return {weather:params.weather||'dry',weatherClock:0,override:null,rainfall:params.weather==='rain'?1:0,water:params.weather==='rain'?.86:0,
  tyre:'medium',tread:1,temp:70,damage:0,impact:0,hydro:0,energy:model23(car)?.82:1,used:0,regen:0,
  fuelCapacity:car.plaid16?100:car.ev?Math.max(32,car.shape==='Y'?75:60):car.f1?110:52,
  lapDistance:0,pitRequested:false,pitPhase:'none',pitElapsed:0,pitCount:0,nextTyre:'medium',pitMessage:'',manualGear:0,clutch:0};
}
function weather07(r,dt){
 r.weatherClock+=dt;
 // A deterministic cycle of clear, showers, rain, then drying; manual override can be restored.
 const cycle=r.weatherClock%180,auto=cycle<35?0:cycle<65?.35:cycle<108?.92:cycle<135?.45:0;
 const target=r.override!==null?r.override:r.weather==='dynamic'?auto:r.weather==='rain'?1:0;
 r.rainfall=ease(r.rainfall,target,.16,dt);
 r.water=clamp(r.water+dt*(r.rainfall*.022-(1-r.rainfall)*.007),0,1);
}
function tyreGrip07(r,speed){
 const t=tyre07[r.tyre],temp=clamp(1-Math.abs(r.temp-(r.tyre==='wet'?62:82))*.002,.78,1);
 // Standing water and reduced tread lower the aquaplaning speed. Approximation only.
 const threshold=(29+14*r.tread+(r.tyre==='wet'?9:0))/(.65+.35*r.water);
 r.hydro=clamp((speed-threshold)/22,0,1)*clamp((r.water-.27)/.65,0,1);
 const wetGrip=mix(1,t.wet,r.water);
 return clamp(t.grip*(.63+.37*r.tread)*temp*wetGrip*(1-.64*r.hydro)*(1-.32*r.damage),.19,1.14);
}
function consume07(r,car,speed,gas,brake,load,off,dt){
 const km=Math.abs(speed)*dt/1000;
 r.lapDistance+=km;
 r.temp=ease(r.temp,42+38*gas+25*load+11*brake-23*r.water,.11,dt);
 r.tread=clamp(r.tread-km*.0036*tyre07[r.tyre].wear*(.55+gas*.35+load*.85+brake*.55+(off?1.6:0)+(r.tyre==='wet'&&r.water<.25?1.4:0)),0,1);
 // Capacity is kWh for EV, kg-equivalent race fuel for F1, litres for road ICE.
 const draw=km*(car.ev?.11+gas*.19+speed*.0025:car.f1?.55+gas*.72+speed*.006:.055+gas*.14+speed*.0025);
 const back=car.ev?km*(.02+.11*brake)*Math.max(0,1-gas):0;
 r.used+=draw;r.regen+=back;r.energy=clamp(r.energy-(draw-back)/r.fuelCapacity,0,1);
 r.impact=Math.max(0,r.impact-dt);
}
function damage07(r,impactSpeed,side=1){
 if(impactSpeed<2.8||r.impact>0)return false;
 r.damage=clamp(r.damage+(impactSpeed-2.8)*.011,0,1);
 r.impact=.65;return true;
}
function pitZone07(track,s){const local=mod(s,track.length);return local>=18&&local<=112}
function pitControl07(sim,input,h){
 const r=sim.sport;if(!r.pitRequested&&r.pitPhase==='none')return input;
 const distance=mod(68-sim.s,sim.track.length),zone=pitZone07(sim.track,sim.s);
 if(r.pitPhase==='service'){
  sim.v=0;r.pitElapsed+=h;sim.control.cruise=false;
  if(r.pitElapsed>=5){r.tyre=r.nextTyre;r.tread=1;r.temp=r.tyre==='wet'?60:70;r.damage=Math.max(0,r.damage-.4);r.energy=1;r.pitPhase='exit';r.pitCount++;r.pitRequested=false;r.pitMessage='Service terminé · repars';if(sim.control.model)sim.control.battery=100}
  return {gas:0,brake:1,steer:0};
 }
 if(r.pitPhase==='exit'){if(!zone){r.pitPhase='none';r.pitMessage=''}return input}
 if(!zone){r.pitMessage=distance<220?'Stands : ralentis à 60 km/h':'Arrêt demandé · baie à '+Math.round(distance)+' m';return input}
 r.pitPhase='approach';r.pitMessage='Baie bleue à gauche · arrête-toi';
 const pitSide=-sim.track.width*.71;
 if(Math.abs(mod(sim.s,sim.track.length)-68)<14&&Math.abs(sim.d-pitSide)<2.1&&Math.abs(sim.v)<.6){
  r.pitPhase='service';r.pitElapsed=0;r.pitMessage='Service : pneus, énergie, réparation';sim.badLap=true;return {gas:0,brake:1,steer:0};
 }
 // A request does not teleport the car. Guided driving assists only if there is enough stopping distance.
 const steer=sim.params.assist==='guide'?-.86:input.steer;
 const remaining=68-mod(sim.s,sim.track.length),limit=remaining>=0?Math.min(16.7,Math.sqrt(Math.max(0,remaining)*8)):0;
 return {gas:sim.v>limit?0:input.gas,brake:Math.max(input.brake,sim.v>limit?clamp((sim.v-limit)*.28,.12,1):0),steer};
}
function command07(sim,key){
 const r=sim.sport;
 if(!r)return null;
 if(key==='dynamicWeather'){r.weather='dynamic';r.override=null;return 'Météo dynamique réactivée'}
 if(key==='weather'){r.override=sim.control.rain?0:1;sim.control.rain=!!r.override;if(r.override)r.rainfall=Math.max(.24,r.rainfall);return r.override?'Pluie forcée':'Temps sec forcé · piste encore humide'}
 if(key==='pitReset'){if(r.pitPhase==='service')return 'Recharge en cours';if(!r.pitRequested){r.pitRequested=true;r.pitPhase='none'}return 'Recharge demandée · baie des stands'}
 if(key==='requestPit'){
  if(r.pitPhase==='service')return 'Service en cours';
  r.pitRequested=!r.pitRequested;r.pitPhase='none';r.pitMessage='';
  return r.pitRequested?'Arrêt demandé · baie bleue au départ':'Arrêt annulé'
 }
 if(key==='pitTyre'){const choices=Object.keys(tyre07);r.nextTyre=choices[(choices.indexOf(r.nextTyre)+1)%choices.length];return 'Prochains pneus · '+({soft:'Tendres',medium:'Moyens',hard:'Durs',wet:'Pluie'})[r.nextTyre]}
 if(key==='night07'){sim.params.light=sim.params.light==='night'?'day':'night';return sim.params.light==='night'?'Nuit · allume tes phares':'Journée'}
 return null
}
function botSport07(b,sim,h){
 const r=b.sport;const t=sim.track,zone=pitZone07(t,b.s);
 consume07(r,b.car,b.v,.68,.07,.45,false,h);
 if(!r.pitRequested&&r.pitPhase==='none'&&(r.tread<.75||r.energy<.25||sim.sport.water>.48&&r.tyre!=='wet'||sim.sport.water<.12&&r.tyre==='wet'))r.pitRequested=true;
 if(r.pitPhase==='service'){
  r.pitElapsed+=h;
  if(r.pitElapsed>=4.5){r.pitPhase='exit';r.pitRequested=false;r.tread=1;r.energy=1;r.tyre=sim.sport.water>.36?'wet':'medium';r.pitCount++}
  return {speed:0,side:-t.width*.71}
 }
 if(r.pitPhase==='exit'&&!zone)r.pitPhase='none';
 if(r.pitRequested&&zone){
  const remaining=(b.pitTarget||68)-mod(b.s,t.length);
  if(Math.abs(remaining)<14&&b.v<1){r.pitPhase='service';r.pitElapsed=0}
  return {speed:Math.min(16.7,Math.sqrt(Math.max(0,remaining)*8)),side:-t.width*.71}
 }
 return r.pitPhase==='exit'&&zone?{speed:16.7,side:-t.width*.5}:null
}
const tyreLabels07={soft:'Tendres',medium:'Moyens',hard:'Durs',wet:'Pluie'};
function sportHUD07(sim){
 const r=sim.sport;return [
  (sim.control.rain||r.rainfall>.15?'PLUIE':r.water>.15?'HUMIDE':'SEC')+' · '+Math.round(r.water*100)+'% eau',
  tyreLabels07[r.tyre]+' '+Math.round(r.tread*100)+'% · '+Math.round(r.temp)+'°C',
  (sim.car.ev?'Énergie':'Carburant')+' '+Math.round(r.energy*100)+'% · dégâts '+Math.round(r.damage*100)+'%',
  r.hydro>.12?'AQUAPLANAGE '+Math.round(r.hydro*100)+'%':r.pitPhase==='service'?'STANDS '+Math.max(0,5-r.pitElapsed).toFixed(1)+' s':r.pitMessage
 ].filter(Boolean);
}
function updateWorld07(stage,sim,camera,inside){
 const r=sim.sport,night=sim.params.light==='night',dusk=sim.params.light==='dusk';
 const overcast=r.rainfall>.32,mode=night?'night':overcast?'cloud':dusk?'dusk':'day';
 if(stage.weatherMode!==mode){
  stage.weatherMode=mode;
  stage.scene.background=night?new T.Color(0x071323):overcast?new T.Color(0x687987):stage.dayBackground;stage.sky.visible=!night&&!overcast&&stage.daySky;
  stage.scene.environment=night?null:stage.dayEnvironment;
  for(const tree of stage.scene.children)if(tree.userData.foliage05)tree.material.color.setScalar(night?.095:overcast?.61:1);
 }
 // Wet tarmac: lower roughness and stronger environment reflection, not ray-traced puddles.
 stage.asphalt.roughness=mix(1,.27,r.water);stage.asphalt.envMapIntensity=mix(.055,.68,r.water);
 stage.asphalt.color.setScalar(mix(.76,.38,r.water));
 const horizon=night?0x101c32:dusk?0xc6a292:0xc1cfda;
 stage.scene.fog.color.setHex(horizon);stage.sun.color.setHex(night?0x929cc0:dusk?0xffc28e:0xfff4e3);
 stage.sun.intensity=(night?.20:dusk?1.72:2.27)*(1-.66*r.rainfall);
 if(stage.hemi)stage.hemi.intensity=(night?.42:dusk?.80:1.04)*(1-.55*r.rainfall);
 if(typeof document==='undefined')return;
 const c=document.getElementById('rain07');
 if(!c)return;
 c.style.opacity=r.rainfall>.15&&!inside?Math.min(.82,r.rainfall):0;
 if(r.rainfall<=.15||inside)return;
 if(c.width!==Math.round(innerWidth*.65)||c.height!==Math.round(innerHeight*.65)){c.width=Math.round(innerWidth*.65);c.height=Math.round(innerHeight*.65)}
 const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.strokeStyle='rgba(185,215,244,.45)';g.lineWidth=.85;g.beginPath();const rng=randomStream(642);
 for(let i=0;i<Math.floor(310*r.rainfall);i++){const x=rng()*c.width,y=mod(rng()*c.height+sim.control.elapsed*(280+Math.abs(sim.v)*2),c.height);g.moveTo(x,y);g.lineTo(x-3-Math.abs(sim.v)*.08,y+13+rng()*15)}g.stroke()
}
function damageVisual07(mesh,r){
 if(!r||!mesh.userData)return;
 if(!mesh.userData.scrape07&&r.damage<=.06)return;
 // One non-destructive dent/scrape marker local to the front corner. Geometry stays shared and intact.
 if(!mesh.userData.scrape07){
  const box=new T.Box3();mesh.updateMatrixWorld(true);mesh.traverse(o=>{if(o.isMesh&&o.geometry){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld.clone().invert().multiply(o.matrixWorld));box.union(b)}});const size=new T.Vector3();box.getSize(size);
  const mark=new T.Mesh(new T.PlaneGeometry(Math.max(.12,size.x*.18),.09),new T.MeshBasicMaterial({color:0x30363c,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));
  mark.position.set(box.min.x+size.x*.22,box.min.y+size.y*.46,box.min.z-.012);mark.rotation.y=Math.PI;mesh.add(mark);mark.visible=false;mesh.userData.scrape07=mark
 }
 const mark=mesh.userData.scrape07;mark.visible=r.damage>.06;mark.material.opacity=clamp(r.damage*1.6,0,.82);
 // Localised panel indentation, recomputed only at discrete damage increments. Not fracture simulation.
 const level=Math.round(r.damage*20)/20;
 if(mesh.userData.damageLevel07!==level){
  mesh.userData.damageLevel07=level;
  for(const body of mesh.userData.damageBodies07||[]){
   if(!body?.geometry?.attributes.position)continue;
   if(!body.userData.original07){
    body.userData.original07=body.geometry.attributes.position.array.slice();
    if(mesh.userData.coach17||mesh.userData.charger17||mesh.userData.skyline17||mesh.userData.exterior15||mesh.userData.dolphin15||mesh.userData.plaid16)body.userData.normal07=body.geometry.attributes.normal.array.slice()
   }
   const a=body.geometry.attributes.position,orig=body.userData.original07;
   for(let i=0;i<a.count;i++){const x=orig[i*3],y=orig[i*3+1],z=orig[i*3+2],zone=Math.exp(-((x+.48)**2/.25+(y-.45)**2/.16+(z+2.0)**2/.55));a.setXYZ(i,x+level*zone*.08,y-level*zone*.10,z+level*zone*.31)}
   a.needsUpdate=true;
   // Restore the fitted surface normals after repairs, including split seams.
   if(level===0&&body.userData.normal07){
    const normals=body.geometry.attributes.normal;
    normals.array.set(body.userData.normal07);normals.needsUpdate=true
   }else body.geometry.computeVertexNormals();
   body.geometry.computeBoundingSphere()
  }
 }
}

function cockpitLight07(interior,sim){
 const night=sim.params.light==='night',rain=sim.sport.rainfall;
 for(const o of interior.scene.children){if(!o.isLight)continue;if(o.userData.baseIntensity07===undefined)o.userData.baseIntensity07=o.intensity;const panel=sim.control.light?.72:.24;o.intensity=o.userData.baseIntensity07*(night?panel:1-rain*.22)}
}
