const fs=require('node:fs'),THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const source=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0];
eval(source+`
 const assert=require('node:assert/strict');
 assert.equal(resolution08(874,402,3,'ultra',1,0),3);assert.ok(resolution08(874,402,3,'ultra',1,2)<2);assert.ok(adaptScale08(1,35,60,0,'auto')<1);assert.ok(adaptScale08(.6,9,60,0,'auto')>.6);assert.ok(adaptScale08(1,10,60,3,'ultra')<=.48);
 assert.equal(Object.keys(PHOTO06_ASSETS).length,119);
 for(const [key,data] of Object.entries(PHOTO06_ASSETS)){
  if(key.endsWith('.rgbe'))assert.equal(atob(data).length,1024*512*4);
  else if(key.endsWith('.mesh'))assert(atob(data).length>120);
  else {assert(data.startsWith('data:image/'));photo06.images.set(key,{width:512,height:512})}
 }
 photo06.ready=true;
 for(const n of ['day','forest','studio13','studio14']){
  const t=environment06(n);assert.equal(t.image.width,1024);assert(t.image.data.some(v=>v>15360));assert.equal(t.mapping,T.EquirectangularReflectionMapping)
 }
 const spa=buildTrack(ROUTES[0]),stage=world(spa,false,'auto');
 assert(stage.scene.background.isTexture);assert(!stage.sky.visible);
 assert(stage.forest&&stage.forest.lods.length===3&&stage.forest.trees.length>100);const eye=new T.PerspectiveCamera();eye.position.set(spa.atS(1055).x,spa.atS(1055).y,spa.atS(1055).z);stage.forest.update(eye,1,true);assert(stage.forest.counts.reduce((a,b)=>a+b)>0);assert(stage.scene.children.some(m=>m.isInstancedMesh&&m.userData.forest08==='near'));
 for(const name of ['near','mid','far'])for(const part of ['branch','trunk','leaves']){const g=treeGeometry08('tree08-'+name+'-'+part);assert(g.index.count>0&&g.attributes.position.count<65536);assert(g.attributes.normal.array.every(Number.isFinite));g.dispose()}
 assert(stage.forest.lods[0].parts[2].geometry.index.count>stage.forest.lods[1].parts[2].geometry.index.count);
 assert(stage.scene.children.some(m=>m.material?.userData.photo06==='asphalt'&&m.receiveShadow&&m.material.normalMap));
 assert(stage.scene.children.some(m=>m.material?.userData.photo06==='grass'&&m.geometry.attributes.uv));
 const car=cars[0],root=buildCar({...car,mesh11:null},'#af2029');let physical=0;
 root.traverse(o=>{if(o.material?.isMeshPhysicalMaterial)physical++});assert(physical>20);
 const int=cockpit(car,'#af2029',spa,noop);let leather=0,wood=0;
 int.scene.traverse(o=>{if(o.material?.userData.photo06==='leather')leather++;if(o.material?.userData.photo06==='wood')wood++});
 assert(leather>10&&wood>1);assert.equal(int.hits.filter(a=>typeof a.userData.key==='string').length,33);
 dispose(stage.scene);dispose(root);dispose(int.scene);
 for(const idx of [1,2,24]){const track=buildTrack(ROUTES[idx]),s=world(track,true,'eco');assert(s.scene.environment.isDataTexture);dispose(s.scene)}
 console.log('119 ressources intégrées, forêt 3D à trois LOD, HDR linéaires 1K, photo de Spa, matériaux PBR, intérieur et variantes vérifiés.');
`);
