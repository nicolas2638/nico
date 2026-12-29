// Profils 2023, conduite à gauche. Toutes les mesures sont celles du jeu.
function model23(car){return (car.plaid16||car.key==='Tesla Model Y 2023'||car.sourceCabin12&&car.brand==='Tesla')?'Y':car.key==='BYD Dolphin 2023'?'D':''}
function setup23(car){
 const model=model23(car);if(!model)return {};
 return {model,cam:0,tabMenu:false,computer:0,extra:0,brightness:1,seats:[0,0],heatedWheel:false,autoAir:true,recirc:false,
  targetWindow:[0,0,0,0],windows:[0,0,0,0],inhibit:false,locked:true,openDoor:false,doorAngle:0,
  selected:0,angles:[[0,0],[0,0]],fold:false,foldAmt:0,rearFog:0,rearHeat:false,rearWiper:false,
  wipeOnce:0,spray:0,reading:[false,false],lightLevel:0,box:false,cover:false,boxAngle:0,coverSlide:0,
  hold:false,holding:false,snow:false,esc:true,gap:2,centering:false,lane:0,powerKW:0,battery:82,odo:0,
  trip:0,used:0,restored:0,consumption:0,energyLog:Array(52).fill(0),lastSample:0,headHeight:0,reach:0,
  balance:0,media:0,radio:false,night:model==='D',units:false,autoLights:false,lockScreen:false,
  focus:0,lectern:0,direction:1,airFlow:0,breeze:0,highFlash:0,ambient:true,history:0,service:false}
}
const names23=['Navigation','Chronométrage','Énergie','Climatisation','Véhicule','Caméras','Radio des stands','Réglages','Assistant de piste','Transmission','Rétroviseurs'];
const views23=['Route','Volant','Écran','Console','Porte','Plafond','Passager'];
const feeds23=['Arrêt','Arrière','Avant','Gauche','Droite','Vue du dessus'];
function tripReadout(sim){
 const s=sim.control;
 return [sim.track.data.name+' · tour '+(sim.completed+1)+' · '+clock(sim.lapTime),
   'Arrivée dans '+(Math.max(0,sim.track.length-mod(sim.s,sim.track.length))/1000).toFixed(2)+' km',
   'Batterie '+s.battery.toFixed(1)+' % · '+s.restored.toFixed(2)+' kWh récupérés',
   'Piste · '+(s.rain?'pluie':'sec')+' · habitacle '+s.airTemp.toFixed(1)+' °C'][s.media]
}
function control23(sim,key){
 const s=sim.control,stopped=Math.abs(sim.v)<.4,isY=s.model==='Y';
 const flip=(k,title)=>{s[k]=!s[k];return title+(s[k]?' · activé':' · désactivé')};
 const show=i=>{s.tablet=i;return names23[i]};
 if(s.openDoor&&['drive','reverse','selector','neutral'].includes(key))return 'Ferme la porte avant de repartir';
 if(['park','reverse','neutral','drive','selector'].includes(key)){
  const g=key==='selector'?({P:'D',D:'N',N:'R',R:'P'})[s.gear]:({park:'P',reverse:'R',neutral:'N',drive:'D'})[key];
  const msg=selectDrive(sim,g);
  if(s.gear===g){s.cam=g==='R'?1:0;s.holding=false;show(g==='R'?5:0)}
  return msg
 }
 if(['warm','cool','fan','air'].includes(key))s.autoAir=false;
 if(/^win[0-3]$/.test(key)){
  const i=+key.slice(-1);
  if(s.inhibit&&i>1)return 'Vitres arrière verrouillées';
  s.targetWindow[i]=s.targetWindow[i]?0:1;
  return ['Conducteur','Passager','Arrière gauche','Arrière droite'][i]+(s.targetWindow[i]?' · ouverture':' · fermeture')
 }
 if(key==='cruise'&&s.cruise)s.centering=false;
 if(key==='power'&&stopped){s.cam=0;s.holding=false;s.centering=false;s.tablet=0}
 if(key==='lamps')s.autoLights=false;
 switch(key){
  case 'screen':s.cam=0;return show((s.tablet+1)%3);
  case 'nav':case 'chrono':case 'energy':case 'climate':case 'vehicle':case 'pit':case 'settings':case 'assistant':case 'gearPage':case 'mirrorPage':
   s.cam=0;return show(({nav:0,chrono:1,energy:2,climate:3,vehicle:4,pit:6,settings:7,assistant:8,gearPage:9,mirrorPage:10})[key]);
  case 'camToggle':s.cam=s.tablet===5?0:1;show(s.cam?5:0);return s.cam?'Caméra arrière':'Caméras fermées';
  case 'camNext':s.cam=1+mod(s.cam,5);show(5);return 'Caméra · '+feeds23[s.cam];
  case 'rearView':case 'frontView':case 'portView':case 'starboardView':case 'aboveView':
   s.cam=['','rearView','frontView','portView','starboardView','aboveView'].indexOf(key);show(5);return feeds23[s.cam];
  case 'distancePlus':case 'distanceMinus':
   s.gap=clamp(s.gap+(key==='distancePlus'?1:-1),1,isY?7:4);
   return 'Distance de suivi · '+s.gap+' / '+(isY?7:4);
  case 'center':
   if(!s.on||s.gear!=='D'||s.parking)return 'Disponible en D';
   return flip('centering','Centrage en piste');
  case 'resumeCruise':
   if(sim.v*3.6<20||s.gear!=='D'||!s.on)return 'Disponible en D dès 20 km/h';
   s.cruise=true;return 'Régulateur · '+s.target+' km/h';
  case 'setCruise':
   if(!s.cruise)return act(sim,'cruise');
   s.target=clamp(Math.round(sim.v*3.6),20,sim.car.vmax);return 'Consigne · '+s.target+' km/h';
  case 'tripReset':s.trip=s.used=s.restored=0;s.energyLog.fill(0);return 'Trajet réinitialisé';
  case 'traction':if(!stopped)return 'À l’arrêt uniquement';return flip('esc','Stabilité');
  case 'hold':s.holding=false;return flip('hold','Maintien à l’arrêt');
  case 'snow':return flip('snow','Mode neige');
  case 'lock':if(s.openDoor)return 'Ferme la porte';return flip('locked','Verrouillage');
  case 'windowLock':return flip('inhibit','Verrouillage des vitres arrière');
  case 'windowsAll':s.targetWindow.fill(s.targetWindow.some(x=>x)?0:1);return s.targetWindow[0]?'Descente des vitres':'Fermeture des vitres';
  case 'door':
   if(!stopped)return 'Ouverture à l’arrêt';
   if(!s.openDoor){selectDrive(sim,'P');s.locked=false;s.holding=false;s.cam=0;s.tablet=0}
   s.openDoor=!s.openDoor;return s.openDoor?'Porte ouverte · P':'Porte fermée';
  case 'glove':s.box=!s.box;return s.box?'Boîte à gants ouverte':'Boîte à gants fermée';
  case 'cover':s.cover=!s.cover;return s.cover?'Rangement ouvert':'Rangement fermé';
  case 'fold':s.fold=!s.fold;return s.fold?'Rétroviseurs rabattus':'Rétroviseurs déployés';
  case 'mirrorLeft':case 'mirrorRight':s.selected=+(key==='mirrorRight');return s.selected?'Rétroviseur droit':'Rétroviseur gauche';
  case 'adjustLeft':case 'adjustRight':case 'adjustUp':case 'adjustDown':case 'mirrorReset':{
   const a=s.angles[s.selected];
   a[0]=clamp(a[0]+(key==='adjustLeft'?-.04:key==='adjustRight'?.04:0),-.20,.20);
   a[1]=clamp(a[1]+(key==='adjustDown'?-.055:key==='adjustUp'?.055:0),-.16,.16);
   if(key==='mirrorReset')a.fill(0);
   return (s.selected?'Droit':'Gauche')+' · '+Math.round(a[0]*100)+' / '+Math.round(a[1]*100)
  }
  case 'autoLights':s.autoLights=!s.autoLights;s.lamp=s.autoLights&&['dusk','night'].includes(sim.params.light)?1:0;return 'Éclairage auto · '+(s.autoLights?'oui':'non');
  case 'flash':s.highFlash=.65;return 'Appel de phares';
  case 'wash':case 'sweep':s.wipeOnce=key==='wash'?2:1;s.spray=key==='wash'?.62:0;s.phase=0;return key==='wash'?'Lave-glace avant':'Balayage';
  case 'rearWiper':return flip('rearWiper','Essuie-glace arrière');
  case 'backHeat':return flip('rearHeat','Lunette chauffante');
  case 'autoAir':s.autoAir=true;s.air=true;s.demist=false;s.fan=clamp(1+Math.ceil(Math.abs(s.temp-s.airTemp)*.51),1,5);return 'AUTO · '+s.temp+' °C';
  case 'recirculate':return flip('recirc','Recyclage');
  case 'ventDir':s.airFlow=(s.airFlow+1)%3;return ['Visage','Pieds','Pare-brise'][s.airFlow];
  case 'ventDown':case 'ventUp':s.fan=clamp(s.fan+(key==='ventUp'?1:-1),0,5);s.air=!!s.fan;s.autoAir=false;return 'Ventilation · '+s.fan+'/5';
  case 'wheelHeat':return flip('heatedWheel','Volant chauffant');
  case 'heatL':case 'heatR':{let i=+(key==='heatR');s.seats[i]=mod(s.seats[i]-1,4);return (i?'Siège passager':'Siège conducteur')+' · '+s.seats[i]+'/3'}
  case 'readL':case 'readR':{const i=+(key==='readR');s.reading[i]=!s.reading[i];return 'Liseuse '+(i?'droite':'gauche')+(s.reading[i]?' · allumée':' · éteinte')}
  case 'ambient':return flip('ambient','Éclairage d’ambiance');
  case 'units':s.units=!s.units;return s.units?'Compteur en mi/h':'Compteur en km/h';
  case 'theme':return flip('night','Thème nuit');
  case 'luminosity':s.brightness=s.brightness===1?.7:s.brightness===.7?.45:1;return 'Écran · '+Math.round(s.brightness*100)+' %';
  case 'wheelUp':case 'wheelDown':s.headHeight=clamp(s.headHeight+(key==='wheelUp'?.012:-.012),-.036,.036);return 'Hauteur du volant · '+Math.round(1000*s.headHeight)+' mm';
  case 'computer':s.tabMenu=!s.tabMenu;return s.tabMenu?'Ordinateur de bord · flèches pour naviguer':'Retour au compteur';
  case 'source':s.radio=!s.radio;show(s.radio?6:0);s.cam=0;return s.radio?'Radio des stands · simulation':'Navigation';
  case 'prev':case 'next':
   if(s.tabMenu){s.computer=mod(s.computer+(key==='next'?1:-1),4);return ['Trajet','Énergie','Température','Chrono'][s.computer]}
   s.media=mod(s.media+(key==='next'?1:-1),4);return tripReadout(sim);
  case 'phone':s.cam=0;show(6);s.radio=true;return 'Liaison simulée avec les stands';
  case 'announcement':s.media=mod(s.media+1,4);return tripReadout(sim);
  case 'pitReset':if(!stopped)return 'Disponible à l’arrêt';s.battery=100;s.wear=0;return 'Recharge aux stands · 100 %';
  case 'rotate':if(s.model==='Y')return 'Écran fixe';break;
  case 'gearToggle':return s.gear==='P'?act(sim,'drive'):act(sim,'park');
 }
 return null
}
function tick23(sim,dt){
 const c=sim.control;
 c.spray=Math.max(0,c.spray-dt);c.highFlash=Math.max(0,c.highFlash-dt);
 if(c.wipeOnce){const p=c.phase;c.phase=mod(c.phase+dt*1.25,1);if(c.phase<p)c.wipeOnce--}
 else c.phase=mod(c.phase+dt*[0,.29,.71,1.31][c.wiper],1);
 if(c.autoLights)c.lamp=(['dusk','night'].includes(sim.params.light)||c.rain)?1:0;
 c.doorAngle=ease(c.doorAngle,+c.openDoor,5,dt);c.foldAmt=ease(c.foldAmt,+c.fold,6,dt);
 c.boxAngle=ease(c.boxAngle,+c.box,6,dt);c.coverSlide=ease(c.coverSlide,+c.cover,7,dt);
 for(let i=0;i<4;i++)c.windows[i]+=clamp(c.targetWindow[i]-c.windows[i],-dt*.66,dt*.66);
 if(c.autoAir&&c.air&&!c.demist)c.fan=clamp(1+Math.ceil(Math.abs(c.temp-c.airTemp)*.48-.2),1,5);
 const wind=c.windows.reduce((a,b)=>a+b)/4+c.doorAngle;
 const outside=c.rain?14:['dusk','night'].includes(sim.params.light)?17:25;
 c.airTemp=ease(c.airTemp,c.air?c.temp:outside,.031+(c.air?.06*c.fan:0),dt);
 c.airTemp=ease(c.airTemp,outside,wind*.15,dt);
 c.breeze=wind;
 c.fog=ease(c.fog,c.demist?0:c.rain?(c.air?c.airFlow===2?.045:.14:.74)+(c.recirc?.07:0):0,c.demist?2:.12,dt);
 c.rearFog=ease(c.rearFog,c.rearHeat||c.rearWiper?0:c.rain?.43:0,c.rearHeat?1.8:.12,dt);
 const v=Math.abs(sim.v),km=v*dt/1000; c.odo+=km;c.trip+=km;
 const base=(c.air?.26*c.fan:0)+.11*(c.seats[0]+c.seats[1])+.18*c.heatedWheel+.41*c.rearHeat+.4*c.demist+.09*c.lamp+.12;
 // The Plaid's power display follows the tractive force from the previous physics step.
 const plaid=sim.car.plaid16;
 const pull=plaid?(sim.tractionKW||0):sim.gas*(v+.43)*((c.model==='Y'?10:8)*(1-v/sim.car.vmax*2.1));
 const restore=Math.min(v*(sim.decel*6.4+(!sim.gas?[.45,1.17,2.38][c.regen]:0)),c.model==='Y'?72:54)*clamp((100-c.battery)/5,0,1);
 c.powerKW=c.on?clamp(pull+base-restore,-80,plaid?sim.dynamics.power/1000:c.model==='Y'?220:150):0;
 const delta=c.powerKW*dt/3600;
 c.used+=Math.max(0,delta);c.restored-=Math.min(0,delta);
 c.battery=clamp(c.battery-100*delta/(plaid?sim.sport.fuelCapacity:c.model==='Y'?60:60.48),0,100);
 c.wear=100-c.battery;
 if(c.elapsed-c.lastSample>.45){c.energyLog.shift();c.energyLog.push(c.powerKW);c.lastSample=c.elapsed}
}
function cruise23(sim){
 const c=sim.control;
 let set=c.target/3.6;
 const gap=1.5+.34*c.gap;
 for(const other of sim.bots){
  const ds=mod(other.s-sim.s,sim.track.length);
  if(ds<140&&Math.abs(other.d-sim.d)<2.06)set=Math.min(set,Math.max(0,other.v+(ds-6.2-Math.abs(sim.v)*gap)*.53))
 }
 return set
}
