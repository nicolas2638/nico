const fs=require('node:fs'),assert=require('node:assert/strict'),THREE=require('../web/three.min.js');
const code=['tracks','cars','systems23','commands','sport07','engine','models','coachwork'].map(f=>fs.readFileSync('web/'+f+'.js','utf8')).join('\n');
const api=new Function('THREE',code+'\nreturn {cars,ROUTES,Session,act,buildTrack,cabinType,cockpitTitles}')(THREE);
const {cars,ROUTES,Session,act,buildTrack,cabinType,cockpitTitles}=api,track=buildTrack(ROUTES[0]);
const tested=new Set(),styles=new Map();
for(const car of cars){
 const type=cabinType(car);assert.ok(cockpitTitles[type]);styles.set(type,(styles.get(type)||0)+1);
 let sim=new Session(track,car,{mode:'free',laps:1,assist:'normal',light:'day'});
 const c=sim.control;
 function step(gas=0,brake=0,duration=120){for(let i=0;i<duration;i++)sim.tick(1/120,{gas,brake,steer:0})}
 function press(k){tested.add(k);assert.ok(act(sim,k),k)}
 press('park');step(1);assert.equal(sim.v,0);assert.equal(c.gear,'P');
 press('reverse');step(1);assert.ok(sim.v<0);press('drive');assert.equal(c.gear,'R');
 step(0,1,160);assert.equal(sim.v,0);press('drive');press('parking');step(1);assert.equal(sim.v,0);
 press('parking');step(1,0,Math.max(490,Math.ceil(car.zero*0.25*120)));assert.ok(sim.v*3.6>=20,car.key+' '+sim.v+' '+car.zero);
 press('cruise');assert.equal(c.cruise,true);const target=c.target;
 press('faster');assert.equal(c.target,Math.min(car.vmax,target+5));press('slower');step(0,1,3);assert.equal(c.cruise,false);
 press('neutral');assert.equal(c.gear,'N');step(0,1,900);press('power');assert.equal(c.on,false);
 step(1);assert.equal(sim.v,0);press('power');press('selector');assert.equal(c.gear,'D');
 press('weather');press('wiper');step(0,0,60);assert.ok(c.fog>0&&c.phase>0);
 const old=c.fog;press('demist');step();assert.ok(c.fog<old);
 press('left');assert.equal(c.ind,-1);press('right');assert.equal(c.ind,1);press('hazards');assert.equal(c.ind,2);
 press('lamps');press('lamps');assert.equal(c.lamp,2);press('horn');assert.ok(c.beep>0);
 press('driveMode');assert.equal(c.driveMode,2);if(car.ev){press('regen');assert.equal(c.regen,2)}
 press('warm');assert.equal(c.temp,22);press('cool');press('fan');press('air');assert.ok(c.temp===21&&c.fan===3&&!c.air);
 press('mute');assert.equal(c.silent,true);press('louder');assert.equal(c.volume,75);press('quieter');assert.equal(c.volume,65);
 press('cabin');press('mirror');press('screen');press('hints');assert.ok(c.light&&c.showHints&&!c.mirror&&c.tablet===1);
 if(car.brand==='BYD'){press('rotate');step();assert.ok(c.rotateAngle>.98)}
}
console.log(cars.length+' entrées, '+styles.size+' profils, '+tested.size+' commandes testées selon équipement',Object.fromEntries(styles));
