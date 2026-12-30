// Les commandes ci-dessous pilotent exclusivement la simulation locale.
const commandKeys={
 KeyH:'horn',KeyL:'lamps',KeyB:'hazards',KeyX:'wiper',KeyN:'weather',KeyF:'demist',KeyM:'mute',
 KeyG:'driveMode',KeyI:'power',KeyT:'screen',KeyK:'cruise',KeyJ:'regen',KeyU:'rotate',
 BracketLeft:'left',BracketRight:'right',Digit1:'park',Digit2:'reverse',Digit3:'neutral',Digit4:'drive',
 Minus:'quieter',Equal:'louder',KeyO:'controls'
};
function createControls(car){
 return {gear:'D',parking:false,on:true,ind:0,indicatorTime:0,driveMode:1,regen:1,
   lamp:0,rain:false,wiper:0,phase:0,temp:21,air:true,fan:2,fog:0,demist:false,
   cruise:false,target:80,volume:65,silent:false,tablet:0,rotated:false,rotateAngle:0,
   elapsed:0,pulse:0,beep:0,light:false,wear:0,airTemp:21,mirror:true,showHints:false,...(pandaGeneration19(car)?{pandaWindows:[0,0],pandaWindowTarget:[0,0],pandaRadio:101.5}:{}),...setup23(car)}
}
function selectDrive(sim,gear){
 const s=sim.control;
 if(Math.abs(sim.v)>.4&&gear!=='N')return 'Arrête-toi pour changer de sens';
 if(!s.on&&gear!=='P')return 'Mets le contact';
 if(gear!=='N'){sim.v=0;sim.turn=0}
 s.gear=gear;s.parking=gear==='P';s.cruise=false;
 return ({D:'D  ·  Marche avant',P:'P  ·  Stationnement',N:'N  ·  Point mort',R:'R  ·  Marche arrière'})[gear]
}
const modeNames=['Éco','Normal','Sport'];
function act(sim,key){
 const extra=command07(sim,key);if(extra!==null)return extra;
 const s=sim.control,car=sim.car,stationary=Math.abs(sim.v)<.4;
 if(s.model){const message=control23(sim,key);if(message!==null)return message}
 if(s.pandaWindows){
  if(key==='win0'||key==='win1'){const i=key==='win0'?0:1;s.pandaWindowTarget[i]=1-s.pandaWindowTarget[i];return (i===0?'Vitre gauche':'Vitre droite')+(s.pandaWindowTarget[i]?' abaissée':' relevée')}
  if(/^pandaRadio[1-6]$/.test(key)){s.pandaRadio=[91.7,94.3,96.2,101.5,104.1,106.8][Number(key.at(-1))-1];return 'Radio simulée · '+s.pandaRadio.toFixed(1)+' FM'}
 }
 const sign=(positive)=>key===positive?1:-1;
 switch(key){
  case 'power':
   if(!stationary)return 'Coupe le contact à l’arrêt';
   s.on=!s.on;s.cruise=false;sim.v=0;s.gear='P';s.parking=true;
   return s.on?'Contact · sélectionne D ou R':'Contact coupé';
  case 'park':case 'reverse':case 'drive':case 'neutral':
   return selectDrive(sim,{park:'P',reverse:'R',drive:'D',neutral:'N'}[key]);
  case 'selector':
   return selectDrive(sim,({P:'D',D:'N',N:'R',R:'P'})[s.gear]);
  case 'parking':
   if(!stationary)return 'Frein de stationnement à l’arrêt';
   if(!s.on||s.gear==='P')return 'Sélectionne D ou R';
   s.parking=!s.parking;s.cruise=false;sim.v=0;
   return s.parking?'Frein de stationnement serré':'Frein de stationnement desserré';
  case 'lamps':
   s.lamp=(s.lamp+1)%3;return ['Feux éteints','Feux de croisement','Feux de route'][s.lamp];
  case 'left':case 'right':case 'hazards':{
   const i={left:-1,right:1,hazards:2}[key];
   s.ind=s.ind===i?0:i;s.indicatorTime=0;
   return s.ind===0?'Clignotants éteints':s.ind===2?'Feux de détresse':s.ind===-1?'Clignotant gauche':'Clignotant droit'
  }
  case 'horn':s.beep=.4;return 'Klaxon';
  case 'regen':
   if(!car.ev)return 'Frein moteur automatique';
   s.regen=(s.regen+1)%3;return 'Récupération · '+['faible','standard','forte'][s.regen];
  case 'driveMode':
   s.driveMode=(s.driveMode+1)%3;return 'Mode '+modeNames[s.driveMode];
  case 'cruise':
   if(!s.on||s.parking||s.gear!=='D')return 'Régulateur disponible en D';
   if(!s.cruise&&sim.v*3.6<20)return 'Atteins 20 km/h pour réguler';
   s.cruise=!s.cruise;s.target=clamp(Math.round(sim.v*3.6),20,car.vmax);
   return s.cruise?'Régulateur · '+s.target+' km/h':'Régulateur coupé';
  case 'faster':case 'slower':
   s.target=clamp(s.target+sign('faster')*5,20,car.vmax);return 'Consigne · '+s.target+' km/h';
  case 'wiper':
   s.wiper=(s.wiper+1)%4;return ['Essuie-glaces arrêtés','Balayage intermittent','Balayage lent','Balayage rapide'][s.wiper];
  case 'weather':
   s.rain=!s.rain;return s.rain?'Pluie · essaie les essuie-glaces':'Temps sec';
  case 'demist':s.demist=!s.demist;if(s.demist)s.fan=Math.max(2,s.fan);return s.demist?'Désembuage activé':'Désembuage coupé';
  case 'warm':case 'cool':
   s.air=true;s.temp=clamp(s.temp+sign('warm'),16,28);return 'Température · '+s.temp+' °C';
  case 'fan':s.fan=(s.fan+1)%6;s.air=!!s.fan;if(!s.air)s.demist=false;return s.fan?'Ventilation · '+s.fan+'/5':'Ventilation coupée';
  case 'air':s.air=!s.air;if(s.air&&!s.fan)s.fan=1;return s.air?'Climatisation active':'Climatisation coupée';
  case 'quieter':case 'louder':
   s.volume=clamp(s.volume+sign('louder')*10,0,100);s.silent=false;return 'Volume · '+s.volume+' %';
  case 'mute':s.silent=!s.silent;return s.silent?'Son coupé':'Son rétabli';
  case 'rotate':
   if(car.brand!=='BYD')return 'Écran fixe';
   s.rotated=!s.rotated;return s.rotated?'Écran vertical':'Écran horizontal';
  case 'screen':
   s.tablet=(s.tablet+1)%3;
   if(car.mesh11==='skyline')return ['Télémétrie','Tour et carburant','Climatisation'][s.tablet];
   return ['Navigation','Chronométrage','Énergie et température'][s.tablet];
  case 'mirror':s.mirror=!s.mirror;return s.mirror?'Rétroviseurs actifs':'Rétroviseurs masqués';
  case 'cabin':s.light=!s.light;return s.light?'Plafonnier allumé':'Plafonnier éteint';
  case 'hints':s.showHints=!s.showHints;return s.showHints?'Repères de commande activés':'Repères masqués';
  default:return ''
 }
}
function stepAccessories(sim,dt){
 const c=sim.control;
 c.elapsed+=dt;c.indicatorTime+=dt;c.beep=Math.max(0,c.beep-dt);
 c.pulse=c.ind!==0&&c.indicatorTime%.81<.405;
 if(Math.abs(c.ind)===1&&c.indicatorTime>7.23&&Math.abs(sim.turn)<.2)c.ind=0;
 if(c.model){tick23(sim,dt);c.rotateAngle=ease(c.rotateAngle,c.rotated?1:0,8,dt);return}
 if(c.pandaWindows)for(let i=0;i<2;i++)c.pandaWindows[i]=ease(c.pandaWindows[i],c.pandaWindowTarget[i],4,dt);
 c.phase=mod(c.phase+dt*[0,.29,.71,1.31][c.wiper],1);
 c.rotateAngle=ease(c.rotateAngle,c.rotated?1:0,8,dt);
 c.airTemp=ease(c.airTemp,c.air?c.temp:c.rain?15:29,.03+.042*c.fan,dt);
 c.fog=ease(c.fog,c.demist?0:c.rain?(c.air?.135:.74):c.air?0:.05,c.demist?1.95:.12,dt);
 c.wear+=Math.abs(sim.v)*dt*(.000025+.000028*sim.gas)
}
function driveInputs(sim,input){
 const o=sim.control;
 let gas=input.gas,brake=input.brake;
 if(o.model){
  if(gas>.035)o.holding=false;
  else if(o.hold&&brake>.15&&Math.abs(sim.v)<.28)o.holding=true;
  if(o.holding||o.openDoor){brake=1;sim.v=0;gas=0}
  if(o.snow)gas*=.58;
  if(o.battery<=0){gas=0;o.cruise=false}
 }
 if(brake>0||o.parking||!o.on||o.gear!=='D')o.cruise=false;
 if(o.cruise&&gas===0){
  const delta=(o.model?cruise23(sim):o.target/3.6)-sim.v;
  gas=clamp(.05+delta*.63,0,1);brake=clamp((-delta-.16)*.28,0,.68)
 }
 if(!o.on||o.parking||o.gear==='P'){sim.v=0;gas=brake=0}
 if(o.gear==='N')gas=0;
 return {gas,brake,steer:input.steer,clutch:input.clutch}
}
function gearLabel(sim){return sim.control.gear!=='D'?sim.control.gear:sim.gear}
