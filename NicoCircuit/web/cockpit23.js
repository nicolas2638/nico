// Habitacles 2023. Coordonnées locales en mètres depuis le point de vue du conducteur.
function makeCabin23(o){
 const {scene,wheel,car,track,paint,eye,displays,hits,mirrors,pin,box,round,wire,display,lettering,base,leather,metal,steel,knob,bodyColor,accent,ambient,daylight,fill}=o;
 const Y=car.brand==='Tesla',rand=randomStream(357),callbacks=[],lightButtons=[],doors=[],switches=[],mirrorHinges=[];
 const noir=coat(0x0b0e13,0x141519,16),satin=coat(0x888d94,0x939998,68),alum=coat(0xd0d5da,0xe3e8ec,93);
 const soft=coat(0x2b2e31,0x22262a,19),blue=coat(0x436684,0x292f33,32),haze=coat(0x84a8c4,0x2d353b,28),deep=coat(0x1d2c3a,0x22262a,19);
 const rubber=coat(0x101419,0x121414,10),piano=coat(0x0c1118,0x52596c,61),pale=coat(0x999995,0x262727,8);
 const red=solid(0xec4e38),lamp=solid(0xf5ebca);
 function group(parent,x,y,z,ry=0,rx=0,rz=0){
  const res=new T.Group();parent.add(res);res.position.set(x,y,z);res.rotation.set(rx,ry,rz,'YXZ');return res
 }
 function shape(parent,mat,pts,depth=.009,bevel=.004){
  const s=new T.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))s.lineTo(...p);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:5});
  return quadMesh(parent,g,mat)
 }
 function tube(parent,mat,pts,r=.004,n=25,edges=9,closed=false){return pathTube(parent,mat,pts,r,n,edges,closed)}
 function ring(parent,mat,x,y,z,r,thick){return quadMesh(parent,new T.TorusGeometry(r,thick,9,48),mat,x,y,z)}
 function cloth(color,grit,leather=false){
  if(typeof photo06!=='undefined'&&photo06.ready&&(Y||leather)){
   const mat=photoMaterial06('leather',{color:Y?(leather?0xf9f9f9:0xe6e6e6):color,repeatX:5,repeatY:4,normal:leather?.48:.35,env:.27,roughness:.76,physical:true});
   mat.sheen=.16;mat.sheenColor.set(0x5b5754);mat.sheenRoughness=.9;return mat
  }
  const n=512,a=sheet(n,n),ctx=a.ctx;
  ctx.fillStyle=color;ctx.fillRect(0,0,n,n);
  for(let i=0;i<64000;i++){
   const x=rand()*n,y=rand()*n,r=.45+rand()*1.8;
   ctx.fillStyle=rand()<.52?'rgba(0,0,0,'+grit*.72+')':'rgba(255,255,255,'+grit*.29+')';
   ctx.beginPath();ctx.ellipse(x,y,r,Math.max(.4,r*.61),rand()*6.28,0,TAU);ctx.fill()
  }
  if(leather)for(let y=4;y<n;y+=14)for(let x=4;x<n;x+=14){
   ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(x+(y%28===4?6:0),y,1.8,1.5,0,0,TAU);ctx.fill()
  }
  const m=coat(white,0x202021,28);m.map=a.texture;m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(6,5);
  m.bumpMap=a.texture;m.bumpScale=.0007;
  return m
 }
 const grain=cloth('#191d22',.14),grip=cloth('#15181a',.19),gripBlue=cloth('#5583a5',.18,true),inner=cloth(Y?'#27292b':'#253444',.13,true);
 function stripWood(){
  if(typeof photo06!=='undefined'&&photo06.ready)return photoMaterial06('wood',{color:0xeed4b7,repeatX:1,repeatY:.13,normal:.32,roughness:.84,env:.22,physical:true});
  const {texture,ctx:g}=sheet(1536,180);
  const c=g.createLinearGradient(0,0,0,180);
  for(const [t,col] of [[0,'#614734'],[.11,'#aa8a6c'],[.42,'#d0b38b'],[.77,'#bd986d'],[1,'#755638']])c.addColorStop(t,col);
  g.fillStyle=c;g.fillRect(0,0,1536,180);
  for(let i=0;i<1750;i++){
   const h=rand()*180,x=rand()*1800-360;
   g.lineWidth=.15+rand()*.65;g.strokeStyle=rand()<.62?'#361a0c38':'#ffeece30';g.beginPath();g.moveTo(x,h);
   g.bezierCurveTo(x+66,h+4*rand(),x+110,h-5*rand(),x+215+rand()*343,h+rand()*2);g.stroke()
  }
  const m=coat(white,0x24201b,38);m.map=texture;m.bumpMap=texture;m.bumpScale=.00035;return m
 }
 const wood=Y?stripWood():haze;
 if(photo06.ready){soft.bumpMap=photoTexture06('leather-normal.jpg',true,6,6);soft.bumpScale=.0006;}
 function tag(parent,key,caption,x,y,z,w,h,part=null){
  const p=pin(part,caption,key,x,y,z,w,h,parent);p.userData.section=parent.userData.section||'habitacle';return p
 }
 function graphic(parent,mark,x,y,z,w,h,color='#eef3f6'){
  const tx=sheet(180,112),p=tx.ctx;
  p.fillStyle=p.strokeStyle=color;p.lineWidth=7;p.lineJoin=p.lineCap='round';
  function line(a,closed=false){p.beginPath();a.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));if(closed)p.closePath();p.stroke()}
  if(mark==='!'){
   line([[90,12],[144,98],[36,98]],true);line([[90,38],[117,83],[63,83]],true)
  }else if(mark==='cam'){
   p.strokeRect(32,32,115,60);p.beginPath();p.arc(90,61,21,0,TAU);p.stroke();line([[65,32],[73,18],[105,18],[113,32]])
  }else if(mark==='swap'){
   p.strokeRect(46,27,79,51);p.lineWidth=5;p.strokeRect(67,14,47,83);line([[22,64],[22,22],[38,22]])
  }else if(mark==='vent'){
   for(let i=0;i<4;i++){p.save();p.translate(90,56);p.rotate(i*A);p.beginPath();p.ellipse(12,24,14,22,-.4,0,TAU);p.fill();p.restore()}
  }else if(mark==='win'){
   line([[43,80],[49,59],[82,31],[136,31],[136,80]],true)
  }else{
   p.font='bold 64px Arial, sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText(mark,90,57,171)
  }
  tx.texture.anisotropy=4;return panel(parent,x,y,z,w,h,tx.texture)
 }
 function button(parent,key,label,mark,x,y,z,w,h,mat=soft,on=null){
  const b=group(parent,x,y,z);
  molded(b,mat,0,0,0,w,h,.009,Math.min(.004,h*.22),.001);
  const t=graphic(b,mark,0,0,.0054,Math.min(w*.92,h*1.65),h*.89,mark==='!'?'#ff492f':mat===satin?'#1a2636':'#f2f4f6');
  const p=tag(parent,key,label,x,y,z+.006,w+.001,h+.002,b);
  if(on){const led=solid(0x32353a);molded(b,led,0,h*.36,.0056,w*.34,.0017,.001,.0004,.0002);lightButtons.push([led,on])}
  return p
 }
 function roller(parent,mat,x,y,z,len,r,direction='x'){
  const a=group(parent,x,y,z,0,0,direction==='x'?A:0);
  quadMesh(a,new T.CylinderGeometry(r,r,len,36),mat);
  const ridges=new Batch();
  for(let j=0;j<20;j++){
   const v=j*TAU/20;const x=r*Math.cos(v),z=r*Math.sin(v);
   ridges.rod([x,-len*.44,z],[x,len*.44,z],r*.043,0x464e56,4)
  }
  ridges.mesh(a);return a
 }
 function cup(parent,x,y,z){
  const root=group(parent,x,y,z,0,-A);round(0,0,0,.051,metal,root,.009);round(0,0,.006,.047,rubber,root,.009);
  ring(root,soft,0,0,.012,.044,.002);round(0,0,.012,.038,noir,root,.003)
 }
 // Montants, rebord et baie de pare-brise.
 for(const d of [-1,1]){
  const X=d<0?-.522:1.291;
  const a=[X,-.215,-1.15],b=[X*.9,.438,-.319];
  wire(Y?pale:deep,[a,[X,.069,-.849],b],Y?.040:.053,30);
  wire(noir,[[X+.03*d,-.184,-1.221],[X+.028*d,.064,-.836],[X*.92+.04*d,.44,-.316]],Y?.032:.041);
  wire(Y?soft:blue,[[X-.039*d,-.166,-1.166],[X-.038*d,.052,-.854],[X*.889-.014*d,.417,-.297]],.012);
  const door=group(scene,X,0,-1.055);
  doors.push(door);
  molded(door,inner,0,-.466,.605,.126,.49,1.408,.065);
  molded(door,grain,-d*.008,-.227,.61,.112,.077,1.37,.032);
  const fascia=molded(door,Y?wood:blue,-d*.059,-.271,.53,.019,.066,.969,.022);
  const speaker=group(door,-d*.068,-.55,.29,-d*A);
  molded(speaker,rubber,0,0,0,.146,.094,.007,.022,.0014);
  const perforated=new Batch();
  for(let col=0;col<21;col++)for(let row=0;row<12;row++){
   const x=(col-10)*.0057,y=(row-5.5)*.0061;
   if((x/.067)**2+(y/.041)**2<1)perforated.rod([x,y,.004],[x,y,.0047],.00135,0x55595a,4)
  }
  perforated.mesh(speaker);
  const thread=new Batch();
  for(let j=0;j<57;j++){
   const z=.075+j*.019;
   thread.rod([-d*.064,-.331,z],[-d*.065,-.331,z+.008],.00075,Y?0x777777:0x9aa7ad,4)
  }
  thread.mesh(door);
  const handle=group(door,-d*.074,Y?-.31:-.264,Y?.446:.422,-d*A,-.134);
  if(!Y){
   quadMesh(handle,new T.SphereGeometry(.019,18,14),haze,-.185,-.018,.006);tube(handle,haze,[[-.185,-.018,.006],[-.086,-.043,.005],[.009,-.015,.026],[.041,.03,.021],[.079,.041,.002]],.019);
   tube(handle,alum,[[-.141,-.031,.017],[-.066,-.03,.026],[.003,.003,.042],[.021,.034,.032]],.008);
   round(.139,.021,.005,.054,rubber,handle,.009);ring(handle,satin,.139,.021,.015,.05,.002);
   for(let j=1;j<8;j++)ring(handle,deep,.139,.021,.013,.0057*j,.00125)
  }else{
   molded(handle,rubber,0,0,0,.238,.066,.022,.029);
   molded(handle,metal,0,.005,.016,.196,.014,.009,.006)
  }
  if(d<0)tag(handle,'door','Ouverture conducteur',0,.006,.052,.171,.048);
  molded(door,Y?soft:blue,-d*.083,-.468,.569,.173,.086,.708,.037).rotation.x=.039;
  const glass=quadMesh(door,new T.PlaneGeometry(1.05,.555),new T.MeshBasicMaterial({color:0xb8e0f9,transparent:true,opacity:.055,depthWrite:false,side:T.DoubleSide}),d*.018,.047,.59);glass.rotation.y=A;
  const seam=molded(door,metal,d*.017,.309,.59,.003,.004,1.042,.001);
  callbacks.push(c=>{const q=c.windows[d<0?0:1];glass.position.y=.047-.54*q;seam.position.y=.321-.54*q;seam.visible=q>.02&&q<.925;glass.visible=q<.935});
  const holder=group(door,d*.176,-.081,.256,-d*.365);
  mirrorHinges.push(holder);
  tube(door,noir,[[0,-.209,.181],[d*.081,-.13,.185],[d*.155,-.114,.219]],.032);
  molded(holder,bodyColor,0,0,-.033,.241,.131,.071,.052,.009);
  molded(holder,rubber,0,0,.006,.231,.121,.023,.042,.005);
  const mirror=quadMesh(holder,new T.ShapeGeometry(smoothRect(.211,.106,.031)),new T.MeshBasicMaterial({color:0xffffff}),0,0,.021);
  mirrors.push({mirror,d});tag(holder,'mirrorPage','Régler les rétroviseurs',0,0,.026,.213,.11);
  if(d>0)continue;
  const dk=group(door,.104,-.392,.589,A,-1.242);
  molded(dk,piano,0,0,0,.324,.126,.027,.049);
  for(let i=0;i<4;i++)button(dk,'win'+i,['Vitre conducteur','Vitre passager','Vitre arrière gauche','Vitre arrière droite'][i],'win',.018-.067*(i>>1),i%2?.028:-.028,.018,.054,.042,soft,c=>c.targetWindow[i]);
  if(Y){
   button(dk,'door','Ouverture conducteur','OUT',.108,0,.021,.068,.071);
   button(dk,'windowsAll','Toutes les vitres','ALL',-.115,0,.021,.048,.069)
  }else{
   for(let j=0;j<2;j++)button(dk,j?'mirrorRight':'mirrorLeft',j?'Miroir droit':'Miroir gauche',j?'R':'L',.064,j?.025:-.025,.022,.029,.041,soft,c=>c.selected===j);
   round(.114,0,.019,.031,metal,dk,.012);round(.114,0,.029,.026,noir,dk,.01);
   for(const [k,t,x,y] of [['adjustLeft','←',-.02,0],['adjustRight','→',.02,0],['adjustUp','↑',0,.02],['adjustDown','↓',0,-.02]]){
    graphic(dk,t,.114+x,y,.035,.017,.017);tag(dk,k,'Orientation '+t,.114+x,y,.036,.021,.021)
   }
   button(dk,'fold','Rabattre','<>',.112,.045,.02,.051,.021)
  }
  const back=group(door,.118,-.406,.835,A,-1.18);molded(back,piano,0,0,-.01,.094,.1,.036,.023);
  button(back,'lock','Verrouillage','LOCK',0,.025,.014,.069,.034,knob,c=>c.locked);button(back,'windowLock','Vitres arrière','X',0,-.025,.014,.069,.034,knob,c=>c.inhibit)
 }
 const centerMirror=group(scene,.096,.221,-.786,-.136,-.064);
 tube(scene,soft,[[.096,.226,-.801],[.096,.253,-.898],[.096,.357,-1.046]],.014);
 molded(centerMirror,soft,0,0,-.014,.269,.085,.04,.023);
 molded(centerMirror,noir,0,0,.005,.268,.084,.013,.021);
 const central=quadMesh(centerMirror,new T.ShapeGeometry(smoothRect(.254,.073,.018)),solid(white),0,0,.013);
 mirrors.push({mirror:central,d:0});tag(centerMirror,'mirror','Rétroviseurs',0,0,.019,.259,.081);
 callbacks.push(c=>centerMirror.visible=c.mirror);
 const ceiling=Y?pale:deep;
 if(Y){
  // Panoramic roof: thin structural rails, tinted laminated glass lets sky remain visible.
  for(const d of [-1,1]){
   const x=d<0?-.49:1.24;
   tube(scene,pale,[[x,.41,-.94],[x,.488,-.43],[x,.49,.35]],.059,25,14);
   tube(scene,noir,[[x-d*.055,.422,-.93],[x-d*.055,.49,-.40],[x-d*.055,.50,.35]],.013,25,9);
  }
  gridSkin(scene,new T.MeshPhysicalMaterial({color:0x68839b,metalness:0,roughness:.18,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide,envMapIntensity:.22}),30,20,(u,v)=>[mix(-.44,1.19,u),.485+.055*Math.sin(Math.PI*u),mix(-.91,.73,v)]);
  box(ceiling,.376,.47,-.908,1.81,.057,.12,.021);
  box(ceiling,.376,.52,.62,1.81,.069,.15,.029);
 }else box(ceiling,.376,.43,-.497,2.2,.116,1.354,.043).rotation.x=-.042;
 const roof=group(scene,.29,.319,-.797,-.178,.283);
 molded(roof,ceiling,0,0,-.018,.297,.083,.061,.037);
 for(const d of [-1,1]){
  const read=solid(0x9ca6a8);molded(roof,read,d*.106,.003,.022,.055,.028,.012,.011);
  tag(roof,d<0?'readL':'readR',d<0?'Liseuse conducteur':'Liseuse passager',.106*d,0,.033,.077,.055);
  callbacks.push(c=>read.color.set(c.reading[d<0?0:1]||c.light?0xffefb4:0x7d848a))
 }
 if(Y)button(roof,'hazards','Détresse','!',0,0,.027,.058,.036,noir,c=>c.ind===2);
 else button(roof,'cabin','Plafonnier','LIGHT',0,0,.027,.058,.033,knob,c=>c.light);
 const tray=group(scene,.391,-.566,-.459,0,-.117);
 molded(tray,inner,0,-.01,.103,.313,.208,.795,.069);
 molded(tray,metal,0,.094,.1,.264,.018,.719,.009);
 molded(tray,piano,0,.105,.1,.253,.017,.703,.008);
 for(const x of [-.059,.059])cup(tray,x,.118,.15);
 molded(tray,grain,0,.138,.482,.309,.122,.278,.049);
 const boxLid=group(scene,.909,-.546,-.769,0,0);
 molded(boxLid,Y?grain:deep,0,.102,.018,.517,.212,.04,.025);
 molded(boxLid,rubber,0,.157,.041,.193,.036,.009,.014);
 tag(boxLid,'glove','Boîte à gants',0,.12,.052,.494,.18);
 const gloveInside=box(noir,.909,-.439,-.797,.494,.138,.101,.027);
 const slider=group(tray,0,.123,-.119,0,-A);
 molded(slider,Y?soft:deep,0,0,0,.238,.291,.021,.011);
 molded(slider,alum,0,-.118,.012,.143,.011,.008,.004);
 tag(slider,'cover','Rangement central',0,0,.017,.24,.286);
 // Revêtement supérieur courbé. Le contour suit la base des vitres.
 const sz=x=>-.874+.102*(x-.35)**2;
 const level=x=>-.192+.016*Math.cos(x*3.67);
 const top=(u,v)=>{const x=-.553+1.929*u;return [x,level(x)-.038*v+.008*Math.sin(v*3.14),mix(-1.438,sz(x),v)]};
 gridSkin(scene,grain,66,21,top);
 const bridge=box(noir,.389,-.5,Y?-1.12:-1.008,1.9,.406,Y?.35:.379,.078);
 const bladeLine=Array.from({length:41},(_,i)=>top(i/40,1));
 tube(scene,soft,bladeLine,.009,42);
 const gDash=group(scene,.399,0,0);
 if(Y){
  const carpet=photoMaterial06('leather',{color:0x737373,repeatX:4,repeatY:4,normal:.21,env:.07});
  box(carpet,.38,-.788,-.13,1.76,.05,1.82,.05);
  // Footwell details are modeled, not a flat image. No new simulated controls.
  const floorPan=group(scene,0,-.696,-.87,0,-.3);
  for(const [x,w,h] of [[-.092,.075,.075],[.052,.044,.123]]){
   molded(floorPan,rubber,x,0,0,w,h,.018,.009,.003);
   for(let j=0;j<7;j++)molded(floorPan,soft,x,(-.41+j/7)*h,.012,w*.83,.004,.004,.001,.0005)
  }
  const passenger=group(scene,.788,-.56,.36,0,-.13);
  function seatSurface(parent,width,height,depth,back){
   return gridSkin(parent,inner,42,30,(u,v)=>{
    const x=(u-.5)*width,k=Math.abs(2*u-1),h=Math.sin(Math.PI*v), side=Math.pow(k,4)*(.055+.025*h);
    return back?[x,height*v-.03,depth*(1-h)*.21+side-.02*h]:[x,side+.02*h,depth*(v-.5)];
   })
  }
  seatSurface(passenger,.51,.5,.5,false);
  const back=group(passenger,0,.026,.267,0,.12);
  seatSurface(back,.49,.53,.27,true);
  molded(back,inner,0,.265,-.023,.492,.53,.105,.118,.023);
  const head=molded(back,inner,0,.606,.012,.255,.207,.142,.08,.026);head.rotation.x=.07;
  for(const side of [-1,1]){
   const a=side*.19;
   tube(back,soft,[[a,.035,.036],[a*.94,.153,.045],[a*.88,.354,.053],[a*.72,.48,.034]],.0022,28,8);
   tube(passenger,soft,[[a,.056,-.21],[a,.067,0],[a*.88,.045,.20]],.0021,24,7);
   const contrast=new Batch();
   for(let j=0;j<35;j++){const v=j/35,y=.045+.43*v,x=a*(1-.28*v);contrast.rod([x,y,.039],[x+side*.0025,y+.004,.04],.00052,0xa0a09b,4)}
   contrast.mesh(back)
  }
  box(soft,.787,-.739,.19,.41,.13,.43,.08);
  // Metallic door-sill insert and leather side bolsters.
  for(const d of [-1,1]){
   const x=d<0?-.46:1.24;
   box(rubber,x,-.715,.01,.095,.07,1.24,.018);
   box(alum,x,-.676,.01,.056,.008,.38,.003)
  }
 }
 if(Y){
  const belt=(u,v)=>{const x=-.539+1.914*u;return [x,level(x)-.069-v*.059,sz(x)+v*.016+.013]};
  gridSkin(scene,wood,77,5,belt);
  gridSkin(scene,noir,66,6,(u,v)=>{const p=belt(u,0);p[1]+=.038*v;p[2]-=.025*Math.sin(Math.PI*v);return p});
  gridSkin(scene,inner,70,6,(u,v)=>{const p=belt(u,1);p[1]-=.278*v;p[2]-=.038*Math.sin(v*3);return p});
  for(let j=0;j<2;j++)tube(scene,j?satin:soft,Array.from({length:45},(_,i)=>belt(i/44,j)),j?.0022:.004,48);
  const slit=Array.from({length:60},(_,i)=>{const p=belt(i/59,0);p[1]+=.019;p[2]+=.002;return p});
  tube(scene,noir,slit,.005,60,8);
  const louvers=new Batch();
  for(let j=0;j<55;j++){const p=belt(.03+.94*j/54,0);louvers.rod([p[0],p[1]+.017,p[2]+.004],[p[0],p[1]+.022,p[2]+.004],.0011,0x4a4b4d,4)}
  louvers.mesh(scene);
  const seamPath=Array.from({length:88},(_,i)=>{const a=top(i/87,.78);a[1]+=.0015;return a});
  tube(scene,soft,seamPath,.0013,88,7);
  const perforations=new Batch();
  for(let ix=0;ix<92;ix++)for(let j=0;j<6;j++){
   const a=top(.1+.8*ix/91,.18+j*.025);a[1]+=.0014;
   perforations.rod(a,[a[0],a[1]+.0007,a[2]],.0012,0x151719,4)
  }
  perforations.mesh(scene);
  const pad=group(scene,.398,-.43,-.694,0,-.512);
  molded(pad,noir,0,0,0,.287,.201,.032,.025);
  for(const d of [-1,1])molded(pad,inner,.066*d,0,.018,.124,.172,.012,.016);
  display(.402,-.224,-.722,.351,.216,'tesla',-.119,-.055)
 }else{
  const cY=x=>-.25-.059*Math.exp(-((x-.406)**2)/.031)+.036*Math.sin(x*5+.05);
  const beam=(u,v)=>{const x=-.555+1.931*u;return [x,mix(level(x)-.025,cY(x)-.039,v),sz(x)+.032+.046*Math.sin(v*2.7)]};
  gridSkin(scene,deep,82,12,beam);gridSkin(scene,haze,86,17,(u,v)=>{const p=beam(u,1);p[1]-=.089*v;p[2]+=.017*Math.sin(v*Math.PI);return p});
  const pts=Array.from({length:67},(_,i)=>beam(i/66,1));
  tube(scene,piano,pts,.015,68);tube(scene,accent,pts.map(([x,y,z])=>[x,y-.012,z+.009]),.0036,71);
  for(const x of [-.351,.201,.652,1.007]){
   const vent=group(scene,x,-.205+(x<0?-.024:0),sz(x)+.087,-.066,-.12);
   round(0,0,0,.059,metal,vent,.026);round(0,0,.012,.054,rubber,vent,.023);
   ring(vent,solid(0xc2544b),0,0,.027,.0495,.0029);
   const fins=new Batch();
   for(let i=0;i<7;i++){
    const a=TAU*i/7;
    fins.box(.026*Math.sin(a),.026*Math.cos(a),.024,.006,.031,.009,0x4a5562,0,0,-a+.47)
   }
   const turn=fins.mesh(vent);round(0,0,.028,.014,satin,vent,.013);round(0,0,.034,.01,noir,vent,.006);
   tag(vent,'ventDir','Direction de l’air',0,0,.042,.112,.112);if(turn)callbacks.push(c=>turn.rotation.z=c.airFlow*.67)
  }
  const center=group(scene,.406,-.321,-.74,0,-.129);
  molded(center,haze,0,0,-.024,.411,.22,.076,.068);
  molded(center,deep,0,-.025,.018,.266,.059,.02,.014);
  molded(center,noir,0,-.03,.028,.251,.041,.012,.012);
  const start=group(scene,.211,-.301,-.701,-.09,-.22);
  round(0,0,0,.024,alum,start,.024);round(0,0,.013,.021,noir,start,.012);
  graphic(start,'START',0,0,.02,.039,.019);tag(start,'power','Contact',0,0,.024,.051,.051);
  const row=group(scene,.409,-.405,-.662,0,-.179);
  molded(row,deep,0,0,-.027,.371,.086,.063,.029);
  const gear=roller(row,alum,-.136,0,.004,.067,.029);
  for(let i=0;i<3;i++){const m=.018*(1-i);graphic(row,'RND'[i],-.136,m,.035,.031,.017,'#152438');tag(row,['reverse','neutral','drive'][i],['Reculer','Neutre','Avancer'][i],-.136,m,.039,.067,.018)}
  const barKeys=[['driveMode','Mode de conduite','MODE'],['snow','Neige','ICE'],['regen','Récupération','(K)'],['hazards','Détresse','!'],['autoAir','Climatisation automatique','AUTO'],['air','Climatisation','vent'],['demist','Désembuage','MAX']];
  barKeys.forEach(([k,label,mark],i)=>{
   const x=(i-3)*.03+.003;const part=group(row,x,0,.005);quadMesh(part,new T.CylinderGeometry(.0265,.0265,.0292,30),satin).rotation.z=A;
   graphic(part,mark,0,0,.027,.028,.024,mark==='!'?'#e11d1f':'#101d2d');
   tag(row,k,label,x,0,.036,.03,.056,part);
   const light=solid(0x344351);molded(part,light,0,.018,.021,.016,.0018,.003,.0005);
   lightButtons.push([light,c=>[c.driveMode===2,c.snow,c.regen===2,c.ind===2&&c.pulse,c.autoAir,c.air,c.demist][i]])
  });
  const volume=roller(row,alum,.138,0,.006,.057,.027);
  for(const j of [-1,1]){
   graphic(row,j<0?'−':'+',.138,j*.013,.034,.025,.016,'#132234');
   tag(row,j<0?'quieter':'louder','Volume',.138,j*.014,.035,.052,.028)
  }
  button(row,'mute','Muet','I',.176,0,.021,.019,.045,satin);
  callbacks.push(c=>{gear.rotation.x=({R:.4,N:0,D:-.4,P:0})[c.gear];volume.rotation.x=c.volume*.033});
  const deck=group(tray,0,.151,.22,0,-1.06);
  molded(deck,knob,0,0,0,.245,.091,.031,.027);
  for(const [i,[k,l,t]] of [['parking','Frein électrique','(P)'],['hold','Maintien automatique','AVH'],['traction','Stabilité','ESC']].entries())
   button(deck,k,l,t,(i-1)*.067,0,.022,.061,.052,soft,c=>[c.parking,c.hold,!c.esc][i]);
  display(.406,-.207,-.694,.294,.178,'byd',-.079,-.055);
  display(0,-.205,-.742,.184,.076,'cluster',-.074)
 }
 const main=displays[0],feed=quadMesh(main.group,new T.PlaneGeometry(1,1),solid(0xffffff),0,0,.005);
 feed.visible=false;
 const frame=group(scene,0,-.302,-.646,0,-.238);
 wheel.parent?.remove(wheel);frame.add(wheel);
 box(soft,0,-.358,-.85,.161,.136,.328,.04);

 // Jante, coutures et branches. Deux formes avec leurs propres commandes.
 const R=Y?.177:.179;
 function rimPoint(a,r=R){
  const x=r*Math.cos(a),y=r*Math.sin(a);
  return [x,Y?y:Math.max(-r*.874,y),.009*Math.cos(2*a)+.005]
 }
 const hoop=Array.from({length:140},(_,i)=>rimPoint(TAU*i/140));
 tube(wheel,grip,hoop,Y?.0186:.019,140,16,true);
 if(!Y)for(const d of [-1,1]){
  const curve=Array.from({length:63},(_,i)=>rimPoint(d<0?2.425+i*.027:-.876+i*.027));
  tube(wheel,gripBlue,curve,.0195,74,16);
  for(const a of [curve[0],curve.at(-1)]){
   const stitch=ring(wheel,deep,...a,.0196,.0014);
   stitch.rotation.set(A,0,Math.atan2(a[1],a[0]),'ZXY')
  }
 }
 const stitches=new Batch();
 for(let j=0;j<133;j++){
  const a=TAU*j/133,q=rimPoint(a,R-.014),p=rimPoint(a+.026,R-.014);
  q[2]+=.0129;p[2]+=.0129;stitches.rod(q,p,.00076,Y?0x575958:0x9eb7c5,4)
 }
 stitches.mesh(wheel);
 const left=[],right=[];
 if(Y){
  const lower=[[-.05,-.033],[.05,-.033],[.025,-.155],[.018,-.165],[-.018,-.165],[-.024,-.158]];
  shape(wheel,metal,lower,.011,.003);
  shape(wheel,soft,lower.map(([x,y])=>[x*.885,y*.991]),.015,.002);
  for(const d of [-1,1]){
   const flank=[[.042,.044],[.108,.039],[.172,.028],[.178,.002],[.166,-.026],[.116,-.024],[.072,-.033],[.042,-.067]].map(([x,y])=>[x*d,y]);
   shape(wheel,grip,flank,.019,.004);
   const upper=[[.077,.026],[.157,.017],[.167,-.016],[.076,-.023]].map(([x,y])=>[x*d,y]);
   shape(wheel,soft,upper,.021,.0021);
   const k=d*.119;
   round(k,.001,.025,.02,rubber,wheel,.006);
   const scroll=roller(wheel,satin,k,.002,.029,.022,.0104);
   const bindings=d<0?[['louder','Volume +'],['mute','Muet'],['quieter','Volume −'],['prev','Précédent'],['next','Suivant']]:[['faster','Consigne +'],['assistant','Assistant de piste'],['slower','Consigne −'],['distanceMinus','Distance −'],['distancePlus','Distance +']];
   for(const [i,[key,label]] of bindings.entries()){
    const x=k+[0,0,0,-.029,.029][i],y=[.021,0,-.021,0,0][i];
    tag(wheel,key,label,x,y,.042,i<3?.033:.024,i===1?.021:i<3?.018:.034);
    if(i>2)graphic(wheel,i===3?'‹':'›',x,0,.026,.016,.02)
   }
   callbacks.push(c=>scroll.rotation.x=.037*(d<0?c.volume:c.target));
   tube(wheel,knob,[[d*.066,-.019,.019],[d*.091,-.021,.02],[d*.163,-.017,.02]],.002)
  }
  const hub=[[-.078,.021],[-.074,.039],[-.052,.051],[-.019,.059],[.019,.059],[.052,.051],[.074,.039],[.078,.021],[.068,-.024],[.045,-.065],[.029,-.076],[-.029,-.076],[-.045,-.065],[-.068,-.024]];
  shape(wheel,grip,hub,.035,.0126);
  const center=group(wheel,0,.011,.048);
  const crest=[[-.026,.018],[-.013,.021],[0,.0224],[.013,.021],[.026,.018],[.023,.012],[.019,.009],[.018,.014],[.006,.015],[0,-.026],[-.006,.015],[-.018,.014],[-.019,.009],[-.023,.012]];
  shape(center,alum,crest,.0014,.0005);
  tube(center,alum,[[-.026,.021,.002],[-.014,.024,.002],[0,.025,.002],[.014,.024,.002],[.026,.021,.002]],.0012,12);
  lettering(wheel,'AIRBAG',0,-.057,.049,.043,.009,'#969699',500);
  tag(wheel,'horn','Klaxon',0,-.004,.054,.157,.128)
 }else{
  for(const d of [-1,1]){
   const edge=[[.041,.046],[.143,.029],[.167,.013],[.166,-.028],[.08,-.059],[.032,-.137],[.021,-.131],[.037,-.044]].map(([x,y])=>[d*x,y]);
   shape(wheel,piano,edge,.021,.004);
   tube(wheel,metal,[[.169*d,-.026,.022],[.12*d,-.041,.022],[.078*d,-.062,.019],[.036*d,-.133,.017]],.003);
   const side=group(wheel,d*.119,-.002,.024,-d*.07,0,-d*.091);
   molded(side,satin,0,0,0,.084,.063,.01,.014);
   molded(side,knob,0,0,.007,.081,.061,.011,.013);
   const keyLayout=d<0?[['camToggle','Caméras','cam'],['rotate','Rotation écran','swap'],['center','Centrage','ICC'],['cruise','Régulateur','ACC'],['distancePlus','Distance +','D+'],['distanceMinus','Distance −','D−']]:[['phone','Stands simulés','TEL'],['assistant','Assistant de piste','MIC'],['prev','Précédent','‹'],['next','Suivant','›'],['computer','Ordinateur de bord','MENU'],['source','Source','MODE']];
   keyLayout.forEach(([key,label,mark],i)=>{
    const row=i>>1,col=i%2;
    button(side,key,label,mark,(col?1:-1)*(row===1?.0276:.019),(.021-row*.021),.015,row===1?.021:.035,row===1?.021:.016,soft)
   });
   const knobRoll=roller(side,satin,0,0,.019,.019,.009);
   tag(side,d<0?'faster':'louder',d<0?'RES +':'Volume +',0,.009,.031,.023,.009);
   tag(side,d<0?'slower':'quieter',d<0?'SET −':'Volume −',0,-.009,.031,.023,.009);
   tag(side,d<0?'setCruise':'mute',d<0?'Consigne actuelle':'Muet',0,0,.031,.023,.009);
   callbacks.push(c=>knobRoll.rotation.x=.05*(d<0?c.target:c.volume))
  }
  shape(wheel,piano,[[-.063,-.023],[.063,-.023],[.024,-.143],[-.024,-.143]],.016,.005);
  molded(wheel,satin,0,-.141,.017,.089,.017,.026,.006);
  round(0,0,.023,.079,grip,wheel,.035);round(0,0,.042,.068,soft,wheel,.022);
  ring(wheel,alum,0,0,.053,.063,.0022);ring(wheel,noir,0,0,.052,.059,.001);
  lettering(wheel,'BYD',0,.006,.055,.098,.033,'#e1e7eb',700);
  lettering(wheel,'AIRBAG',0,-.038,.055,.043,.009,'#87949d',500);
  tag(wheel,'horn','Klaxon',0,0,.06,.147,.122)
 }
 for(const d of [-1,1]){
  const a=group(scene,d*.057,-.262,-.734);
  const l=d>0?Y?.14:.151:.213,offset=d>0?Y?-.029:.056:.002;
  tube(a,rubber,[[0,0,0],[d*.062,.008,0],[d*l,.018,offset]],.011,18,12);
  const stalk=group(a,d*(l-.018),.02,offset,0,0,d*.029);
  if(d>0&&!Y)stalk.scale.x=.74;
  molded(stalk,soft,0,0,0,.106,.031,.032,.014,.003);
  for(const side of [-1,1])molded(stalk,knob,.037*side,0,0,.002,.0315,.0325,.001);
  const left=d<0;
  if(left){
   graphic(stalk,'←  →',.003,0,.017,.053,.022);
   tag(stalk,'left','Clignotant gauche',-.015,0,.021,.035,.038);
   tag(stalk,'right','Clignotant droit',.021,0,.021,.037,.038);
   graphic(stalk,Y?'W':'L',-.044,0,.017,.018,.018);
   tag(stalk,Y?'wiper':'lamps',Y?'Essuie-glace':'Feux',-.046,0,.021,.022,.039)
  }else if(Y){
   graphic(stalk,'R N D',-.003,0,.017,.065,.022);
   graphic(stalk,'P',.044,0,.017,.018,.021);
   tag(stalk,'gearPage','Sélecteur P R N D',-.004,0,.02,.079,.04);tag(stalk,'park','Stationnement',.044,0,.021,.021,.04)
  }else{
   graphic(stalk,'JET',.001,0,.018,.039,.022);graphic(stalk,'W',.034,0,.018,.022,.019);
   tag(stalk,'wiper','Essuie-glace',.034,0,.021,.032,.038);tag(stalk,'wash','Lavage',-.002,0,.021,.04,.036)
  }
  callbacks.push(c=>a.rotation.z=left?(Math.abs(c.ind)===1?c.ind*.14:0):Y?(c.gear==='R'?.12:c.gear==='D'?-.115:0):c.wipeOnce?.08:0)
 }
 const fixedViews=[[0,0,0],[0,-.434,39],[.515,-.273,26],[.638,-.692,47],[-.849,-.578,43],[.37,.412,29],[.938,-.25,43]];
 let previous=-1,blend=[0,-.15,65],activeFocus;
 function update(sim,view,lookX,lookY){
  const c=sim.control;
  const dt=previous<0?1:clamp(c.elapsed-previous,0,.12);previous=c.elapsed;
  const item=fixedViews[c.focus]||fixedViews[0];
  const pose=c.focus?[item[0],item[1],c.focus===2&&c.rotated?32:item[2]]:[lookX,-.108-Math.max(0,65-view.fov)*.004+lookY,view.fov];
  for(let i=0;i<3;i++)blend[i]=ease(blend[i],pose[i],dt===1?100:12,dt);
  eye.rotation.set(blend[1],-blend[0],0,'YXZ');eye.fov=blend[2];eye.updateProjectionMatrix();
  frame.position.y=-.307+c.headHeight;
  const day=sim.params.light==='day',brightness=day?1:.5;
  ambient.intensity=brightness*1.52+(c.light?1.29:0)+(c.reading[0]?.55:0)+(c.reading[1]?.43:0);
  daylight.intensity=day?2.45:.97;fill.intensity=.87+(c.ambient?.214:0);
  accent.color.set(!c.ambient?0x182732:[0x60bba2,0x528cc4,0xda6243][c.driveMode]);
  doors[0].rotation.y=-c.doorAngle*.825;
  for(let j=0;j<2;j++)mirrorHinges[j].rotation.y=(j?1:-1)*(-.365+1.23*c.foldAmt);
  boxLid.rotation.x=.88*c.boxAngle;slider.position.z=-.119+c.coverSlide*.194;
  for(const f of callbacks)f(c);
  for(const [mat,fn] of lightButtons)mat.color.set(fn(c)?0x72f4d0:0x222932);
  feed.visible=c.tablet===5&&c.cam!==0&&c.on;
  if(feed.visible){
   const vertical=!Y&&c.rotated,w=vertical?698:1152,h=vertical?1152:698;
   const a=Y?409:0,x=(a+w)*.5,y=142+(h-246)*.365;
   const sw=main.screen.geometry.parameters.width,sh=main.screen.geometry.parameters.height;
   feed.scale.set((w-a-25)/w*(vertical?sh:sw),(h-246)*.72/h*(vertical?sw:sh),1);
   feed.rotation.z=vertical?-A:0;
   feed.position.set(vertical?(.5-y/h)*sw:(x/w-.5)*sw,vertical?(.5-x/w)*sh:(.5-y/h)*sh,.004)
  }
 }
 return {update,feed}
}
