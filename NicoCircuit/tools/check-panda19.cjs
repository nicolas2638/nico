const fs=require('node:fs'),assert=require('node:assert/strict'),THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const game=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0];
eval(game+`
assert.equal(cars.length,840);
assert.equal(seedFor(cars.slice(0,837).map(c=>c.key).join('\\n')),3437463378);
const track=buildTrack(ROUTES[0]),get=k=>cars.find(c=>c.key===k),entries=[
 ['Fiat Panda 30 1980','p80',[3.380,1.460,1.445,2.160]],
 ['Fiat Panda 2003','p03',[3.538,1.578,1.540,2.299]],
 ['Fiat Panda','p12',[3.653,1.643,1.551,2.300]],
 ['Fiat Pandina Cross 2026','p26',[3.705,1.662,1.605,2.300]],
 ['Fiat Grande Panda','pg',[3.999,1.760,1.573,2.540]]
];
for(const [key,gen,cotes] of entries){
 const c=get(key),p=profile17(c);assert.equal(pandaGeneration19(c),gen);assert.deepEqual([...c.size,chassis(c).wheelbase],cotes);assert.deepEqual([p.l,p.w,p.h,p.wb],cotes);
 for(const low of [false,true]){
  const body=buildCar(c,'#eece83',low);assert(body.userData.photoRef19);const w=body.userData.wheels11;assert.equal(w.length,4);const rim=[.1651,.1651,.1778,.1905,.2159][entries.findIndex(e=>e[1]===gen)];const width=[.135,.155,.175,.185,.205][entries.findIndex(e=>e[1]===gen)];assert(w.every(k=>Math.abs(k.rim-rim)<1e-8&&Math.abs(k.width-width)<1e-8),key+' nominal wheel rim and width');assert(Math.abs(Math.max(...w.map(k=>k.hub.position.z))-Math.min(...w.map(k=>k.hub.position.z))-p.wb)<1e-6);
  body.userData.update(.4,5,.016,0,{lamp:1});assert(w.every(k=>k.spin.rotation.x<0));
  body.traverse(o=>{if(o.isMesh)for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),key+' '+o.name)});dispose(body)
 }
 const cab=cockpit(c,'#e7d8b0',track,noop);
 assert(cab.scene.getObjectByName('panda19-cabin-'+gen));assert(cab.scene.getObjectByName('panda19-cluster-'+gen));
 for(const k of ['selector','horn','wiper','fan','hazards'])assert(cab.hits.some(h=>h.userData.key===k),key+' '+k);
 cab.scene.traverse(o=>{if(o.isMesh)for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),key+' '+o.name)});dispose(cab.scene);
 console.log(key,cotes.join(' / '),'m, 4 roues, habitacle distinct et commandes validés')
}
`);
