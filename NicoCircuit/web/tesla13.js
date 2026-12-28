// Tesla 1.3: material/lighting pass on the licensed game meshes.
// Baked occlusion models local contact shadows; no ray tracing at runtime.
function bakeColors13(raw,offset,n){
 const rgb=new Uint8Array(n*3);
 for(let i=0;i<n;i++){const f=raw[offset+i];rgb.fill(f,i*3,i*3+3)}
 return new T.Uint8BufferAttribute(rgb,3,true);
}
function cabinSurface13(material,wheel){
 const leather=photoTexture06('leather-color.jpg',true,1,1,true);
 if(!leather)return;
 material.customProgramCacheKey=()=>wheel?'tesla13-steering-leather':'tesla13-cabin-leather';
 material.onBeforeCompile=shader=>{
  shader.uniforms.leather13={value:leather};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cabinP13; varying vec3 cabinN13;').replace('#include <begin_vertex>','#include <begin_vertex>\ncabinP13=position; cabinN13=normal;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 cabinP13; varying vec3 cabinN13; uniform sampler2D leather13;')
  .replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p13=cabinP13;
   vec3 weights13=pow(abs(normalize(cabinN13)),vec3(5.));weights13/=max(.001,weights13.x+weights13.y+weights13.z);
   vec3 tile13=p13*7.;
   float grain13=(texture2D(leather13,tile13.yz).r*weights13.x+texture2D(leather13,tile13.xz).r*weights13.y+texture2D(leather13,tile13.xy).r*weights13.z);
   float fabric13=clamp(.65+grain13*2.15,.66,1.30);
   diffuseColor.rgb*=fabric13;
   ${wheel?'':'float liner13=smoothstep(1.235,1.42,p13.y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.167,.147)*fabric13,liner13*.91);'}
  `)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   float grainHeight13=(grain13-.16)*.00046;
   vec3 qx13=dFdx(-vViewPosition),qy13=dFdy(-vViewPosition);
   vec3 rx13=cross(qy13,normal),ry13=cross(normal,qx13);
   float determinant13=dot(qx13,rx13);
   vec3 surfaceGradient13=sign(determinant13)*(dFdx(grainHeight13)*rx13+dFdy(grainHeight13)*ry13);
   normal=normalize(abs(determinant13)*normal-surfaceGradient13);
  `);
 };
 material.addEventListener('dispose',()=>leather.dispose());
}
function glass13(material,inside){
 if(!material.userData.teslaGlass13)return;
 const [opacity,rough,metal]=inside?[.065,.10,.08]:[material.userData.exteriorOpacity13,.16,.16];
 material.opacity=opacity;material.roughness=rough;material.metalness=metal;
 material.color.setHex(inside?0xa9bbc5:0x10191f);
}
function sourcePerspective13(aspect,source){
 return source?clamp(53-(aspect-1.6)*7,46,54):clamp(68-(aspect-1.6)*11,53,70);
}
function mirrorFace13(mesh){
 // The original Y side mirror uses overlapping bevels. Project its exact outline
 // onto the fitted reflective plane, avoiding intersecting chrome triangles.
 const a=mesh.geometry.attributes.position,side=mesh.name.endsWith('left')?-1:1,pts=[];
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);pts.push([x,y]);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const h=[];for(const p of pts){while(h.length>1&&cross(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}
 const lower=h.length;
 for(let i=pts.length-2;i>=0;i--){const p=pts[i];while(h.length>lower&&cross(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}h.pop();
 if(h.length<3)return;
 const pos=[],uv=[],idx=[],cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 for(let [x,y] of h){x=cx+(x-cx)*.96;y=cy+(y-cy)*.95;pos.push(x,y,side*.420*x-.989);uv.push((x-minX)/(maxX-minX),(y-minY)/(maxY-minY))}
 for(let i=1;i<h.length-1;i++)idx.push(0,i,i+1);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mesh.geometry.dispose();mesh.geometry=g;mesh.userData.mirrorFace13=true;
}
function wheelDetails13(group){
 // Small knurled rotary controls sit on the imported steering-wheel spokes.
 const black=new T.MeshStandardMaterial({color:0x1b1e20,metalness:.18,roughness:.69});
 const metal=new T.MeshStandardMaterial({color:0x44484a,metalness:.72,roughness:.34});
 for(const d of [-1,1]){
  const wheel=new T.Group();wheel.position.set(d*.093,.006,.058);group.add(wheel);
  const housing=new T.Mesh(new T.BoxGeometry(.033,.023,.009),black);wheel.add(housing);
  const knob=new T.Mesh(new T.CylinderGeometry(.010,.010,.018,24),metal);knob.rotation.z=Math.PI/2;knob.position.z=.006;wheel.add(knob);
  for(let i=0;i<16;i++){const a=i*Math.PI/8;const ridge=new T.Mesh(new T.BoxGeometry(.019,.0012,.0012),black);ridge.position.set(0,.01*Math.sin(a),.006+.01*Math.cos(a));ridge.rotation.x=a;wheel.add(ridge)}
 }
}
function dashVent13(root){
 // Thin continuous air outlet sampled on the original Y dash, with
 // a dark recessed finish instead of another large simplified block.
 const targets=root.children.filter(o=>o.isMesh&&o.name==='interior'&&!o.userData.wheel11);
 root.updateMatrixWorld(true);
 const ray=new T.Raycaster(),dir=new T.Vector3(0,0,-1),pos=[],valid=[],uv=[],idx=[],N=70;
 for(let j=0;j<3;j++)for(let i=0;i<=N;i++){
  const x=mix(-.758,.758,i/N),y=1.008+j*.009;ray.set(new T.Vector3(x,y,.10),dir);
  const h=ray.intersectObjects(targets,false).find(a=>a.point.z<-.40&&a.point.z>-1.28);
  pos.push(x,y,h?h.point.z+.006:-.80);valid.push(!!h);uv.push(i/N,j/2)
 }
 for(let j=0;j<2;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;if([a,b,c,d].every(k=>valid[k])&&Math.max(...[a,b,c,d].map(k=>pos[k*3+2]))-Math.min(...[a,b,c,d].map(k=>pos[k*3+2]))<.075)idx.push(a,b,d,a,d,c)}
 if(!idx.length)return;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({color:0x15191a,roughness:.46,metalness:.18,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 const vent=new T.Mesh(g,m);vent.userData.dashVent13=true;root.add(vent)
}
function roundedDisplayFrame13(w,h){
 const shape=new T.Shape(),r=.012,x=-w*.5,y=-h*.5;
 shape.moveTo(x+r,y);shape.lineTo(x+w-r,y);shape.quadraticCurveTo(x+w,y,x+w,y+r);shape.lineTo(x+w,y+h-r);shape.quadraticCurveTo(x+w,y+h,x+w-r,y+h);shape.lineTo(x+r,y+h);shape.quadraticCurveTo(x,y+h,x,y+h-r);shape.lineTo(x,y+r);shape.quadraticCurveTo(x,y,x+r,y);
 const geo=new T.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.003,bevelThickness:.003,curveSegments:5});
 const frame=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x141719,roughness:.43,metalness:.24}));frame.position.z=-.010;return frame
}
function rearOptics13(material){
 // The early Model S source groups front and rear lamps in one white material.
 // Tint the real rear triangles only; front headlamp geometry remains clear.
 material.customProgramCacheKey=()=> 'tesla-s-optics13';
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 opticsP13;').replace('#include <begin_vertex>','#include <begin_vertex>\nopticsP13=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 opticsP13;').replace('#include <color_fragment>',`#include <color_fragment>
   float rear13=smoothstep(1.40,1.58,opticsP13.z);
   float dark13=smoothstep(.82,.88,opticsP13.y);
   vec3 tint13=mix(vec3(.29,.012,.017),vec3(.11,.006,.009),dark13);
   diffuseColor.rgb=mix(diffuseColor.rgb,tint13,rear13);
  `)
 };
}
