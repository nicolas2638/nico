const fs=require('node:fs'),THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const source=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0];
eval(source+`
const assert=require('node:assert/strict');
assert.equal(cars.length,837);assert.equal(cars[789].film,'charger');assert.equal(cars[790].film,'skyline');assert.equal(cars[27].key,'BYD Dolphin 2023');
for(const [key,data] of Object.entries(PHOTO06_ASSETS))if(key.endsWith('.jpg')||key.endsWith('.webp'))photo06.images.set(key,{width:512,height:512});
photo06.ready=true;const spa=buildTrack(ROUTES[0]),geo=spaGeo10(spa);
assert(geo?.texture);assert(geo.uv(0,0).every(v=>v>0&&v<1));assert(geo.uv(100,0)[0]>geo.uv(0,0)[0]);assert(geo.uv(0,100)[1]<geo.uv(0,0)[1]);
for (const p of spa.list)assert(geo.uv(p.x,p.z).every(v=>v>0&&v<1));
const stage=world(spa,false,'high'),m=stage.scene.children.find(m=>m.material?.userData.spaOrtho10);
assert(m);assert(stage.geo.texture);const shader={vertexShader:'#include <common>\\n#include <begin_vertex>',fragmentShader:'#include <common>\\n#include <color_fragment>',uniforms:{}};
m.material.onBeforeCompile(shader);assert(shader.fragmentShader.includes('spaMap10')&&shader.fragmentShader.includes('vSurface09')&&shader.uniforms.spaMap10);
for(const c of cars.slice(789,791)){
 const sim=new Session(spa,c,{mode:'free',laps:1,assist:'normal',light:'day'});
 assert.equal(sim.dynamics.drive,c.film==='skyline'?'AWD':'RWD');
 const r=buildCar(c,'#707070');assert.equal(r.userData.film10,c.film);r.traverse(o=>{if(o.geometry?.attributes.position)assert(o.geometry.attributes.position.array.every(Number.isFinite))});
 const b=new T.Box3().setFromObject(r);assert(b.max.y>c.size[2]*.94&&b.max.y<c.size[2]*1.18);assert(b.max.z-b.min.z>c.size[0]*.94);
 r.userData.update(.4,22,.016,.3,{lamp:1,gear:'D',pulse:1});assert(r.userData.damageBodies07.length>0&&r.userData.asset11===c.mesh11&&r.userData.wheels11.length===4);
 let command='';const cabin=cockpit(c,'#303030',spa,k=>{command=k;act(sim,k)});assert(cabin.hits.some(h=>h.userData.key==='horn')&&cabin.hits.some(h=>h.userData.key==='selector')&&cabin.hits.some(h=>h.userData.key==='lamps'));
 const cam=new T.PerspectiveCamera(63,874/402,.075,1000);cabin.update(sim,cam,0,0);cabin.scene.updateMatrixWorld(true);cabin.eye.updateMatrixWorld(true);
 const horn=cabin.hits.find(h=>h.userData.key==='horn'),v=horn.getWorldPosition(new T.Vector3()).project(cabin.eye);assert(Math.abs(v.x)<.97&&Math.abs(v.y)<.98);assert(cabin.tap(v.x,v.y));assert.equal(command,'horn');
 for(let i=0;i<480;i++)sim.tick(1/120,{gas:1,brake:0,steer:0});
 assert(sim.v>10&&Number.isFinite(sim.v));cabin.update(sim,cam,0,0);
 dispose(r);dispose(cabin.scene)
}
dispose(stage.scene);geo.texture.dispose();stage.geo.texture.dispose();
console.log('1.0: alignement UV de Spa, shader géoréférencé, voitures cinéma, commandes, accélération, transmissions et géométrie vérifiés.');
`);
