// Real artist-authored source meshes, offline; quantised geometry + original PBR maps.
// Only the exact registered base model may use a mesh. Other models remain explicitly stylised.
function importedMaterial11(spec,car,paint,name,part){
 const base=new T.Color().setRGB(...spec.rgb);
 const options={color:base,metalness:clamp(spec.metal,0,1),roughness:clamp(spec.rough,.075,1),
  side:spec.double?T.DoubleSide:T.FrontSide,transparent:spec.alpha==='BLEND',opacity:spec.a,
  depthWrite:spec.alpha!=='BLEND',envMapIntensity:.85};
 if(spec.alpha==='MASK')options.alphaTest=spec.cut;
 if(spec.map)options.map=photoTexture06(spec.map,false,1,1,true);
 if(spec.mr){const t=photoTexture06(spec.mr,true,1,1,true);options.roughnessMap=t;options.metalnessMap=t}
 if(spec.normal){options.normalMap=photoTexture06(spec.normal,true,1,1,true);options.normalScale=new T.Vector2(.8,.8)}
 if(spec.emit){options.emissive=new T.Color().setRGB(...spec.emit);options.emissiveIntensity=.9}
 if(spec.em)options.emissiveMap=photoTexture06(spec.em,false,1,1,true);
 // The original Tesla Y/S assets have opaque placeholder glazing in the
 // archive. Render Y cabin through transparent, slightly tinted glass.
 if(car.mesh11==='model-y-2021'){
  if(name==='glass_body')Object.assign(options,{color:new T.Color('#10191f'),transparent:true,opacity:.79,depthWrite:false,metalness:.16,roughness:.16,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  if(name==='glass_lights'||name==='glass_front_lights')Object.assign(options,{color:new T.Color('#b5c5d2'),transparent:true,opacity:.39,depthWrite:false,metalness:.20,roughness:.12,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  if(name==='tires')Object.assign(options,{color:new T.Color('#222326'),roughness:.96,metalness:0});
  if(name==='interior')Object.assign(options,{color:new T.Color('#303337'),roughness:.75,metalness:0});
  if(name==='body')Object.assign(options,{side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  if(name==='chrome'||name==='chrome_dark')Object.assign(options,{side:T.FrontSide,roughness:.19,metalness:.76});
  if(name==='chrome_rear_lights'||name==='chrome_rear_2')Object.assign(options,{color:new T.Color('#821017'),metalness:.08,roughness:.25});
 }else if(car.mesh11==='models'){
  if(name==='vidre')Object.assign(options,{color:new T.Color('#14202b'),metalness:.13,roughness:.16});
  if(name==='Box001__0')Object.assign(options,{color:new T.Color('#8a949e'),metalness:.13,roughness:.26});
  if(name==='goma_roda')Object.assign(options,{color:new T.Color('#1a1b1e'),metalness:0,roughness:.94});
 }else if(car.mesh11==='model3'){
  if(name.startsWith('glass.'))Object.assign(options,{color:new T.Color('#10191f'),opacity:name==='glass.1'?.88:.70,transparent:true,depthWrite:false,metalness:.16,roughness:.16});
  if(name==='LCDs.0')Object.assign(options,{roughness:.68,metalness:0});
  if(/Putih|Seat_Leather_white/.test(name))Object.assign(options,{color:new T.Color('#d7d3c9'),roughness:.82,metalness:0});
 }
 // The source Supra glTF exported its glass and tyres as neutral defaults.
 // Restore a game-ready transparent windshield and physically plausible interior.
 if(car.mesh11==='supra'){
  if(name==='vitre'){Object.assign(options,{color:new T.Color('#253544'),transparent:true,opacity:.86,depthWrite:false,metalness:.17,roughness:.10})}
  else if(name==='headlight_protection'){Object.assign(options,{color:new T.Color('#96acbb'),transparent:true,opacity:.38,depthWrite:false,metalness:.15,roughness:.12})}
  else if(name==='carbon'||name==='tire'){Object.assign(options,{color:new T.Color(name==='tire'?'#17181b':'#1f2226'),metalness:.06,roughness:name==='tire'?.93:.49})}
  else if(name==='rear_light_red'){Object.assign(options,{color:new T.Color('#a31c1f'),metalness:.26,roughness:.24})}
  else if(name==='front_headlight'){Object.assign(options,{color:new T.Color('#a7b9cc'),metalness:.7,roughness:.16})}
 }
 
 let m;
 if(spec.paint){
  options.color=new T.Color(paint);options.roughness=.24;options.metalness=.56;options.envMapIntensity=1.05;
  const tesla=!!car.sourceBase12;
  if(tesla){options.roughness=.30;options.metalness=.24;options.envMapIntensity=.88}
  m=new T.MeshPhysicalMaterial({...options,clearcoat:tesla?.75:1,clearcoatRoughness:tesla?.20:.14});
  m.userData.paint11=true;
  if(car.film==='skyline'){
   m.customProgramCacheKey=()=> 'r34-movie-stripes11';
   m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFilm11;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFilm11=position;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFilm11;').replace('#include <color_fragment>',`#include <color_fragment>
     float ax=abs(vFilm11.x); float y=vFilm11.y;float z=vFilm11.z;
     float longitudinal=step(.085,ax)*(1.-step(.205,ax))*step(.63,y);
     float side=step(.70,ax)*step(.40,y)*(1.-step(.69,y))*step(-1.22,z)*(1.-step(1.81,z));
     float sideLine=step(.0,y-(.49+.049*z))*(1.-step(.048,y-(.49+.049*z)))*side;
     float sideWide=step(.0,y-(.40+.055*z))*(1.-step(.09,y-(.40+.055*z)))*side;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.066,.36),max(longitudinal,max(sideLine,sideWide)));
    `)
   }
  }else if(car.mesh11==='supra'&&car.name.includes('Brian (F1)')||car.mesh11==='rx7'&&car.name.includes('Han (livrée inspirée)')){
   const han=car.mesh11==='rx7';
   m.customProgramCacheKey=()=>han?'rx7-han-livery11':'supra-brian-livery11';
   m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFilm11;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFilm11=position;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFilm11;').replace('#include <color_fragment>',han?`#include <color_fragment>
     float hood=step(vFilm11.z,-.55)*step(abs(vFilm11.x),.65)*step(.70,vFilm11.y);
     float roof=step(.99,vFilm11.y)*step(abs(vFilm11.x),.68);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014,.017,.020),max(hood,roof));
    `:`#include <color_fragment>
     float x=abs(vFilm11.x);float z=vFilm11.z;float y=vFilm11.y;
     float side=step(.70,x)*step(-1.28,z)*(1.-step(1.72,z))*step(.34,y)*(1.-step(.69,y));
     float lower=step(.0,y-(.38+.08*z))*(1.-step(.10,y-(.38+.08*z)))*side;
     float upper=step(.0,y-(.54+.04*z))*(1.-step(.055,y-(.54+.04*z)))*side;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.48,.06),max(lower,upper));
    `)
   }
  }
 }else{
  m=new T.MeshStandardMaterial(options);
  if(car.mesh11==='model-y-2021'&&name==='interior')cabinSurface13(m,part===5);
  if(car.mesh11==='model3'&&(/Seat_Leather|movsteer|dvorright|Carpet|Putih/.test(name)))cabinSurface13(m,true);
  if(car.mesh11==='models'&&name==='Box001__0')rearOptics13(m);
  if(car.sourceCabin12&&part===5){m.roughness=Math.max(.56,m.roughness);m.envMapIntensity=.4}

  // Source glTF materials are preserved, with extra clearcoat only on the chosen paint.
  if(car.mesh11==='charger'){m.envMapIntensity=1.05;m.roughness=Math.min(m.roughness,.9);m.userData.paint11=true}
 }
 if((car.mesh11==='model-y-2021'&&name==='glass_body')||(car.mesh11==='model3'&&name.startsWith('glass.'))){m.userData.teslaGlass13=true;m.userData.exteriorOpacity13=m.opacity}
 m.name='car11';return m
}
function importCar11(car,paint){
 const tag=car.mesh11,meta=carMeshData11[tag],encoded=PHOTO06_ASSETS['car11-'+tag+'.mesh'];
 if(!meta||!encoded)return null;
 const x=atob(encoded),packed=new Uint8Array(x.length);for(let i=0;i<x.length;i++)packed[i]=x.charCodeAt(i);
 const raw=pako11.inflate(packed);
 const flip=['challenge','lykan'].includes(tag)?-1:1;
 const root=new T.Group(),hubs=new Map(),paintBodies=[],materials=[],head=[],tail=[];
 for(const [id,p] of Object.entries(meta.hubs)){
  const hub=new T.Group(),spin=new T.Group();hub.position.set(p[0]*flip,p[1],p[2]*flip);hub.add(spin);root.add(hub);hubs.set(+id,{hub,spin,r:p[3],front:+id!==5&&p[2]*flip<0})
 }
 const vx=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
 const aoAsset=PHOTO06_ASSETS['ao13-'+tag+'.mesh'];
 const ao=aoAsset?pako11.inflate(Uint8Array.from(atob(aoAsset),c=>c.charCodeAt(0))):null;let aoOffset=0;
 if(ao&&ao.length!==meta.parts.reduce((n,p)=>n+p.nv,0))throw Error('Occlusion 3D invalide');
 for(const entry of meta.parts){
  const {nv,ni,off,mat,wheel}=entry;
  if(nv<3||ni<3||ni%3||off<0||off+nv*16+ni*4>raw.byteLength)throw new Error('Modèle 3D endommagé : '+tag);
  const position=new Float32Array(nv*3),normal=new Float32Array(nv*3),uv=new Float32Array(nv*2),idx=new Uint32Array(ni);
  const pivot=wheel?hubs.get(wheel)?.hub.position:null;
  for(let i=0;i<nv;i++){
   const k=off+i*16;
   for(let j=0;j<3;j++){const f=j===1?1:flip;position[i*3+j]=f*vx.getInt16(k+2*j,true)/4096-(pivot?pivot.getComponent(j):0);normal[i*3+j]=f*vx.getInt16(k+6+2*j,true)/32760}
   uv[i*2]=vx.getInt16(k+12,true)/4096;uv[i*2+1]=vx.getInt16(k+14,true)/4096
  }
  for(let i=0;i<ni;i++){idx[i]=vx.getUint32(off+nv*16+i*4,true);if(idx[i]>=nv)throw new Error('Index 3D invalide')}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(position,3));g.setAttribute('normal',new T.BufferAttribute(normal,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();
  const spec=meta.materials[mat],m=importedMaterial11(spec,car,paint,mat,wheel);
  if(ao){g.setAttribute('color',bakeColors13(ao,aoOffset,nv));m.vertexColors=!spec.paint;aoOffset+=nv}
  if(tag==='model-y-2021'&&mat==='interior'&&wheel===0&&PHOTO06_ASSETS['gi14-y-uv.mesh']){g=selectGeometryGI14(g,PHOTO06_ASSETS['gi14-y-uv.mesh']);m.vertexColors=false;indirectCabin14(m)}
  if(tag==='model-y-2021'&&mat==='glass_body'){const roof=splitRoof14(g,m);if(roof){root.add(roof.original,roof.skin)}}
  const mesh=new T.Mesh(g,m);mesh.name=mat;mesh.userData.car11part=mat;mesh.userData.wheel11=wheel;materials.push(m);
  if(wheel&&hubs.has(wheel))hubs.get(wheel).spin.add(mesh);else root.add(mesh);
  if(!wheel&&m.userData.paint11)paintBodies.push(mesh);
  if(/rear_light_red|emissivered|taillightinside|phare_ar|chrome_rear_lights|left_rear_light|right_rear_light|breaklight/i.test(mat))tail.push(m);
  else if(/front_headlight|emissive01|glass_front_lights|left_front_light|right_front_light/i.test(mat))head.push(m)
 }
 // Original source units vary: the game shadow must use the car dimensions in meters.
 shadow(root,car.size[1],car.size[0]);
 root.userData.asset11=tag;root.userData.film10=car.film;root.userData.sourceTriangles11=meta.sourceTris;root.userData.triangles11=meta.triangles;
 root.userData.damageBodies07=paintBodies;root.userData.wheels11=[...hubs.entries()].filter(([id])=>id!==5).map(([,h])=>h);root.userData.sourceSteer12=hubs.get(5)||null;
 if(tag==='mustang'||car.sourceCabin12){const lamp=new T.PointLight(0xfff5e1,car.sourceCabin12?1.5:1.3,2,1.8);lamp.position.set(-.2,car.size[2]*.86,.05);lamp.visible=false;root.add(lamp);root.userData.sourceCabinLight11=lamp}
 if(car.sourceCabin12&&root.userData.sourceSteer12)fitCabin15(root,car);
 
 root.userData.update=(steer,v,h,brake,ctrl)=>{
  for(const [id,k] of hubs){if(id===5){k.spin.quaternion.setFromAxisAngle(new T.Vector3(0,.29,.957).normalize(),-steer*1.78);continue}if(k.front)k.hub.rotation.y=-steer*.36;k.spin.rotation.x-=v*h/Math.max(.15,k.r)}
  for(const m of tail){m.emissive.setHex(brake>.05?0xd12618:ctrl?.lamp?0x4b0503:0);m.emissiveIntensity=brake>.05?.7:.3}
  for(const m of head){m.emissive.setHex(ctrl?.lamp?0xeaf5ff:0);m.emissiveIntensity=ctrl?.lamp?1.35:0}
 };
 if(car.sourceBase12)fitExterior15(root,car,paint);
 if(car.mesh11==='model-y-2021')refitTesla19(root,car);
 return root
}
