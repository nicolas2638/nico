// The two originals group fixed stalks (and the Y's steering column) with
// the moving rim. Weld only for connectivity. Keep the split shading normals,
// UVs, baked AO and source indices on the fixed pieces.
function fixColumn15(hub,spin){
 for(const obj of [...spin.children]){
  if(obj.userData.wheel11!==5)continue;
  const g=obj.geometry,p=g.attributes.position,idx=g.index.array;
  const groups=new Map(),parent=new Uint32Array(p.count);
  for(let i=0;i<p.count;i++){
   const k=p.getX(i)+','+p.getY(i)+','+p.getZ(i);
   if(!groups.has(k))groups.set(k,i);
   parent[i]=groups.get(k)
  }
  function find(i){
   while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}
   return i
  }
  for(let i=0;i<idx.length;i+=3){
   const a=find(idx[i]);
   parent[find(idx[i+1])]=a;parent[find(idx[i+2])]=a
  }
  // Only islands entirely behind the steering pivot belong to the column.
  const moving=new Set(),fixed=[],old=[];
  for(let i=0;i<p.count;i++)if(p.getZ(i)>=-.01)moving.add(find(i));
  for(let i=0;i<idx.length;i+=3){
   (moving.has(find(idx[i]))?old:fixed).push(idx[i],idx[i+1],idx[i+2])
  }
  if(!fixed.length){obj.visible=false;continue}
  idx.set(fixed);idx.set(old,fixed.length);g.setDrawRange(0,fixed.length);
  hub.add(obj);obj.userData.column15=true
 }
}

function fitCabin15(root){
 const {hub,spin}=root.userData.sourceSteer12;
 fixColumn15(hub,spin);
 addSteering15(spin,-Math.atan2(.29,.957))
}

function addSteering15(spin,tilt=0){
 const raw=pako11.inflate(Uint8Array.from(atob(PHOTO06_ASSETS['cabin15-wheel.mesh']),c=>c.charCodeAt(0)));
 const bytes=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
 const n=bytes.getUint16(0,true),position=new Float32Array(3*n),normal=new Int8Array(3*n),color=new Uint8Array(3*n);
 let offset=8;
 for(let i=0;i<n;i++,offset+=12){
  for(let j=0;j<3;j++){
   position[i*3+j]=bytes.getInt16(offset+2*j,true)/100000;
   normal[i*3+j]=bytes.getInt8(offset+6+j);
   color[i*3+j]=raw[offset+9+j]
  }
 }
 const attributes={
  position:new T.BufferAttribute(position,3),
  normal:new T.BufferAttribute(normal,3,true),
  color:new T.BufferAttribute(color,3,true)
 };
 const indices=new Uint16Array((raw.byteLength-offset)/2);
 for(let i=0;i<indices.length;i++)indices[i]=bytes.getUint16(offset+2*i,true);
 const finishes=[[.74,0,.37],[.51,.19,.41],[.36,.74,.66]];
 const counts=finishes.map((_,i)=>3*bytes.getUint16(2+i*2,true));
 if(counts.reduce((a,b)=>a+b,0)!==indices.length||indices.some(i=>i>=n))throw Error('Géométrie de direction invalide');
 // Share the vertex buffers but keep a single material per mesh, as required
 // by the game's shadow and disposal helpers.
 let start=0;
 finishes.forEach(([roughness,metalness,envMapIntensity],i)=>{
  const geometry=new T.BufferGeometry();
  for(const [name,attr] of Object.entries(attributes))geometry.setAttribute(name,attr);
  geometry.setIndex(new T.BufferAttribute(indices.subarray(start,start+counts[i]),1));
  start+=counts[i];
  const m=new T.MeshStandardMaterial({roughness,metalness,envMapIntensity,vertexColors:true});
  if(i===0)cabinSurface13(m,true);
  const mesh=new T.Mesh(geometry,m);
  mesh.rotation.x=tilt;mesh.name='steering15';mesh.userData.steering15=true;
  spin.add(mesh)
 });
}

// Cross sections in mm, from the driver's side of the dash towards the glass.
// The Y has a rounded centre stack, while the 3's fascia follows a shallow arc.
function sourceDash15(root,Y){
 const count=48,half=Y?.704:.753;
 const sections=Array.from({length:count+1},(_,i)=>{
  const x=half*(2*i/count-1);
  return {x,curve:Y?1-Math.exp(-((x/.196)**2)):(x/half)**2}
 });
 const interior=root.children.find(o=>o.name==='interior'&&!o.userData.wheel11);
 const light=interior?.material.userData.gi14Texture;
 if(light){
  // Sample the atlas on the existing cabin. Retain the time-of-day fade and
  // indirect lighting instead of applying a constant brightness to the wood.
  root.updateMatrixWorld(true);
  const ray=new T.Raycaster(),dir=new T.Vector3(0,0,-1);
  for(const s of sections){
   s.gi=[.928,.955,.985,1.004].map(y=>{
    ray.set(new T.Vector3(s.x,y,-.4),dir);
    return sampledGI14(ray.intersectObject(interior,false)[0])||[0,0]
   })
  }
 }
 function strip(name,profile,m,lit=false){
  const pos=[],uv=[],gi=[],indices=[],n=profile.length;
  sections.forEach(({x,curve,gi:atlas},i)=>{
   profile.forEach(([height,depth,sweep],j)=>{
    pos.push(x,height/1000,(depth-sweep*curve)/1000);
    uv.push(i/count,(height-920)/88);
    if(lit&&atlas)gi.push(...atlas[clamp(Math.round((height-928)/26),0,3)]);
    if(i&&j){
     const a=i*n+j;
     indices.push(a-n-1,a-1,a,a-n-1,a,a-n)
    }
   })
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  if(gi.length){g.setAttribute('giUV14',new T.Float32BufferAttribute(gi,2));indirectCabin14(m,light)}
  const mesh=new T.Mesh(g,m);mesh.name=name;mesh.receiveShadow=true;root.add(mesh);return mesh
 }
 const dark=new T.MeshStandardMaterial({color:0x101214,roughness:.72,side:T.DoubleSide});
 const graphite=new T.MeshStandardMaterial({color:0x35383b,roughness:.5,metalness:.27,envMapIntensity:.35,side:T.DoubleSide});
 const satin=new T.MeshStandardMaterial({color:0xb1b1aa,roughness:.42,metalness:.64,envMapIntensity:.51,side:T.DoubleSide});
 if(Y){
  const oak=photoMaterial06('wood',{color:0xb09273,repeatX:2.5,repeatY:.16,normal:.16,roughness:.82,env:.21});
  strip('Oak veneer',[[928,-434,51],[931,-433,51],[954,-443,49],[982,-458,46],[998,-471,42],[1001,-476,40],[1002,-481,39]],oak,true).userData.dashTrim12=true;
  strip('Satin rail',[[919,-465,54],[920,-441,51],[922,-434,51],[924,-432,51],[927,-432,51],[928,-434,51],[928,-438,51]],satin);
  strip('Air duct',[[1002,-479,39],[1002,-491,32],[1005,-497,30],[1025,-512,24],[1026,-497,30]],dark).userData.dashVent13=true;
  strip('Air guide',[[1009,-500,29],[1010,-493,30],[1012,-493,30],[1013,-503,29]],graphite);
  strip('Upper lip',[[1022,-518,30],[1022,-497,32],[1024,-493,34],[1027,-493,34],[1030,-497,34],[1032,-509,34],[1033,-541,34]],graphite);
 }else{
  // Preserve the textured ivory trim of the Model 3 and its original surround.
  strip('Air duct',[[844,-874,6],[847,-871,6],[869,-873,8],[873,-884,9]],dark).userData.dashVent13=true;
  strip('Air guide',[[854,-876,6],[855,-866,6],[857,-866,6],[858,-876,6]],graphite);
  strip('Upper lip',[[869,-875,8],[870,-860,9],[872,-857,9],[875,-858,9],[878,-867,9],[880,-897,12]],graphite);
  strip('Satin rail',[[785,-763,32],[788,-749,32],[790,-748,32],[793,-748,32],[795,-754,32]],satin)
 }
}
