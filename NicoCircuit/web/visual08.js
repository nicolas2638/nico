// Device-aware rendering. Native resolution is a ceiling, not a promised frame rate.
const graphics08={thermal:0,ratio:1,avg:16.67,elapsed:0,windowFrames:0,lastTune:0,scale:1,fps:60,enabled:true,jitter:0,lastInterval:16.67,renderLast:0,renderCredit:0,effectiveTarget:60};
if(typeof window!=='undefined')window.ncThermal08=value=>{graphics08.thermal=Math.max(0,Math.min(3,Number(value)||0))};
function resolution08(w,h,dpr,quality,scale=1,thermal=0){
 const cap=quality==='eco'?940000:quality==='high'?3550000:quality==='ultra'?8500000:3300000;
 const ratio=Math.min(Math.max(1,dpr),Math.sqrt(cap/Math.max(1,w*h)),quality==='ultra'?4:3);
 const thermalLimit=thermal>=3?.48:thermal>=2?.65:thermal===1?.88:1;
 return Math.max(.55,ratio*Math.min(scale,thermalLimit))
}
function adaptScale08(scale,avg,target,thermal,quality){
 const budget=1000/target;
 const min=quality==='eco'?.65:.48;
 const limit=thermal>=3?.48:thermal>=2?.65:thermal===1?.88:1;
 if(avg>budget*1.24||thermal>=2)return clamp(scale*.88,min,limit);
 if(avg<budget*.84&&thermal===0)return clamp(scale+.045,min,1);
 return Math.min(scale,limit)
}
// A stable 60 Hz presentation cadence (common in WebView) must not cause
// repeated resolution cuts merely because the user selected 120.
function effectiveTarget09(target,mean,jitter){
 return target===120&&mean>=15.4&&mean<=18.2&&jitter<2.1?60:target
}
function frameDue09(state,rawMs,target){
 const period=1000/target;
 if(!Number.isFinite(rawMs)||rawMs>350||rawMs<=0){state.renderCredit=0;return true}
 state.renderCredit=Math.min(period*2,state.renderCredit+rawMs);
 if(state.renderCredit<period-.8)return false;
 state.renderCredit=Math.max(0,state.renderCredit-period);return true
}
function tune08(now,rawMs){
 if(!graphics08.enabled||!Number.isFinite(rawMs)||rawMs<4||rawMs>350)return false;
 graphics08.avg=mix(graphics08.avg,rawMs,.075);graphics08.jitter=mix(graphics08.jitter,Math.abs(rawMs-graphics08.lastInterval),.085);graphics08.lastInterval=rawMs;graphics08.windowFrames++;
 graphics08.fps=1000/Math.max(1,graphics08.avg);
 if(now-graphics08.lastTune<1600||graphics08.windowFrames<12)return false;
 graphics08.lastTune=now;graphics08.windowFrames=0;
 const old=graphics08.scale,target=Number(pref.fpsTarget)||60;
 graphics08.effectiveTarget=effectiveTarget09(target,graphics08.avg,graphics08.jitter);
 graphics08.scale=adaptScale08(old,graphics08.avg,graphics08.effectiveTarget,graphics08.thermal,pref.quality);
 return Math.abs(old-graphics08.scale)>.013
}
function treeGeometry08(name){
 const raw=atob(PHOTO06_ASSETS[name+'.mesh']),buf=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)buf[i]=raw.charCodeAt(i);
 const view=new DataView(buf.buffer),nv=view.getUint32(0,true),ni=view.getUint32(4,true);
 if(nv<3||nv>65535||ni<3||ni%3||buf.length!==8+nv*32+ni*2)throw new Error('Maillage arbre invalide : '+name);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(buf.buffer,8,nv*3),3));
 g.setAttribute('normal',new T.BufferAttribute(new Float32Array(buf.buffer,8+nv*12,nv*3),3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(buf.buffer,8+nv*24,nv*2),2));
 g.setIndex(new T.BufferAttribute(new Uint16Array(buf.buffer,8+nv*32,ni),1));
 g.computeBoundingSphere();return g
}
// Poly Haven Tree Small 02: simplified source branch/trunk geometry and canopy
// rebuilt in 3D around the original leaf distribution. Three independent LODs.
function createForest08(scene,trees,quality='auto'){
 if(!trees.length)return null;
 const lods=[],names=['near','mid','far'];
 const maxes=quality==='ultra'?[24,78,180]:quality==='high'?[20,65,164]:[14,50,148];
 for(let level=0;level<3;level++){
  const parts=[];
  for(const key of ['trunk','branch','leaves']){
   const leaf=key==='leaves',geo=treeGeometry08('tree08-'+names[level]+'-'+key);
   const tex=photoTexture06(leaf?'tree08-leaves.webp':'tree08-'+key+'.jpg',false,1,1,!leaf);
   const m=leaf?new T.MeshLambertMaterial({map:tex,color:0xffffff,side:T.DoubleSide,alphaTest:.42,emissive:0x0d1b07,emissiveIntensity:.13}):
    new T.MeshStandardMaterial({map:tex,roughness:.92,color:0xe9e5d7,normalMap:level===0&&key==='branch'?photoTexture06('tree08-bark-normal.jpg',true):null,normalScale:new T.Vector2(.27,.27),envMapIntensity:.12});
   const mesh=new T.InstancedMesh(geo,m,maxes[level]);mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
   // Only the closest trees cast shadows, to keep mobile workloads bounded.
   mesh.castShadow=level===0;mesh.receiveShadow=level===0;mesh.userData.forest08=names[level];scene.add(mesh);parts.push(mesh);
  }
  lods.push({parts,max:maxes[level]})
 }
 const obj=new T.Object3D(),color=new T.Color(),origin=new T.Vector3(),last=new T.Vector3(1e6,0,1e6);
 return {trees,lods,last,counts:[0,0,0],quality,update(camera,scale=1,force=false){
  origin.copy(camera.position);if(!force&&last.distanceToSquared(origin)<42)return;last.copy(origin);
  const close=quality==='ultra'?65:quality==='high'?60:45,mid=quality==='ultra'?153:quality==='high'?138:113,far=quality==='ultra'?510:420;
  const nearLimit=Math.max(5,Math.round(lods[0].max*Math.max(.45,scale))),midLimit=Math.max(18,Math.round(lods[1].max*Math.max(.58,scale))),farLimit=lods[2].max;
  const nearest=trees.map(t=>[t,(t[0]-origin.x)**2+(t[2]-origin.z)**2]).filter(v=>v[1]<far*far).sort((a,b)=>a[1]-b[1]);
  const buckets=[[],[],[]];
  for(const [t,d] of nearest){
   if(d<close*close&&buckets[0].length<nearLimit)buckets[0].push(t);
   else if(d<mid*mid&&buckets[1].length<midLimit)buckets[1].push(t);
   else if(buckets[2].length<farLimit)buckets[2].push(t);
  }
  buckets.forEach((items,i)=>{
   this.counts[i]=items.length;
   for(const mesh of lods[i].parts)mesh.count=items.length;
   items.forEach(([x,y,z,h,phase,shade],k)=>{
    const sy=h/4.55,sx=sy*(.83+.24*Math.cos(phase*3.1)),sz=sy*(.83+.19*Math.sin(phase*4.3));
    obj.position.set(x,y-.05,z);obj.rotation.set(0,phase,0);obj.scale.set(sx,sy,sz);obj.updateMatrix();
    color.setRGB(clamp(shade*.95,.53,1.10),clamp(shade,.61,1.14),clamp(shade*.86,.49,1.03));
    for(const mesh of lods[i].parts){mesh.setMatrixAt(k,obj.matrix);mesh.setColorAt(k,color)}
   });
   for(const mesh of lods[i].parts){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
  })
 }}
}
function cabinShadows08(interior,quality){
 if(!['high','ultra'].includes(quality)||!interior)return;
 const light=interior.scene.children.find(o=>o.isDirectionalLight);
 if(!light)return;
 light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.left=-2.2;light.shadow.camera.right=2.2;light.shadow.camera.bottom=-2.2;light.shadow.camera.top=2.2;light.shadow.camera.near=.04;light.shadow.camera.far=9;light.shadow.bias=-.0002;light.shadow.normalBias=.006;light.shadow.camera.updateProjectionMatrix();interior.scene.add(light.target);
 interior.scene.traverse(o=>{
  if(o.isMesh&&o.visible&&o.material&&!o.material.transparent&&o.geometry?.type!=='PlaneGeometry'){
   o.castShadow=true;o.receiveShadow=!o.material.isMeshBasicMaterial
  }
 });
 interior.light08=light;
}
