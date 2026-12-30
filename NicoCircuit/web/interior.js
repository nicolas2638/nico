function formulaInterior(car,paint,track,execute){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(63,1,.014,7);
 const {brand,f1}=car,mini=brand==='MINI',tesla=brand==='Tesla',byd=brand==='BYD',yoke=f1||/Plaid|Cybertruck|Cybercab/.test(car.name);
 const dash=new Batch(),rim=new Batch(),lamps=new Batch(),wheel=new T.Group();
 scene.add(new T.HemisphereLight(0xfffaff,0xafbdca,1.6));const sun=new T.DirectionalLight(0xffedda,1.7);sun.position.set(-2,3,-2);scene.add(sun);
 const dark=0x141b24,leather=0x242932,edge=0x414d5e,accent=mini?0xf9a33e:byd?0x50c5f9:tesla?0xbb9166:paint;
 const wheelZ=f1?-.62:-.632;
 wheel.position.set(0,f1?-.274:-.323,wheelZ);wheel.rotation.x=-.26;scene.add(wheel);
 const screens=[],ray=new T.Raycaster();let extra=false;const buttons=[];
 function tap(x,y){
  ray.setFromCamera(new V(x,y,0),eye);
  const hit=ray.intersectObjects(buttons,false)[0];if(hit){if(hit.object.userData.key==='screen'){extra=!extra;last=-1}else execute(hit.object.userData.key);return true}
  if(screens.some(v=>ray.intersectObject(v.p).length)){extra=!extra;last=-1;return true}return false
 }
 function screen(root,x,y,z,w,h,format){
  const elem=sheet(format==='round'?384:512,format==='round'?384:256);
  const p=panel(root,x,y,z,w,h,elem.texture);if(root===scene)p.rotation.x=-.145;
  elem.texture.minFilter=T.LinearFilter;elem.texture.generateMipmaps=false;
  screens.push({...elem,format,p})
 }
  const carbon=coat(0x171b20,0x52575d,72),nose=surface(paint),fiber=sheet(128,128);
  fiber.ctx.fillStyle='#15191d';fiber.ctx.fillRect(0,0,128,128);
  for(let y=0;y<128;y+=8)for(let x=0;x<128;x+=8){
   fiber.ctx.fillStyle=((x+y)%16===0?'#39404a':'#242a30');fiber.ctx.fillRect(x,y,7,3)
  }
  fiber.texture.wrapS=fiber.texture.wrapT=T.RepeatWrapping;fiber.texture.repeat.set(7,7);
  carbon.map=fiber.texture;
  // Curved front monocoque and rounded side walls.
  gridSkin(scene,nose,40,22,(u,v)=>{const a=(u-.5)*Math.PI,z=mix(-.66,-2.8,v),r=mix(.26,.12,v);return [Math.sin(a)*r,-.43+Math.cos(a)*r*.66+v*.025,z]});
  for(const d of [-1,1]){
    gridSkin(scene,nose,30,16,(u,v)=>{const a=(u-.5)*Math.PI;return [d*(.32+.09*Math.sin(Math.PI*v)+.065*Math.sin(a)),-.34+.09*Math.cos(a),mix(.29,-1.28,v)]});
    pathTube(scene,carbon,[[d*.30,-.27,.3],[d*.30,-.24,-.25],[d*.32,-.22,-.83],[d*.36,-.23,-1.19]],.024,30,12)
  }
  pathTube(scene,carbon,[[-.48,.13,-.43],[-.35,.20,-.77],[-.18,.18,-1.05],[0,.164,-1.12],[.18,.18,-1.05],[.35,.20,-.77],[.48,.13,-.43]],.024,46,12);
  for(const s of [-1,1]){
   dash.rod([s*.325,-.331,.255],[s*.362,-.269,-1.33],.103,paint,12,.089);

   dash.rod([s*.58,-.35,-1.88],[s*.897,-.35,-1.88],.332,black,36);
   dash.rod([s*.28,-.35,-1.108],[s*.652,-.375,-1.832],.048,dark)
  }
  dash.rod([0,-.259,-1.202],[0,.164,-1.086],.016,black,8)
 {
  for(const s of [-1,1]){
   rim.rod([s*.156,-.077,0],[s*.166,.086,0],.028,black,10);
   rim.rod([s*.166,.086,0],[s*.105,.095,0],.019,leather);
   rim.rod([s*.156,-.077,0],[s*.074,-.105,0],.022,black)
  }
  rim.box(0,-.097,0,.173,.027,.039,dark)
 }
 if(f1){
  molded(wheel,carbon,0,0,0,.263,.2,.05,.024,.004);
  molded(wheel,coat(0x0a0c10,0x353c44,40),0,.005,.021,.205,.135,.021,.009,.002);
  screen(wheel,0,.006,.035,.19,.116,'formula');
  for(const d of [-1,1])for(let i=0;i<4;i++){
   const touch=quadMesh(wheel,new T.PlaneGeometry(.032,.029),new T.MeshBasicMaterial({visible:false,side:T.DoubleSide}),d*.111,.032-i*.03,.039);
   touch.userData.key=(d<0?['driveMode','lamps','screen','mute']:['cruise','faster','slower','controls'])[i];buttons.push(touch)
  }
  for(let i=0;i<8;i++)rim.rod([(i-3.5)*.026,.08,.024],[(i-3.5)*.026,.08,.033],.007,i<4?0x44ff93:red,8);
  for(const s of [-1,1])for(let i=0;i<4;i++)rim.rod([s*.111,.032-i*.03,.022],[s*.111,.032-i*.03,.039],.011,[0x39e3fd,red,0x6bfd91,0xfacd49][i],8)
 }
 dash.mesh(scene);rim.mesh(wheel);lamps.mesh(scene,'flat');
 const shiftLights=singleSeater17(scene,wheel,car,carbon);
 let last=-1;
 function update(sim,view,lookX,lookY){
  eye.aspect=view.aspect;eye.fov=view.fov;eye.rotation.order='YXZ';eye.rotation.y=-lookX;eye.rotation.x=lookY-(f1?.106:.125);eye.updateProjectionMatrix();
  const v=sim.v,steer=clamp(sim.turn*.66+track.atS(sim.s).k*18*clamp(v/6,0,1),-1,1);
  wheel.rotation.z=-steer*(yoke?1.05:1.93);shiftLights(sim.rpm);
  if(sim.time-last<.055&&last>=0)return;
  last=sim.time;
  for(const {ctx:g,c,texture,format} of screens){
   const w=c.width,h=c.height,speed=Math.round(Math.abs(v)*3.6),circle=format==='round';
   g.clearRect(0,0,w,h);g.fillStyle='#081222';g.beginPath();if(circle)g.arc(w/2,h/2,w/2,0,TAU);else g.rect(0,0,w,h);g.fill();
   g.save();g.clip();g.textAlign='center';g.fillStyle='#f9ffff';
   if(extra){
    g.fillStyle='#82f6c2';g.font='bold 34px Arial';g.fillText('TOUR  '+(sim.completed+1),w/2,circle?116:68);
    g.font='bold '+(circle?57:76)+'px Arial';g.fillStyle='white';g.fillText(clock(sim.lapTime),w/2,circle?203:157);
    g.font='bold 32px Arial';g.fillText(speed+' km/h   ·   '+gearLabel(sim),w/2,circle?265:212);
    g.restore();texture.needsUpdate=true;continue
   }
   const cx=format==='map'?116:w/2,cy=circle?210:155;
   g.font='bold '+(circle?118:format==='map'?119:143)+'px Arial';g.fillText(speed,cx,cy);
   g.font='bold 30px Arial';g.fillStyle='#91b6d2';g.fillText('km/h',cx,cy+43);
   g.font='bold 48px Arial';g.fillStyle='#69f2cc';g.fillText(gearLabel(sim),circle?cx:format==='map'?217:w-65,circle?309:cy);
   if(circle){
    g.beginPath();g.arc(cx,192,169,2.26,2.26+4.92*Math.max(.015,sim.rpm));g.lineWidth=18;g.strokeStyle='#ffae47';g.stroke()
   }else{
    for(let i=0;i<28;i++){g.fillStyle=i/28<sim.rpm?(i>22?'#ff5337':'#6ff6de'):'#20364a';g.fillRect(16+i*17.3,231,13,10)}
    if(format==='map')drawMap(g,track,sim,267,11,232,199,7);
    else{g.font='bold 30px Arial';g.fillStyle='#b9ccdf';g.fillText('T '+(sim.completed+1),65,cy)}
   }
   g.restore();texture.needsUpdate=true
  }
 }
 return {scene,eye,update,tap}
}
function isMini24(car){return car.brand==="MINI"&&["Cooper E","Cooper SE","Cooper S"].includes(car.name)}
function cockpit(car,paint,track,execute){
 const type=cabinType(car),mini24=isMini24(car),saloon=car.mesh11==='models';
 if(car.f1){
  const base=formulaInterior(car,paint,track,execute);
  base.displays=[];base.hits=[];return base
 }
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(63,1,.012,8),wheel=new T.Group();
 const tesla=['tesla','highland','plaid','cyber'].includes(type),yoke=type==='cyber'||type==='plaid'&&car.name.includes('Plaid'),
 byd=car.brand==='BYD',dolphin=type==='dolphin',mini=type==='mini',classic=type==='retro',sports=['sport','super','stuttgart'].includes(type),
 special=type==='super',wide=type==='curved'||type==='digital',noCluster=type==='tesla'||type==='highland'||mini;
 const ambient=new T.HemisphereLight(0xfffcf5,0xaab8cf,model23(car)==='Y'?1.12:1.66);scene.add(ambient);
 if(typeof photo06!=='undefined'&&photo06.ready)scene.environment=environment06('forest');
 const daylight=new T.DirectionalLight(0xfff4e3,1.73);daylight.position.set(-2,3.8,-1.7);scene.add(daylight);
 const fill=new T.DirectionalLight(0xacd4ff,.94);fill.position.set(.4,2,2);scene.add(fill);
 const base=coat(0x12171e,0x151819,22),leather=coat(dolphin?0x223447:0x202530,0x1d1d21,13),charcoal=coat(0x0d1117,0x282e36,36),
 steel=coat(0xc0c7ca,0xeeeeff,101),metal=coat(0x5c636e,0xacbac4,63),knob=coat(0x1a1e25,0x3e4659,38),detail=solid(0x8a9ba8),
 bodyColor=surface(paint),whiteLed=solid(0xc6f5ff),cool=coat(dolphin?0x94b6c8:mini?0x5a7079:0x313947,0x1a2429,18);
 const accent=solid(dolphin?0x4eedeb:mini?0xffbf4f:type==='curved'?0x5289f4:byd?0x2ed5ba:car.ev?0x9caaff:0xff7241);
 const hits=[],displays=[],ray=new T.Raycaster(),mirrors=[];
 const blade=new T.Group();scene.add(blade);
 const wind=sheet(256,128),windGrad=wind.ctx.createLinearGradient(0,0,0,128);
 windGrad.addColorStop(0,'rgba(105,144,177,.17)');windGrad.addColorStop(.24,'rgba(156,181,199,.05)');windGrad.addColorStop(.8,'rgba(205,219,223,.012)');windGrad.addColorStop(1,'rgba(212,222,228,.025)');
 wind.ctx.fillStyle=windGrad;wind.ctx.fillRect(0,0,256,128);
 panel(scene,.27,.25,-2.12,3.8,2.05,wind.texture).renderOrder=-3;
 const box=(...args)=>molded(scene,...args);
 const wire=(mat,pts,r=.005,n=24)=>pathTube(scene,mat,pts,r,n,7);
 function pin(obj,label,key,x,y,z,w,h,parent=scene){
   const o=quadMesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({side:T.DoubleSide,visible:false}),x,y,z);
   o.userData={key,label,obj};hits.push(o);return o
 }
 function display(x,y,z,w,h,format,tilt=-.125,slant=0){
  const group=new T.Group();group.position.set(x,y,z);group.rotation.set(tilt,slant,0,'YXZ');scene.add(group);
  const art=model23(car)?cockpitDisplay23(car,track,paint,format==='cluster'):instrumentArtwork(format,car,track,paint);
  if(format==='mini'){
   quadMesh(group,new T.CylinderGeometry(w*.539,w*.53,.04,64),metal,0,0,-.021).rotation.x=A;
   quadMesh(group,new T.TorusGeometry(w*.516,.006,10,64),charcoal,0,0,.001)
  }else{
   molded(group,metal,0,0,-.018,w+.019,h+.019,.028,.012,.002);
   molded(group,charcoal,0,0,-.006,w+.014,h+.014,.013,.012,.002)
  }
  const screen=panel(group,0,0,.002,w,h,art.texture);screen.material.transparent=false;screen.material.depthWrite=true;screen.material.alphaTest=.2;
  screen.userData={label:format==='gauges'?'Mode':'Écran',key:art.command};hits.push(screen);
  displays.push({group,art,screen,format,restY:y});
  return group
 }
 function lettering(parent,s,x,y,z,w,h,ink='#ecf3ff',weight=680){
  const tex=sheet(300,94),g=tex.ctx;g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font=Math.round(weight/100)*100+' 67px Arial, sans-serif';if(s==='△'){
   g.lineWidth=7;g.strokeStyle=ink;g.beginPath();g.moveTo(150,10);g.lineTo(244,81);g.lineTo(56,81);g.closePath();g.stroke()
  }else if(s==='◀  ▶'){
   for(const d of [-1,1]){g.beginPath();g.moveTo(150+d*123,46);g.lineTo(150+d*43,12);g.lineTo(150+d*43,80);g.fill()}
  }else g.fillText(s,150,49,288);
  tex.texture.anisotropy=4;return panel(parent,x,y,z,w,h,tex.texture)
 }
 function push(parent,x,y,z,w,h,label,key,caption=label,mat=base){
  const button=molded(parent,mat,x,y,z,w,h,.01,Math.min(.005,h*.25),.0014);
  const textWidth=label.length===1?Math.min(w,h)*.995:w*.96;
  lettering(parent,label,x,y,z+.006,textWidth,Math.min(h*.865,textWidth/(label.length>2?1.86:1.04)),key==='hazards'?'#ff643e':'#f1f8ff');
  pin(button,caption,key,x,y,z+.007,w+.002,h+.005,parent);
  return button
 }
 function round(x,y,z,r,mat,root=scene,d=.024){
  const o=quadMesh(root,new T.CylinderGeometry(r,r,d,36),mat,x,y,z);o.rotation.x=A;return o
 }
 function vent(x,y,r,z){
  const b=new T.Group();b.position.set(x,y,z);scene.add(b);
  round(0,0,0,r,steel,b);round(0,0,.009,r*.9,charcoal,b);
  quadMesh(b,new T.TorusGeometry(r*.746,r*.044,6,36),dolphin?charcoal:metal,0,0,.024);
  const fins=new Batch();
  for(let n=0;n<7;n++){
   const k=n*TAU/7;fins.box(r*.46*Math.cos(k),r*.46*Math.sin(k),.021,r*.54,r*.081,r*.096,dolphin?0x292c30:0x647987,0,0,k+.283)
  }fins.mesh(b);round(0,0,.026,r*.239,metal,b,.012);round(0,0,.035,r*.176,base,b,.009);
  pin(b,'Ventilation','fan',0,0,.046,r*1.89,r*1.89,b)
 }
 function roundedWedge(material,pts,thickness,root=wheel,bevel=.004){
  const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
  const g=new T.ExtrudeGeometry(s,{depth:thickness,bevelThickness:bevel,bevelSize:bevel,bevelSegments:5});
  return quadMesh(root,g,material)
 }
 const skyline=car.mesh11==='skyline';
 const stalks=[];let custom=null,filmCabin=null;
 if(pandaGeneration19(car)){
  filmCabin=makePandaCabin19({scene,wheel,car,track,paint,bodyColor,mirrors,hits,displays,pin,box,lettering,display,base,leather,metal,steel,knob,push,round});
 }else if(car.film||skyline){
  filmCabin=makeHeroCabin17({push,displays,scene,wheel,car,track,paint,bodyColor,mirrors,hits,pin,box,lettering,display,base,leather,metal,steel,knob,wire});
 }else if(model23(car)){
  custom=makeCabin23({scene,wheel,car,track,paint,eye,displays,hits,mirrors,pin,box,round,wire,display,lettering,base,leather,metal,steel,knob,bodyColor,accent,ambient,daylight,fill})
 }else{
 let dashY;
 const finish=saloon?null:cabinFinish17(car,type);
 if(saloon){
  dashMesh15(scene,'s');
  box(base,.405,-.524,-.991,1.92,.351,.38,.064);
  box(leather,.408,-.612,-.48,.327,.218,.76,.045).rotation.x=-.267
 }else{
 // Planche de bord galbée et texture traversante
 const wood=tesla&&type==='tesla'||finish.wood;
 let skinMat=finish.inlay;
 if(mini24){
  const fascia=sheet(1536,112),ctx=fascia.ctx;
  ctx.fillStyle=photoReference19(car)===photoProfiles19.miniJ01?'#777671':'#566974';ctx.fillRect(0,0,1536,112);
  skinMat=coat(white,0x1b2533,8);skinMat.map=fascia.texture;

  // Woven dashboard, the fifth-generation MINI's textile trim, rendered without borrowed assets.
  for(let y=0;y<112;y+=3)for(let x=0;x<1536;x+=5){
   ctx.fillStyle=(x/5+y/3)%2?'#b4b4af35':'#25272834';
   ctx.fillRect(x+(y%6?2:0),y,3,2)
  }
  fascia.texture.needsUpdate=true
 }
 dashY=(x)=>-.212-(dolphin?.068*Math.cos(x*7-1.6)+.024:mini?.019*Math.cos(4*x-1):wide?.025:type==='touring'?.042-.036*Math.exp(-20*x*x):type==='sport'?.025-.069*Math.exp(-28*x*x):type==='super'?.016+.034*Math.sin(7*x):.007);
 const dashZ=(x)=>-.846+.125*(x-.41)**2;
 function belt(t,v){const x=-.567+1.975*t;return [x,dashY(x)-.038-v*(mini?.133:dolphin?.079:.056),dashZ(x)+.041*v]}
 gridSkin(scene,finish.hide,68,16,(a,b)=>{const x=-.567+1.975*a;return [x,dashY(x)-.34*b*b-.013,dashZ(x)-.049+.039*Math.sin(b*3)]});
 gridSkin(scene,skinMat,68,4,belt);
 for(const q of [0,1])wire(q?(tesla&&wood?steel:photoReference19(car)===photoProfiles19.miniJ01?metal:accent):metal,Array.from({length:39},(_,i)=>belt(i/38,q)),q?.0025:.0026,55);
 box(base,.405,-.507,-.991,1.92,.351,.38,.064);
 box(leather,.408,-.577,-.48,.327,.218,.76,.045).rotation.x=-.267;
 box(charcoal,.408,-.457,-.597,.287,.058,.33,.027).rotation.x=-.206;
 }
 for(const d of [-1,1]){
  const X=d<0?-.522:1.299;
  box(leather,X,-.441,-.375,.119,.496,1.489,.083);
  const a=[X,-.192,-1.19],b=[X*.932,.437,-.247];
  if(!saloon){wire(base,[a,[(a[0]+b[0])*.493,.075,-.818],b],.058);wire(leather,[[X+.029*d,-.177,-1.192],[X+.028*d,.064,-.836],[X*.936+.03*d,.44,-.247]],.05)}
  box(metal,X-d*.052,-.261,-.632,.041,.013,.634,.003);
  box(charcoal,X-d*.066,-.342,-.524,.04,.055,.253,.023);
  box(steel,X-d*.087,-.324,-.551,.026,.015,.172,.003).rotation.x=-.099;
  box(cool,X-d*.035,-.438,-.419,.121,.062,.409,.021);
  const holder=new T.Group();holder.position.set(X+d*.169,-.096,-.795);holder.rotation.y=-d*.35;scene.add(holder);
  wire(charcoal,[[X,-.216,-.843],[X+d*.111,-.131,-.878]],.042);
  molded(holder,bodyColor,0,0,-.03,.236,.127,.072,.052,.009);
  molded(holder,charcoal,0,0,.008,.226,.121,.018,.036,.004);
  const mirror=quadMesh(holder,new T.ShapeGeometry(smoothRect(.211,.106,.031)),new T.MeshBasicMaterial({color:0xb4c9d6}),0,0,.02);
  mirrors.push({mirror,d});pin(mirror,'Rétroviseurs','mirror',0,0,.023,.206,.11,holder)
 }
 box(base,.37,.446,-.599,2.18,.13,1.22,.04).rotation.x=-.04;

 if(!tesla&&!mini&&!classic){
  const r=dolphin?.052:type==='atto'?.059:.039;
  for(const x of dolphin?[-.362,.194,.644,1.04]:type==='atto'?[-.331,.21,.642,.99]:[-.349,.99])vent(x,dashY(x)-.061,r,-.773)
 }
 if(!tesla&&!classic&&!mini&&!byd&&!wide)for(const x of [.27,.557]){
  const register=cabinGroup17(scene);register17(register,finish,x,-.345,-.711,.191,.064);joinTrim17(register)
 }
 if(saloon){
  saloonConsole15(scene,display)
 }else if(tesla){
  display(.406,-.222,-.746,.368,.226,'tesla',-.112,-.093);
  if(!noCluster)display(0,yoke?-.152:-.208,-.817,.342,.102,'cluster');
  const g=new T.Group();g.position.set(.417,-.469,-.694);g.rotation.x=-.484;scene.add(g);
  molded(g,knob,0,0,0,.288,.199,.025,.02);
  for(const d of [-1,1])molded(g,leather,d*.067,0,.016,.119,.174,.011,.017,.002);
 }else if(mini){
  display(.375,-.202,-.704,mini24?.240:.245,mini24?.240:.245,'mini');
  box(metal,.373,-.375,-.673,.268,.062,.038,.028);
  if(mini24){
   // The modern electric MINI's textile dash and upright vents bracket the OLED.
   const j01=photoReference19(car)===photoProfiles19.miniJ01;
   if(j01){
    for(const x of [-.29,.191,.557,1.015]){
     const v=new T.Group();v.position.set(x,-.244,-.748);scene.add(v);
     molded(v,metal,0,0,0,.052,.161,.027,.025,.002);
     molded(v,charcoal,0,0,.013,.043,.144,.012,.02,.002);
     for(const dx of [-.012,0,.012])molded(v,knob,dx,0,.022,.003,.121,.005,.0015,.0005);
     round(0,-.013,.028,.012,metal,v,.011);
     pin(null,'Ventilation','fan',0,0,.04,.055,.16,v);
    }
   }else for(const x of [-.30,.98]){
    box(charcoal,x,-.277,-.78,.177,.045,.026,.015);
    for(let i=0;i<5;i++)box(metal,x,-.294+i*.008,-.762,.142,.002,.006,.001);
   }
   box(charcoal,.377,-.479,-.61,.245,.069,.218,.019).rotation.x=-.24;
   box(leather,.377,-.517,-.476,.217,.024,.18,.011).rotation.x=-.22;
   for(let i=0;i<11;i++)box(metal,.281+i*.019,-.505,-.481,.0015,.004,.152,.0005).rotation.x=-.22;
   wire(accent,[[-.54,-.267,-.8],[-.18,-.279,-.77],[.103,-.279,-.76]],.003);
   wire(accent,[[.645,-.28,-.77],[1.03,-.28,-.79],[1.29,-.278,-.78]],.003)
  }
  ['parking','selector','power','driveMode','mute'].forEach((key,i)=>push(scene,.272+.0505*i,-.375,-.646,.044,.035,['(P)','D/R','I/O','MODE','VOL'][i],key,['Frein','Sélecteur','Contact','Expérience','Son'][i],i===2?chromeCabin:knob))
 }else if(byd){
  display(.418,-.203,-.725,dolphin?.292:.324,dolphin?.181:.198,'byd',-.098,-.088);
  display(0,-.203,-.763,.165,.065,'cluster',-.08);
  const row=new T.Group();row.position.set(.402,dolphin?-.397:-.427,-.641);row.rotation.x=-.222;scene.add(row);
  molded(row,metal,0,0,0,.382,.067,.039,.028);
  if(dolphin){
   // Floating curved support and open tray, observed in the manufacturer's cabin photo.
   const bridge=new T.Group();bridge.position.set(.402,-.436,-.685);scene.add(bridge);
   for(const d of [-1,1]){
    pathTube(bridge,finish.hide,[[d*.177,.117,-.038],[d*.167,.055,.0],[d*.151,.013,.016],[d*.145,-.101,.065],[d*.126,-.176,.176]],.025,28,12);
    pathTube(bridge,steel,[[d*.168,.085,.014],[d*.154,.017,.041],[d*.142,-.065,.085]],.006,18,8);
   }
   molded(bridge,charcoal,0,-.072,.048,.29,.121,.028,.033,.004);
   molded(bridge,leather,0,-.156,.128,.267,.025,.172,.028,.004).rotation.x=.29;
   for(let i=0;i<7;i++)molded(bridge,knob,-.091+.031*i,-.143,.156,.002,.004,.106,.001,.0005).rotation.x=.29;
  }
  const functions=['selector','parking','hazards','demist','air','fan','regen','driveMode','power'];
  functions.forEach((v,i)=>{const x=(i-4)*.041;
   const label=['D/R','(P)','△','MAX','AC','FAN','K','MODE','I/O'][i],caption=['Rapport','Parc','Détresse','Désembuage','Clim','Air','Récupération','Mode','Contact'][i];
   if(dolphin){
    const roller=quadMesh(row,new T.CylinderGeometry(.024,.024,.038,24),i===0||i===8?steel:metal,x,0,.022);roller.rotation.z=A;
    for(const d of [-1,1])quadMesh(row,new T.TorusGeometry(.0235,.0012,5,24),charcoal,x+d*.018,0,.022).rotation.y=A;
    for(let j=0;j<5;j++)molded(row,knob,x,-.017+j*.003,.042,.032,.001,.002,.0005,.0002);
    lettering(row,label,x,.006,.048,.032,.020,v==='hazards'?'#ff643e':'#f1f8ff');
    pin(roller,caption,v,x,0,.051,.041,.054,row)
   }else{
    push(row,x,0,.023,.037,.046,label,v,caption,i%2?knob:charcoal);
    if(i===0||i===7)quadMesh(row,new T.CylinderGeometry(.008,.008,.03,14),steel,x,-.021,.031).rotation.z=A
   }
  });
  box(steel,.37,-.357,-.692,.312,.008,.045,.003)
 }else if(classic){
  display(0,-.211,-.807,.322,.104,'gauges');
  box(metal,.416,-.288,-.746,.261,.119,.058,.012);
  for(const d of [-1,1]){round(.418+d*.093,-.278,-.712,.024,charcoal);pin(null,'Volume',d>0?'louder':'quieter',.418+d*.093,-.278,-.692,.058,.055)}
  lettering(scene,car.brand.toUpperCase(),.414,-.277,-.709,.125,.043);
  for(let i=0;i<4;i++)push(scene,.327+i*.058,-.389,-.699,.049,.048,['I/O','L','W','△'][i],['power','lamps','wiper','hazards'][i])
 }else{
  const face=type==='stuttgart'?'five':sports||type==='road'||type==='truck'?'gauges':'cluster';
  if(type==='curved')box(base,.209,-.168,-.891,.864,.181,.039,.025);
  if(type==='truck')for(const x of [.233,.629])box(metal,x,-.246,-.759,.036,.245,.068,.018);
  if(type==='super')for(const x of [-.205,.205])wire(accent,[[x,-.248,-.716],[x*.86,-.136,-.819],[0,-.121,-.855]],.003);
  if(type==='touring')box(leather,0,-.134,-.863,.395,.035,.15,.029);
  display(0,wide?-.196:-.212,-.817,face==='five'?.441:wide?.406:.343,wide?.136:.118,face);
  const vertical=type==='luxury',sw=vertical?.203:type==='digital'?.352:wide?.312:type==='truck'?.294:.267,sh=vertical?.264:type==='digital'?.184:wide?.138:type==='truck'?.193:.15;
  if(vertical){
   const a=display(.422,-.255,-.725,sh,sw,'vertical',-.128,-.11);
   a.rotation.z=A;displays.at(-1).fixed=true
  }else display(.43,wide?-.165:-.22,wide?-.828:-.753,sw,sh,'nav',-.129,-.14);
  for(const [i,key] of ['power','driveMode','hazards','demist','fan','parking'].entries())
    push(scene,.264+i*.064,-.417,-.657,.057,.032,['I/O','MODE','△','MAX','FAN','(P)'][i],key,key,special&&i===0?coat(0xbb141e):charcoal)
 }
 // Volant, moyeu, branches, coutures et commodos
 const radius=mini?.174:sports?.169:.181;
 wheel.position.set(0,-.314,-.652);wheel.rotation.order='XYZ';wheel.rotation.x=-.236;scene.add(wheel);
 const leatherGrip=saloon?coat(0x181b20,0x21242a,17):finish.grip;
 if(saloon){
  dashMesh15(wheel,'rim-s')
 }else if(!yoke){
  steeringGrip17(wheel,finish,radius,sports||byd,classic,special||type==='stuttgart');
 }else{
  for(const s of [-1,1])pathTube(wheel,leatherGrip,[[s*.113,.088,.006],[s*.165,.081,.013],[s*.173,.016,.012],[s*.136,-.092,0],[s*.071,-.116,0],[0,-.116,0]],.022,34,11)
 }
 const spoke=tesla?base:mini?metal:finish.alloy;
 if(mini24){
  // Fabric lower spoke of the new steering wheel, distinct from older MINI profiles.
  const brace=molded(wheel,leatherGrip,0,-.116,.007,.062,.082,.017,.007);
  for(let n=0;n<11;n++)molded(wheel,metal,-.025+n*.005,-.116,.017,.0018,.071,.002,.0005)
 }
 for(const s of [-1,1]){
  const panelPts=[[.047,.031],[.161,.026],[.174,-.017],[.11,-.045],[.059,-.074]].map(([x,y])=>[x*s,y]);
  roundedWedge(spoke,panelPts,.011);
  roundedWedge(charcoal,[[.054,.031],[.155,.026],[.15,-.018],[.062,-.042]].map(([x,y])=>[x*s,y]),.012).position.z=.007;
  if(tesla||mini){
   const xx=s*.115;
   round(xx,-.003,.022,.021,knob,wheel,.009);
   const roll=quadMesh(wheel,new T.CylinderGeometry(.009,.009,.024,18),metal,xx,-.003,.03);roll.rotation.z=A;
   for(let j=-4;j<=4;j++)quadMesh(wheel,new T.TorusGeometry(.009,.00066,5,14),charcoal,xx+.00253*j,-.003,.03).rotation.y=A;
   pin(roll,s<0?'Son':'Régulateur',s<0?'mute':'cruise',xx,-.004,.04,.043,.027,wheel);
   pin(null,s<0?'Volume +':'Vitesse +',s<0?'louder':'faster',xx,.019,.04,.041,.016,wheel);
   pin(null,s<0?'Volume −':'Vitesse −',s<0?'quieter':'slower',xx,-.027,.04,.041,.017,wheel);
   for(const d of [-1,1]){
    lettering(wheel,d<0?'‹':'›',xx+.029*d,-.005,.028,.026,.022);
    const key=s>0?d<0?'slower':'faster':d<0?'quieter':'louder';
    pin(null,s>0?'Consigne':'Volume',key,xx+.031*d,-.005,.041,.018,.032,wheel)
   }
  }else{
   const specs=s<0?(byd?[['CAM','camera'],['↻','rotate'],['+','faster'],['SET','cruise'],['−','slower'],['M','driveMode']]:[['+','faster'],['−','slower'],['SET','cruise'],['M','driveMode'],['L','lamps'],['W','wiper']]):[['+','louder'],['−','quieter'],['VOL','mute'],['NAV','screen'],['AC','air'],['△','hazards']];
   specs.forEach(([label,key],i)=>{const col=i%3,row=Math.floor(i/3);push(wheel,s*.115+(col-1)*.025,.011-row*.021,.024,.022,.018,label,key,key,knob)})
  }
  if(!mini)pathTube(wheel,spoke,[[s*.058,-.042,0],[s*.041,-.078,.003],[s*.021,yoke?-.108:byd||sports?-.14:-.165,.003]],.011)
 }
 const lower=yoke?-.12:byd||sports?-.155:-.174;
 roundedWedge(mini?leather:base,[[-.046,-.036],[.046,-.036],[.022,lower],[-.022,lower]],.013);
 if(mini)for(let k=0;k<8;k++)molded(wheel,accent,-.021+.006*k,-.121,.019,.002,.081,.003,.0008,.0006);
 if(mini||classic||byd){
  round(0,-.004,.031,.077,metal,wheel,.024);round(0,-.004,.041,.072,leatherGrip,wheel,.027)
 }else{
  const hub=molded(wheel,leatherGrip,0,-.017,.026,.168,.143,.05,.058,.011);
  hub.scale.set(1,.936,1)
 }
 const badge=tesla?car.brand.toUpperCase().split('').join(' '):car.brand.toUpperCase();
 if(saloon)addWheelBadge12(wheel);
 else lettering(wheel,badge,0,.002,.057,tesla?.089:mini?.058:.087,.028,'#e1e4eb',700);
 lettering(wheel,'AIRBAG',0,-.048,.057,.045,.011,'#73787f',500);
 if(mini){quadMesh(wheel,new T.TorusGeometry(.031,.0027,6,44),steel,0,0,.056);for(const d of [-1,1])for(let i=0;i<3;i++)molded(wheel,steel,d*.043,.006-.005*i,.056,.025-i*.004,.002,.003,.0005)}
 pin(null,'Klaxon','horn',0,0,.06,.157,.129,wheel);
 box(base,0,-.345,-.802,.126,.112,.29,.047);

 if(type!=='cyber'&&type!=='highland')for(const s of [-1,1]){
  const b=new T.Group();b.position.set(s*.073,-.263,-.763);b.scale.x=s>0&&tesla?.69:.858;scene.add(b);
  pathTube(b,charcoal,[[0,0,0],[s*.064,.01,0],[s*.154,.017,0]],.013,8);
  molded(b,base,s*.171,.018,.004,.094,.035,.038,.016);
  lettering(b,s<0?'◀  ▶':'P R N D',s*.17,.018,.024,.071,.022);
  if(s<0)for(const [x,k] of [[-.192,'left'],[-.148,'right']])pin(null,k==='left'?'Gauche':'Droite',k,x,.018,.034,.045,.048,b);
  else pin(null,'Rapport','selector',.171,.018,.033,.098,.052,b);
  stalks.push({s,b})
 }
 if(sports)push(wheel,-.09,-.049,.021,.032,.029,'I/O','power','Contact',coat(0xba1b18));
 if(!saloon)roadCabin17({scene,car,type,m:finish,dashY,mirrors,displays,lettering,pin,wheel,accent});
 if(!classic){
  const bar=new T.Group();scene.add(bar);bar.position.set(.327,.312,-.841);molded(bar,leather,0,.011,-.027,.171,.099,.042,.024);
  push(bar,0,0,0,.064,.038,'△','hazards','Détresse',charcoal)
 }
 }
 // Repères projetés sur les commandes et pédales animées.
 const glint=new T.MeshBasicMaterial({color:0x65ffe3,transparent:true,opacity:.8,depthTest:false,depthWrite:false,side:T.DoubleSide});
 const markers=[];
 for(const point of hits){
  const r=typeof point.userData.key==='function'?.009:.0048;
  const ring=quadMesh(point,new T.RingGeometry(r*.56,r,14),glint,0,0,.002);
  ring.renderOrder=10;markers.push(ring)
 }
 const cx10=skyline?-.391:.391;
 box(base,cx10,-.788,-.247,1.98,.14,1.99,.052);
 box(base,cx10,-.611,-.918,1.986,.387,.236,.042);
 for(const d of [-1,1]){
  const x=skyline?(d<0?-1.291:.521):(d<0?-.521:1.291);
  if(!custom&&!filmCabin)box(leather,x,-.566,-.124,.137,.42,1.858,.056);
  const seatX=skyline?(d<0?-.804:0):(d<0?0:.804);
  box(charcoal,seatX,-.712,-.465,.639,.018,.7,.007);
  box(leather,seatX,-.51,.138,.534,.186,.556,.08).rotation.x=.099
 }
 if(!custom&&!filmCabin)for(const x of [.344,.47]){
  round(x,-.426,-.413,.054,metal,scene,.009).rotation.x=0;
  round(x,-.42,-.413,.05,charcoal,scene,.008).rotation.x=0
 }
 const pedals=[-.083,.147].map((x,i)=>{
  const pg=new T.Group();scene.add(pg);pg.position.set(x,-.604,-.754);
  const w=i?.069:.124,h=i?.161:.079;
  if(car.plaid16)pathTube(pg,charcoal,[[0,-.03,-.014],[0,.068,-.048],[0,.128,-.139]],.012,10);
  molded(pg,metal,0,-.032,0,w,h,.018,.012);
  for(let j=0;j<5;j++)molded(pg,charcoal,0,-.032+(j-2)*h/6,.011,w*.815,.007,.006,.003);
  return pg
 });
 if(!filmCabin){box(base,.38,-.322,-1.092,1.92,.201,.423,.059);
 const rimLength=1.98;
 gridSkin(scene,bodyColor,24,7,(u,v)=>[.36+(u-.5)*rimLength,-.274+.047*(1-v)-.042*((u-.5)**2),-1.32-.55*v]);}else{
 const hoodCenter=skyline?-.39:.39;
 gridSkin(scene,bodyColor,35,18,(u,v)=>[hoodCenter+(u-.5)*car.size[1],-.273-.11*v+.035*(1-(2*u-1)**2),-1.18-v*(pandaGeneration19(car)?car.size[0]*.35:car.film==='charger'?2.50:1.65)]);
 }
 // Balais 3D visibles sur le pare-brise
 for(const sign of [-1,1]){
  const b=new T.Group();b.position.set(sign<0?-.26:.388,-.262,-1.245);blade.add(b);
  pathTube(b,charcoal,[[0,0,0],[.166,.021,0],[.351,.026,.033]],.005,8);
  pathTube(b,base,[[.102,.031,.021],[.419,.044,.023],[.695,.031,.039]],.008,12)
 }
 function hitAt(x,y){
  ray.setFromCamera(new V(x,y,0),eye);return ray.intersectObjects(hits,false)[0]
 }
 function probe(x,y){
  const hit=hitAt(x,y);
  if(!hit)return null;
  const data=hit.object.userData;
  return {key:typeof data.key==='string'?data.key:'display',label:data.label}
 }
 function tap(x,y){
  const hit=hitAt(x,y);
  if(!hit)return false;
  hit.object.userData.press=currentCtrl.elapsed+.19;const key=hit.object.userData.key;
  execute(typeof key==='function'?key(hit.uv,currentCtrl):key);return true
 }
 let last=-2,currentCtrl,lastTag='';
 function update(sim,view,lookX,lookY){
  const ctrl=sim.control;currentCtrl=ctrl;
  for(const mark of markers)mark.visible=ctrl.showHints;
  pedals.forEach((v,i)=>{v.rotation.x=-.26+(i?sim.gas:sim.decel)*.32;v.position.z=-.754-.056*(i?sim.gas:sim.decel)});
  for(const hit of hits){
   if(!hit.userData.obj)continue;
   if(hit.userData.startZ===undefined)hit.userData.startZ=hit.userData.obj.position.z;
   const obj=hit.userData.obj;
   if(hit.userData.press)obj.position.z=hit.userData.startZ-.005*clamp((hit.userData.press-ctrl.elapsed)*9,0,1)
  }
  eye.aspect=view.aspect;eye.fov=view.fov;eye.rotation.order='YXZ';eye.rotation.y=-lookX;
  eye.rotation.x=lookY-.146-Math.max(0,65-view.fov)*.0053;eye.updateProjectionMatrix();
  const steer=clamp(sim.turn*.66+track.atS(sim.s).k*18*clamp(sim.v/6,0,1),-1,1);
  wheel.rotation.z=-steer*(yoke?1.08:1.89);
  const tint=sim.params.light==='dusk'?.53:sim.params.light==='night'&&!custom&&!saloon?.205:1;
  ambient.intensity=1.66*tint+(ctrl.light?2.16:0);daylight.intensity=1.73*tint;
  accent.color.set([0x61e6b3,dolphin?0x24e6fb:mini?0xffbf4f:0x56bafa,0xff4631][ctrl.driveMode]);
  if(custom)custom.update(sim,view,lookX,lookY);
  if(filmCabin)filmCabin.update(sim);
  blade.visible=!!(ctrl.wiper||ctrl.wipeOnce);
  const sweep=ctrl.wiper===1&&!ctrl.wipeOnce?Math.min(1,ctrl.phase*2.7):ctrl.phase;
  blade.children.forEach(b=>b.rotation.z=.07+.83*(1-Math.cos(sweep*TAU)));
  for(const {s,b} of stalks)b.rotation.z=s<0?(Math.abs(ctrl.ind)===1?ctrl.ind*.188:0):ctrl.gear==='R'?.115:ctrl.gear==='D'?-.113:0;
  const tag=[ctrl.tablet,ctrl.temp,ctrl.air,ctrl.gear,ctrl.on,ctrl.pulse,ctrl.rotated,ctrl.lamp,ctrl.silent,ctrl.driveMode].join('.');
  for(const panel of displays){
   if(panel.format==='byd')panel.group.rotation.z=A*(panel.fixed?1:ctrl.rotateAngle);
   if(ctrl.elapsed-last>.055||tag!==lastTag)panel.art.render(panel.fixed?{...sim,control:{...ctrl,rotated:true},gear:gearLabel(sim),lapTime:sim.lapTime,rpm:sim.rpm}:sim)
  }
  if(ctrl.elapsed-last>.055||tag!==lastTag){last=ctrl.elapsed;lastTag=tag}
 }
 return {scene,eye,update,tap,mirrors,hits,displays,custom,probe}
}
const chromeCabin=coat(0x77633d,0xffe6bc,64);
