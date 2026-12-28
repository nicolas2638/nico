// Film-inspired geometry modeled for gameplay, not a scan of either screen-used car.
// Front is -Z. Wheel and steering meshes remain independent and animated.
function blower10(parent,x,y,z,scale=1){
 const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);parent.add(g);
 const polished=new T.MeshStandardMaterial({color:0xc2c4c6,metalness:.89,roughness:.22}),dark=coat(0x191b1d),red=coat(0x5c211e);
 molded(g,dark,0,.035,0,.48,.12,.58,.035,.01);
 molded(g,polished,0,.128,.018,.39,.145,.45,.039,.012);
 for(let i=0;i<6;i++)molded(g,polished,0,.128,-.172+i*.073,.408,.144,.015,.007,.003);
 molded(g,polished,0,.245,.031,.48,.13,.35,.039,.014);
 for(const d of [-1,0,1]){
  const o=quadMesh(g,new T.CylinderGeometry(.061,.061,.041,28),dark,d*.145,.25,-.155);o.rotation.x=A;
  const r=quadMesh(g,new T.TorusGeometry(.062,.006,8,32),polished,d*.145,.25,-.181);
  const p=quadMesh(g,new T.CircleGeometry(.051,24),red,d*.145,.25,-.184);p.rotation.y=Math.PI
 }
 for(const v of [-.045,.095]){
  const wheel=quadMesh(g,new T.CylinderGeometry(.061,.061,.047,28),polished,0,.09+v,-.31);wheel.rotation.x=A;
  const ring=quadMesh(g,new T.TorusGeometry(.055,.007,7,28),dark,0,.09+v,-.34)
 }
 return g
}
function filmCar10(car,paint){
 const sky=car.film==='skyline',root=new T.Group(),[L,W,H]=car.size,w=W*.5,r=sky?.323:.355,base=sky?.13:.15;
 const metal=surface(sky?0xc0c6ce:0x17191b),blue=surface(0x164fad),rubber=coat(0x101215),trim=coat(0x23252a),chrome=new T.MeshStandardMaterial({color:0xc7c8cb,metalness:.84,roughness:.24}),glassMat=surface(0x222a37,true);
 const headlamps=[];const stop=solid(0xa41b1f),head=solid(0xe3e9f2),amber=solid(0x723719),reverse=solid(0x62666b);
 const width=polyCurve(sky?[.88,.97,1,.97,.92,.93,.97,1,.93]:[.91,.99,1,.977,.95,.963,1,1,.94]);
 const height=polyCurve(sky?[.60,.70,.735,.77,.827,.83,.80,.777,.743]:[.66,.745,.79,.798,.82,.836,.905,.91,.823]);
 const axle=sky?[.915/4.6,1-1.020/4.6]:[1.10/5.28,1-1.208/5.28],az=axle.map(x=>(x-.5)*L);
 const arch=z=>{const d=Math.min(...az.map(x=>Math.abs(x-z))),rr=r+.027;return d>=rr+.025?base:d>=rr?mix(r,base,(d-rr)/.025):r+Math.sqrt(rr*rr-d*d)};
 // Low, wide front end and distinct rear quarters; coherent horizontal section.
 const top=(u,v)=>{const a=Math.abs(v),z=(u-.5)*L,hood=height(u);return [v*w*width(u)*(.974-.022*a),hood+.033*(1-a*a)-.021*a**8,z+(u<.07?.095*(1-u/.07)*a**4:u>.94?-.055*(u-.94)/.06*a**4:0)]};
 const side=(u,t,s)=>{const z=(u-.5)*L,y=height(u)-t*(height(u)-base),floor=arch(z),ty=Math.max(floor,y),f=1-.04*t+.045*Math.sin(t*Math.PI)-.024*Math.sin(t*TAU);
  return [s*w*width(u)*f,ty-.007,z]};
 const end=(back,x,t)=>{const u=back?1:0,c=top(u,x),q=side(u,t,1);return [x*q[0],mix(c[1],q[1],Math.min(1,t*1.14)),c[2]+(back?1:-1)*.025*Math.sin(t*Math.PI)*(1-x*x)]};
 gridSkin(root,metal,105,24,(u,v)=>top(u,v*2-1));
 for(const back of [false,true])gridSkin(root,metal,32,12,(u,v)=>end(back,u*2-1,v));
 for(const s of [-1,1]){
  gridSkin(root,metal,210,14,(u,v)=>side(u,v,s));
  for(const z of az){
   // Inner wheel well viewed through the properly cut wheel arch.
   gridSkin(root,rubber,42,4,(u,v)=>{const a=Math.PI*u,zz=z+Math.cos(a)*(r+.029),yy=r+Math.sin(a)*(r+.029);return [s*(w*.98-.19*v),yy,zz]});
   const rim=quadMesh(root,new T.CircleGeometry(r+.055,48),rubber,s*(w-.2),r,z);rim.rotation.y=A;
  }
  pathTube(root,sky?blue:chrome,Array.from({length:34},(_,i)=>{const p=side(.29+.47*i/33,.9,s);p[0]+=s*.011;return p}),sky?.017:.008,40,7);
  for(const u of sky?[.33,.69]:[.39,.72])pathTube(root,rubber,Array.from({length:20},(_,i)=>{const p=side(u+.025*i/19,i/19,s);p[0]+=s*.004;return p}),.0027,20,5);
  const handle=side(sky?.627:.649,.14,s);const h=molded(root,sky?trim:chrome,...handle,.135,.021,.009,.006,.002);h.rotation.y=s*A;
  if(sky){
   // The blue side graphics are actual mesh strips attached to the body, not screen art.
   gridSkin(root,blue,30,4,(u,v)=>{const p=side(.25+.55*u,.49-.34*u+.18*v*(.75+.25*Math.sin(u*Math.PI)),s);p[0]+=s*.007;return p});
   gridSkin(root,blue,27,3,(u,v)=>{const p=side(.33+.49*u,.73-.44*u+.045*v,s);p[0]+=s*.008;return p})
  }
  const pos=[s*(w+.08),sky?1.00:1.04,-L*.123];
  pathTube(root,trim,[[s*w*.86,.81,-L*.15],pos],.026,12,8);
  const mm=quadMesh(root,new T.SphereGeometry(.11,32,16),sky?metal:chrome,...pos);mm.scale.set(1.05,.60,.82);
  const mir=quadMesh(root,new T.SphereGeometry(.095,24,12),glassMat,pos[0],pos[1],pos[2]+.057);mir.scale.set(.98,.56,.27)
 }
 // Painted roof, clear windshield/backlight and independently sealed side glass.
 const z0=sky?.297:.35,z1=sky?.455:.516,z2=sky?.675:.666,z3=sky?.82:.855;
 const roof=(u,v)=>{const f=clamp((u-z0)/(z3-z0),0,1),t=u<z1?clamp((u-z0)/(z1-z0),0,1):u>z2?clamp((z3-u)/(z3-z2),0,1):1,tt=t*t*(3-2*t),p=top(u,v);return [mix(p[0],v*w*(sky?.79:.735),tt),mix(p[1]-.009,H-.105*v*v,tt)+.018*Math.sin(Math.PI*f),(u-.5)*L-.04*(1-v*v)]};
 for(const [a,b,mat] of [[z0,z1,glassMat],[z1,z2,metal],[z2,z3,glassMat]])gridSkin(root,mat,28,30,(u,v)=>roof(mix(a,b,u),v*2-1));
 for(const s of [-1,1]){
  const f=(u,v)=>{const a=top(u,s),b=roof(u,s);return a.map((q,i)=>mix(q,b[i],v))};
  gridSkin(root,glassMat,52,5,(u,v)=>f(mix(z0,z3,u),v));
  for(const t of [0,1])pathTube(root,sky?rubber:chrome,Array.from({length:35},(_,i)=>f(mix(z0,z3,i/34),t)),sky?.012:.007,40,8);
  for(const [a,b] of [[z0,z0+.022],[.619,.64],[z3-.05,z3]])gridSkin(root,sky?rubber:metal,8,8,(u,v)=>{const a1=f(mix(a,b,u),v);a1[0]+=s*.006;return a1})
 }
 const atEnd=(back,k,t,offset=.013)=>{const p=end(back,k,t);p[2]+=offset*(back?1:-1);return p};
 const panelEnd=(back,mat,l,r,a,b)=>gridSkin(root,mat,24,8,(u,v)=>atEnd(back,mix(l,r,u),mix(a,b,v)));
 if(sky){
  for(const c of [-1,1]){
   const stripe=(u,v)=>{const p=top(u,c*(.08+.105*v));p[1]+=.004;return p};
   gridSkin(root,blue,30,4,(u,v)=>stripe(u*z0,v));
   gridSkin(root,blue,30,4,(u,v)=>stripe(z3+(1-z3)*u,v));
   gridSkin(root,blue,28,4,(u,v)=>{const p=roof(mix(z1,z2,u),c*(.08+.12*v));p[1]+=.004;return p});
   const k=c*.68;
   panelEnd(false,rubber,k-.225,k+.225,.05,.36);
   const p=atEnd(false,k,.18,.027);
   const lightCase=molded(root,glassMat,...p,.33,.111,.044,.017,.007);
   for(const j of [-1,1])molded(root,head,p[0]+j*.071,p[1],p[2]-.028,.100,.060,.019,.012,.003);
   for(const j of [-1,1]){
    const x=(.52+.18*j)*c,p=atEnd(true,x,.22,.04);
    const disk=quadMesh(root,new T.CylinderGeometry(.102,.102,.018,36),rubber,...p);disk.rotation.x=A;
    const ring=quadMesh(root,new T.TorusGeometry(.086,.014,9,36),stop,p[0],p[1],p[2]+.011);
    quadMesh(root,new T.CircleGeometry(.065,36),j===-1?reverse:stop,p[0],p[1],p[2]+.012)
   }
  }
  panelEnd(false,rubber,-.40,.40,.12,.42);
  panelEnd(false,rubber,-.67,.67,.59,.91);
  for(let j=0;j<7;j++)molded(root,chrome,0,.22+j*.023,-L*.5-.035,.94,.004,.012,.001);
  molded(root,blue,0,.117,-L*.5-.028,1.75,.043,.15,.014);
  for(const s of [-1,1])molded(root,blue,s*.57,.988,L*.35,.063,.425,.24,.011,.006);
  const wing=new T.Group();root.add(wing);wing.position.set(0,1.226,L*.347);
  gridSkin(wing,blue,40,7,(u,v)=>[(u-.5)*1.78,.036*Math.sin(v*Math.PI)+.022*Math.abs(u-.5)*2,(v-.5)*.37]);
  for(const s of [-1,1])molded(wing,blue,s*.885,.043,0,.032,.144,.39,.012);
 }else{
  panelEnd(false,rubber,-.92,.92,.045,.58);
  for(let j=0;j<12;j++){const p=atEnd(false,0,.075+.043*j,.020);molded(root,trim,...p,1.64,.007,.012,.001)}
  for(const s of [-1,1]){
   const p=atEnd(false,s*.67,.21,.03);
   molded(root,rubber,...p,.396,.169,.045,.011,.004);
   for(let j=0;j<3;j++)molded(root,trim,p[0],p[1]-.045+j*.044,p[2]-.028,.37,.017,.012,.002);
   for(const j of [-1,1]){
    const lamp=quadMesh(root,new T.CylinderGeometry(.075,.075,.027,32),head,p[0]+j*.095,p[1],p[2]-.05);lamp.rotation.x=A;lamp.visible=false;headlamps.push(lamp);
   }
   const l=atEnd(false,s*.82,.73,.027);molded(root,amber,...l,.16,.048,.035,.009);
   const q=atEnd(true,s*.52,.24,.03);molded(root,chrome,...q,.76,.158,.037,.023,.009);molded(root,stop,q[0],q[1],q[2]+.027,.69,.109,.022,.015,.004);
   for(let n=0;n<3;n++)molded(root,trim,q[0]+(n-1)*.21,q[1],q[2]+.042,.016,.105,.01,.002);
  }
  for(const back of [false,true]){const p=atEnd(back,0,.68,.045);molded(root,chrome,...p,1.87,.092,.166,.035,.013)}
  blower10(root,0,.825,-L*.255,1.0)
 }
 const wheels=[],pr={c:car,type:'sport',sport:true,compact:false,mini:false,dolphin:false,tesla:false};
 for(const side of [-1,1])for(let i=0;i<2;i++)wheels.push(detailedWheel(root,pr,side,i?1:-1,r,az[i],w));
 const plate=sheet(512,110);plate.ctx.font='bold 59px Arial';plate.ctx.textAlign='center';plate.ctx.fillStyle='#eeeeef';plate.ctx.fillText(sky?'GT-R':'R/T',256,78);
 panel(root,0,.573,L*.5+.048,.19,.046,plate.texture);
 shadow(root,W,L);root.userData.film10=car.film;root.userData.damageBodies07=root.children.filter(o=>o.isMesh&&o.material===metal);
 root.userData.update=(steer,v,h,brake,c)=>{
  for(const k of wheels){if(k.f===-1)k.hub.rotation.y=-steer*.36;k.spin.rotation.x-=v*h/r}
  headlamps.forEach(m=>m.visible=!!c?.lamp);
  stop.color.set(brake>.05?0xff3932:c?.lamp?0xdb2122:0x971316);head.color.set(c?.lamp?0xeaf8ff:0x9ca5b0);amber.color.set(c?.pulse?0xff9920:0xa55424);reverse.color.set(c?.gear==='R'?white:0x65696b)
 };
 return root
}

function makeFilmCabin10(o){
 const {scene,wheel,car,bodyColor,mirrors,hits,pin,box,lettering,display,base,leather,metal,steel,knob,wire}=o;
 const sky=car.film==='skyline',cx=sky?-.425:.43,dir=sky?-1:1,chrome=new T.MeshStandardMaterial({color:0xc2c9ce,metalness:.82,roughness:.27}),blackMat=coat(0x16191b),seat=photoMaterial06('leather',{color:sky?0x9ca9bd:0xc8cacb,repeatX:5,repeatY:4,normal:.37,roughness:.79,env:.22});
 const gauges=[],dark=coat(0x0d1117),blue=coat(0x24427e),buttons=new T.Group();scene.add(buttons);
 const dsh=(u,v)=>{const x=cx+(u-.5)*1.84;return [x,-.207-.055*v+.024*Math.cos((x-cx)*Math.PI*1.1),mix(-1.48,-.815+.17*(x-cx)**2,v)]};
 gridSkin(scene,seat,62,18,dsh);
 box(blackMat,cx,-.442,-1.02,1.81,.285,.36,.045);
 if(sky){
  gridSkin(scene,blackMat,32,12,(u,v)=>{const x=-.24+u*.48;return [x,-.19+.080*Math.sin(Math.PI*u)-.015*v,-.82+.11*v]});
  box(dark,0,-.268,-.823,.459,.164,.043,.039);
 }else{
  box(chrome,0,-.254,-.81,.615,.169,.034,.012);
  box(blackMat,0,-.254,-.784,.597,.153,.025,.009);
  for(const s of [-1,1])box(chrome,cx+s*.43,-.338,-.765,.315,.009,.012,.002)
 }
 function analog(x,y,z,r,max,label,reading,minor=false){
  const grp=new T.Group();grp.position.set(x,y,z);scene.add(grp);
  const housing=quadMesh(grp,new T.CylinderGeometry(r*1.1,r*1.1,.030,40),chrome,0,0,-.012);housing.rotation.x=A;
  const {ctx:g,texture}=sheet(256,256);
  g.fillStyle=sky?'#111820':'#101214';g.fillRect(0,0,256,256);
  g.beginPath();g.arc(128,128,121,0,TAU);g.strokeStyle=sky?'#9db9dd':'#b8b8b2';g.lineWidth=3;g.stroke();
  const start=Math.PI*.76,span=Math.PI*1.48,ticks=minor?5:max<=10?8:10;
  for(let i=0;i<=ticks*5;i++){
   const a=start+span*i/(ticks*5),x=Math.cos(a),y=Math.sin(a),big=i%5===0;
   g.strokeStyle=i>ticks*4&&label==='x1000'?'#ff5743':'#e6e8df';g.lineWidth=big?3:1.2;g.beginPath();g.moveTo(128+101*x,128+101*y);g.lineTo(128+(big?85:93)*x,128+(big?85:93)*y);g.stroke();
   if(big){g.fillStyle='#deded6';g.font='600 17px Arial';g.textAlign='center';g.fillText(String(Math.round(max*i/(ticks*5))),128+67*x,134+67*y)}
  }
  g.font='600 20px Arial';g.textAlign='center';g.fillStyle='#c2cec6';g.fillText(label,128,173);
  const face=quadMesh(grp,new T.CircleGeometry(r,52),new T.MeshBasicMaterial({map:texture}),0,0,.005);
  const needle=new T.Group();grp.add(needle);needle.position.z=.008;
  molded(needle,solid(sky?0xff573f:0xf2bd77),r*.32,0,0,r*.78,.006,.003,.001,.0004);
  quadMesh(grp,new T.CircleGeometry(r*.14,24),chrome,0,0,.017);
  gauges.push({needle,max,reading,start,span})
 }
 if(sky){
  analog(-.111,-.254,-.791,.077,300,'km/h',s=>Math.abs(s.v)*3.6);
  analog(.099,-.254,-.791,.077,9,'x1000',s=>s.rpm*9);
  analog(-.229,-.258,-.791,.038,100,'FUEL',s=>s.sport.energy*100,true);
  analog(.211,-.258,-.791,.037,100,'TEMP',s=>Math.min(100,s.sport.temp),true);
  display(cx,-.232,-.74,.19,.111,'cluster',-.07,.05);
 }else{
  analog(-.204,-.256,-.765,.064,260,'km/h',s=>Math.abs(s.v)*3.6);
  analog(-.061,-.256,-.765,.064,7,'x1000',s=>s.rpm*7);
  analog(.074,-.256,-.765,.049,100,'FUEL',s=>s.sport.energy*100,true);
  analog(.195,-.256,-.765,.049,100,'TEMP',s=>Math.min(100,s.sport.temp),true);
  // External tachometer and prominent hood blower visible from the driver's actual side.
  analog(.03,-.12,-.97,.048,8,'RPM',s=>s.rpm*8);
  blower10(scene,cx,-.245,-2.62,.92);
 }
 const control=(parent,key,label,x,y,z,w=.055,h=.03)=>{
  const b=molded(parent,knob,x,y,z,w,h,.017,.007,.002);lettering(parent,label,x,y,z+.010,w*.89,h*.82,key==='hazards'?'#ff5135':'#e8ebdf',600);pin(b,label,key,x,y,z+.013,w+.004,h+.004,parent)
 };
 box(dark,cx,-.437,-.71,.32,.31,.16,.035);
 if(sky){
  for(const x of [cx-.073,cx+.073]){box(blackMat,x,-.345,-.625,.13,.06,.025,.010);for(let j=0;j<4;j++)box(metal,x,-.367+j*.013,-.608,.112,.003,.009,.001)}
  for(const [i,[k,l]] of [['hazards','△'],['air','A/C'],['fan','FAN'],['demist','MAX']].entries())control(buttons,k,l,cx+(i-1.5)*.069,-.416,-.605)
 }else{
  box(chrome,cx,-.341,-.618,.257,.081,.036,.009);
  for(const s of [-1,1]){const p=quadMesh(scene,new T.CylinderGeometry(.026,.026,.031,28),blackMat,cx+s*.089,-.34,-.589);p.rotation.x=A;pin(null,s>0?'Volume +':'Volume -',s>0?'louder':'quieter',cx+s*.089,-.34,-.569,.059,.059)}
  lettering(scene,'AM FM',cx,-.34,-.591,.105,.035);
 }
 for(const [i,[k,l]] of [['lamps','LIGHT'],['wiper','WIPER'],['power','IGN'],['hazards','△']].entries())control(buttons,k,l,cx+dir*.2+(i-1.5)*.065,-.48,-.604,.057,.032);
 // Transmission and hand brake.
 box(blackMat,cx,-.604,-.386,.27,.15,.78,.045).rotation.x=-.096;
 const boot=quadMesh(scene,new T.ConeGeometry(.078,.098,24),seat,cx,-.486,-.426);
 pathTube(scene,chrome,[[cx,-.455,-.426],[cx,-.365,-.417],[cx,-.337,-.414]],.013,10,8);
 const gear=quadMesh(scene,new T.SphereGeometry(.041,24,16),sky?blue:chrome,cx,-.316,-.414);gear.scale.set(1,.86,.98);pin(gear,'Sélection D/N/R/P','selector',cx,-.314,-.365,.086,.084);
 pathTube(scene,blackMat,[[cx+.079*dir,-.553,-.26],[cx+.079*dir,-.466,-.145]],.022,10,8);
 pin(null,'Frein à main','parking',cx+.079*dir,-.466,-.145,.066,.09);
 for(const side of [-1,1]){
  const X=cx+side*.9;
  wire(seat,[[X,-.212,-1.16],[X*.98,.077,-.81],[X*.94,.445,-.315]],sky?.042:.039,28);
  wire(blackMat,[[X-side*.025,-.18,-1.16],[X*.96-side*.027,.06,-.81],[X*.92-side*.026,.439,-.31]],.015,25);
  box(seat,X,-.443,-.38,.118,.47,1.42,.054);
  box(sky?blue:chrome,X-side*.07,-.311,-.62,.025,.045,.58,.012);
  box(blackMat,X-side*.082,-.409,-.46,.11,.08,.51,.025);
  const holder=new T.Group();holder.position.set(X+side*.153,-.088,-.87);holder.rotation.y=-side*.27;scene.add(holder);
  molded(holder,sky?bodyColor:chrome,0,0,-.019,.237,.124,.068,.036,.008);
  const mirror=quadMesh(holder,new T.ShapeGeometry(smoothRect(.211,.106,.024)),new T.MeshBasicMaterial({color:0xffffff}),0,0,.022);
  mirrors.push({mirror,d:side});pin(null,'Rétroviseurs','mirror',0,0,.026,.21,.11,holder)
 }
 box(seat,cx,.487,-.62,1.85,.077,1.19,.025).rotation.x=-.04;
 const mid=new T.Group();mid.position.set(cx*.7,.245,-.81);scene.add(mid);
 molded(mid,dark,0,0,-.013,.253,.086,.031,.023,.007);
 const central=quadMesh(mid,new T.ShapeGeometry(smoothRect(.211,.106,.022)),new T.MeshBasicMaterial({color:0xffffff}),0,0,.006);central.scale.y=.64;mirrors.push({mirror:central,d:0});
 // Real 3-spoke wheel shape without modern cruise or tablet buttons.
 wheel.position.set(0,-.315,-.637);wheel.rotation.x=-.23;scene.add(wheel);
 const R=sky?.166:.185,hoop=Array.from({length:72},(_,i)=>{const a=i*TAU/72;return [Math.cos(a)*R,Math.sin(a)*R,0]});
 pathTube(wheel,seat,hoop,sky?.019:.015,80,12,true);
 for(const a of [0,TAU/3,TAU*2/3]){
  const spoke=molded(wheel,chrome,Math.cos(a)*.09,Math.sin(a)*.09,.005,.14,.029,.012,.006,.003);spoke.rotation.z=a
 }
 const hub=quadMesh(wheel,new T.CylinderGeometry(.057,.066,.037,32),blackMat,0,0,.027);hub.rotation.x=A;
 lettering(wheel,sky?'GT-R':'R/T',0,0,.052,.082,.031);pin(hub,'Klaxon','horn',0,0,.054,.11,.11,wheel);
 return {update(sim){for(const {needle,max,reading,start,span} of gauges)needle.rotation.z=-start-span*clamp(reading(sim)/max,0,1)}}
}
