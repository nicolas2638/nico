const fs=require('node:fs'),THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const src=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0];
eval(src+`
const assert=require('node:assert/strict');
assert.equal(cars.length,837);assert.equal(cars.filter(c=>c.cinema11).length,47);
assert.equal(Object.keys(carMeshData11).length,12);assert.equal(cars[789].mesh11,'charger');assert.equal(cars[790].mesh11,'skyline');assert.equal(cars[27].key,'BYD Dolphin 2023');
for(const [key,data] of Object.entries(PHOTO06_ASSETS))if(key.endsWith('.jpg')||key.endsWith('.webp'))photo06.images.set(key,{width:512,height:512});
photo06.ready=true;
const seen=new Set(),geomCounts=[];
for(const [name,meta] of Object.entries(carMeshData11).filter(([name])=>cars.some(c=>c.cinema11&&c.mesh11===name))){
 assert(meta.triangles>=30000&&meta.triangles<100000);assert.equal(Object.keys(meta.hubs).length,4);
 const car=cars.find(c=>c.cinema11&&c.mesh11===name);assert(car);
 // Verify the licensed source meshes independently of the 1.5.2 replacements.
 const root=importCar11(car,car.filmPaint||'#c0b9a2');
 assert.equal(root.userData.asset11,name);assert.equal(root.userData.wheels11.length,4);assert(!seen.has(root.userData.triangles11+':'+meta.dims.join(',')));seen.add(root.userData.triangles11+':'+meta.dims.join(','));
 let tris=0;root.traverse(o=>{if(o.userData.car11part){
  const g=o.geometry;assert(g.attributes.position.array.every(Number.isFinite));assert(g.attributes.normal.array.every(Number.isFinite));assert(g.attributes.uv.array.every(Number.isFinite));assert(g.index.array.every(v=>v<g.attributes.position.count));
  tris+=g.index.count/3
 }});assert.equal(tris,meta.triangles);
 const hubs=root.userData.wheels11;assert.equal(hubs.filter(h=>h.front).length,2);
 root.userData.update(.5,22,.016,.3,{lamp:1});assert(hubs.filter(h=>h.front).every(h=>Math.abs(h.hub.rotation.y)>.1));assert(hubs.every(h=>Math.abs(h.spin.rotation.x)>.05));
 const cheap=buildCar(car,'#c0b9a2',true);assert(!cheap.userData.asset11);dispose(cheap);
 const sim=new Session(buildTrack(ROUTES[0]),car,{mode:'free',laps:1,assist:'normal',light:'day'});
 for(let i=0;i<240;i++)sim.tick(1/120,{gas:1,brake:0,steer:0});assert(sim.v>1&&Number.isFinite(sim.v));
 geomCounts.push(name+':'+tris);dispose(root)
}
const missing=cars.find(c=>c.cinema11&&!c.mesh11);assert(missing&&buildCar(missing,'#cccccc').userData.asset11===undefined);
console.log('1.1: neuf géométries dédiées, 47 variantes cinéma, 4 roues par modèle, maillages et conduite contrôlés.',geomCounts.join(' / '));
`);
