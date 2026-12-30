// BYD Dolphin 2023 EU. One Blender body and a linked wheel, in metres.
// The compressed file has a length-prefixed JSON header, then each part's
// interleaved positions/normals (signed 16-bit) and triangle indices (unsigned).
function buildDolphin15(car,paint){
 const root=buildCoach15(car,paint,'dolphin15',{
  wheel(side,front,radius){
   const hub=new T.Group(),spin=new T.Group();
   spin.scale.x=side;hub.add(spin);tireSide09(spin,1,.101,radius,car.brand);
   return {hub,spin,front}
  },
  materials:{paint:[paint,.32,.23]},
  trim:letterDolphin15
 });
 refitDolphin19(root);return root
}

// The body, glazing and lamps use the same material names on both Blender
// models. Wheels may be part of the asset or built around individual hubs.
function buildCoach15(car,paint,tag,style){
 const data=PHOTO06_ASSETS[tag+'.mesh'];
 if(!data)return null;
 const raw=pako11.inflate(Uint8Array.from(atob(data),c=>c.charCodeAt(0)));
 const bytes=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
 let offset=4+bytes.getUint32(0,true);
 const meta=JSON.parse(new TextDecoder().decode(raw.subarray(4,offset)));
 const root=new T.Group(),wheels=[],bodies=[],materials={};
 root.name=car.key;
 const finish={
  // sRGB, roughness, metallic, optional glass opacity
  paint:[paint,.285,.32],black:[0x11151c,.24,.31],graphite:[0x343d48,.31,.55],
  chrome:[0xd8e3f0,.21,.76],mirror:[0xbfccdc,.1,.98],roof:[0x0d1520,.14,.27],
  glass:[0x13202b,.119,.13,.61],tint:[0x111d29,.145,.2,.79],
  seat:[0x242b35,.81,0],leather:[0x535f68,.66,0],
  joint:[0x111419,.63,0],well:[0x090b0e,.98,0],rubber:[0x23252a,.71,0],
  tyre:[0x1d1e20,.91,0],silver:[0xeaf0f4,.22,.69],rim:[0x181b20,.27,.54],disc:[0x56595d,.47,.68],
  optic:[0x39536b,.12,.75],running:[0xd1edff,.19,.3],head:[0xb8cdda,.14,.55],
  left:[0x8e7e6a,.26,.4],right:[0x8e7e6a,.26,.4],
  ruby:[0x630512,.22,.24],tail:[0xea172c,.2,.26],brake:[0x9d1122,.18,.22],...style.materials
 };
 function finishFor(name){
  if(materials[name])return materials[name];
  const [color,roughness,metalness,opacity=1]=finish[name];
  const options={color,roughness,metalness,opacity,transparent:opacity<1,depthWrite:opacity===1,
   side:T.DoubleSide,envMapIntensity:opacity<1?.69:.91};
  const m=name==='paint'?new T.MeshPhysicalMaterial({...options,clearcoat:.87,clearcoatRoughness:.18}):new T.MeshStandardMaterial(options);
  m.name=tag+'-'+name;
  if(name==='paint')m.userData.paint11=true;
  return materials[name]=m
 }
 for(const z of meta.axles)for(const side of [-1,1]){
  const wheel=style.wheel(side,z<0,meta.radius);
  wheel.r=meta.radius;
  wheel.hub.position.set(side*meta.track,meta.radius,z);
  root.add(wheel.hub);wheels.push(wheel)
 }
 for(const [name,wheel,count,length] of meta.parts){
  const pos=new Float32Array(count*3),norm=new Float32Array(count*3),idx=new Uint16Array(length);
  for(let i=0;i<count;i++,offset+=12)for(let k=0;k<3;k++){
   pos[i*3+k]=bytes.getInt16(offset+2*k,true)/12288;
   norm[i*3+k]=bytes.getInt16(offset+6+2*k,true)/32760
  }
  for(let i=0;i<length;i++,offset+=2)idx[i]=bytes.getUint16(offset,true);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(pos,3));
  g.setAttribute('normal',new T.BufferAttribute(norm,3));g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();
  for(const parent of wheel?wheels.map(k=>k.spin):[root]){
   const mesh=new T.Mesh(g,finishFor(name));
   mesh.name=name;parent.add(mesh);
   // Keep trim and optics attached when damageVisual07 bends the bumper.
   if(!wheel&&g.boundingSphere.center.z-g.boundingSphere.radius< -1.3)bodies.push(mesh)
  }
 }
 if(offset!==raw.byteLength)throw new Error('Données 3D invalides · '+car.key);
 style.trim(root);
 let triangles=0;
 root.traverse(m=>{if(m.isMesh)triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3});
 shadow(root,car.size[1],car.size[0]);
 Object.assign(root.userData,{[tag]:true,triangles11:triangles,damageBodies07:bodies,wheels11:wheels});
 root.userData.update=(steer,v,h,brake,ctrl)=>{
  for(const k of wheels){
   if(k.front)k.hub.rotation.y=-steer*.36;
   k.spin.rotation.x-=v*h/k.r
  }
  const lamp=ctrl?.lamp||0,stop=brake>.05;
  function illuminate(name,color,level){
   const m=materials[name];m.emissive.setHex(color);m.emissiveIntensity=level
  }
  illuminate('head',0xe8f7ff,lamp===2?3:lamp?1.52:0);
  illuminate('running',0xd6f4ff,ctrl?.on===false?0:.78);
  illuminate('tail',0xff0810,stop?1.69:lamp?.89:.39);
  illuminate('brake',0xff0a09,stop?2.16:0);
  for(const side of [-1,1])illuminate(side<0?'left':'right',0xff6800,ctrl?.pulse&&(ctrl.ind===2||ctrl.ind===side)?2.4:0)
 };
 root.userData.update(0,0,0,0);
 return root
}

function letterDolphin15(root){
 function lettering(text,width,height,x,y,z,plate=false){
  const {ctx,texture}=sheet(1024,180);texture.anisotropy=photo06.anisotropy||4;
  if(plate){ctx.fillStyle='#101319';ctx.fillRect(0,0,1024,180)}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=plate?'#e1e6ec':'#d7e1ed';
  ctx.font=plate?'bold 84px Arial':'bold 146px Arial';
  ctx.fillText(text,512,95,940);
  const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshStandardMaterial({
   map:texture,roughness:.43,metalness:.2,alphaTest:.3
  }));
  mesh.position.set(x,y,z);if(z<0)mesh.rotation.y=Math.PI;root.add(mesh)
 }
 lettering('BYD  DOLPHIN',.519,.119,0,.485,-2.146,true);
 lettering('BYD  DOLPHIN',.519,.119,0,.437,2.156,true);
 lettering('BUILD YOUR DREAMS',.571,.036,0,1.008,2.117);
 lettering('D O L P H I N',.219,.036,.392,.778,2.082);
}
