// Blender-fitted body panels and lighting for the three CC BY Tesla meshes.
// The stock AO, cabin UVs, damage mesh identities and animated pivots stay intact.
function exteriorGeometry15(root,encoded){
 const bytes=pako11.inflate(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)));
 const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),parts=new Map();
 let pos=0;
 const read32=()=>{const v=data.getUint32(pos,true);pos+=4;return v};
 const read16=()=>{const v=data.getInt16(pos,true);pos+=2;return v};
 while(pos<bytes.length){
  const n=bytes[pos++],name=String.fromCharCode(...bytes.subarray(pos,pos+n));pos+=n;
  const nv=read32(),ni=read32();
  if(!ni){
   const g=root.children.find(o=>o.name===name)?.geometry;
   if(g?.attributes.position.count!==nv)throw Error('Surface 3D incompatible '+name);
   const p=g.attributes.position.array,a=g.attributes.normal.array;
   for(let i=0;i<3*nv;i++)a[i]=read16()/32760;
   for(let i=0;i<3*nv;i++)p[i]+=data.getInt8(pos++)/65536;
   g.computeBoundingSphere();
   continue
  }
  const g=new T.BufferGeometry(),p=new Float32Array(3*nv),a=new Float32Array(3*nv),idx=new Uint16Array(ni);
  for(let i=0;i<3*nv;i+=3){
   for(let j=0;j<3;j++)p[i+j]=read16()/12000;
   for(let j=0;j<3;j++)a[i+j]=read16()/32760
  }
  for(let i=0;i<ni;i++){idx[i]=data.getUint16(pos,true);pos+=2;if(idx[i]>=nv)throw Error('Index 3D invalide '+name)}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(a,3));
  g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();parts.set(name,g)
 }
 return parts
}
function showPlate15(root,y,z,angle,width,height){
 const {ctx:g,texture}=sheet(768,192);
 g.fillStyle='#11161c';g.fillRect(0,0,768,192);
 g.strokeStyle='#59616a';g.lineWidth=4;g.strokeRect(6,6,756,180);
 for(let i=0;i<3;i++){
  const x=55+32*i;g.fillStyle=['#7c180a','#eb431d','#ff7045'][i];
  g.beginPath();g.moveTo(x,135);g.lineTo(x+31,57);g.lineTo(x+55,57);g.lineTo(x+24,135);g.fill()
 }
 g.fillStyle='#edf1f3';g.font='italic 900 78px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillText('NICO CIRCUIT',451,100,518);texture.anisotropy=4;
 const mount=new T.Group();mount.position.set(0,y,z);mount.rotation.set(angle,z<0?Math.PI:0,0);root.add(mount);
 const base=new T.Mesh(new T.BoxGeometry(width,height,.018),new T.MeshStandardMaterial({color:0x101318,roughness:.43}));
 const face=new T.Mesh(new T.PlaneGeometry(width-.005,height-.005),new T.MeshStandardMaterial({map:texture,roughness:.43}));
 face.position.z=.0095;mount.add(base,face)
}
function modelSBrakes15(parts,mats,car){
 // Blender packs the rotor, lip and nuts together. Recess just the rotor
 // behind the spokes and darken its centre and swept steel face.
 const g=parts.get('bright'),p=g.attributes.position,c=new Float32Array(p.count*3).fill(1);
 for(let i=0;i<p.count;i++){
  if(p.getX(i)>.051)continue;
  const r=Math.hypot(p.getY(i),p.getZ(i));
  c.fill(r<.01?.045:r>.187?.11:.32,i*3,i*3+3);
  p.setX(i,p.getX(i)-.023)
 }
 g.setAttribute('color',new T.BufferAttribute(c,3));g.computeBoundingSphere();mats.bright.vertexColors=true;
 // A bevelled casting follows the outer arc of the 378 mm rotor.
 const shape=new T.Shape();
 shape.moveTo(.102,.132);shape.quadraticCurveTo(.12,.154,.096,.178);
 shape.quadraticCurveTo(0,.235,-.096,.178);shape.quadraticCurveTo(-.12,.154,-.102,.132);
 shape.lineTo(-.067,.111);shape.quadraticCurveTo(0,.145,.067,.111);shape.closePath();
 const cast=new T.ExtrudeGeometry(shape,{depth:.045,bevelThickness:.006,bevelSize:.005,bevelSegments:2,curveSegments:8});
 cast.rotateY(Math.PI/2);cast.rotateX(Math.PI/2);cast.translate(-.004,0,0);
 parts.set('caliper',cast);
 mats.caliper=new T.MeshStandardMaterial({color:/P85D/.test(car.name)?0xb9100b:0x44484e,metalness:.38,roughness:.31})
}
function fitExterior15(root,car,paint){
 const tag=car.mesh11,encoded=PHOTO06_ASSETS['exterior15-'+tag+'.mesh'];
 if(!encoded)return;
 const Y=tag==='model-y-2021',S=tag==='models',parts=exteriorGeometry15(root,encoded);
 const mesh=name=>root.children.find(o=>o.name===name);
 const material=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
 const mats={
  rubber:material(0x1e2023,0,.84),alloy:material(Y?0x51545a:S?0x999fa5:0x82858c,.78,.28),
  bright:material(0xb4bdc3,.84,.27),seal:material(0x101318,0,.43),duct:material(0x0d1117,.28,.45),
  drl:material(0xd0e3f0,.27,.15),edge:material(0xa6b7c8,.75,.22),projector:material(0x405672,.61,.13),
  stop:material(0x9b0a10,.27,.19),reverse:material(0xa4aeb5,.59,.22)
 };
 const add=(parent,key,d=1)=>{
  const o=new T.Mesh(parts.get(key),mats[key]);o.name='exterior15_'+key;o.scale.x=d;parent.add(o);return o
 };
 const wheels=root.userData.wheels11;
 if(S)modelSBrakes15(parts,mats,car);
 for(const {hub,spin,front} of wheels){
  const d=Math.sign(hub.position.x);
  // A baked steering angle on the early S made its tyres rotate off-axis.
  if(S){
   hub.position.set(d*.863,.3658,front?-1.60:1.379);
   // Calipers steer with the hub but never spin with the wheel.
   const caliper=add(hub,'caliper',d);
   if(!front){caliper.rotation.x=Math.PI;caliper.scale.y=.8}
  }
  for(const old of spin.children)old.visible=old.name==='wheels.4';
  for(const k of ['rubber','bright','alloy'])add(spin,k,d)
 }
 for(const k of ['duct','drl','projector','edge','stop','reverse']){
  if(parts.has(k))for(const d of [-1,1])add(root,k,d)
 }
 for(const o of root.children){
  if(o.material?.userData.paint11){o.material.roughness=.255;o.material.clearcoatRoughness=.145}
  if(o.material?.userData.teslaGlass13){
   o.material.envMapIntensity=.61;o.material.side=T.FrontSide;
  }
 }
 if(Y){
  const roof=mesh('panoramic_roof14');roof.geometry.dispose();roof.geometry=parts.get('roof');add(root,'seal');
  // Black trim of the pre-Juniper 2023 Y. Keep silver badges and separate
  // optical reflectors despite their shared source material.
  const metal=mesh('metal').material;metal.color.setHex(0x1a1c20);metal.metalness=.38;metal.roughness=.29;
  const chrome=mesh('chrome'),{position,color}=chrome.geometry.attributes;
  for(let i=0;i<position.count;i++){
   const x=Math.abs(position.getX(i)),z=position.getZ(i),y=position.getY(i);
   const scale=(x>.78&&y>.86&&Math.abs(z)<1.3)?.019:z< -1.60&&x>.32?.086:1;
   for(let k=3*i;k<3*i+3;k++)color.array[k]=Math.round(color.array[k]*scale)
  }
  const lens=mesh('glass_lights').material;
  lens.color.setHex(0x25303a);lens.opacity=.24;lens.roughness=.15;
  mesh('black2').material.color.setHex(0x36070b);
  mesh('chrome_rear_lights').material.color.setHex(0x970409);
  mesh('calipers').material.color.setHex(/Performance/.test(car.name)?0xa50d09:0x47494d);
  showPlate15(root,.785,2.312,-.20,.50,.131)
 }else if(S){
  // Return the outer ends of the cooling ducts into the bumper cavity.
  const liner=new T.PlaneGeometry(1,1,3,1),p=liner.attributes.position;
  const section=[[.83,-2.208],[.895,-2.166],[.929,-2.105],[.96,-2.017]];
  for(let i=0;i<p.count;i++){
   const [x,z]=section[i%4];p.setXYZ(i,x,i<4?.41:.183,z)
  }
  liner.computeVertexNormals();parts.set('liner',liner);mats.liner=mats.duct;
  for(const d of [-1,1])add(root,'liner',d);
  const black=mesh('davant').material;black.color.setHex(0x0e1013);black.roughness=.28;
  mesh('peke').material.color.setHex(0x353c43);
  const lens=mesh('Box001__0').material;
  lens.color.setHex(0x222c35);lens.roughness=.18;lens.metalness=.39;
  mesh('carrosseria').visible=false;
  showPlate15(root,.766,2.387,-.07,.46,.128);showPlate15(root,.415,-2.481,-.11,.452,.116)
 }else{
  // Two corners of the black backing protrude through the painted nose.
  const lining=mesh('JUST_BLACK.0').geometry,p=lining.attributes.position;
  for(let i=0;i<p.count;i++){
   if(p.getX(i)<-.25&&p.getZ(i)<-2.30&&p.getY(i)>.32)p.setZ(i,p.getZ(i)+.026)
  }
  lining.computeBoundingSphere();
  const lens=mesh('tembus_red.0').material;lens.opacity=.37;lens.roughness=.17;
  for(const name of ['platnomor.1','platnomor.2'])mesh(name).visible=false;
  showPlate15(root,.747,2.294,-.16,.5,.13)
 }
 const original=root.userData.update;
 root.userData.update=(steer,v,h,brake,ctrl)=>{
  original(steer,v,h,brake,ctrl);
  mats.stop.emissive.setHex(0xff1008);mats.stop.emissiveIntensity=brake>.05?2.45:ctrl?.lamp?.73:.13;
  mats.drl.emissive.setHex(0xdeefff);mats.drl.emissiveIntensity=ctrl?.lamp?2.1:.4;
  mats.projector.emissive.setHex(0xcbe4ff);mats.projector.emissiveIntensity=ctrl?.lamp?3:0
 };
 root.userData.update(0,0,0,0,null);
 root.userData.exterior15=true
}
