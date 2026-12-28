// Driver camera is placed inside the licensed source geometry.
// The live display and the controls below are offline simulations, not vehicle software.
function sourceEye12(car){
 if(car.mesh11==='model-y-2021')return [-.356,1.265,.46];
 if(car.mesh11==='model3')return [-.419,1.145,.17];
 return [-.40,car.size[2]*.77,.48]
}
function addWheelBadge12(group){
 const s=sheet(256,256),g=s.ctx;
 g.clearRect(0,0,256,256);g.fillStyle='#b9c9d2';
 // Small brushed-metal T emblem in the center of the original wheel.
 g.beginPath();g.moveTo(44,78);g.quadraticCurveTo(128,49,212,78);g.lineTo(204,93);g.quadraticCurveTo(128,71,52,93);g.closePath();g.fill();
 g.beginPath();g.moveTo(86,102);g.lineTo(128,92);g.lineTo(170,102);g.lineTo(142,111);g.lineTo(128,190);g.lineTo(114,111);g.closePath();g.fill();
 const plaque=panel(group,0,-.013,.067,.064,.064,s.texture);plaque.material.depthWrite=false;
}
function sourceMirrors12(root,tex){
 const mirrors=[];
 root.traverse(o=>{
  if(!o.isMesh||!o.name.startsWith('mirror12_'))return;
  const d=o.name.endsWith('left')?-1:o.name.endsWith('right')?1:0;
  if(root.userData.asset11==='model-y-2021'&&d!==0)mirrorFace13(o);
  const uv=o.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const u=uv.getX(i),v=uv.getY(i);
   uv.setXY(i,d===0?.12+.76*u:(d<0?.02:.50)+.48*u,.12+.76*v)
  }
  uv.needsUpdate=true;o.material.dispose();o.material=new T.MeshBasicMaterial({color:0x343b43,toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  o.userData.sourceMirrorTexture12=tex;mirrors.push(o);
 });
 return mirrors
}
function dashTrim12(root){
 // Sample the original dashboard geometry with short rays. The trim
 // follows its actual contour instead of appearing as an unrelated box.
 const targets=[];root.traverse(o=>{if(o.isMesh&&o.name==='interior'&&!o.userData.wheel11)targets.push(o)});
 if(!targets.length)return;
 root.updateMatrixWorld(true);
 const cols=32,rows=4,pts=[],uv=[],giUV=[],good=[],idx=[],ray=new T.Raycaster(),dir=new T.Vector3(0,0,-1);
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const x=mix(-.83,.83,i/cols),y=mix(.926,1.005,j/rows);
  ray.set(new T.Vector3(x,y,.10),dir);const h=ray.intersectObjects(targets,false).find(a=>a.point.z<-.391&&a.point.z>-1.28);
  good.push(!!h);pts.push(x,y,h?h.point.z+.005:-.65);uv.push(i/cols*3.1,j/rows*.28);giUV.push(...(sampledGI14(h)||[0,0]));
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;
  if([a,b,c,d].every(k=>good[k])&&Math.max(...[a,b,c,d].map(k=>pts[k*3+2]))-Math.min(...[a,b,c,d].map(k=>pts[k*3+2]))<.12)idx.push(a,b,d,a,d,c)
 }
 if(!idx.length)return;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 const m=photoMaterial06('wood',{color:0x95816c,repeatX:1,repeatY:1,normal:.24,roughness:.66,env:.25});m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;
 const shared=targets[0]?.material?.userData?.gi14Texture;if(shared){geo.setAttribute('giUV14',new T.Float32BufferAttribute(giUV,2));indirectCabin14(m,shared)}
 const trim=new T.Mesh(geo,m);root.add(trim);trim.userData.dashTrim12=true;
}
function attachSourceScreen12(root,car,track,paint,kit){
 const art=cockpitDisplay23(car,track,paint);
 if(car.mesh11==='model3')root.traverse(o=>{if(o.name==='LCDs.0')o.visible=false});
 const Y=car.mesh11==='model-y-2021';
 const cfg=Y?[0,1.125,-.53,.355,.225]:[0,.86,-.57,.352,.222];
 const [x,y,z,w,h]=cfg;
 const holder=new T.Group();holder.position.set(x,y,z);holder.rotation.x=-.11;root.add(holder);
 const frame=roundedDisplayFrame13(w+.018,h+.018);
 holder.add(frame);const screen=panel(holder,0,0,.014,w,h,art.texture);
 screen.material.transparent=false;screen.material.depthWrite=true;screen.material.toneMapped=false;
 let feed=null;
 if(kit?.parkingTexture){
  feed=panel(holder,w*.11,h*.07,.016,w*.71,h*.57,kit.parkingTexture);
  feed.material.transparent=false;feed.material.toneMapped=false;feed.visible=false
 }
 const mirrors=kit?.mirrorTexture?sourceMirrors12(root,kit.mirrorTexture):[];
 if(Y){dashTrim12(root);dashVent13(root)}

 holder.visible=false;root.userData.sourceScreen12={holder,screen,art,feed,mirrors,last:-1};return root.userData.sourceScreen12
}
function updateSourceScreen12(root,sim,visible){
 const d=root.userData.sourceScreen12;if(!d)return;d.holder.visible=visible;
 if(d.glassView!==visible){d.glassView=visible;root.traverse(o=>{if(o.isMesh&&o.material?.userData.teslaGlass13)glass13(o.material,visible);if(o.isMesh&&o.material?.userData.roof14){o.material.transparent=visible;o.material.opacity=visible?.10:1;o.material.depthWrite=!visible;o.material.needsUpdate=true}})}
 if(d.feed)d.feed.visible=!!(visible&&sim.control.tablet===5&&sim.control.cam);
 for(const mirror of d.mirrors){
  const show=!!(visible&&sim.control.mirror);
  const desired=show?mirror.userData.sourceMirrorTexture12:null;
  if(mirror.material.map!==desired){mirror.material.map=desired;mirror.material.color.setHex(show?0xe9f2f9:0x343b43);mirror.material.needsUpdate=true}
 }
 if(visible&&(d.last<0||sim.control.elapsed-d.last>.06)){d.last=sim.control.elapsed;d.art.render(sim)}
}
function sourceScreenHit12(x,y){
 const d=player?.userData.sourceScreen12;if(!d||!d.holder.visible)return null;
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x,y),camera);
 const h=ray.intersectObject(d.screen,false)[0];return h?.uv?{key:d.art.command(h.uv,sim.control),uv:h.uv}:null
}
