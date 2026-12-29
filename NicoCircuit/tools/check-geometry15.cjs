// Exercise the packed, offline assets with the same Three.js version as the app.
const fs=require('node:fs'),THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const game=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0];
eval(game+`
const assert=require('node:assert/strict');
for(const k of Object.keys(PHOTO06_ASSETS))if(k.endsWith('.jpg')||k.endsWith('.webp'))photo06.images.set(k,{width:512,height:512});
photo06.ready=true;
assert.deepEqual(cars.filter(c=>c.dolphin15).map(c=>c.key),['BYD Dolphin 2023']);
assert.equal(cars.filter(c=>c.mesh11||c.dolphin15||c.plaid16).length,27);
const track=buildTrack(ROUTES[0]),paint='#89221a';
function validate(root){
 let triangles=0;
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,n=g.attributes.position.count;
  for(const a of Object.values(g.attributes)){
   assert.equal(a.count,n);assert(a.array.every(Number.isFinite),o.name)
  }
  if(g.index)assert(g.index.array.every(v=>v<n),o.name);
  triangles+=Math.min(g.drawRange.count,g.index?.count||n)/3
 });
 return triangles
}
for(const [id,kind] of [[0,'y'],[6,'y'],[11,'s'],[27,'d'],[836,'plaid']]){
 const car=cars[id],root=buildCar(car,paint),wheels=root.userData.wheels11;
 const tris=validate(root);
 assert(tris>50000&&tris<300000);
 assert.equal(wheels.length,4);assert.equal(wheels.filter(w=>w.front).length,2);
 root.userData.update(.5,11,.016,.9,{lamp:1,pulse:true,ind:-1});
 for(const w of wheels){
  assert(w.spin.rotation.x<0);assert.equal(w.hub.rotation.y<0,w.front);
  if(kind==='s')assert(w.hub.children.some(m=>m.name==='exterior15_caliper'))
 }
 if(kind==='d'||kind==='plaid'){
  assert.equal(kind==='d'?root.userData.dolphin15:root.userData.plaid16,true);
  const axles=wheels.map(w=>w.hub.position.z);
  assert(Math.abs(Math.max(...axles)-Math.min(...axles)-chassis(car).wheelbase)<1e-5);
  if(kind==='plaid'){
   assert(root.getObjectByName('plaid16_PLAID'));
   for(const {spin,hub} of wheels){
    assert(spin.getObjectByName('plaid16_velarium'));
    assert(hub.getObjectByName('plaid16_caliper')&&!spin.getObjectByName('plaid16_caliper'));
    assert(Math.abs(Math.abs(hub.position.x)-.845)<1e-5)
   }
   assert(root.getObjectByName('brake').material.emissiveIntensity>0)
  }
  assert(root.getObjectByName('left').material.emissiveIntensity>0);
  assert.equal(root.getObjectByName('right').material.emissiveIntensity,0)
 }else{
  assert(root.userData.exterior15);
  assert(wheels.every(w=>w.spin.getObjectByName('exterior15_alloy')));
  if(kind==='y'){
   const {hub,spin}=root.userData.sourceSteer12;
   assert(spin.children.some(m=>m.userData.steering15));
   assert(hub.children.some(m=>m.userData.column15))
  }
 }
 const body=root.userData.damageBodies07.find(b=>b.material.userData.paint11);
 assert(body);
 const pos=body.geometry.attributes.position.array.slice(),norm=body.geometry.attributes.normal.array.slice();
 damageVisual07(root,{damage:.46});assert(!pos.every((v,i)=>v===body.geometry.attributes.position.array[i]));
 damageVisual07(root,{damage:0});
 assert.deepEqual(body.geometry.attributes.position.array,pos);assert.deepEqual(body.geometry.attributes.normal.array,norm);
 const rival=buildCar(car,paint,true);
 assert(!rival.userData.exterior15&&!rival.userData.dolphin15&&!rival.userData.plaid16);
 dispose(rival);dispose(root);
 const cab=cockpit(car,paint,track,noop);
 if(kind==='plaid'){
  assert.equal(cab.displays[0].format,'tesla');
  assert.equal(cab.displays[1].format,'cluster');
  const panel=cab.displays[0].screen.geometry.parameters;
  assert(panel.width>panel.height&&Math.abs(Math.hypot(panel.width,panel.height)-.432)<.01)
 }else assert(cab.scene.getObjectByName('dash15-'+kind+'-grain'));
 if(kind==='s'){
  assert.equal(cab.displays[0].format,'vertical');
  assert.equal(cab.displays[1].format,'cluster');
  assert.equal(cab.displays[0].group.rotation.z,A)
 }
 console.log(car.key,tris,'triangles extérieurs et intérieurs du véhicule,',validate(cab.scene),'en vue interactive');
 dispose(cab.scene)
}
`);
