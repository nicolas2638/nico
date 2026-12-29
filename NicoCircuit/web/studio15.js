// Curved photographic sweep. The HDRI still supplies the reflections. Baking the
// broad softbox falloff into vertex colours avoids another full-screen pass.
function cyclorama15(scene){
 const vertices=[],colors=[],indices=[],uv=[];
 const sections=[];
 for(let z=12;z> -4;z-=.4)sections.push([z,0]);
 for(let i=0;i<=24;i++)sections.push([-4-3*Math.sin(A*i/24),3-3*Math.cos(A*i/24)]);
 for(let y=3.5;y<12;y+=.5)sections.push([-7,y]);
 const n=sections.length;
 for(let i=0;i<=96;i++){
  const x=(i-48)*.4;
  for(let j=0;j<n;j++){
   const [z,y]=sections[j];
   vertices.push(x,y,z);uv.push(x*.21,(y-z)*.21);
   const wash=Math.exp(-((x+.4)**2/33+(y-1.6)**2/8+(z+6)**2/27));
   const pool=Math.exp(-((x-.3)**2/18+z*z/13));
   const gain=.07+.59*wash+.49*pool;
   colors.push(gain*.69,gain*.78,gain*.87);
   const a=i*n+j;
   if(i&&j)indices.push(a-n-1,a-1,a,a-n-1,a,a-n)
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,data,size] of [['position',vertices,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,size));
 g.setIndex(indices);g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,envMapIntensity:.22,
  normalMap:photoTexture06('asphalt-normal.jpg',true),normalScale:new T.Vector2(.055,.055)});
 const floor=quadMesh(scene,g,mat);
 floor.receiveShadow=true;floor.visible=false;
 return floor
}
function studioShadows15(root,car){
 const shadow=root.children.find(m=>m.isMesh&&m.geometry.type==='PlaneGeometry'&&m.rotation.x===-A);
 if(!shadow)return;
 const {ctx:g,texture}=sheet(256,512);
 const [length,span]=root.userData.visual17||car.size;
 g.translate(128,256);g.scale(256/(1.72*span),512/(1.52*length));
 // Densest under the sills and at each actual tyre contact patch.
 function oval(x,z,w,h,alpha){
  g.save();g.translate(x,z);g.scale(w,h);
  const c=g.createRadialGradient(0,0,0,0,0,1);
  c.addColorStop(0,'rgba(2,5,8,'+alpha+')');c.addColorStop(.47,'rgba(3,6,9,'+alpha*.83+')');c.addColorStop(1,'rgba(5,9,14,0)');
  g.fillStyle=c;g.fillRect(-1,-1,2,2);g.restore()
 }
 for(let i=-3;i<=3;i++)oval(0,length*i*.112,span*.735,length*.317,.72);
 for(const {hub} of root.userData.wheels11){
  const {x,z}=hub.position;oval(x,z,.37,.53,.85);oval(x,z,.19,.26,1)
 }
 shadow.material.map.dispose();shadow.material.map=texture;
 shadow.material.depthWrite=false;shadow.position.y=.006
}
function focusStudio15(active){
 room.inspect=active;room.pitch=.12;room.zoom=1;
 $('home').classList.toggle('inspect15',active);
 $('showroom').textContent=active?'Retour au garage':'Vue rapprochée';
 $('dragHint').textContent=active?'Glisser pour tourner et incliner':'↔   Fais tourner la voiture';
 setRoomCamera()
}
