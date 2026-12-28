const fs=require('node:fs'),assert=require('node:assert/strict'),THREE=require('../web/three.min.js');
const code=['tracks','cars','systems23','commands','sport07','engine','models','coachwork'].map(f=>fs.readFileSync('web/'+f+'.js','utf8')).join('\n');
const {cars,ROUTES,Session,buildTrack,chassis,roadForces,availableGrip,SPA_ELEVATION,spaGroundElevation}=new Function('THREE',code+'\nreturn {cars,ROUTES,Session,buildTrack,chassis,roadForces,availableGrip,SPA_ELEVATION,spaGroundElevation}')(THREE);
assert.equal(cars.length,836);assert.equal(ROUTES.length,40);
assert.equal(SPA_ELEVATION.length,88);
const raw=fs.readFileSync('data/spa-elevation-spw.csv','utf8').trim().split('\n').slice(1).map(l=>l.split(';').slice(0,2).map(Number));
assert.deepEqual(SPA_ELEVATION,raw);
for(const [s,h] of raw)assert.ok(Math.abs(spaGroundElevation(s)-h)<.001);
assert.ok(Math.abs(spaGroundElevation(7004)-spaGroundElevation(0))<.001);
let min=Infinity,max=-Infinity;
for(let s=0;s<7004;s+=1){const h=spaGroundElevation(s);min=Math.min(min,h);max=Math.max(max,h);assert.ok(Math.abs(spaGroundElevation(s+1)-h)<.22)}
assert.ok(max-min>100&&max-min<103);
assert.ok(spaGroundElevation(1500)-spaGroundElevation(910)>36);
console.log('Spa: 88 mesures SPW, relief continu et amplitude', (max-min).toFixed(2),'m');
const ctrl={gear:'D',driveMode:1,regen:1};
for(const car of cars){
 const p=chassis(car);for(const k of ['mass','wheelbase','power','mu','cda','cg','launch'])assert.ok(Number.isFinite(p[k])&&p[k]>0,car.key+' '+k);
 const dry=availableGrip(p,20,false,false),wet=availableGrip(p,20,true,false),off=availableGrip(p,20,false,true);
 assert.ok(dry>wet&&dry>off);
 const straight=roadForces(p,car,20,1,0,0,false,false,0,ctrl),bend=roadForces(p,car,20,1,0,dry*.8,false,false,0,ctrl);
 assert.ok(straight.drive+1e-8>=bend.drive);
 assert.ok(roadForces(p,car,30,0,1,0,false,false,0,ctrl).stop>=roadForces(p,car,30,0,1,0,true,false,0,ctrl).stop);
}
for(const route of ROUTES){
 const t=buildTrack(route);
 assert.ok(t.list.length>100&&t.length===route.length);
 const s=t.atS(0),e=t.atS(t.length);
 assert.ok(Math.hypot(s.x-e.x,s.y-e.y,s.z-e.z)<.001);
 const length=t.list.reduce((sum,p,i)=>sum+Math.hypot(p.x-t.at(i+1).x,p.z-t.at(i+1).z),0);
 assert.ok(Math.abs(length-route.length)<.05);
 assert.ok(t.list.every(p=>Number.isFinite(p.k)&&Number.isFinite(p.grade)));
 const car=cars.find(c=>c.name==='Formula 01');
 const limit=t.limits(car);
 for (let i=0;i<24;i++)assert.ok(Number.isFinite(limit(t.length*i/24))&&limit(t.length*i/24)>0);
}
const dolphin=cars.find(c=>c.key==='BYD Dolphin 2023'),d=chassis(dolphin);
assert.equal(d.mass,1658);assert.equal(d.wheelbase,2.7);assert.equal(d.power,150000);
const t=buildTrack(ROUTES[1]);
const sim=new Session(t,dolphin,{mode:'free',laps:1,assist:'normal',light:'day'});
sim.s=140;sim.v=0;
for(let i=0;i<1200;i++)sim.tick(1/120,{gas:1,brake:0,steer:0});
assert.ok(Number.isFinite(sim.v)&&sim.v>=0&&sim.v<=dolphin.vmax/3.6);
for(let i=0;i<1200;i++)sim.tick(1/120,{gas:0,brake:1,steer:0});
assert.ok(sim.v<.1);
console.log('Physique: 836 profils, 40 circuits fermés, adhérence mouillée, freinage et paramètres BYD.');
