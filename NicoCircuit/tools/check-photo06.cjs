const fs=require('node:fs'),THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const source=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0];
eval(source+`
 const assert=require('node:assert/strict');
 assert.equal(Object.keys(PHOTO06_ASSETS).length,16);
 for(const [key,data] of Object.entries(PHOTO06_ASSETS)){
  if(key.endsWith('.rgbe'))assert.equal(atob(data).length,512*256*4);
  else {assert(data.startsWith('data:image/'));photo06.images.set(key,{width:512,height:512})}
 }
 photo06.ready=true;
 for(const n of ['day','forest']){
  const t=environment06(n);assert.equal(t.image.width,512);assert(t.image.data.some(v=>v>15360));assert.equal(t.mapping,T.EquirectangularReflectionMapping)
 }
 const spa=buildTrack(ROUTES[0]),stage=world(spa,false,'auto');
 assert(stage.scene.background.isTexture);assert(!stage.sky.visible);
 assert(stage.scene.children.some(m=>m.userData.photo06===true));
 assert(stage.scene.children.some(m=>m.material?.userData.photo06==='asphalt'&&m.receiveShadow&&m.material.normalMap));
 assert(stage.scene.children.some(m=>m.material?.userData.photo06==='grass'&&m.geometry.attributes.uv));
 const car=cars[0],root=buildCar(car,'#af2029');let physical=0;
 root.traverse(o=>{if(o.material?.isMeshPhysicalMaterial)physical++});assert(physical>20);
 const int=cockpit(car,'#af2029',spa,noop);let leather=0,wood=0;
 int.scene.traverse(o=>{if(o.material?.userData.photo06==='leather')leather++;if(o.material?.userData.photo06==='wood')wood++});
 assert(leather>10&&wood>1);assert.equal(int.hits.filter(a=>typeof a.userData.key==='string').length,33);
 dispose(stage.scene);dispose(root);dispose(int.scene);
 for(const idx of [1,2,24]){const track=buildTrack(ROUTES[idx]),s=world(track,true,'eco');assert(s.scene.environment.isDataTexture);dispose(s.scene)}
 console.log('16 ressources intégrées, HDR linéaires, photo de Spa, matériaux PBR, intérieur et variantes vérifiés.');
`);
