const fs=require('node:fs'),THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const src=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0];
eval(src+`
const assert=require('node:assert/strict');
assert.equal(cars.length,836);assert.equal(cars.filter(c=>c.mesh11).length,25);assert.equal(Object.keys(carMeshData11).length,12);
assert.equal(cars[0].mesh11,'model-y-2021');assert.equal(cars[27].mesh11,undefined);
assert(cars.filter(c=>/Juniper|Highland|Plaid/.test(c.name)).every(c=>!c.sourceBase12));
for(const [key,data] of Object.entries(PHOTO06_ASSETS))if(key.endsWith('.jpg')||key.endsWith('.webp'))photo06.images.set(key,{width:512,height:512});photo06.ready=true;
for(const name of ['model-y-2021','model3','models']){
 const meta=carMeshData11[name],c=cars.find(c=>c.mesh11===name);assert(c&&c.sourceBase12);
 assert(meta.triangles>=50000&&meta.triangles<180000);
 const root=buildCar(c,'#a92631');assert.equal(root.userData.asset11,name);assert.equal(root.userData.wheels11.length,4);assert.equal(root.userData.wheels11.filter(h=>h.front).length,2);
 let count=0;root.traverse(o=>{if(o.userData.car11part){const g=o.geometry;assert(g.attributes.position.array.every(Number.isFinite));assert(g.attributes.normal.array.every(Number.isFinite));assert(g.index.array.every(v=>v<g.attributes.position.count));count+=g.index.count/3}});
 assert.equal(count,meta.triangles);
 const contact=root.children.find(o=>o.isMesh&&!o.userData.car11part&&o.geometry.type==="PlaneGeometry");assert(contact&&contact.geometry.parameters.width<5&&contact.geometry.parameters.height<10);
 root.userData.update(.4,22,.016,.3,{lamp:1});assert(root.userData.wheels11.every(h=>Math.abs(h.spin.rotation.x)>.05));assert(root.userData.wheels11.filter(h=>h.front).every(h=>Math.abs(h.hub.rotation.y)>.1));
 if(c.sourceCabin12){
  assert(root.userData.sourceSteer12);assert(root.userData.sourceCabinLight11.position.y<2);assert(Math.abs(root.userData.sourceSteer12.spin.quaternion.z)>.1);
  const t=buildTrack(ROUTES[0]),s=new Session(t,c,{mode:'free',laps:1,assist:'normal',light:'day'});
  assert.equal(s.control.model,'Y');const screen=attachSourceScreen12(root,c,t,'#a92631',{mirrorTexture:new T.Texture(),parkingTexture:new T.Texture()});
  assert.equal(screen.mirrors.length,3);updateSourceScreen12(root,s,true);assert(screen.holder.visible);assert(screen.art.targets.some(t=>t.key==='climate'));
  const k=screen.art.targets.find(t=>t.key==='climate');
  assert.equal(screen.art.command({x:(k.x+k.a/2)/1152,y:1-(k.y+k.b/2)/698},s.control),'climate');
  assert(act(s,'climate'));assert.equal(s.control.tablet,3);
  assert(act(s,'camToggle'));s.control.elapsed+=1;updateSourceScreen12(root,s,true);assert(screen.feed.visible);
  updateSourceScreen12(root,s,false);assert(!screen.holder.visible&&!screen.feed.visible&&screen.mirrors.every(m=>m.material.map===null));
 }
 dispose(root)
}
console.log('1.2: 3 maillages Tesla, 8 variantes compatibles, roues et volants animés, écran et rétroviseurs source validés.');
`);
