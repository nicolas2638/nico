// Original Blender coachwork for the 1970 Charger and R34. Both share the
// 15-series binary reader. The silver striped car has its own paint layer.
function buildHero17(car,paint){
 const sky=car.mesh11==='skyline';
 if(!sky&&car.mesh11!=='charger')return null;
 const tag=sky?'skyline17':'charger17';
 if(typeof PHOTO06_ASSETS==='undefined'||!PHOTO06_ASSETS[tag+'.mesh'])return null;
 const striped=car.film==='skyline';
 const color=car.film==='charger'?'#161819':striped?'#c2c7d0':car.filmPaint||paint;
 let reverse;
 const root=buildCoach15(car,color,tag,{
  materials:{
   paint:[color,sky?.22:.203,sky?.49:.27],
   glass:[0x1c2732,.107,.166,.64],tint:[0x16212b,.136,.17,.73],
   heater:[0x483a31,.68,.28],blue:[0x164697,.208,.47],
   alloy:[sky?0x8c949e:0xa6acb2,.26,.71],chrome:[0xd9dde2,.183,.84],
   optic:[sky?0x29323a:0x506073,.14,.53],head:[sky?0x8e9ba8:0xb9c6d1,.15,.57],running:[sky?0x8e9eac:0xb17638,.19,.3],
   left:[0xbd651c,.205,.28],right:[0xbd651c,.205,.28],reverseLens:[0xb2b8c2,.17,.53],
   ruby:[0x600614,.19,.2],tail:[0xbe0912,.179,.29],valve:[0xc2150d,.31,.54],
   carbon:[0x24262c,.365,.424],tyre:[0x1e1f20,.886,.024],rubber:[0x141619,.69,.01]
  },
  wheel(side,front){
   const hub=new T.Group(),spin=new T.Group();
   spin.scale.x=side;hub.add(spin);
   // Spinner and disc share the wheel pivot. The cast caliper only steers.
   const rotor=sky?.173:.137;
   const body=new T.Shape();
   body.moveTo(-.076,rotor-.057);
   body.quadraticCurveTo(-.1,rotor-.016,-.062,rotor+.01);
   body.quadraticCurveTo(0,rotor+.033,.062,rotor+.01);
   body.quadraticCurveTo(.1,rotor-.016,.076,rotor-.057);
   body.quadraticCurveTo(0,rotor-.028,-.076,rotor-.057);
   const shape=new T.ExtrudeGeometry(body,{depth:.043,bevelSegments:2,bevelThickness:.004,bevelSize:.004,curveSegments:6});
   shape.rotateY(Math.PI/2);shape.rotateX(Math.PI/2);
   const mat=new T.MeshStandardMaterial({color:sky?0xb39252:0x41444a,metalness:.435,roughness:.36});
   const caliper=new T.Mesh(shape,mat);caliper.name=tag+'_caliper';caliper.scale.x=side;
   if(!front){caliper.scale.y=.847;caliper.rotation.x=Math.PI}
   hub.add(caliper);
   return {hub,spin,front}
  },
  trim(body){
   const blue=body.getObjectByName('blue');
   if(blue&&!striped)blue.visible=false;
   reverse=body.getObjectByName('reverseLens').material;
   insignia17(body,sky)
  }
 });
 if(!root)return null;
 const update=root.userData.update;
 if(sky)root.userData.photoRef19='Nissan Heritage R34 1999 - reference optique, version cinéma préservée';
 root.userData.visual17=sky?[4.66,1.79,1.37]:[5.29,1.96,1.356];
 Object.assign(root.userData,{asset11:car.mesh11,film10:car.film,hero17:tag});
 root.userData.update=(steer,v,h,brake,ctrl)=>{
  update(steer,v,h,brake,ctrl);
  reverse.emissive.setHex(ctrl?.gear==='R'?0xe6e9f1:0)
 };
 return root
}

// Local letterpress on the plate and small fender badges. No bitmaps or
// geometry are retrieved at run time.
function insignia17(parent,sky){
 function badge(text,w,h,x,y,z,offset=0,plate=false){
  const {ctx:g,texture}=sheet(512,184);texture.anisotropy=4;
  if(plate){
   g.fillStyle='#0c1016';g.fillRect(0,0,512,184);
   g.lineWidth=7;g.strokeStyle='#6b7480';g.strokeRect(4,4,504,176)
  }
  g.textAlign='center';g.textBaseline='middle';
  g.font=(plate?'bold 106px':'italic bold 142px')+' Arial';
  g.fillStyle='#e7e9ef';
  if(text==='GT-R'){
   g.fillText('GT',165,98,248);
   g.fillStyle='#df1726';g.fillText('R',370,98,149)
  }else g.fillText(text,256,98,474)
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),
   new T.MeshStandardMaterial({map:texture,alphaTest:.45,roughness:.438,metalness:.229}));
  mesh.name='badge17-'+text;mesh.position.set(x,y,z);
  mesh.rotation.y=(z<0?Math.PI:0)+offset;
  parent.add(mesh)
 }
 if(sky){
  badge('SKYLINE',.351,.145,0,.37,2.268,0,true);
  badge('GT-R',.093,.045,.244,.801,2.227,.1);
  badge('GT-R',.082,.041,-.204,.594,-2.253,.034)
 }else{
  badge('CHARGER',.333,.145,0,.323,2.636,0,true);
  badge('R/T',.094,.042,.334,.62,-2.584,.019);
  badge('R/T',.097,.045,.072,.69,2.552,.01)
 }
}
