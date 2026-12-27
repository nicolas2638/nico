function cockpit(car,paint,track){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(63,1,.014,7);
 const {brand,f1}=car,mini=brand==='MINI',tesla=brand==='Tesla',byd=brand==='BYD',yoke=f1||/Plaid|Cybertruck|Cybercab/.test(car.name);
 const dash=new Batch(),rim=new Batch(),lamps=new Batch(),wheel=new T.Group();
 scene.add(new T.HemisphereLight(0xfffaff,0xafbdca,1.6));const sun=new T.DirectionalLight(0xffedda,1.7);sun.position.set(-2,3,-2);scene.add(sun);
 const dark=0x141b24,leather=0x242932,edge=0x414d5e,accent=mini?0xf9a33e:byd?0x50c5f9:tesla?0xbb9166:paint;
 const wheelZ=f1?-.62:-.632;
 wheel.position.set(0,f1?-.274:-.323,wheelZ);wheel.rotation.x=-.26;scene.add(wheel);
 const screens=[],ray=new T.Raycaster();let extra=false;
 function tap(x,y){
  ray.setFromCamera(new V(x,y,0),eye);
  if(screens.some(v=>ray.intersectObject(v.p).length)){extra=!extra;last=-1;return true}return false
 }
 function screen(root,x,y,z,w,h,format){
  const elem=sheet(format==='round'?384:512,format==='round'?384:256);
  const p=panel(root,x,y,z,w,h,elem.texture);if(root===scene)p.rotation.x=-.145;
  elem.texture.minFilter=T.LinearFilter;elem.texture.generateMipmaps=false;
  screens.push({...elem,format,p})
 }
 if(!f1){
  const right=1.38;
  dash.box(.407,-.437,-1.03,2.01,.418,.354,dark);
  dash.box(.37,-.248,-1.125,2,.084,.426,leather,0,-.086);
  dash.box(.41,-.238,-.993,1.968,.069,.29,0x222835);
  dash.box(.41,-.316,-.836,1.977,.067,.041,tesla?accent:edge);
  dash.box(.41,-.279,-.827,1.976,.021,.043,black);
  lamps.box(.41,-.267,-.811,1.945,.005,.009,byd?0x52d4ff:mini?accent:0xb6c1ca);
  dash.box(.45,-.601,-.39,.326,.227,.76,leather,0,-.211);
  dash.box(.417,.47,-.575,2.16,.135,1.48,dark,0,.126);
  for(const s of [-1,1]){
   const x=s<0?-.556:right;
   dash.box(x,-.335,-.483,.075,.36,1.712,dark);
   dash.rod([x,-.208,-1.19],[s<0?-.51:1.168,.447,-.35],.054,dark,9,.072);
   dash.rod([x,-.195,-1.19],[s<0?-.53:1.189,.447,-.36],.016,edge,7);
   dash.box(x,-.25,-.53,.1,.036,1.44,accent);
   dash.box(x,-.32,-.417,.12,.028,.268,alloy);
   dash.rod([x,-.23,-.711],[x+s*.141,-.114,-.725],.028,dark);
   dash.box(x+s*.18,-.086,-.72,.218,.125,.095,paint,s*-.315);
   dash.box(x+s*.18,-.086,-.67,.184,.083,.012,0x66798d,s*-.315);
   dash.rod([s*.056,-.298,-.687],[s*.238,-.286,-.661],.017,black);
   dash.box(s*.229,-.283,-.659,.069,.029,.045,leather)
  }
  dash.rod([0,-.35,-.914],[0,-.32,-.664],.091,dark,16);
  if(mini){
   dash.rod([.374,-.231,-.802],[.374,-.231,-.752],.131,alloy,52);
   screen(scene,.374,-.231,-.723,.249,.249,'round')
  }else{
   const w=tesla?.365:byd?.327:.285,ht=w*.61;
   dash.box(.411,-.231,-.782,w+.022,ht+.021,.028,black,0,-.145);
   screen(scene,.411,-.231,-.758,w,ht,'map')
  }
  if(!tesla){
   dash.box(0,-.156,-.882,.384,.122,.11,black,0,-.13);
   screen(scene,0,-.156,-.815,.364,.103,'speed')
  }
  if(tesla||mini){
   const bonnet=new Batch();
   for(const s of [-1,1]){
    bonnet.quad([.4,-.23,-1.25],[.4+s*.83,-.24,-1.21],[.4+s*.79,-.32,-1.87],[.4,-.301,-1.95],paint);
    bonnet.tri([.4+s*.83,-.24,-1.21],[.4+s*.79,-.32,-1.87],[.4+s*.913,-.328,-1.86],paint)
   }
   bonnet.mesh(scene,'paint')
  }
  for(const s of [-1,1]){
   const vent=s<0?-.374:.997;
   dash.box(vent,-.321,-.806,.211,.075,.025,black);
   for(let j=0;j<3;j++)dash.box(vent,-.342+j*.021,-.782,.203,.005,.012,edge)
  }
  dash.box(.405,-.416,-.809,.369,.04,.031,0x353d49);
  for(let i=0;i<5;i++)dash.box(.275+i*.065,-.411,-.786,.039,.01,.018,alloy);
  if(!yoke){
   const ring=new T.Mesh(new T.TorusGeometry(.181,.019,10,56),new T.MeshPhongMaterial({color:0x151a21,shininess:28}));wheel.add(ring);
   rim.box(0,.179,.002,.021,.037,.039,tesla?black:accent)
  }
 }else{
  dash.box(0,-.375,-1.73,.41,.226,2.13,paint,0,.07);
  for(const s of [-1,1]){
   dash.rod([s*.325,-.331,.255],[s*.362,-.269,-1.33],.103,paint,12,.089);
   dash.rod([0,.164,-1.092],[s*.403,.128,-.52],.029,black,8);
   dash.rod([s*.58,-.35,-1.88],[s*.897,-.35,-1.88],.332,black,36);
   dash.rod([s*.28,-.35,-1.108],[s*.652,-.375,-1.832],.048,dark)
  }
  dash.rod([0,-.259,-1.202],[0,.164,-1.086],.016,black,8)
 }
 if(yoke){
  for(const s of [-1,1]){
   rim.rod([s*.156,-.077,0],[s*.166,.086,0],.028,black,10);
   rim.rod([s*.166,.086,0],[s*.105,.095,0],.019,leather);
   rim.rod([s*.156,-.077,0],[s*.074,-.105,0],.022,black)
  }
  rim.box(0,-.097,0,.173,.027,.039,dark)
 }
 if(f1){
  rim.box(0,0,0,.255,.191,.051,black);
  screen(wheel,0,.006,.03,.19,.116,'formula');
  for(let i=0;i<8;i++)rim.rod([(i-3.5)*.026,.08,.024],[(i-3.5)*.026,.08,.033],.007,i<4?0x44ff93:red,8);
  for(const s of [-1,1])for(let i=0;i<4;i++)rim.rod([s*.111,.032-i*.03,.022],[s*.111,.032-i*.03,.034],.011,[0x39e3fd,red,0x6bfd91,0xfacd49][i],8)
 }else{
  rim.box(0,-.016,0,.337,.063,.029,leather);
  for(const s of [-1,1]){
   rim.rod([s*.127,-.047,.005],[s*.165,.014,0],.025,dark,8,.029);
   for(let i=-1;i<2;i++)rim.box(s*.105+i*.015,-.034,.029,.008,.003,.004,alloy)
  }
  rim.rod([0,0,-.026],[0,-.009,.029],.081,dark,mini?36:8,.075);
  rim.rod([0,-.003,.029],[0,-.003,.036],.035,black,24);
  if(!tesla){
   rim.rod([0,-.002,.036],[0,-.002,.039],.017,alloy,mini?24:5);
   if(mini)rim.box(0,-.003,.038,.09,.009,.006,alloy)
  }else{
   rim.rod([-.018,-.015,.034],[-.008,.015,.034],.004,alloy,5);
   rim.rod([-.008,.015,.034],[.007,-.015,.034],.004,alloy,5);
   rim.rod([.007,-.015,.034],[.017,.015,.034],.004,alloy,5)
  }
  for(const s of [-1,1]){
   rim.rod([s*.066,-.042,.016],[s*.162,-.032,.016],.006,alloy,6);
   rim.rod([s*.12,-.006,.016],[s*.12,-.006,.029],.018,black,16);
   rim.rod([s*.12,-.006,.029],[s*.12,-.006,.032],.01,edge,12);
   rim.rod([s*.043,-.043,.005],[s*.027,yoke?-.096:-.174,0],.018,edge,8)
  }
 }
 dash.mesh(scene);rim.mesh(wheel);lamps.mesh(scene,'flat');
 let last=-1;
 function update(sim,view,lookX,lookY){
  eye.aspect=view.aspect;eye.fov=view.fov;eye.rotation.order='YXZ';eye.rotation.y=-lookX;eye.rotation.x=lookY-(f1?.106:.125);eye.updateProjectionMatrix();
  const v=sim.v,steer=clamp(sim.turn*.66+track.atS(sim.s).k*18*clamp(v/6,0,1),-1,1);
  wheel.rotation.z=-steer*(yoke?1.05:1.93);
  if(sim.time-last<.055&&last>=0)return;
  last=sim.time;
  for(const {ctx:g,c,texture,format} of screens){
   const w=c.width,h=c.height,speed=Math.round(Math.abs(v)*3.6),circle=format==='round';
   g.clearRect(0,0,w,h);g.fillStyle='#081222';g.beginPath();if(circle)g.arc(w/2,h/2,w/2,0,TAU);else g.rect(0,0,w,h);g.fill();
   g.save();g.clip();g.textAlign='center';g.fillStyle='#f9ffff';
   if(extra){
    g.fillStyle='#82f6c2';g.font='bold 34px Arial';g.fillText('TOUR  '+(sim.completed+1),w/2,circle?116:68);
    g.font='bold '+(circle?57:76)+'px Arial';g.fillStyle='white';g.fillText(clock(sim.lapTime),w/2,circle?203:157);
    g.font='bold 32px Arial';g.fillText(speed+' km/h   ·   '+sim.gear,w/2,circle?265:212);
    g.restore();texture.needsUpdate=true;continue
   }
   const cx=format==='map'?116:w/2,cy=circle?210:155;
   g.font='bold '+(circle?118:format==='map'?119:143)+'px Arial';g.fillText(speed,cx,cy);
   g.font='bold 30px Arial';g.fillStyle='#91b6d2';g.fillText('km/h',cx,cy+43);
   g.font='bold 48px Arial';g.fillStyle='#69f2cc';g.fillText(sim.gear,circle?cx:format==='map'?217:w-65,circle?309:cy);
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
