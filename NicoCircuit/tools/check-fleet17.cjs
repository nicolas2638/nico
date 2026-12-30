// Run after tools/pack.py. Exercise the exact offline bundle and its meshes.
// Stub the canvas only. Three.js builds the production geometry and matrices.
const fs=require('node:fs'),assert=require('node:assert/strict');
const THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const game=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0];
const api=new Function('THREE','document',game+'\nreturn {cars,ROUTES,seedFor,profile17,bodies17,buildCar,dispose,studioShadows15,damageVisual07,PHOTO06_ASSETS,photo06}')(THREE,document);
const {cars,ROUTES,seedFor,profile17,bodies17,buildCar,dispose,studioShadows15,damageVisual07,PHOTO06_ASSETS,photo06}=api;
for(const file of Object.keys(PHOTO06_ASSETS)){
 if(/\.(webp|jpg)$/.test(file))photo06.images.set(file,{width:512,height:512})
}
photo06.ready=true;

// Existing saves refer to the index in the garage and the lap table uses IDs.
// These two values are from 1.5.1, in the original order.
assert.equal(cars.length,840);assert.equal(ROUTES.length,40);
assert.equal(seedFor(cars.slice(0,837).map(c=>c.key).join('\n')),3437463378);
assert.equal(seedFor(ROUTES.map(r=>r.id).join('\n')),3603889384);
assert.equal(new Set(cars.map(c=>c.id)).size,cars.length);
assert.equal(bodies17.size,cars.length);
const profiles=new Set(),variants=new Set(),checkedDamage=new Set();
const tags=new Map([[27,'dolphin15'],[591,'skyline17'],[789,'charger17'],[790,'skyline17'],[822,'skyline17'],[836,'plaid16']]);
const initialCars=JSON.stringify(cars);

function checkProfile(car){
 const p=profile17(car);
 assert.equal(car.key,car.brand+' '+car.name);assert.equal(car.id,seedFor(car.key));
 assert(p&&Object.isFrozen(p));assert.equal(profile17({key:car.key}),p);
 const {type,l,w,h,wb,front,wheel,era,doors}=p;
 assert([l,w,h,wb,front,wheel,era].every(x=>Number.isFinite(x)&&x>0));
 assert(l>w&&l>h&&h>2*wheel&&front>wheel&&wb>4*wheel&&front+wb+wheel<l);
 assert(doors===2||doors===4);assert.equal(car.f1,type==='formula');
 profiles.add(type);variants.add(JSON.stringify(p));
 return p
}

function checkGeometry(root,p){
 const checked=new Set(),bounds=new THREE.Box3();
 let triangles=0;
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite));
  if(!o.isMesh)return;
  const g=o.geometry,n=g.attributes.position.count;
  assert(n>=3&&g.attributes.normal&&o.material.isMaterial,o.name);
  if(!checked.has(g)){
   checked.add(g);
   for(const a of Object.values(g.attributes)){
    assert.equal(a.count,n,o.name);
    const arr=a.array;
    for(let i=0;i<arr.length;i++)if(!Number.isFinite(arr[i]))assert.fail('Non-finite vertex in '+o.name)
   }
   if(g.index){
    const idx=g.index.array;
    for(let i=0;i<idx.length;i++)if(idx[i]>=n)assert.fail('Invalid index in '+o.name)
   }
  }
  const count=g.index?.count??n;
  assert.equal(count%3,0,o.name);
  if(o.visible)triangles+=count/3;
  // Exclude the contact shadow and the tyre lettering from the vehicle size.
  if(g.type!=='PlaneGeometry')bounds.expandByObject(o)
 });
 const dims=bounds.getSize(new THREE.Vector3());
 assert(dims.x>p.w*.85&&dims.x<p.w*1.35,dims.x+' m wide');
 assert(dims.z>p.l*.9&&dims.z<p.l*1.15,dims.z+' m long');
 assert(dims.y>p.h*.78&&dims.y<p.h*1.29,dims.y+' m high');
 return triangles
}

function checkMotion(root,p){
 const {wheels11:wheels,update}=root.userData;
 assert.equal(wheels.length,p.type==='truck'?6:4);
 assert.equal(new Set(wheels.map(w=>w.hub)).size,wheels.length);
 assert.equal(new Set(wheels.map(w=>w.spin)).size,wheels.length);
 assert.equal(new Set(wheels.map(w=>w.hub.position.z)).size,wheels.length/2);
 assert.equal(wheels.filter(w=>w.front).length,2);
 update(.5,11,1/60,.8,{lamp:2,ind:-1,pulse:true,gear:'R'});
 for(const w of wheels){
  assert(w.hub.parent===root&&w.spin.parent===w.hub);
  assert(w.r>0&&Math.abs(w.hub.position.y-w.r)<.002);
  assert(w.spin.rotation.x<0&&Number.isFinite(w.spin.rotation.x));
  assert.equal(w.hub.rotation.y<0,w.front);
  if(!w.front)assert.equal(w.hub.rotation.y,0)
 }
 if(root.userData.hero17){
  for(const name of ['head','brake','left'])assert(root.getObjectByName(name).material.emissiveIntensity>1);
  assert.equal(root.getObjectByName('right').material.emissiveIntensity,0);
  assert(root.getObjectByName('reverseLens').material.emissive.r>0);
  for(const w of wheels)assert(w.hub.getObjectByName(root.userData.hero17+'_caliper')?.parent===w.hub)
 }
 const reverse=root.userData.coach17&&p.type!=='formula';
 if(reverse)assert(root.getObjectByName('coach17_reverseLens').material.emissiveIntensity>1);
 update(0,-11,1/60,0,{gear:'D'});
 if(reverse)assert.equal(root.getObjectByName('coach17_reverseLens').material.emissiveIntensity,0);
 for(const w of wheels)assert(Math.abs(w.spin.rotation.x)<1e-8&&w.hub.rotation.y===0);
 if(root.userData.hero17)assert.equal(root.getObjectByName('reverseLens').material.emissive.r,0)
}

function checkRepair(root){
 const panel=root.userData.damageBodies07.find(b=>b.material.userData.paint11);
 assert(panel);
 const {position,normal}=panel.geometry.attributes;
 const pos=position.array.slice(),norm=normal.array.slice();
 damageVisual07(root,{damage:.46});
 assert(pos.some((x,i)=>x!==position.array[i]));
 damageVisual07(root,{damage:0});
 assert.deepEqual(position.array,pos);
 assert.deepEqual(normal.array,norm)
}

let min=Infinity,max=0,rivalMax=0;
for(const [id,car] of cars.entries()){
 try{
  const p=checkProfile(car);
  const paint=car.filmPaint||'#2e568a';
  let high;
  for(const low of [false,true]){
   const tag=low?'coach17':tags.get(id)||'coach17';
   const root=buildCar(car,paint,low,!low);
   const data=root.userData;
   assert.equal(root.name,car.key);assert.equal(data[tag],true,tag);
   if(tag==='coach17'){
    assert.equal(data.low17,low);assert.deepEqual(data.visual17,[p.l,p.w,p.h])
   }else if(car.mesh11){
    assert.equal(data.hero17,tag);
    assert.equal(data.film10,car.film);assert.equal(data.asset11,car.mesh11);
    assert.equal(!!root.getObjectByName('blue')?.visible,id===790);
    if(id===822)assert.equal(root.getObjectByName('paint').material.color.getHex(),0x164aaa)
   }
   const tris=checkGeometry(root,p);
   checkMotion(root,p);
   if(!low){
    high=tris;min=Math.min(min,tris);max=Math.max(max,tris);
    assert(tris>5000&&tris<300000);
    studioShadows15(root,car);
    const kind=tag==='coach17'?p.type:tag;
    if(!checkedDamage.has(kind)){checkRepair(root);checkedDamage.add(kind)}
   }else{
    rivalMax=Math.max(rivalMax,tris);assert(tris<high,'Rival mesh is not lighter')
   }
   dispose(root)
  }
 }catch(e){
  console.error('Car',id,car.key);throw e
 }
}
assert.equal(JSON.stringify(cars),initialCars);
assert.equal(profiles.size,17);assert(variants.size>750);
console.log(cars.length,'voitures et leurs versions adverses,',profiles.size,'silhouettes,',variants.size,'profils distincts.');
console.log('Triangles visibles par véhicule',min,'à',max,'et jusqu’à',rivalMax,'pour les adversaires.');
