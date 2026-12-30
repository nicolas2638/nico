// Photographic assets are embedded in the offline HTML; see LICENCES.txt.
const photo06={images:new Map(),environments:new Map(),ready:false};
async function loadPhoto06(){
 const images=Object.entries(PHOTO06_ASSETS).filter(([key])=>/\.(jpg|webp)$/.test(key));
 await Promise.all(images.map(([key,data])=>new Promise((resolve,reject)=>{
  const im=new Image();
  im.onload=()=>{photo06.images.set(key,im);resolve()};
  im.onerror=()=>reject(new Error('Texture illisible : '+key));
  im.src=data;
 })));
 photo06.ready=true;
}
function photoTexture06(name,linear=false,rx=1,ry=rx,repeat=true){
 const image=photo06.images.get(name);
 if(!image)return null;
 const t=new T.Texture(image);
 t.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace;
 t.wrapS=t.wrapT=repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;
 t.repeat.set(rx,ry);t.anisotropy=photo06.anisotropy||8;t.needsUpdate=true;
 return t
}
function environment06(key){
 if(photo06.environments.has(key))return photo06.environments.get(key);
 const raw=atob(PHOTO06_ASSETS[key+'.rgbe']),dim=raw.length===1024*512*4?1024:512,arr=new Uint16Array(dim*dim/2*4);
 // Standard RGBE mantissa and shared exponent; avoid browser color conversion.
 for(let i=0;i<raw.length;i+=4){
  const exp=raw.charCodeAt(i+3),f=exp?Math.pow(2,exp-136):0;
  for(let k=0;k<3;k++)arr[i+k]=T.DataUtils.toHalfFloat(Math.min(64,(raw.charCodeAt(i+k)+.5)*f));
  arr[i+3]=T.DataUtils.toHalfFloat(1)
 }
 // Long studio softboxes with a black flag below. Adjust the reflected
 // radiance only once, before the environment map is prefiltered.
 if(key==='studio14'){
  const half=T.DataUtils.toHalfFloat,linear=T.DataUtils.fromHalfFloat;
  for(let y=0;y<dim/2;y++){
   const h=.5-2*y/dim;
   if(h<-.35||h>.35)continue;
   const band=3.0*Math.exp(-(((h-.159)/.048)**4))+.83*Math.exp(-(((h+.206)/.065)**2));
   const shade=1-.43*Math.exp(-((h+.048)**2)/.005);
   for(let x=0;x<dim;x++){
    const gain=band*(.26+.74*(.5+.5*Math.cos(TAU*(x/dim-.14)*3)));
    const i=4*(y*dim+x);
    for(let k=0;k<3;k++)arr[i+k]=half(linear(arr[i+k])*shade+gain*(.93+.04*k))
   }
  }
 }
 const tex=new T.DataTexture(arr,dim,dim/2,T.RGBAFormat,T.HalfFloatType);
 tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.LinearSRGBColorSpace;
 tex.flipY=true;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 photo06.environments.set(key,tex);return tex
}
function photoMaterial06(name,{repeatX=1,repeatY=repeatX,color=0xffffff,roughness=1,normal=.3,env=.4,physical=false}={}){
 const K=physical?T.MeshPhysicalMaterial:T.MeshStandardMaterial;
 const m=new K({color,roughness,metalness:0,side:T.DoubleSide,envMapIntensity:env,
  map:photoTexture06(name+'-color.jpg',false,repeatX,repeatY),
  normalMap:photoTexture06(name+'-normal.jpg',true,repeatX,repeatY),
  roughnessMap:photoTexture06(name+'-rough.jpg',true,repeatX,repeatY),
  normalScale:new T.Vector2(normal,normal)});
 m.userData.photo06=name;return m
}
function grassGeometry06(mesh,quality){
 const g=mesh.geometry,p=g.attributes.position,uv=[];
 for(let i=0;i<p.count;i++)uv.push(p.getX(i)/3.2,p.getZ(i)/3.2);
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 mesh.material.dispose();mesh.material=roadPatina09(photoMaterial06('grass',{color:0xc2c9b3,normal:quality==='eco'?0:.42,env:.13}),true);
 mesh.receiveShadow=true;return mesh;
}
function dynamicShadow06(sun,quality){
 sun.castShadow=quality!=='eco';const size=['high','ultra'].includes(quality)?2048:1024;sun.shadow.mapSize.set(size,size);sun.shadow.camera.left=-22;sun.shadow.camera.right=22;
 sun.shadow.camera.top=22;sun.shadow.camera.bottom=-22;sun.shadow.camera.near=.7;sun.shadow.camera.far=115;sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.normalBias=.012;sun.shadow.bias=-.00015;sun.shadow.radius=2
}
function positionSun06(sun,x,y,z,dusk){
 if(!sun?.castShadow)return;
 sun.target.position.set(x,y,z);
 sun.position.set(x-26,y+(dusk?18:48),z-32);
 sun.target.updateMatrixWorld();
}
function markCarShadow06(root){
 root.traverse(o=>{if(o.isMesh&&o.material&&!o.material.transparent&&o.geometry?.type!=='PlaneGeometry'){
   o.castShadow=true;o.receiveShadow=true
 }})
}
