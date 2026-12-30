const fs=require('node:fs'),assert=require('node:assert/strict'),THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const game=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0];
eval(game+`
for(const ref of Object.values(photoProfiles19))for(const stations of [ref.top,ref.belt]){
 for(const [x,y] of stations)assert(Math.abs(photoCurve19(stations,x)-y)<1e-8);
 for(let i=0;i<stations.length-1;i++){
  const [a,y]=stations[i],[b,z]=stations[i+1];
  for(let n=0;n<31;n++){const h=photoCurve19(stations,a+(b-a)*n/30);assert(h>=Math.min(y,z)-1e-8&&h<=Math.max(y,z)+1e-8)}
 }
}
for(const [f,l] of [[teslaHeight19,4.75],[dolphinHeight19,4.29]]){
 for(let z=-l/2;z<l/2;z+=.031){
  let y0=-1;for(let y=0;y<1.85;y+=.015){
   const h=f(y,z);assert(Number.isFinite(h)&&h>y0);assert(Math.abs(h-y)<.12);if(y<.55)assert.equal(h,y);y0=h
  }
 }
}
const track=buildTrack(ROUTES[0]),get=k=>cars.find(c=>c.key===k);
for(const key of ['Tesla Model Y 2023','BYD Dolphin 2023','MINI Cooper SE','Nissan Skyline GT-R R34 · 2 Fast 2 Furious']){
 const c=get(key),root=buildCar(c,'#e7effa',false,false);assert(root.userData.photoRef19,key);
 assert.equal(root.userData.wheels11.length,4);let meshes=0;
 root.traverse(o=>{if(!o.isMesh)return;for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),key+' '+o.name);meshes++});assert(meshes>5);
 const cab=cockpit(c,'#e7effa',track,noop);
 if(key.includes('Dolphin'))for(const k of ['reverse','neutral','drive','parking','hazards','demist','air','ventDir','regen','driveMode','power'])assert(cab.hits.some(h=>h.userData.key===k),key+' '+k);
 if(key.includes('MINI'))for(const k of ['parking','selector','power','driveMode','mute'])assert(cab.hits.some(h=>h.userData.key===k),key+' '+k);
 dispose(cab.scene);dispose(root);console.log(key,meshes,'maillages de jeu + habitacle et commandes vérifiés');
}
console.log('Repères de références et déformations photo : aucune inversion verticale ni dépassement de courbe.');
`);
