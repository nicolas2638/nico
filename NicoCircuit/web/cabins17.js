// Cabins measured in metres from the driver's eyes. All local axes use +Z
// towards the occupants. The signed offset of the transmission tunnel sets
// the driving side independently of the exterior livery.
function cabinFinish17(car,type){
 const classic=type==='retro'||car.mesh11==='charger',sport=['sport','super','stuttgart'].includes(type);
 const wood=classic||type==='luxury'||/^(Lexus|Bentley|Rolls-Royce|Jaguar|Volvo)$/.test(car.brand);
 function material(color,metalness,roughness,envMapIntensity=.46){
  return new T.MeshStandardMaterial({color,metalness,roughness,envMapIntensity,side:T.DoubleSide});
 }
 function leather(color,repeatX,repeatY,normal){
  if(typeof photo06==='undefined'||!photo06.ready)return coat(0x28282a,0x151719,8);
  return photoMaterial06('leather',{color,repeatX,repeatY,normal,roughness:.82,env:.32});
 }
 const hide=leather(0xfaf8f6,5,1.3,.46),grip=leather(0xe0dedc,4,.52,.62);
 const stitch=coat(classic?0x9a7046:sport?0xa73828:type==='truck'?0xbf965a:0x878a8b,0x111215,14);
 const alloy=material(0x90959a,.71,.32),chrome=material(0xd5d9db,.87,.19,.68),
 piano=material(0x161a1c,.29,.238),black=material(0x111315,0,.74);
 let inlay;
 if(wood&&typeof photo06!=='undefined'&&photo06.ready){
  inlay=photoMaterial06('wood',{color:classic?0xb47c50:0x936843,repeatX:1,repeatY:.2,roughness:.63,normal:.16,env:.32});
 }else if(sport){
  const weave=sheet(32,32),g=weave.ctx;
  g.fillStyle='#24282b';g.fillRect(0,0,32,32);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const h=((i-j+4)%4)<2;
   for(let p=0;p<8;p++){
    const c=Math.round((h?46:32)+19*Math.sin(Math.PI*p/8));g.fillStyle='rgb('+c+','+(c+1)+','+(c+2)+')';
    g.fillRect(i*8+(h?0:p),j*8+(h?p:0),h?8:1,h?1:8)
   }
  }
  weave.texture.wrapS=weave.texture.wrapT=T.RepeatWrapping;
  weave.texture.repeat.set(78,3);weave.texture.center.set(.5,.5);weave.texture.rotation=.012;
  inlay=material(0xfdfdfd,.21,.32);inlay.map=weave.texture;
 }else inlay=material(type==='mini'?0x566d74:type==='digital'?0x626671:type==='truck'?0x403f3e:0x505456,.52,.42);
 return {classic,sport,wood,hide,grip,stitch,alloy,chrome,piano,black,inlay}
}
function cabinGroup17(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
// Join fixed meshes that share a finish, including stitching and air vanes.
// Movable parts and ray targets never belong to these groups.
function joinTrim17(group){
 const map=new Map();
 for(const child of group.children){
  if(!child.isMesh||child.material.transparent||child.material.visible===false)continue;
  if(!map.has(child.material))map.set(child.material,[]);
  map.get(child.material).push(child)
 }
 for(const [mat,items] of map){
  if(items.length<2)continue;
  const verts=[],normals=[],uv=[],faces=[];
  for(const m of items){
   const geo=m.geometry,base=verts.length/3,ix=geo.index;
   m.updateMatrix();geo.applyMatrix4(m.matrix);
   const p=geo.attributes.position,n=geo.attributes.normal,t=geo.attributes.uv;
   for(let i=0;i<p.count;i++){
    verts.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));uv.push(t?t.getX(i):0,t?t.getY(i):0)
   }
   for(let i=0;i<(ix?ix.count:p.count);i++)faces.push(base+(ix?ix.getX(i):i));
   geo.dispose();group.remove(m)
  }
  const geo=new T.BufferGeometry();
  for(const [name,data,size] of [['position',verts,3],['normal',normals,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
  geo.setIndex(faces);quadMesh(group,geo,mat)
 }
}
function ring17(root,mat,x,y,z,r,wire=.0015){
 return quadMesh(root,new T.TorusGeometry(r,wire,8,56),mat,x,y,z)
}
function drum17(root,m,x,y,z,r,h=.009,b=r,n=36){
 const o=quadMesh(root,new T.CylinderGeometry(r,b,h,n),m,x,y,z);o.rotation.x=A;return o
}
function line17(root,m,pts,r=.002,n=16,sides=7){return pathTube(root,m,pts,r,n,sides)}
function spaced17(root,m,fn,count,thick=.00065){
 const xyz=[],index=[];
 for(let i=0;i<count;i++){
  const p=fn(i/count),q=fn((i+.61)/count),along=new V(...q).sub(new V(...p)).normalize();
  const axis=new V(0,0,1).cross(along).normalize().multiplyScalar(thick),off=xyz.length/3;
  for(const pt of [p,q])for(const side of [-1,1])xyz.push(pt[0]+axis.x*side,pt[1]+axis.y*side,pt[2]);
  index.push(off,off+2,off+1,off+1,off+2,off+3)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(index);geo.computeVertexNormals();
 return quadMesh(root,geo,m)
}
// A swept oval with thumb shelves and a tucked seam on its inner face.
function steeringGrip17(wheel,m,r,flat,classic=false,band=false){
 const parts=cabinGroup17(wheel);parts.name='cab17-rim';
 const rim=(u,v)=>{
  const t=u*TAU,a=v*TAU,c=Math.cos(t),s=Math.sin(t);
  const thumb=classic?0:.0068*Math.exp(-((s-.27)**2)*44)+.0023*Math.exp(-((s+.34)**2)*51);
  const thick=classic?.0145:.0196+thumb;
  const d=thick*Math.cos(a)-thumb*.67;
  const k=flat?Math.max(s,-.863)+.022*Math.exp(-((s+1)**2)*33):s;
  return [(r+d)*c,r*k+d*s,(classic?0:.008*Math.cos(2*t))+.0036*Math.sin(t)+thick*1.14*Math.sin(a)]
 };
 gridSkin(parts,classic?m.inlay:m.grip,116,22,rim);
 for(const u of [.131,.369,.619,.881]){
  if(classic)continue;
  gridSkin(parts,m.black,2,20,(s,t)=>rim(u+.002*s,t).map(k=>k*1.0035))
 }
 if(!classic){
  for(const v of [.34,.394])spaced17(parts,m.stitch,t=>rim(t,v).map((k,i)=>i===2?k+.0007:k),143,.00063);
  if(band)gridSkin(parts,m.stitch,5,22,(s,t)=>rim(.244+.012*s,t).map(k=>k*1.005));
 }else{
  for(const r0 of [.16,.33])pathTube(parts,m.chrome,Array.from({length:80},(_,i)=>rim(i/80,r0)),.00082,90,6,true)
 }
}
function register17(root,m,x,y,z,w,h,vertical=false){
 molded(root,m.black,x,y,z,w,h,.027,.009,.002);
 for(const i of [-1,1]){
  molded(root,m.alloy,x,y+i*(h*.5-.001),z+.014,w-.009,.0023,.003,.001,.0005)
 }
 const n=vertical?9:5;
 for(let i=0;i<n;i++){
  const frac=(i+1)/(n+1)-.5;
  const o=quadMesh(root,new T.BoxGeometry(vertical?.003:w-.008,vertical?h-.008:.003,.013),m.piano,x+(vertical?w*frac:0),y+(vertical?0:h*frac),z+.014);
  o.rotation.x=vertical?0:.3
 }
 molded(root,m.alloy,x,y,z+.022,.031,.006,.014,.002,.0016);
 molded(root,m.black,x,y,z+.028,.024,.004,.004,.001,.0004)
}
function rearView17(scene,mirrors,m,center,metal=false){
 const g=cabinGroup17(scene,center*.79,.213,-.839);g.rotation.y=-center*.47;
 line17(g,m.black,[[0,.163,-.09],[0,.061,-.075],[0,.002,-.027]],.012);
 molded(g,metal?m.chrome:m.black,0,0,-.013,.259,.082,.041,.019,.005);
 molded(g,m.black,0,0,.009,.255,.077,.012,.014,.003);
 const mirror=quadMesh(g,new T.ShapeGeometry(smoothRect(.242,.066,.013)),new T.MeshBasicMaterial({color:0xffffff}),0,0,.016);
 mirrors.push({mirror,d:0});
 molded(g,m.black,0,-.042,-.009,.041,.008,.024,.003,.001);
}
// Vintage and Japanese instrument pods. The printed scale never changes,
// only the physical needle rotates. The driver's HUD and these instruments
// read the same session state, including the remaining fuel and tyre temp.
function analog17(root,m,needles,x,y,z,r,ceiling,label,read,bright=false){
 const pod=cabinGroup17(root,x,y,z),small=r<.042;
 const {ctx:g,texture}=sheet(384,384);
 const start=Math.PI*.751,travel=Math.PI*1.50;
 const ticks=ceiling===100?4:ceiling<11?ceiling:ceiling===260?13:10;
 const face=g.createRadialGradient(174,235,8,192,192,192);
 face.addColorStop(0,bright?'#2a2b31':'#272722');face.addColorStop(.79,'#121315');face.addColorStop(1,'#030507');
 g.fillStyle=face;g.fillRect(0,0,384,384);
 const ink=bright?'#ebf3ff':'#e7e0c3';
 g.textAlign='center';g.textBaseline='middle';
 for(let i=0;i<=ticks*5;i++){
  const t=i/(ticks*5),a=start+travel*t,c=Math.cos(a),s=Math.sin(a),big=i%5===0,redZone=ceiling<=10&&t>=.825;
  const inner=big?132:149;
  g.strokeStyle=redZone?'#f04131':ink;g.lineWidth=big?5:1.75;g.beginPath();g.moveTo(192+inner*c,192+inner*s);g.lineTo(192+166*c,192+166*s);g.stroke();
  if(big&&!(ceiling===260&&i%10)){
   g.font='600 '+(small?36:ceiling>100?23:31)+'px Arial';g.fillStyle=redZone?'#fe5641':ink;
   g.fillText(String(Math.round(t*ceiling)),192+108*c,192+108*s);
  }
 }
 g.fillStyle=ink;g.font='600 '+(small?31:22)+'px Arial';g.fillText(label,192,259,155);
 if(!small){
  g.fillStyle=bright?'#d64938':'#ccb677';g.font='bold italic 15px Arial';g.fillText(bright?'GT-R':'R/T',192,144)
 }
 const shade=g.createLinearGradient(0,0,0,384);shade.addColorStop(0,'#83a6d124');shade.addColorStop(.45,'#a8bde31a');shade.addColorStop(.46,'#8196b307');shade.addColorStop(1,'#00000009');
 g.fillStyle=shade;g.fillRect(0,0,384,384);
 drum17(pod,m.black,0,0,-.014,r*1.13,.052);
 const faceArt=quadMesh(pod,new T.CircleGeometry(r,60),new T.MeshBasicMaterial({map:texture,toneMapped:false}),0,0,.013);
 faceArt.name='cab17-'+label;
 ring17(pod,m.piano,0,0,.017,r*1.045,.0038);
 ring17(pod,m.chrome,0,0,.021,r*1.055,bright?.00145:.00225);
 const hand=cabinGroup17(pod,0,0,.0165);
 const tip=new T.Shape([[-.20,-.041],[-.12,-.061],[.86,-.012],[.86,.014],[-.12,.061],[-.20,.041]].map(([u,v])=>new T.Vector2(u*r,v*r)));
 quadMesh(hand,new T.ShapeGeometry(tip),solid(bright?0xff3926:0xf9ac53));
 drum17(pod,m.alloy,0,0,.02,r*.124,.004);
 drum17(pod,m.black,0,0,.023,r*.089,.003);
 needles.push(sim=>hand.rotation.z=-start-travel*clamp(sim.control.on?read(sim)/ceiling:0,0,1))
}
// Upper dash, bolster, windscreen seal and double row of contrast stitching.
function dashPad17(root,m,cx,sky){
 const top=x=>-.197+.021*Math.cos((x-cx)*2.8)+.014*Math.exp(-32*x*x);
 const curve=x=>-.895+.122*(x-cx)**2;
 const a=.938;
 function pad(u,v){
  const x=cx-a+u*2*a,h=top(x),z=curve(x),t=v*Math.PI*.5;
  return [x,h+.019*Math.cos(t),z+.066*Math.sin(t)]
 }
 gridSkin(root,m.hide,72,16,pad);
 gridSkin(root,m.hide,72,8,(u,v)=>{
  const x=cx-a+u*2*a;
  return [x,top(x)+.019-.027*v*v,curve(x)*(1-v)-1.44*v]
 });
 gridSkin(root,m.black,72,13,(u,v)=>{
  const [x,y,z]=pad(u,1);return [x,y-.434*v,z+.042*v-.007*Math.sin(v*Math.PI)]
 });
 const border=(t,z)=>{const [x,y,d]=pad(t,.66);return [x,y+z,d+.001]};
 for(const y of [.002,.006])spaced17(root,m.stitch,t=>border(t,y),186);
 for(const offset of [0,.068]){
  line17(root,sky?m.piano:m.chrome,Array.from({length:34},(_,i)=>{const [x,y,d]=pad(i/33,1);return [x,y-offset-.018,d+.011]}),.003,44)
 }
 gridSkin(root,sky?m.piano:m.inlay,74,7,(u,v)=>{
  const [x,y,z]=pad(u,1);return [x,y-.018-v*.068,z+.008+.002*v]
 });
 const topSlot=cabinGroup17(root,cx,-.193,-1.172);
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const x=side*.311;
  molded(topSlot,m.black,x,.004-.001*i,-.013+i*.01,.492,.004,.005,.001,.0005).rotation.y=-.088*side
 }
 joinTrim17(topSlot)
}
function pod17(parent,m,x,y,z,w,h,top){
 const g=cabinGroup17(parent,x,y,z);
 const arched=(u,t)=>{
  const a=u*Math.PI;
  return [Math.cos(a)*w*(1-.055*t),Math.sin(a)*h*(1+.14*t)+.014*t,.008+.112*t]
 };
 gridSkin(g,m.hide,50,12,arched);
 gridSkin(g,m.hide,50,9,(u,t)=>{const [x,y,z]=arched(u,0);return [x,y+.01-.08*t,z-.21*t]});
 gridSkin(g,m.black,46,5,(u,v)=>{const [x,y,z]=arched(u,1);return [x*(1-.04*v),y-.009*v,z-.017*v]});
 line17(g,m.black,Array.from({length:48},(_,i)=>arched(i/47,1)),.0052,52);
 if(top)line17(g,m.alloy,Array.from({length:48},(_,i)=>arched(i/47,.94)),.0015,52);
 return g
}
function heroWheel17(wheel,m,sky,pin,lettering){
 wheel.position.set(0,sky?-.317:-.323,-.643);wheel.rotation.x=-.24;
 const radius=sky?.1725:.185;
 steeringGrip17(wheel,m,radius,false,!sky);
 const inner=cabinGroup17(wheel);inner.name='cab17-spokes';
 drum17(inner,m.black,0,0,-.053,.052,.095,.073);
 for(const angle of [Math.PI-.082,.082,-Math.PI/2]){
  const arm=cabinGroup17(inner);arm.rotation.z=angle;
  const profile=new T.Shape();
  if(sky){
   profile.moveTo(.026,-.036);profile.bezierCurveTo(.089,-.035,.112,-.022,.162,-.039);
   profile.lineTo(.174,.019);profile.bezierCurveTo(.12,.012,.082,.026,.032,.038);profile.lineTo(.026,-.036);
  }else{
   profile.moveTo(.027,-.023);profile.lineTo(.172,-.014);profile.lineTo(.177,.015);profile.lineTo(.027,.024);profile.closePath();
   for(let i=0;i<3;i++){
    const hole=new T.Path();hole.absarc(.078+.033*i,0,.011-.002*i,0,TAU,true);profile.holes.push(hole)
   }
  }
  const geo=new T.ExtrudeGeometry(profile,{depth:sky?.024:.004,bevelSize:sky?.004:.0014,bevelThickness:sky?.004:.0015,bevelSegments:3,curveSegments:13});
  const blade=quadMesh(arm,geo,sky?m.grip:m.chrome,0,0,sky?-.019:.008);blade.rotation.y=.048;
  if(sky){
   line17(arm,m.black,[[.068,.011,.005],[.105,.008,.003],[.152,.008,.001]],.0018);
   line17(arm,m.stitch,[[.145,-.028,.002],[.142,-.006,.007],[.145,.009,.006]],.00093)
  }else{
   molded(arm,m.chrome,.174,0,.005,.016,.03,.021,.005,.002);
   ring17(arm,m.black,.17,0,.017,.0026,.0005)
  }
 }
 if(sky){
  molded(inner,m.grip,0,-.009,.012,.152,.135,.06,.055,.011);
  ring17(inner,m.piano,0,.003,.042,.034,.002);
  drum17(inner,m.black,0,.003,.043,.033,.004);ring17(inner,m.alloy,0,.003,.045,.032,.001);
  lettering(wheel,'GT',0,.014,.046,.048,.021,'#e3e7ed',780);
  lettering(wheel,'R',0,-.006,.046,.037,.026,'#e22a28',780);
  lettering(wheel,'SRS AIRBAG',0,-.049,.043,.052,.011,'#737679',600)
 }else{
  drum17(inner,m.chrome,0,0,.023,.059,.02,.055);
  drum17(inner,m.grip,0,0,.039,.037,.019,.041);
  ring17(inner,m.chrome,0,0,.048,.036,.0016);
  for(let i=0;i<6;i++){
   const x=.048*Math.cos(TAU*i/6),y=.048*Math.sin(TAU*i/6);
   drum17(inner,m.black,x,y,.033,.004,.002);
   drum17(inner,m.alloy,x,y,.035,.0026,.002,.0031,6)
  }
  lettering(wheel,'R/T',0,.001,.05,.058,.022,'#f1e8dd',780)
 }
 pin(null,'Klaxon','horn',0,0,.056,sky?.142:.11,sky?.12:.108,wheel);
 joinTrim17(inner)
}
function monitor34(o,m){
 const {scene,displays,hits}=o;
 const g=cabinGroup17(scene,-.42,-.19,-.804);g.rotation.set(-.102,.184,0,'YXZ');
 molded(g,m.hide,0,0,-.045,.281,.157,.109,.032,.011);
 molded(g,m.piano,0,0,.009,.248,.135,.02,.014,.004);
 const {ctx:c,texture}=sheet(512,284);
 texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;
 const screen=panel(g,0,0,.02,.212,.118,texture);screen.material.transparent=false;screen.material.depthWrite=true;
 screen.userData={label:'Ordinateur de bord',key:'screen'};hits.push(screen);
 function render(sim){
  const mode=sim.control.tablet,values=[
   [['VITESSE',Math.round(Math.abs(sim.v)*3.6),'km/h',sim.car.vmax],['RÉGIME',Math.round(sim.rpm*9000),'tr/min',9000],['GAZ',Math.round(sim.gas*100),'%',100]],
   [['TOUR',sim.completed+1,'',sim.params.laps],['DISTANCE',Math.round(mod(sim.s,sim.track.length)),'m',sim.track.length],['RÉSERVE',Math.round(sim.sport.energy*100),'%',100]],
   [['AIR',Math.round(sim.control.airTemp),'°C',40],['CONSIGNE',Math.round(sim.control.temp),'°C',32],['VENTIL.',sim.control.fan,'',5]]
  ][mode%3];
  c.fillStyle='#070b12';c.fillRect(0,0,512,284);
  if(sim.control.on){
   c.fillStyle='#173450';c.fillRect(0,0,512,57);
   c.font='bold italic 27px Arial';c.fillStyle='#d5efff';c.textAlign='left';c.fillText('MULTI FUNCTION',18,37);
   c.font='bold italic 29px Arial';c.fillStyle='#fff';c.fillText('GT',414,38);c.fillStyle='#ed3c3b';c.fillText('R',458,38);
   values.forEach(([label,val,unit,max],i)=>{
    const y=76+i*68;c.textAlign='left';c.fillStyle='#c0d0df';c.font='bold 22px Arial';c.fillText(label,18,y+21,133);
    c.textAlign='right';c.fillStyle='#fff';c.font='bold 29px Arial';c.fillText(val,388,y+22);c.font='20px Arial';c.fillStyle='#c0d0df';c.fillText(unit,484,y+21);
    for(let j=0;j<42;j++){c.fillStyle=j/42<val/max?(j<33?'#71baff':'#f93730'):'#213140';c.fillRect(18+11.35*j,y+32,9,10)}
   })
  }
  texture.needsUpdate=true
 }
 displays.push({group:g,screen,format:'monitor34',art:{texture,render}})
}
// The lower shifter can sit behind the touch pedals in landscape. The
// selector readout and parking light are also active on the dash itself.
function gearReadout17(parent,m,x,y,z,sky,pin,updaters){
 const g=cabinGroup17(parent,x,y,z);
 g.name='cab17-transmission';
 molded(g,m.black,0,0,-.013,.115,.049,.022,.005,.001);
 const {ctx,texture}=sheet(384,165);
 const plate=panel(g,0,0,.001,.109,.045,texture);
 plate.material.transparent=false;plate.material.depthWrite=true;
 pin(null,'Sélection D/N/R/P','selector',-.019,0,.004,.073,.047,g);
 pin(null,'Frein à main','parking',.038,0,.004,.038,.047,g);
 let state='';
 updaters.push(({control:c})=>{
  const value=c.gear+(c.parking?'!':'')+(c.on?'*':'');
  if(value===state)return;
  state=value;ctx.fillStyle='#080a0c';ctx.fillRect(0,0,384,165);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 124px Arial';ctx.fillStyle=c.on?(sky?'#a4ced8':'#ebd79a'):'#6c7278';ctx.fillText(c.gear,112,89);
  ctx.strokeStyle='#323438';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(247,0);ctx.lineTo(247,165);ctx.stroke();
  ctx.fillStyle=ctx.strokeStyle=c.parking?'#ff3e23':'#858589';
  ctx.beginPath();ctx.arc(313,83,49,0,TAU);ctx.stroke();
  ctx.font='bold 71px Arial';ctx.fillText('P',313,86);
  texture.needsUpdate=true
 })
}
function makeHeroCabin17(o){
 const {scene,car,wheel,mirrors,bodyColor,lettering,pin,push}=o;
 const sky=car.mesh11==='skyline',dir=sky?-1:1,cx=sky?-.404:.406;
 const m=cabinFinish17(car,sky?'road':'retro'),fixed=cabinGroup17(scene),move=[];
 const matte=coat(0x2d3033,0x141619,17);
 fixed.name='cab17-'+car.mesh11;
 scene.add(wheel);
 heroWheel17(wheel,m,sky,pin,lettering);
 dashPad17(fixed,m,cx,sky);
 const get=(x,y,r,max,label,reading,z=sky?-.786:-.775)=>analog17(scene,m,move,x,y,z,r,max,label,reading,sky);
 const speed=s=>Math.abs(s.v)*3.6,left=s=>s.sport.energy*100,temp=s=>s.sport.temp;
 if(sky){
  molded(fixed,m.black,0,-.246,-.836,.498,.208,.084,.066,.013);
  pod17(fixed,m,0,-.256,-.865,.249,.121,true);
  get(-.079,-.251,.0635,300,'km/h',speed);get(.079,-.251,.0635,9,'×1000',s=>s.rpm*9);
  get(-.193,-.244,.034,100,'FUEL',left);get(.193,-.244,.034,120,'PNEUS',temp);
  monitor34(o,m);
  const stack=cabinGroup17(scene,cx,-.387,-.689);stack.rotation.set(-.19,.106,0,'YXZ');
  molded(stack,matte,0,0,-.067,.319,.295,.144,.032,.006);
  molded(stack,m.piano,0,0,.001,.278,.269,.022,.017,.005);
  register17(stack,m,0,.082,.009,.249,.066);
  for(const [i,[k,l]] of [['hazards','△'],['air','A/C'],['fan','FAN'],['demist','MAX']].entries())push(stack,(i-1.5)*.064,.021,.022,.056,.032,l,k,k,matte);
  for(const x of [-.092,.092]){
   drum17(stack,m.black,x,-.036,.022,.03,.021);ring17(stack,m.alloy,x,-.036,.035,.0254,.0018);
   molded(stack,m.alloy,x,-.017,.035,.002,.009,.003,.001,.0005);
   pin(null,x<0?'Baisser le volume':'Monter le volume',x<0?'quieter':'louder',x,-.036,.038,.054,.054,stack)
  }
  gearReadout17(stack,m,0,-.036,.03,true,pin,move);
  for(const x of [-.235,.219]){
   line17(fixed,m.black,[[x*.28,-.309,-.736],[x*.69,-.299,-.727],[x,-.292,-.703]],.01);
   molded(fixed,matte,x*.88,-.293,-.702,.083,.028,.03,.011,.002);
   for(let i=0;i<3;i++)ring17(fixed,m.alloy,x*.92+i*.008,-.293,-.702,.014,.0008).rotation.y=A;
   lettering(scene,x<0?'◀  ▶':'OFF  INT',x*.88,-.292,-.683,.051,.014);
   if(x<0)for(const d of [-1,1])pin(null,'Clignotant',d<0?'left':'right',x*.88+d*.02,-.293,-.68,.04,.027);
   else pin(null,'Balais','wiper',x*.88,-.293,-.68,.084,.025)
  }
 }else{
  molded(fixed,m.chrome,.011,-.267,-.832,.578,.178,.114,.019,.004);
  molded(fixed,m.inlay,.011,-.267,-.771,.562,.162,.014,.013,.002);
  for(let i=0;i<5;i++){
   const x=-.202+.044*i;drum17(fixed,m.chrome,x,-.329,-.751,.011,.014);drum17(fixed,m.black,x,-.329,-.741,.007,.006)
  }
  molded(fixed,m.black,.002,-.248,-.761,.539,.117,.012,.016,.003);
  molded(fixed,m.hide,.013,-.179,-.842,.606,.037,.239,.014,.005);
  get(-.076,-.251,.055,260,'km/h',speed,-.75);get(.055,-.251,.055,8,'×1000',s=>s.rpm*8,-.75);
  get(-.206,-.251,.039,100,'FUEL',left,-.75);get(.19,-.251,.039,120,'PNEUS',temp,-.75);
  const tachX=-.238;
  drum17(fixed,m.chrome,tachX,-.105,-.992,.059,.129,.054);
  get(tachX,-.105,.050,8,'RPM',s=>s.rpm*8,-.916);
  molded(fixed,m.black,tachX,-.158,-.99,.052,.043,.09,.008);
  const scoop=blower10(scene,cx,-.27,-2.62,.92);
  for(const x of [-.131,0,.131]){
   molded(scoop,m.black,x,.14,.248,.009,.102,.008,.003,.001);
   drum17(scoop,m.chrome,x,.244,.212,.013,.011,.013,6)
  }
  for(const side of [-1,1]){
   line17(scoop,m.chrome,[[side*.28,-.025,.148],[side*.253,.097,.161],[side*.189,.218,.153]],.008);
   for(let j=0;j<4;j++)drum17(scoop,m.alloy,.197*side,.052+j*.036,.232,.007,.012,.007,6)
  }
  gearReadout17(scene,m,cx-.041,-.458,-.679,false,pin,move);
  const radio=cabinGroup17(scene,cx+.056,-.295,-.739);
  molded(radio,m.chrome,0,0,-.027,.287,.141,.064,.019,.006);
  molded(radio,m.inlay,0,0,.005,.275,.128,.012,.016,.002);
  molded(radio,m.black,0,.018,.012,.176,.059,.014,.006,.003);
  for(let i=0;i<29;i++){
   const h=i%4?.004:.01;
   quadMesh(radio,new T.BoxGeometry(.001,h,.002),m.alloy,(i-14)*.0053,.037-h/2,.022)
  }
  lettering(radio,'88   92   96  100  104  108',0,.011,.023,.163,.019,'#ebd79a');
  molded(radio,solid(0xf47132),-.027,.019,.025,.002,.039,.001,.0004);
  for(const side of [-1,1]){
   const x=.11*side;
   drum17(radio,m.chrome,x,.003,.019,.023,.024);
   drum17(radio,m.black,x,.003,.032,.020,.013);
   ring17(radio,m.alloy,x,.003,.04,.015,.0016);
   pin(null,side>0?'Volume +':'Volume −',side>0?'louder':'quieter',x,.003,.042,.054,.054,radio)
  }
  for(const [i,key] of ['mute','quieter','louder','screen','driveMode'].entries()){
   const x=(i-2)*.034;
   molded(radio,m.chrome,x,-.033,.019,.031,.023,.025,.003,.001);
   molded(radio,m.piano,x,-.033,.032,.029,.02,.004,.001,.0006);
   pin(null,'Radio',key,x,-.033,.037,.032,.023,radio)
  }
  for(let i=0;i<3;i++)register17(fixed,m,cx+.311+i*.152,-.245,-.794,.145,.05)
 }
 for(const [i,[k,label]] of [['lamps','LIGHT'],['wiper','WIPER'],['power','IGN'],['hazards','△']].entries()){
  const x=cx+(i-1.5)*.062;
  push(scene,x,sky?-.472:-.406,sky?-.64:-.697,.057,.032,label,k,k,m.piano)
 }
 // Fluted door cards, soft window ledges, window frames and chrome pull.
 for(const side of [-1,1]){
  const x=cx+side*.887,z=-.63;
  const edge=cabinGroup17(scene,x,-.41,z);
  edge.rotation.y=-side*A;
  molded(edge,m.hide,.23,-.03,-.034,1.52,.527,.114,.051,.012);
  molded(edge,matte,.167,.016,.019,1.185,.222,.036,.034,.006);
  for(let j=0;j<8;j++){
   const off=.069-j*.02;
   line17(edge,sky?m.black:m.grip,[[-.38,off,.041],[.03,off-.032,.049],[.53,off-.037,.04]],.005,22)
  }
  molded(edge,m.black,.18,.194,.016,1.33,.047,.061,.019,.007);
  molded(edge,sky?m.alloy:m.chrome,.18,.155,.05,1.21,.009,.011,.004,.002);
  molded(edge,m.grip,.123,-.028,.051,.574,.073,.102,.02,.009);
  molded(edge,m.piano,-.057,.06,.054,.193,.054,.024,.021,.004);
  line17(edge,m.chrome,[[-.122,.053,.066],[-.08,.06,.092],[.023,.066,.068]],.007);
  joinTrim17(edge);
  const pillar=[[x,-.196,-1.207],[x*.96+.04*cx,.079,-.855],[x*.88+.12*cx,.418,-.318]];
  for(const [d,rad,finish] of [[0,.042,m.hide],[-.035,.013,m.black],[.038,.009,sky?m.black:m.chrome]]){
   line17(fixed,finish,pillar.map(([px,y,pz])=>[px+d*side,y,pz]),rad,27,12)
  }
  const ext=cabinGroup17(scene,x+side*.167,-.109,-.841);ext.rotation.y=-side*.34;
  line17(fixed,sky?m.black:m.chrome,[[x,-.196,-.811],[x+side*.13,-.158,-.91]],.016);
  molded(ext,sky?bodyColor:m.chrome,0,0,-.026,.237,.122,.066,.044,.009);
  molded(ext,m.black,0,0,.009,.219,.113,.016,.035,.004);
  const mirror=quadMesh(ext,new T.ShapeGeometry(smoothRect(.211,.106,.031)),new T.MeshBasicMaterial({color:0xffffff}),0,0,.019);
  mirrors.push({mirror,d:side});pin(null,'Rétroviseurs','mirror',0,0,.026,.21,.11,ext);
 }
 molded(fixed,m.grip,cx,.446,-.549,1.95,.104,1.146,.035);
 rearView17(scene,mirrors,m,cx,!sky);
 molded(fixed,m.black,cx,-.572,-.456,.262,.154,.781,.04).rotation.x=-.11;
 const shifter=cabinGroup17(scene,cx,-.489,-.504);
 ring17(shifter,m.alloy,0,0,0,.079,.005).rotation.x=A;
 gridSkin(shifter,m.grip,38,12,(u,v)=>{
  const a=u*TAU,r=(.078-.061*v)*(1+.12*Math.sin(a*7+v));return [r*Math.cos(a),v*.077,r*Math.sin(a)]
 });
 line17(shifter,m.chrome,[[0,.054,0],[0,.126,.024],[0,.168,.029]],.011);
 const knob=quadMesh(shifter,new T.SphereGeometry(.036,28,18),sky?m.grip:m.chrome,0,.174,.029);
 ring17(shifter,m.stitch,0,.148,.029,.024,.0013).rotation.x=A;
 lettering(shifter,'1 3 5',0,.18,.065,.037,.014,sky?'#eee':'#121519');
 lettering(shifter,'2 4 R',0,.169,.065,.037,.014,sky?'#eee':'#121519');
 pin(knob,'Sélection D/N/R/P','selector',0,.174,.069,.078,.078,shifter);
 line17(fixed,m.grip,[[cx+dir*.087,-.494,-.231],[cx+dir*.089,-.337,-.497]],.019);
 drum17(fixed,m.alloy,cx+dir*.089,-.337,-.499,.011,.007);
 pin(null,'Frein à main','parking',cx+dir*.089,-.337,-.466,.052,.075);
 joinTrim17(fixed);
 return {update(sim){
  for(const f of move)f(sim);
  shifter.rotation.x=({D:.083,R:-.13,P:-.19,N:0})[sim.control.gear]||0
 }}
}
// Standard road cars share hand-sized controls but not a single dashboard:
// separate overhangs, binnacles, inlays, doors and console designs.
function roadCabin17(o){
 const {scene,car,type,m,dashY,mirrors,displays,lettering,pin,wheel}=o;
 const mini=type==='mini',classic=type==='retro',truck=type==='truck',sport=m.sport,wide=['curved','digital'].includes(type),ev=car.ev;
 const display=displays[0],root=cabinGroup17(scene);root.name='cab17-'+type;
 const soft=coat(0x303338,0x151819,12),mid=type==='super'?.401:.41;
 const z=x=>-.846+.125*(x-mid)**2;
 const dashX=t=>-.567+1.975*t;
 function cap(x,u){
  const shoulder=truck?.043:wide?.037:classic?.019:sport?.053:.035;
  const scale=clamp(car.size[1]/1.88,.89,1.08);
  const a=u*Math.PI*.51;
  return [x,dashY(x)-.038+shoulder*scale*Math.cos(a),z(x)+.003+.013*Math.sin(a)-.014*Math.cos(a)]
 }
 gridSkin(root,m.hide,88,15,(u,v)=>cap(dashX(u),v));
 gridSkin(root,m.hide,88,12,(u,v)=>{
  const x=dashX(u),p=cap(x,0);
  return [x,mix(p[1],-.187,v)+.006*Math.sin(Math.PI*v),mix(p[2],-1.42,v)]
 });
 for(const a of [.24,.38])spaced17(root,m.stitch,t=>{
  const p=cap(dashX(t),a);
  return [p[0],p[1]+.001,p[2]+.0014]
 },205,.00068);
 // Fluted defroster and a stitched roll across the doors.
 for(const d of [-1,1]){
  const X=d<0?-.522:1.299;
  const pane=cabinGroup17(root,X,-.409,-.563);pane.rotation.y=-d*A;
  const material=classic?m.inlay:truck?m.piano:m.hide;
  molded(pane,m.black,.14,.196,.035,1.347,.034,.054,.013,.003);
  line17(pane,m.alloy,[[-.56,.199,.061],[-.046,.198,.064],[.79,.198,.064]],.003);
  line17(pane,material,[[-.565,.174,.059],[-.118,.113,.065],[.146,.115,.065],[.601,.094,.069]],.02,36,12);
  for(const a of [-.018,.018])spaced17(pane,m.stitch,t=>[-.555+1.135*t,.113+a+.063*Math.exp(-t*9),.072],114);
  line17(pane,m.chrome,[[-.149,.058,.094],[-.063,.068,.107],[.043,.075,.097]],.006);
  molded(pane,m.black,.117,-.007,.085,.212,.037,.014,.006,.003);
  for(let i=0;i<4;i++){
   molded(pane,soft,.049+i*.045,-.007,.093,.037,.024,.016,.005,.002);
   molded(pane,m.alloy,.058+i*.045,-.007,.104,.003,.018,.002,.001,.0005)
  }
  joinTrim17(pane);
  const frame=[[X-.046*d,-.176,-1.185],[X*.984-.046*d,.068,-.818],[X*.932-.046*d,.436,-.249]];
  line17(root,m.piano,frame,.013,28);
  line17(root,m.hide,frame.map(([x,y,d])=>[x,y+.01,d+.037]),.018,28,12);
  const slat=cabinGroup17(root,mid+d*.29,-.183,-1.282);slat.rotation.y=-.068*d;
  for(let i=0;i<5;i++)quadMesh(slat,new T.BoxGeometry(.497,.0025,.0044),m.black,0,0,i*.009);
  joinTrim17(slat)
 }
 rearView17(scene,mirrors,m,mid,classic);
 if(!mini&&display&&['cluster','five','gauges'].includes(display.format)){
  const {width:w,height:h}=display.screen.geometry.parameters;
  if(!wide&&w>.20){
   const hTop=h*.5+.024;
   pod17(root,m,0,display.restY-.016,-.88,w*.67,hTop,sport||classic);
   molded(root,m.black,0,display.restY-.014,-.888,w+.082,h+.069,.095,.037,.008)
  }else if(wide){
   const w0=type==='curved'?.873:.469;
   molded(root,m.piano,type==='curved'?.213:0,display.restY,-.886,w0,.18,.063,.029,.006);
   line17(root,m.alloy,[[-.221,display.restY-.084,-.851],[.06,display.restY-.087,-.854],[w0-.24,display.restY-.087,-.851]],.002)
  }
  if(display.format==='gauges'||display.format==='five'){
   const n=display.format==='gauges'?3:5;
   for(let j=0;j<n;j++){
    const r=(j===(n-1)/2?.49:.433)*w/n;
    const ring=ring17(display.group,m.alloy,w*((j+.5)/n-.5),0,.004,r,.0018);
    ring.scale.y=(n===3?320/340:232/326)*h*n/w;
    ring.name='cab17-bezel'
   }
  }
 }
 if(!['mini','tesla','highland','plaid','cyber','dolphin','atto','ocean'].includes(type)){
  const console=cabinGroup17(root,.419,-.426,-.712);
  console.rotation.x=-.215;
  molded(console,m.hide,0,-.049,-.041,.413,.199,.137,.034,.011);
  molded(console,m.black,0,-.008,.04,.388,.067,.017,.024,.004);
  for(const d of [-1,1]){
   const x=d*.159;
   drum17(console,m.piano,x,-.083,.062,.032,.025);
   ring17(console,m.alloy,x,-.083,.076,.027,.0029);
   molded(console,m.chrome,x,-.065,.079,.003,.011,.002,.001,.0005);
   pin(null,d<0?'Baisser le volume':'Monter le volume',d<0?'quieter':'louder',x,-.083,.082,.058,.061,console)
  }
  if(!classic){
   const x=type==='luxury'?.225:truck?.266:.239;
   for(const s of [-1,1]){
    const rail=[[s*x,.058,-.03],[s*.202,.001,.045],[s*.175,-.11,.141],[s*.151,-.165,.32]];
    line17(console,m.hide,rail,truck?.021:.014,26,10);
    line17(console,sport?m.alloy:m.piano,rail.map(([u,v,z])=>[u-.009*s,v,z+.011]),.0045)
   }
  }
  // Ribbed steering paddles are mounted behind the rim, not the dashboard.
  if(sport&&!ev)for(const d of [-1,1]){
   molded(wheel,m.alloy,d*.115,.045,-.042,.029,.091,.012,.012,.003).rotation.z=d*.22;
   lettering(wheel,d<0?'−':'+',d*.11,.07,-.034,.022,.021,'#242527',700)
  }
  joinTrim17(console)
 }
 if(!mini&&type!=='digital'&&type!=='cyber'){
  // Physical elbow bolsters and recessed glove box latch.
  const x=.851;
  line17(root,m.black,[[x-.192,-.363,-.774],[x,-.361,-.753],[x+.233,-.347,-.724]],.0035);
  molded(root,m.piano,x,-.376,-.739,.103,.023,.013,.009,.0015);
  molded(root,m.alloy,x,-.373,-.731,.089,.009,.006,.003,.0015)
 }
 joinTrim17(root)
}
function singleSeater17(scene,wheel,car,carbon){
 const m=cabinFinish17(car,'sport'),controls=cabinGroup17(wheel),arms=cabinGroup17(scene);
 const electric=car.ev,blade=car.name==='Formula V10',junior=car.name==='Formula Junior';
 const r=junior?.016:.024;
 for(const d of [-1,1]){
  const points=[[d*.113,.09,-.002],[d*.158,.083,.002],[d*.17,.043,.005],[d*.161,-.068,.006],[d*.107,-.097,.001]];
  line17(controls,m.grip,points,r,24,14);
  line17(controls,m.stitch,points.map(([x,y,z])=>[x-d*.008,y,z+r]),.0015);
  molded(controls,carbon,d*.106,.02,-.04,.054,.126,.009,.018,.003);
  for(let j=0;j<4;j++)ring17(controls,m.alloy,d*.111,.032-j*.03,.039,.0115,.0013);
  const tyre=cabinGroup17(arms,d*.736,-.35,-1.88);
  for(const s of [-1,1]){
   const shoulder=ring17(tyre,m.black,0,0,s*.14,.306,.031);shoulder.rotation.y=A;
   drum17(tyre,m.black,0,0,s*.158,.28,.009).rotation.x=A
  }
  tyre.rotation.y=A;
  for(let j=0;j<4;j++)ring17(tyre,m.black,0,0,-.089+.058*j,.33,.0037);
  for(const h of [-.067,.095]){
   line17(arms,carbon,[[d*.207,-.338+h,-1.35],[d*.658,-.351+h,-1.821]],.011);
   line17(arms,carbon,[[d*.244,-.338+h,-2.16],[d*.658,-.351+h,-1.933]],.012);
  }
  const p=[d*.36,-.24,-1.16],q=[d*.38,.166,-.789];
  line17(arms,carbon,[p,[d*.424,-.108,-1.064],q],blade?.016:.022);
  drum17(controls,electric?solid(0x339af4):m.piano,d*.062,-.082,.031,.019,.016);
  ring17(controls,m.alloy,d*.062,-.082,.041,.018,.0015);
  molded(controls,m.chrome,d*.062,-.074,.042,.003,.011,.002,.001,.0004)
 }
 const leds=[];
 for(let i=0;i<8;i++){
  const color=i<4?0x71ee96:i<6?0xffbe55:0xfe463b;
  const mat=new T.MeshBasicMaterial({color,toneMapped:false});
  drum17(controls,mat,(i-3.5)*.026,.08,.034,.007,.004);
  leds.push([mat,color])
 }
 joinTrim17(controls);joinTrim17(arms);
 return rpm=>leds.forEach(([mat,color],i)=>mat.color.set(rpm>.33+.08*i?color:0x1d2123))
}
