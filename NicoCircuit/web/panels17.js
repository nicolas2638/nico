// Nico Circuit body shop. Metres, X across, Y up, nose along -Z.
// Surfaces share vertices inside a patch. Separate patches meet at hard
// edges (folds, lamp bezels, wheel rims). Batch by finish to keep draw calls low.
class Panels17 {
 constructor(){this.parts=new Map()}
 grid(finish,n,m,point){
  let group=this.parts.get(finish);
  if(!group)this.parts.set(finish,group={positions:[],indices:[]});
  const {positions:p,indices:i}=group;
  for(let u=0;u<=n;u++)for(let v=0;v<=m;v++){
   const k=p.length/3;
   p.push(...point(u/n,v/m,u,v));
   if(u&&v)i.push(k-m-2,k-1,k,k-m-2,k,k-m-1)
  }
 }
 // Parallel transport keeps a tube's seam from twisting around tight corners.
 cord(finish,radius,n,fn,sides=5){
  const rings=[];
  let x=new V(1,0,0);
  for(let i=0;i<=n;i++){
   const v=i/n,p=new V(...fn(v));
   const t=new V(...fn(Math.min(1,v+.001))).sub(new V(...fn(Math.max(0,v-.001)))).normalize();
   if(Math.abs(x.dot(t))>.98)x=Math.abs(t.y)<.9?new V(0,1,0):new V(0,0,1);
   const y=new V().crossVectors(t,x).normalize();x=new V().crossVectors(y,t).normalize();
   rings.push([p,x,y])
  }
  this.grid(finish,n,sides,(u,v,i)=>{
   const [p,x,y]=rings[i];
   return p.clone().addScaledVector(x,radius*Math.cos(v*TAU)).addScaledVector(y,radius*Math.sin(v*TAU)).toArray()
  })
 }
 rod(finish,r,a,b,sides=7){this.cord(finish,r,1,t=>a.map((v,i)=>mix(v,b[i],t)),sides)}
 // Rounded solids for headrests, mirror caps, knuckles and brake castings.
 volume(finish,center,radii,squareness=.48,tilt=0,steps=16){
  const sp=x=>Math.sign(x)*Math.pow(Math.abs(x),squareness);
  this.grid(finish,steps,Math.floor(steps/2),(u,v)=>{
   const a=TAU*u,b=(v-.5)*Math.PI;
   const q=sp(Math.cos(b)),x=radii[0]*q*sp(Math.cos(a)),y=radii[1]*sp(Math.sin(b)),z=radii[2]*q*sp(Math.sin(a));
   return [center[0]+x,center[1]+y*Math.cos(tilt)-z*Math.sin(tilt),center[2]+z*Math.cos(tilt)+y*Math.sin(tilt)]
  })
 }
 attach(parent,materials){
  for(const [name,{positions,indices}] of this.parts){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,materials[name]);mesh.name='coach17_'+name;parent.add(mesh)
  }
 }
}

function finishes17(paint,car,p,low){
 const m={},historic=p.era<1990,fast=car.rank>=3,j01=photoReference19(car)===photoProfiles19.miniJ01,panda=pandaGeneration19(car);
 const finish=(key,color,roughness,metalness=0,alpha=1)=>{
  const opts={color,roughness,metalness,side:T.DoubleSide,envMapIntensity:.91,opacity:alpha,transparent:alpha<1,depthWrite:alpha===1};
  const mat=!low&&key==='paint'?new T.MeshPhysicalMaterial({...opts,clearcoat:panda==='p80'?.54:panda?.83:1,clearcoatRoughness:panda==='p80'?.23:panda?.16:.095}):new T.MeshStandardMaterial(opts);
  mat.name='coach17_'+key;m[key]=mat
 };
 finish('paint',paint,panda==='p80'?.36:panda?.28:.285,panda==='p80'?.09:panda?.29:.46);m.paint.userData.paint11=true;
 finish('glass',panda?0x344653:0x172327,panda?.085:.082,panda?.24:.14,low?1:panda==='p80'?.44:panda?.53:.69);
 finish('black',0x0c1015,.23,.22);finish('edge',0x121418,.52,.06);
 finish('chrome',0xd1d7de,.177,.86);finish('trim',historic?0xbfcacf:0x282e36,historic?.22:.32,.66);
 finish('tyre',0x202125,.77);finish('rubber',0x141518,.92);finish('liner',0x080a0c,.97);
 finish('disc',0x77797c,.44,.69);finish('spoke',historic?0xbfc5cd:fast?0x585f67:0x9ca5af,.245,.74);
 finish('brakes',fast?0xc1190f:0x43484d,.34,.33);
 finish('upholstery',historic?0x664a37:0x292d32,.72);finish('mirror',0xb7c1ce,.085,.96);
 finish('optic',panda==='p80'||panda==='p03'?0x586371:0x202935,.13,.67);finish('head',0xbac8d4,.13,.55);finish('running',0xd6e8f4,.14,.38);
 finish('ruby',0x57040d,.17,.33);finish('tail',0xb80919,.21,.23);finish('stop',0x8e121a,.2,.26);
 finish('reverseLens',0xb2b8c2,.17,.53);
 for(const side of ['left','right'])finish(side,historic?0xe46713:0x8d8985,.19,.3);
 return m
}

// Road-car tread/tyre geometry is in metres. Only the exact model/generation
// with confirmed dimensions uses an override; film modified cars retain
// their own meshes and estimates. This affects drawing, never physics.
function wheelFit18(car,p,front){
 const name=car.name;
 const panda=pandaGeneration19(car);
 if(panda==='p80')return {track:front?1.254:1.249,width:.135};
 if(panda==='p03')return {track:front?1.366:1.357,width:.155};
 if(panda==='p12')return {track:front?1.409:1.407,width:.175};
 if(car.brand==='Tesla'&&/^Model Y (2023|Grande Autonomie|Performance)$/.test(name)){
  return name==='Model Y Performance'?{track:front?1.646:1.630,width:front?.255:.275}:{track:1.636,width:.255}
 }
 if(car.brand==='Tesla'&&/Model 3 (Performance )?Highland/.test(name)){
  return name.includes('Performance')?{track:front?1.582:1.560,width:front?.235:.275}:{track:1.584,width:.235}
 }
 if(car.brand==='BYD'&&/^Dolphin (2023|Active|Comfort|Design)$/.test(name))return {track:1.530,width:name.endsWith('Active')?.195:.205};
 if(car.brand==='MINI'&&name==='John Cooper Works E')return {track:front?1.522:1.515,width:.225};
 if(car.brand==='Nissan'&&name==='Skyline GT-R R34')return {track:front?1.480:1.490,width:.245};
 return null
}
// Nominal rim-seat radii: original 135 SR13, 155/80 R13, 175/65 R14, 185/55 R15, 205/50 R17.
const pandaRims20={p80:[.1651,.135],p03:[.1651,.155],p12:[.1778,.175],p26:[.1905,.185],pg:[.2159,.205]};
// Shared strip for the four tyres, outer bead across to inner bead.
// Tread blocks and mould markings are original and follow the wheel spin.
// The four circumferential grooves remain cut into the physical profile.
function tyreSkin22(trail,wide){
 const {ctx:g,texture}=sheet(1024,256);
 texture.wrapS=T.RepeatWrapping;texture.anisotropy=4;
 g.fillStyle='#242528';g.fillRect(0,0,1024,256);
 g.fillStyle='#2d2e30';g.fillRect(0,56,1024,144);
 for(const side of [1,-1]){
  g.save();
  if(side<0){g.translate(1024,256);g.rotate(Math.PI)}
  // Rubber bead, embossed manufacturer's blank and the mould split line.
  for(const y of [5,10,37,42,45,48]){
   g.fillStyle='#191a1c';g.fillRect(0,y,1024,1.5);
   g.fillStyle='#373739';g.fillRect(0,y+1.5,1024,1)
  }
  g.save();g.translate(0,44);g.scale(1,-1);
  g.textAlign='center';g.font='bold 14px sans-serif';
  for(let i=0;i<4;i++){
   const text=i%2?'RADIAL   •   TUBELESS':trail?'ALL TERRAIN':wide?'SPORT':'TOURING';
   for(const [dy,c] of [[1,'#151617'],[0,'#38393b']]){
    g.fillStyle=c;g.fillText(text,i*256+128,29+dy)
   }
  }
  g.restore();
  for(const [y,h] of [[79,7],[110,5]]){
   g.fillStyle='#111214';g.fillRect(0,y-h/2,1024,h);
  }
  const pitch=trail?32:16;
  for(let i=-1;i<=1024/pitch;i++){
   const u=i*pitch+(side<0?pitch*.5:0);
   for(const [color,width] of [['#404143',trail?8:4],['#151618',trail?6:2]]){
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();
    g.moveTo(u,trail?45:53);g.lineTo(u+3,68);g.lineTo(u+10,79);
    g.moveTo(u+3,79);g.lineTo(u+5,91);g.lineTo(u+14,110);
    g.moveTo(u+7,110);g.lineTo(u+13,123);g.stroke()
   }
  }
  g.restore()
 }
 return texture
}

function wheels17(root,car,p,m,low){
 const wheels=[],panda=pandaGeneration19(car),j01=photoReference19(car)===photoProfiles19.miniJ01,r=p.wheel,wide=/super|gt|muscle|coupe|roadster/.test(p.type);
 const suv=/suv|pickup|box|cyber|van|truck/.test(p.type),formula=car.f1;
 const vintage=p.era<1988,dim=p.era<2000;
 const juniper=car.brand==='Tesla'&&car.name.includes('Juniper');
 const teslaAlloy=juniper||car.brand==='Tesla'&&/^Model [3SX]/.test(car.name);
 const ratio=formula?.66:vintage?.55:dim?.62:juniper?.670:suv?.646:wide?.764:.692;
 const trail=p.type==='pickup'||/Wrangler|Gladiator|Defender|Bronco|Land Cruiser|Jimny/.test(car.name);
 const road=!low&&!formula&&p.type!=='truck';
 if(road){
  m.tyre.color.setHex(0xffffff);
  m.tyre.map=tyreSkin22(trail,wide);
  m.tyre.roughness=.84;
  if(!panda&&!j01&&!vintage){
   m.disc.color.setHex(0x606266);
   if(teslaAlloy)m.spoke.color.setHex(juniper?0x646970:0x565c64)
  }
 }
 const fit=pandaRims20[panda],bead=fit?fit[0]:r*ratio,axle=p.front-p.l/2;
 for(const front of [true,false]){
  const spec=wheelFit18(car,p,front);
  const half=fit?fit[1]*.5:spec?spec.width*.5:formula?front?.157:.202:clamp(r*(wide?!front?.432:.37:suv?.354:.327),.076,.164);
  const x=half-.008,rotor=bead*(front?.81:.74),z=axle+(front?0:p.wb);
  const spinTemplate=new T.Group(),parts=new Panels17();
  const tyreUV=[];
  function turn(name,profile,n=low?16:48){
   parts.grid(name,n,profile.length-1,(u,v,i,j)=>{
    const [dx,radius]=profile[j];
    if(road&&name==='tyre'){
     // Use actual lateral position on the tread. The shoulder proportions
     // vary with tyre width, the UVs on each sidewall stay independent.
     const k=Math.min(j,profile.length-1-j);
     const y=k<6?[0,7,23,42,52,56][k]:128-72*dx/(half-.028);
     tyreUV.push(u,1-(dx<0&&k<6?256-y:y)/256)
    }
    return [dx,radius*Math.sin(u*TAU),radius*Math.cos(u*TAU)]
   })
  }
  const shoulder=[[x-.004,bead*.975],[x+.003,bead*1.04],[half,bead*.52+r*.48],[half-.003,r*.936],[x-.005,r*.979],[half-.028,r*.997]];
  const tread=[];
  if(!low&&!formula)for(const dist of [.64,.205,-.205,-.64]){
   const b=dist*(half-.029);
   tread.push([b+.005,r],[b+.003,r-.005],[b-.003,r-.005],[b-.005,r])
  }
  turn('tyre',low?[[x,bead],[x,r*.92],[x-.02,r],[.02-x,r],[-x,r*.92],[-x,bead]]:[...shoulder,...tread,...shoulder.slice().reverse().map(([d,b])=>[-d,b])]);
  if(!low){
   if(!road)for(const d of [.26,.82]){
    const radius=mix(bead,r,d);
    turn('rubber',[[half-.001,radius-.003],[half+.0004,radius],[half-.001,radius+.003]])
   }
   turn('rubber',[[-x,bead],[-x+.005,bead*.87],[x*.5,bead*.87],[x-.006,bead*.94]]);
   turn('disc',[[x-.047,.001],[x-.05,rotor*.47],[x-.055,rotor*.52],[x-.055,rotor],[x-.076,rotor],[x-.076,.001]],40);
   if(!vintage&&!formula&&(wide||car.rank>=3)){
    // Two staggered rows of drilled holes sit just above the rotor face.
    // They spin with the wheel, while the caliper stays on the knuckle.
    const holes=24;
    for(let i=0;i<holes;i++)for(let row=0;row<2;row++){
     const a=TAU*(i+row*.36)/holes;
     const radius=rotor*(.712+row*.169);
     const y=radius*Math.sin(a),z=radius*Math.cos(a);
     parts.grid('liner',2,2,(u,v)=>{
      const b=2*u-1,c=2*v-1;
      return [x-.0543,y+.0034*b*Math.sqrt(1-c*c/2),z+.0034*c*Math.sqrt(1-b*b/2)]
     })
    }
    turn('trim',[[x-.053,rotor*.531],[x-.053,rotor*.558]]);
    turn('chrome',[[x-.054,rotor*.978],[x-.054,rotor]])
   }
   turn('spoke',[[x-.018,bead*.925],[x-.004,bead*.94],[x+.001,bead*.974],[x+.003,bead]]);
   turn('chrome',[[x+.003,bead*.98],[x+.005,bead],[x+.001,bead*1.017]]);
   turn('spoke',[[x-.013,.003],[x-.014,bead*.29],[x-.022,bead*.37],[x-.044,bead*.39]]);
   turn('black',[[x-.009,.001],[x-.01,.028],[x-.015,.031]],32);
   turn('chrome',[[x-.011,.026],[x-.01,.027],[x-.013,.029]],32);
   const polished=road&&!panda&&!j01&&!vintage;
   const carrera=car.brand==='Porsche'&&/^911 Carrera/.test(car.name);
   const fiveEV=car.brand==='Renault'&&/^5 E-Tech/.test(car.name);
   const seal=car.brand==='BYD'&&/^Seal( |$)/.test(car.name);
   const wrangler=car.brand==='Jeep'&&/Wrangler|Gladiator/.test(car.name);
   const classicFive=vintage||p.type==='muscle'||car.brand==='Porsche'||car.brand==='Lamborghini';
   const n=juniper?7:wrangler||seal||fiveEV||teslaAlloy?5:p.type==='pickup'?6:
    panda==='pg'?4:panda==='p03'||panda==='p12'?8:j01?6:
    classicFive||car.brand==='BMW'||car.brand==='Audi'?5:car.brand==='MINI'?8:formula?9:wide?6:suv?7:car.ev?5:8;
   const split=seal||wrangler||teslaAlloy||(!carrera&&p.era>=2005&&!car.ev&&(car.rank>1||wide)&&p.type!=='muscle');
   // Fiat Panda 30 and 169 base trim stamped steel wheels. An authentic
   // flattened dished rim uses the original circular ventilation holes instead
   // of the modern race-style spoke pattern on the previous test.
   if(panda==='p80'||panda==='p03'){
    const outer=bead*(panda==='p80'?.725:.78);
    turn('spoke',[[x-.026,0],[x-.025,bead*.28],[x-.030,bead*.42],[x-.017,bead*.68],[x-.009,bead*.845],[x-.001,bead*.95]],56);
    const holes=panda==='p80'?8:12;
    for(let i=0;i<holes;i++){
     const a=TAU*i/holes;
     const cy=outer*Math.sin(a),cz=outer*Math.cos(a);
     parts.grid('liner',8,6,(u,v)=>{
      const b=2*u-1,c=2*v-1,rad=bead*.101,tan=bead*(panda==='p80'?.115:.077);
      const q=rad*b*Math.sqrt(1-c*c*.5),j=tan*c*Math.sqrt(1-b*b*.5);
      return [x-.008,cy+Math.sin(a)*q+Math.cos(a)*j,cz+Math.cos(a)*q-Math.sin(a)*j]
     })
    }
    turn('spoke',[[x-.003,0],[x-.003,bead*.18],[x-.008,bead*.26],[x-.018,bead*.30]],40);
    turn('black',[[x+.001,0],[x+.001,bead*.141],[x-.003,bead*.17]],32)
   }else for(let j=0;j<n;j++)for(const branch of (split?[-1,1]:[0])){
    const width=panda==='pg'?.24:j01?.16:split?trail?.097:juniper?.081:teslaAlloy?.105:.073:fiveEV?.316:trail?.167:car.ev?.252:carrera?.143:classicFive?.18:.11;
    const profile=[[-1,-.027],[-1,-.004],[-.83,-.001],[-.65,0],[.68,-.001],[1,-.006],[1,-.027]];
    const point=(u,k)=>{
     const [d,b]=profile[k],radius=bead*(.27+.705*u);
     const twist=vintage||trail||carrera?0:teslaAlloy?-.104:car.ev?-.25:-.106;
     const web=polished?1.38-.81*u+.37*u**5:1.6-.81*u;
     const fork=juniper?.116+.022*u:teslaAlloy?.119+.055*u:polished?.043+.141*u:.017+.148*u;
     const a=TAU*j/n+twist*u*u+branch*fork+d*width*web;
     return [x-.021*(1-u)**1.5+b,radius*Math.sin(a),radius*Math.cos(a)]
    };
    if(polished){
     // Dark cast sidewalls meet a machined lip. The two adjacent grids
     // share the outline instead of a second, floating chrome overlay.
     const face=trail||car.ev?'black':'trim';
     const shoulder=car.ev&&!split?3:2;
     parts.grid(face,6,shoulder-1,(u,v,i,k)=>point(u,k));
     parts.grid('spoke',6,4-shoulder,(u,v,i,k)=>point(u,k+shoulder));
     parts.grid(face,6,2,(u,v,i,k)=>point(u,k+4));
     parts.grid('chrome',6,1,(u,v,i,k)=>point(u,shoulder+k-1))
    }else{
     parts.grid('spoke',7,profile.length-1,(u,v,i,k)=>point(u,k));
     if(!vintage&&!formula)parts.grid(j01?'trim':'chrome',7,1,(u,v)=>{
      const q=point(u,2+v);q[0]+=.0006;return q
     })
    }
   }
   const bolts=panda==='p80'||panda==='p03'?4:trail&&p.type==='pickup'&&!wrangler?6:5;
   for(let j=0;j<bolts;j++){
    const a=TAU*j/bolts;
    if(polished){
     // Recessed socket with a hex bolt at each stud position.
     const pcd=Math.min(bead*.258,trail?.068:.056);
     const socket=(finish,n,rings)=>parts.grid(finish,n,rings.length-1,(u,v,i,k)=>{
      const [h,r]=rings[k];
      return [x+h,pcd*Math.sin(a)+r*Math.sin(TAU*u),pcd*Math.cos(a)+r*Math.cos(TAU*u)]
     });
     socket('black',10,[[-.018,.013],[-.009,.011],[-.009,.001]]);
     socket('disc',6,[[-.010,.008],[-.007,.007],[-.007,.001]])
    }else parts.volume('trim',[x-.013,.047*Math.sin(a),.047*Math.cos(a)],[.005,.007,.007],.72,0,8)
   }
  }else{
   turn('spoke',[[x,0],[x-.014,bead*.81],[x,bead]]);
   for(let i=0;i<5;i++)parts.grid('black',1,1,(u,v)=>{
    const dist=bead*(.29+u*.53),a=TAU*i/5+v*.74;
    return [x+.001,dist*Math.sin(a),dist*Math.cos(a)]
   })
  }
  parts.attach(spinTemplate,m);
  if(road)spinTemplate.getObjectByName('coach17_tyre').geometry.setAttribute('uv',new T.Float32BufferAttribute(tyreUV,2));
  const casting=new Panels17();
  if(road&&!panda&&!j01&&!vintage){
   // Cast caliper follows the rotor. Reinforcing pads are stationary.
   const dir=front?1:-1;
   casting.volume('brakes',[x-.041,.008,dir*rotor*.827],[.012,rotor*.46,rotor*.18],.49,0,12);
   for(const sy of [-1,1])casting.volume('brakes',[x-.036,.008+sy*rotor*.257,dir*rotor*.792],[.012,rotor*.127,rotor*.183],.52,dir*sy*.18,8)
  }else if(!low)casting.volume('brakes',[x-.041,.015,(front?1:-1)*rotor*.84],[.014,rotor*.5,rotor*.21],.52);
  for(const side of [-1,1]){
   const hub=new T.Group(),spin=spinTemplate.clone();
   const fixed=new T.Group();casting.attach(fixed,m);
   spin.scale.x=fixed.scale.x=side;
   // The tyre has its own inner and outer imprint. Keep the two tread
   // faces in world order when the rim is mirrored on the opposite hub.
   if(road)spin.getObjectByName('coach17_tyre').scale.x=side;
   hub.position.set(side*(spec?spec.track*.5:p.w*.5-half-(formula?0:.019)),r,z);
   hub.add(spin,fixed);root.add(hub);
   wheels.push({hub,spin,front,r,rim:bead,width:half*2})
  }
 }
 return wheels
}

function finishCar17(root,panels,car,p,m,low){
 panels.attach(root,m);
 const wheels=wheels17(root,car,p,m,low);
 const bodies=root.children.filter(b=>b.isMesh);
 const dims=[p.l,p.w,p.h];shadow(root,p.w,p.l);
 let triangles=0;
 root.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3});
 Object.assign(root.userData,{coach17:true,low17:low,visual17:dims,triangles11:triangles,damageBodies07:bodies,wheels11:wheels});
 function lamp(key,col,intensity){m[key].emissive.setHex(col);m[key].emissiveIntensity=intensity}
 root.userData.update=(steer,v,h,brake,ctrl)=>{
  for(const w of wheels){
   if(w.front)w.hub.rotation.y=-steer*.36;
   w.spin.rotation.x-=v*h/w.r
  }
  const stop=brake>.05;
  lamp('head',0xe8f7ff,ctrl?.lamp===2?3:ctrl?.lamp?1.52:0);
  lamp('running',0xd6f4ff,ctrl?.on===false||p.era<2006?0:.68);
  lamp('reverseLens',0xe6e9f1,ctrl?.gear==='R'?1.65:0);
  lamp('tail',0xf60c11,stop?1.69:ctrl?.lamp?.89:.32);lamp('stop',0xff0908,stop?2.16:0);
  for(const side of [-1,1])lamp(side<0?'left':'right',0xff6900,ctrl?.pulse&&(ctrl.ind===2||ctrl.ind===side)?2.4:0)
 };
 root.userData.update(0,0,0,0);return root
}
