// Original low-cost scene geometry and material variation. No network resources.
function roadPatina09(material,grass=false){
 material.customProgramCacheKey=()=>grass?'ground-layered09':'asphalt-layered09';
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSurface09;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSurface09=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vSurface09;
  float hash09(vec2 p){return fract(sin(dot(mod(p,769.),vec2(127.1,311.7)))*43758.5453);}
  float noise09(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash09(i),hash09(i+vec2(1.,0.)),u.x),mix(hash09(i+vec2(0.,1.)),hash09(i+vec2(1.,1.)),u.x),u.y);}
  `).replace('#include <color_fragment>',`#include <color_fragment>
  vec2 ground09=vSurface09.xz;
  float patch09=noise09(ground09*.11)*.65+noise09(ground09*.29)*.35;
  float detail09=noise09(ground09*1.35);
  ${grass?'diffuseColor.rgb*=mix(vec3(.64,.76,.53),vec3(1.16,1.08,.94),smoothstep(.15,.83,patch09))*(.92+.19*detail09);':'diffuseColor.rgb*=.79+.31*patch09+.09*detail09;'}
  `);
 };
 return material
}
function fenceTexture09(){
 const {ctx:g,texture}=sheet(128,128);
 g.clearRect(0,0,128,128);
 // Seamless diagonal wire grid; a thin bright strand and dark backing.
 for(const shift of [-128,-64,0,64,128]){
  for(const d of [-1,1]){
   g.strokeStyle='#363e42';g.lineWidth=2.8;g.beginPath();g.moveTo(shift,0);g.lineTo(shift+d*128,128);g.stroke();
   g.strokeStyle='#bdc4bd';g.lineWidth=1.1;g.beginPath();g.moveTo(shift+.8,0);g.lineTo(shift+d*128+.8,128);g.stroke()
  }
 }
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=8;return texture
}
function fenceSegment09(arr,p,q,a,board){
 function xz(k,h){return [k.x+k.dx*a*board,k.y+h,k.z+k.dz*a*board]}
 const lo=xz(p,.98),hi=xz(p,2.77),lq=xz(q,.98),hq=xz(q,2.77);
 const w=Math.hypot(q.x-p.x,q.z-p.z)*4,v=7.1;
 arr.xyz.push(...lo,...lq,...hq,...lo,...hq,...hi);
 arr.uv.push(0,0,w,0,w,v,0,0,w,v,0,v)
}
function fenceMesh09(scene,arr,material){
 if(!arr.xyz.length)return;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr.xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(arr.uv,2));g.computeVertexNormals();
 const m=new T.Mesh(g,material);m.userData.fence09=true;scene.add(m)
}
function vergeTufts09(scene,track,block,end,board,quality){
 if(quality==='eco'||track.city||track.sand)return;
 // Independent deterministic randomness, no changes to original tree positions.
 const rnd=randomStream(7231+block*19),batch=new Batch(),amount=quality==='ultra'?8:quality==='high'?6:4;
 for(let i=block;i<end;i++){
  const p=track.at(i),q=track.at(i+1);
  for(const side of [-1,1])for(let n=0;n<amount;n++){
   const t=rnd(),d=side*(board+.70+rnd()*5.4),x=mix(p.x,q.x,t)+mix(p.dx,q.dx,t)*d,z=mix(p.z,q.z,t)+mix(p.dz,q.dz,t)*d;
   const y=mix(p.y,q.y,t)-.076-.184*clamp((Math.abs(d)-board-.15)/(21-board-.15),0,1);
   const h=.07+rnd()*.23,shade=[0x627b3b,0x596c35,0x9a9e57,0x779047,0x435c33][Math.floor(rnd()*5)];
   for(let b=0;b<3;b++){
    const a=rnd()*TAU,r=.014+rnd()*.023,X=x+Math.sin(a)*.045,Z=z+Math.cos(a)*.045;
    batch.tri([X-Math.cos(a)*r,y,Z+Math.sin(a)*r],[X+Math.cos(a)*r,y,Z-Math.sin(a)*r],[X+Math.sin(a)*h*.38,y+h,Z+Math.cos(a)*h*.38],shade)
   }
  }
 }
 const mesh=batch.mesh(scene);if(mesh){mesh.userData.grass09=true;mesh.receiveShadow=true}
}
function tireSide09(spin,side,half,r,brand){
 const {ctx:g,texture}=sheet(512,512);g.clearRect(0,0,512,512);
 g.translate(256,256);g.strokeStyle='#151719';g.lineWidth=10;g.beginPath();g.arc(0,0,208,0,TAU);g.stroke();
 g.strokeStyle='#494b4c';g.lineWidth=2;g.beginPath();g.arc(0,0,224,0,TAU);g.stroke();g.beginPath();g.arc(0,0,190,0,TAU);g.stroke();
 const label=brand==='Tesla'?'EV TOURING':'RADIAL';
 g.fillStyle='#626566';g.font='600 20px Arial';g.textAlign='center';g.textBaseline='middle';
 for(const [text,start] of [[label,-2.36],['RADIAL TUBELESS',.55]]){
  for(let i=0;i<text.length;i++){
   const a=start+i*.105;g.save();g.rotate(a);g.translate(0,-207);g.fillText(text[i],0,0);g.restore()
  }
 }
 const m=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide});
 const o=quadMesh(spin,new T.PlaneGeometry(r*1.95,r*1.95),m,side*(half+.003),0,0);o.rotation.y=side*A;o.userData.tire09=true
}
