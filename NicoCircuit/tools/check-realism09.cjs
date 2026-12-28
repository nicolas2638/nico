const fs=require('node:fs'),THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const source=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0];
eval(source+`
const assert=require('node:assert/strict');
assert.equal(effectiveTarget09(120,16.67,.1),60);
assert.equal(effectiveTarget09(120,22,4),120);
assert.equal(effectiveTarget09(120,16.7,3),120);
assert.equal(effectiveTarget09(60,16.7,.1),60);
let s=1;
for(let i=0;i<10;i++)s=adaptScale08(s,16.67,effectiveTarget09(120,16.67,.1),0,'ultra');
assert.equal(s,1);
assert.ok(adaptScale08(s,23,120,0,'ultra')<1);
assert.ok(adaptScale08(s,16.67,60,3,'ultra')<=.48);
for(const hz of [60,120])for(const target of [30,60,120]){
 const state={renderCredit:0};let draws=0;
 for(let i=0;i<hz*10;i++)if(frameDue09(state,1000/hz,target))draws++;
 assert.ok(Math.abs(draws-Math.min(hz,target)*10)<=1,[hz,target,draws].join(' / '))
}
for(const [key,data] of Object.entries(PHOTO06_ASSETS))if(key.endsWith('.jpg')||key.endsWith('.webp'))photo06.images.set(key,{width:512,height:512});
photo06.ready=true;
const spa=buildTrack(ROUTES[0]),stage=world(spa,false,'ultra');
assert(stage.scene.children.some(m=>m.userData.fence09&&m.geometry.attributes.uv&&m.material.alphaTest>0));
assert(stage.scene.children.some(m=>m.userData.grass09&&m.geometry.attributes.position.count>100));
assert.equal(stage.asphalt.customProgramCacheKey(),'asphalt-layered09');
assert(stage.scene.children.some(m=>m.material?.customProgramCacheKey()==='ground-layered09'));
for(const car of [cars[0],cars[27]]){
 const root=buildCar({...car,mesh11:null},'#aa282b');let tires=0;
 root.traverse(o=>{if(o.userData.tire09)tires++;if(o.geometry?.attributes.position)assert(o.geometry.attributes.position.array.every(Number.isFinite))});
 assert.equal(tires,4);const b=new T.Box3().setFromObject(root);assert(b.max.y>car.size[2]*.86&&b.max.y<car.size[2]*1.18);
 dispose(root);
}
dispose(stage.scene);console.log('0.9 : 6 cadences vérifiées, plafond stable 60, surcharge et thermique, maillages carrosserie/roues, sol et grillage.');
`);
