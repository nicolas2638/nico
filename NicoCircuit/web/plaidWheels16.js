// Model S Plaid. Original relief badges, local +Z facing away from the panel.
function makePlaidBadge16(name){
 const group=new T.Group();group.name='plaid16_'+name;
 const metal=new T.MeshStandardMaterial({color:0xbac0c6,metalness:.78,roughness:.245});
 if(name==='PLAID'){
  // Rays through a series of shrinking grids, printed under clear lacquer.
  const {ctx:g,texture}=sheet(512,256);texture.anisotropy=4;
  g.fillStyle='#08090c';g.fillRect(0,0,512,256);g.translate(256,128);
  const shades=['#eceded','#666a73','#d82022','#949ba2','#ffffff','#5e6267','#d6d7da','#ca1218'];
  for(let i=0;i<32;i++){
   const point=(k,t)=>{
    const a=TAU*(i+k)/32,s=t/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));
    return [s*256*Math.cos(a),s*128*Math.sin(a)]
   };
   for(let j=0;j<5;j++){
    const t=.95*.655**j,u=t*(j%2?.75:.71);
    g.fillStyle=shades[(i+3*j)%8];g.beginPath();g.moveTo(...point(.09,t));
    g.lineTo(...point(.86,t));g.lineTo(...point(.86,u));g.lineTo(...point(.09,u));g.fill()
   }
  }
  g.strokeStyle='#95999e';g.lineWidth=4;g.strokeRect(-253,-125,506,250);
  const edge=new T.Mesh(new T.BoxGeometry(.118,.059,.003),metal);
  const face=new T.Mesh(new T.PlaneGeometry(.118,.059),new T.MeshStandardMaterial({map:texture,metalness:.22,roughness:.27}));
  edge.position.z=.0015;face.position.z=.00315;group.add(edge,face);
  return group
 }
 const shapes=[];
 function outline(points){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x*.001,y*.001)));shapes.push(shape);return shape
 }
 if(name==='T'){
  const crown=outline([[-49,34]]);
  crown.quadraticCurveTo(0,.054,.049,.034);crown.lineTo(.047,.029);crown.quadraticCurveTo(0,.048,-.047,.029);
  const stem=outline([[-46,26]]);
  stem.quadraticCurveTo(-.027,.034,-.006,.035);stem.lineTo(0,.028);stem.lineTo(.006,.035);
  stem.quadraticCurveTo(.027,.034,.046,.026);stem.lineTo(.036,.016);stem.lineTo(.031,.022);
  stem.quadraticCurveTo(.011,.026,.008,.015);stem.lineTo(0,-.045);stem.lineTo(-.008,.015);
  stem.quadraticCurveTo(-.011,.026,-.031,.022);stem.lineTo(-.036,.016);
 }else{
  // Individual raised letters with the split crossbars of the rear wordmark.
  for(const x of [-200,-100,0,200])outline([[x-29,16],[x+29,16],[x+24,10],[x-24,10]]);
  outline([[-203,6],[-197,6],[-197,-16],[-203,-16]]);
  for(const y of [3,-10])outline([[-129,y],[-71,y],[-76,y-6],[-124,y-6]]);
  outline([[-28,6],[-22,6],[-22,3],[28,3],[28,-11],[23,-16],[-29,-16],[-24,-10],[22,-10],[22,-3],[-23,-3],[-28,1]]);
  outline([[71,16],[77,16],[77,-10],[128,-10],[123,-16],[71,-16]]);
  outline([[172,3],[228,3],[228,-16],[222,-16],[222,-3],[178,-3],[178,-16],[172,-16]])
 }
 const relief=new T.ExtrudeGeometry(shapes,{depth:.0024,bevelSize:.00062,bevelThickness:.00058,bevelSegments:2,curveSegments:8});
 relief.translate(0,0,.00058);group.add(new T.Mesh(relief,metal));return group
}

// A continuous UV strip runs from outer bead over the shoulders to the inner bead.
function plaidTyreMap16(front){
 const {ctx:g,texture}=sheet(2048,384);texture.anisotropy=4;
 g.fillStyle='#1f2022';g.fillRect(0,0,2048,384);
 for(const y of [7,11,54,57,65,68,72,76,80,330,335]){
  g.fillStyle='#141517';g.fillRect(0,y,2048,2);g.fillStyle='#343538';g.fillRect(0,y+2,2048,1)
 }
 g.textAlign='center';g.fillStyle='#38393c';g.font='bold italic 22px Arial';
 for(const x of [256,1280]){
  g.fillText(front?'265/35 ZR21':'295/30 ZR21',x,45);
  g.fillText('SPORT  •  EV',x+510,45);
 }
 g.font='bold 11px Arial';g.fillStyle='#303135';
 for(const x of [520,1544]){g.fillText('RADIAL   TUBELESS    XL',x,41);g.fillText('OUTSIDE',x+510,41)}
 for(let i=-1;i<=64;i++)for(const d of [-1,1]){
  g.save();g.translate(i*32+(d===1?0:16),192);g.scale(1,d);
  for(const [w,color] of [[6,'#303133'],[4,'#0e0e0f']]){
   g.lineWidth=w;g.strokeStyle=color;g.beginPath();g.moveTo(0,111);g.quadraticCurveTo(0,86,8,66);
   g.moveTo(10,66);g.lineTo(16,54);g.lineTo(26,35);g.moveTo(28,18);g.lineTo(35,8);g.stroke()
  }
  g.restore()
 }
 return texture
}

function plaidDiscMap16(){
 const {ctx:g,texture}=sheet(512,512);g.translate(256,256);
 g.fillStyle='#3b3b3c';g.fillRect(-256,-256,512,512);
 for(let i=126;i<256;i++){
  const v=128+Math.round(10*Math.sin(i*2.7)+7*Math.cos(i*1.1));
  g.strokeStyle='rgb('+v+','+v+','+(v+2)+')';g.lineWidth=1.65;
  g.beginPath();g.arc(0,0,i,0,TAU);g.stroke()
 }
 for(let i=0;i<28;i++){
  g.rotate(TAU/28);
  for(let j=0;j<4;j++){
   const x=148+j*29,y=(i%2)*9+j*10;
   g.fillStyle='#a5a9aa';g.beginPath();g.arc(x+1,y,4.4,0,TAU);g.fill();
   g.fillStyle='#121415';g.beginPath();g.arc(x,y,3.8,0,TAU);g.fill()
  }
 }
 return texture
}

function makePlaidWheel16(side,front){
 const hub=new T.Group(),spin=new T.Group();hub.add(spin);spin.scale.x=side;
 const half=front?.1325:.1475,face=half-.008,rotor=front?.205:.186;
 // Indexed patches share normals within each curved surface. Keep the lip,
 // spokes and centre cap in a single draw call with vertex-tinted metal.
 const position=[],color=[],uv=[],index=[];
 function patch(rows,flip=false){
  const width=rows[0].length;
  rows.forEach((row,i)=>row.forEach(([x,y,z,tint,u=0,v=0],j)=>{
   const n=position.length/3;
   position.push(x,y,z);uv.push(u,v);color.push(...rgb(tint).toArray());
   if(i&&j){
    const a=n-width-1,b=flip?n-width:n-1,c=flip?n-1:n-width;
    index.push(a,b,n,a,n,c)
   }
  }))
 }
 function turn(profile,count=72,disc=false){
  const rows=[];
  for(let i=0;i<=count;i++){
   const a=TAU*i/count;
   rows.push(profile.map(([x,r,tint,v])=>{
    const y=r*Math.cos(a),z=r*Math.sin(a);
    return [x,y,z,tint,disc?.5+z/(2*rotor):side<0?i/count:1-i/count,disc?.5+y/(2*rotor):1-v/384]
   }))
  }
  patch(rows,true)
 }
 function finish(name,metalness,roughness,map){
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(color,3));
  if(map)geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(index.slice());geom.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,map:map||null,side:T.DoubleSide});
  const mesh=new T.Mesh(geom,mat);mesh.name='plaid16_'+name;spin.add(mesh);
  position.length=color.length=uv.length=index.length=0
 }
 const full=0xffffff,shadow=0x757575;
 const shoulder=[[half-.017,.267,shadow,0],[half-.004,.278,full,9],[half-.002,.284,full,14],
   [half-.004,.287,full,17],[half,.306,full,42],[half-.002,.326,full,65],
   [half-.006,.337,full,78],[half-.013,.346,full,88],[half-.024,.352,full,98],[half-.035,.354,full,106]];
 const tread=[];
 for(const a of [.72,.24,-.24,-.72]){
  const mid=a*(half-.035);
  for(const [dx,dr,c] of [[.005,0,full],[.003,.006,shadow],[-.003,.006,shadow],[-.005,0,full]])
   tread.push([mid+dx,.355-dr,c,192-(mid+dx)*86/(half-.035)])
 }
 turn([...shoulder,...tread,...shoulder.slice().reverse().map(([x,r,c,v])=>[-x,r,c,384-v])]);
 finish('tyre',0,.76,plaidTyreMap16(front));

 const dark=0x202327,graphite=0x484b50,bright=0x979ca1;
 turn([[-face,.272,dark],[-face,.25,dark],[.02,.246,dark],[face-.045,.25,graphite],
  [face-.016,.258,graphite],[face-.004,.265,graphite],[face,.268,bright],[face,.271,graphite],[face-.003,.274,dark]]);
 turn([[face-.022,0,graphite],[face-.022,.028,graphite],[face-.021,.031,bright],[face-.024,.035,dark],
  [face-.025,.041,dark],[face-.027,.044,graphite],[face-.032,.073,graphite],[face-.034,.077,dark],
  [face-.032,.079,dark],[face-.031,.081,graphite],[face-.033,.089,graphite],[face-.041,.094,dark],[.043,.094,dark]]);
 // Seven swept spokes. Each secondary arm grows from the back of the primary,
 // sitting a few millimetres below its polished leading edge.
 for(let i=0;i<7;i++)for(const fork of [false,true]){
  const sections=fork?
   [[.122,-.07,.017,.025],[.142,-.042,.022,.021],[.168,.035,.017,.018],[.213,.132,.011,.013],[.264,.212,.007,.008]]:
   [[.08,0,.036,.032],[.089,0,.034,.031],[.105,-.014,.026,.026],[.146,-.075,.019,.016],
    [.19,-.144,.016,.009],[.231,-.202,.013,.004],[.269,-.241,.009,.002]];
  const rows=sections.map(([r,s,w,d])=>{
   const a=i*TAU/7+s,cs=Math.cos(a),sn=Math.sin(a);
   return [[-.029,-w,dark],[-.005,-w,dark],[-.001,-w+.001,bright],[0,-w+.003,graphite],
    [-.001,w*.49,graphite],[-.003,w-.001,0x64686d],[-.006,w,dark],[-.03,w,dark],[-.029,-w,dark]]
    .map(([dx,b,c])=>[face-d+dx,r*cs-b*sn,r*sn+b*cs,c])
  });
  patch(rows)
 }
 finish('velarium',.69,.29);
 const cap=makePlaidBadge16('T');cap.scale.setScalar(.405);cap.rotation.y=Math.PI/2;
 cap.position.x=face-.0218;spin.add(cap);

 // The swept face and drill pattern rotate with the rim. The casting is
 // mounted on the steering knuckle, independent of the tyre's spin.
 turn([[.052,0,full],[.052,rotor*.44,full],[.047,rotor*.48,full],[.035,rotor*.50,full],
  [.035,rotor-.003,full],[.032,rotor,shadow],[.006,rotor,shadow],[.006,0,shadow]],64,true);
 finish('disc',.66,.47,plaidDiscMap16());
 const caliper=new T.Group();caliper.scale.x=side;hub.add(caliper);
 if(!front){caliper.rotation.x=Math.PI;caliper.scale.y=.82}
 const cast=new T.Shape();cast.moveTo(-.116,rotor-.073);
 cast.quadraticCurveTo(-.146,rotor-.03,-.103,rotor+.001);cast.quadraticCurveTo(0,rotor+.06,.103,rotor+.001);
 cast.quadraticCurveTo(.146,rotor-.03,.116,rotor-.073);cast.lineTo(.09,rotor-.08);
 cast.quadraticCurveTo(0,rotor-.037,-.09,rotor-.08);cast.closePath();
 const body=new T.ExtrudeGeometry(cast,{depth:.053,bevelThickness:.006,bevelSize:.006,bevelSegments:3,curveSegments:9});
 body.rotateY(Math.PI/2);body.rotateX(Math.PI/2);body.translate(.002,0,0);
 const red=new T.MeshStandardMaterial({color:0xd7180c,metalness:.28,roughness:.29});
 const brake=new T.Mesh(body,red);brake.name='plaid16_caliper';caliper.add(brake);
 const logo=makePlaidBadge16('TESLA');logo.children[0].material.color.setHex(0x171719);
 logo.position.set(.0614,0,rotor-.015);logo.rotation.set(Math.PI/2,Math.PI/2,0);
 logo.scale.setScalar(.289);caliper.add(logo);
 return {hub,spin,front,r:.355}
}
