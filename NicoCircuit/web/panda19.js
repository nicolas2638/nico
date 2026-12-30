// Each Panda generation draws its own documented silhouette and interior.
// References are the original Fiat 1980 brochure, Fiat 2006/2018 owner manuals,
// Fiat Pandina MY26 technical table and Fiat Grande Panda official gallery.
const pandaRefs19={
 p80:{top:[[0,.49],[.08,.61],[.22,.665],[.30,.72],[.4,.95],[.46,.984],[.78,.981],[.88,.925],[.96,.68],[1,.54]],belt:[[0,.49],[.085,.605],[.23,.655],[.33,.671],[.68,.67],[.91,.677],[1,.63]],rail:[.30,.425,.82,.955,.663,.665,.90,.09],src:'Fiat Panda brochure 1980, front/side and cabin'},
 p03:{top:[[0,.41],[.035,.51],[.11,.59],[.25,.68],[.34,.83],[.44,.95],[.53,.99],[.82,.991],[.92,.94],[.965,.74],[1,.405]],belt:[[0,.495],[.09,.58],[.25,.635],[.42,.651],[.74,.65],[.9,.669],[1,.623]],rail:[.25,.464,.88,.97,.635,.658,.862,.14],src:'Fiat Panda 2006 owner manual, p.5 & 187'},
 p12:{top:[[0,.42],[.045,.52],[.12,.595],[.235,.665],[.31,.785],[.43,.93],[.51,.982],[.77,.985],[.9,.921],[.965,.764],[1,.42]],belt:[[0,.47],[.09,.565],[.235,.649],[.43,.666],[.72,.678],[.86,.688],[1,.625]],rail:[.236,.465,.857,.965,.643,.668,.854,.17],src:'Fiat Panda 2018 owner manual, p.8 & 173'},
 p26:{top:[[0,.44],[.04,.52],[.12,.59],[.235,.65],[.31,.76],[.43,.91],[.51,.97],[.77,.97],[.9,.914],[.97,.735],[1,.43]],belt:[[0,.465],[.09,.555],[.235,.625],[.43,.648],[.72,.657],[.86,.669],[1,.615]],rail:[.235,.463,.855,.968,.625,.65,.854,.17],src:'Fiat Pandina Cross MY26 gallery'},
 pg:{top:[[0,.55],[.05,.64],[.205,.686],[.26,.704],[.35,.90],[.43,.97],[.8,.965],[.87,.923],[.95,.735],[1,.52]],belt:[[0,.56],[.09,.654],[.23,.686],[.4,.697],[.72,.695],[.88,.707],[1,.649]],rail:[.259,.398,.821,.971,.682,.692,.85,.115],src:'Fiat Grande Panda electric gallery & La Prima technical dimensions'}
};
function pandaReference19(c){return pandaRefs19[pandaGeneration19(c)]||null}
// Fine molded-plastic micrograin generated deterministically, no photographs
// embedded as fake cockpit backgrounds. Texture data is shared across parts.
let pandaGrain20=null;
function grainPanda20(){
 if(pandaGrain20)return pandaGrain20;
 const n=128,a=new Uint8Array(n*n*4);let seed=37209;
 for(let i=0;i<n*n;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const grain=210+((seed>>>25)&31),k=i*4;
  a[k]=a[k+1]=a[k+2]=grain;a[k+3]=255;
 }
 const tex=new T.DataTexture(a,n,n,T.RGBAFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.repeat.set(3,3);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 pandaGrain20=tex;return tex;
}
function makePandaCabin19(o){
 const {scene,wheel,car,track,paint,bodyColor,mirrors,hits,displays,pin,box,lettering,display,base,leather,metal,steel,knob,push,round}=o;
 const gen=pandaGeneration19(car),old=gen==='p80',second=gen==='p03',modern=gen==='p26'||gen==='pg',grande=gen==='pg';
 const m=(color,rough=.7,metalness=.06)=>new T.MeshStandardMaterial({color,roughness:rough,metalness,side:T.DoubleSide,...(rough>.55?{bumpMap:grainPanda20(),bumpScale:.0018,map:grainPanda20()}:{}),envMapIntensity:rough>.55?.24:.55});
 const black=m(0x151719),graphite=m(0x383c3c),silver=m(0xa6a7a5,.39,.39),tan=m(0xb39465,.91),brown=m(0x715741,.91),ivory=m(0xe1dfd0,.58),yellow=m(0xd5cc32,.54),blue=m(0x304360,.83);
 const textile=photo06.ready?photoMaterial06('leather',{color:old?0xa38b70:0xc2c0b9,repeatX:5,repeatY:4,normal:.17,roughness:.92,env:.13}):old?tan:graphite;
 const root=new T.Group();root.name='panda19-cabin-'+gen;scene.add(root);const windows=[];
 const grp=(parent,x,y,z)=>{const a=new T.Group();a.position.set(x,y,z);parent.add(a);return a};
 const mold=(parent,mat,x,y,z,w,h,d,r=.02)=>molded(parent,mat,x,y,z,w,h,d,r,.002);
 const cord=(parent,mat,pts,r=.004)=>pathTube(parent,mat,pts,r,24,8);
 // Position the dashboard in the real small-car envelope rather than the
 // generic luxury-car dashboard. The renderer uses driver-local coordinates.
 const cx=old?.33:.36,W=old?1.52:second?1.65:1.75,edge=cx-W/2,right=cx+W/2;
 const dashY=old?-.248:second?-.237:-.241;
 const shell=old?tan:grande?blue:black;
 gridSkin(root,shell,56,19,(u,v)=>[edge+W*u,dashY+.028*Math.sin(Math.PI*u)-.114*v*v,-1.23+.46*v+.035*Math.cos(Math.PI*u)**2]);
 if(!old){
  const seam=Array.from({length:13},(_,i)=>[edge+.033+(W-.066)*i/12,dashY-.014+.025*Math.sin(Math.PI*i/12),-.834+.035*Math.cos(Math.PI*i/12)**2]);
  cord(root,graphite,seam,.0027);
  for(let i=0;i<23;i++)mold(root,graphite,edge+.17+(W-.34)*i/22,dashY-.008,-1.12,.025,.004,.044,.001);
 }
 mold(root,old?brown:black,cx,-.451,-.959,W,.32,.28,.05);
 if(old){
  for(const d of [-1,1])for(let i=0;i<3;i++){const x=cx+d*(W/2-.06),y=-.325-i*.028;mold(root,graphite,x,y,-.746,.015,.013,.008,.003);}
 }
 // Rectangular air louvres for p80 and Grande Panda. The 2003 Panda uses
 // four round vents, and the 2012 generation uses rounded square shapes.
 function vent(x,y,z,w,h,circular=false){
  const g=grp(root,x,y,z);
  if(circular){
   round(0,0,0,w/2,silver,g,.019);round(0,0,.012,w*.45,black,g,.012);
   for(let j=0;j<5;j++)mold(g,graphite,0,(j-2)*h*.125,.023,w*.76*Math.sqrt(Math.max(.1,1-((j-2)/3.3)**2)),.003,.009,.001)
  }else{
   mold(g,old?black:grande?graphite:silver,0,0,0,w,h,.031,Math.min(w,h)*.24);
   mold(g,black,0,0,.017,w*.88,h*.84,.014,Math.min(w,h)*.16);
   if(h>w){for(let j=0;j<5;j++)mold(g,graphite,(j-2)*w*.12,0,.026,.004,h*.69,.006,.001)}
   else for(let j=0;j<4;j++)mold(g,graphite,0,(j-1.5)*h*.174,.026,w*.82,.004,.007,.001)
   mold(g,grande?yellow:silver,0,0,.032,w*.23,.007,.004,.002)
  }
  pin(null,'Aération','fan',0,0,.037,w,h,g)
 }
 // Driver cluster. These are native animated instruments, not photos.
 function gauges(x,y,z,w,h){
  const parent=grp(root,x,y,z);mold(parent,black,0,0,-.021,w+.052,h+.05,.074,old?.015:.049);
  const t=sheet(768,320),g=t.ctx;t.texture.generateMipmaps=false;t.texture.minFilter=T.LinearFilter;
  const screen=panel(parent,0,0,.019,w,h,t.texture);screen.material.transparent=false;
  screen.name='panda19-cluster-'+gen;
  const txt=(a,x,y,s,c='#fff')=>{g.fillStyle=c;g.textAlign='center';g.font='600 '+s+'px Arial';g.fillText(String(a),x,y)};
  function dial(x,y,r,value,max,label){
   g.strokeStyle='#b8b8b2';g.lineWidth=4;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();
   for(let j=0;j<=10;j++){const a=2.27+j*.49;g.strokeStyle='#dedbd0';g.beginPath();g.moveTo(x+r*.76*Math.cos(a),y+r*.76*Math.sin(a));g.lineTo(x+r*.92*Math.cos(a),y+r*.92*Math.sin(a));g.stroke();if(j%2===0)txt(Math.round(max*j/10),x+r*.62*Math.cos(a),y+r*.62*Math.sin(a)+8,18)}
   const a=2.27+4.9*clamp(value/max,0,1);g.strokeStyle=old?'#e7e7c2':'#ed6650';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x+r*.82*Math.cos(a),y+r*.82*Math.sin(a));g.stroke();txt(label,x,y+r*.49,18)
  }
  const art={command:()=> 'controls',render(sim){
   const v=Math.round(Math.abs(sim.v)*3.6),ctrl=sim.control;g.fillStyle='#101317';g.fillRect(0,0,768,320);
   if(modern){txt(v,384,181,125);txt('km/h',384,227,35,'#c8d0d5');txt(gearLabel(sim),645,158,62,grande?'#e4df34':'#f6f7f8');txt('ENERGIE '+Math.round(sim.sport.energy*100)+'%',190,265,24,'#c8d0d5');}
   else if(old){dial(235,163,125,v,120,'km/h');txt('BENZINA',550,115,24,'#e1ddc2');g.fillStyle='#a4ad7e';g.fillRect(447,133,170*sim.sport.energy,6);for(let i=0;i<8;i++){g.fillStyle=i===0&&ctrl.lamp?'#5ea66e':i===1&&ctrl.parking?'#d3352c':'#413e32';g.fillRect(469+(i%4)*51,171+Math.floor(i/4)*34,36,23)}}
   else{dial(202,160,119,v,180,'km/h');dial(570,160,119,sim.rpm*8,8,'x1000');txt(gearLabel(sim),384,142,40,'#edc786');txt(Math.round(sim.sport.energy*100)+'%',384,184,30,'#edc786');}
   if(ctrl.pulse&&ctrl.ind)txt(ctrl.ind<0?'◀':ctrl.ind===1?'▶':'◀ ▶',384,43,32,'#69df8b');if(ctrl.lamp)txt('FEUX',90,35,20,'#64b9e8');t.texture.needsUpdate=true
  }};
  displays.push({group:parent,screen,format:'panda19',art,restY:y});
  pin(null,'Combiné','controls',0,0,.022,w,h,parent)
 }
 function radio(x,y,z,w,h){
  mold(root,black,x,y,z,w+.023,h+.019,.033,.014);
  mold(root,m(0x353c34),x,y+.009,z+.018,w*.54,h*.42,.009,.005);
  const rp=grp(root,x,y+.009,z+.026),rs=sheet(400,96),rg=rs.ctx;
  const rscreen=panel(rp,0,0,0,w*.49,h*.34,rs.texture);
  displays.push({group:rp,screen:rscreen,format:'pandaRadio19',art:{command:()=> 'mute',render(sim){
   rg.fillStyle='#28322c';rg.fillRect(0,0,400,96);rg.fillStyle='#b9cc9f';rg.textAlign='center';rg.font='600 58px monospace';rg.fillText('FM '+(sim.control.pandaRadio||101.5).toFixed(1),200,69);rs.texture.needsUpdate=true
  }},restY:y});
  pin(null,'Radio simulée','mute',0,0,.005,w*.49,h*.34,rp);
  for(const d of [-1,1]){round(x+d*w*.378,y,z+.022,.025,knob,root,.013);pin(null,d<0?'Volume −':'Volume +',d<0?'quieter':'louder',x+d*w*.378,y,z+.033,.055,.055,root)}
  for(let i=0;i<6;i++)push(root,x+(i-2.5)*w*.095,y-h*.33,z+.019,w*.081,h*.19,String(i+1),'pandaRadio'+(i+1),'Préréglage radio simulée')
 }
 function gear(x,y,z){
  const g=grp(root,x,y,z);g.rotation.x=-.31;
  mold(g,second?silver:graphite,0,0,0,.21,.157,.102,.049);
  const boot=quadMesh(g,new T.CylinderGeometry(.032,.076,.065,24),black,0,.026,.06);boot.rotation.x=.52;
  cord(g,metal,[[0,.026,.06],[0,.081,.087],[0,.106,.099]],.013);
  const top=mold(g,knob,0,.112,.104,.061,.048,.053,.019);
  lettering(g,gen==='p26'?'1 3 5':'1 3 5',0,.128,.136,.047,.015,'#ddddda',600);
  pin(top,'Levier de vitesses','selector',0,.103,.143,.092,.082,g);
  push(g,-.089,-.026,.061,.037,.036,'◀','win0','Vitre conducteur');
  push(g,.089,-.026,.061,.037,.036,'▶','win1','Vitre passager')
 }
 if(old){
  // The actual 1980 fabric hammock storage, single black instrument block,
  // exposed painted upper dash, horizontal black slots and simple controls.
  mold(root,tan,cx,-.316,-.754,W,.122,.084,.013);
  gridSkin(root,textile,52,15,(u,v)=>[edge+.018+(W-.036)*u,-.36-.146*Math.sin(v*Math.PI*.75),-.82+.249*v]);
  cord(root,tan,[[edge,-.436,-.60],[cx,-.443,-.589],[right,-.436,-.60]],.024);
  // Fiat brochure's wide single black console: instruments on the driver
  // side, coloured heater slides recessed on the right, embossed pouch ribbing.
  mold(root,black,.073,-.264,-.746,.492,.237,.077,.022);
  gauges(-.018,-.224,-.703,.277,.133);
  mold(root,graphite,.249,-.234,-.699,.136,.132,.029,.006);
  vent(edge+.092,-.243,-.722,.105,.041);vent(right-.10,-.243,-.722,.111,.041);
  vent(cx+.18,-.249,-.715,.118,.023);vent(cx+.314,-.249,-.715,.118,.023);
  for(let i=0;i<3;i++){mold(root,black,.208+i*.039,-.235,-.677,.026,.101,.012,.003);mold(root,i===0?silver:i===1?m(0x278fc5):m(0xc14b2d),.208+i*.039,-.242,-.666,.005,.076,.006,.002);pin(null,['Ventilation','Froid','Chaud'][i],['fan','cool','warm'][i],.208+i*.039,-.235,-.657,.032,.106,root)}
  const pouch=photo06.ready?photoMaterial06('leather',{color:0x9e795c,repeatX:3,repeatY:2,normal:.16,roughness:.94,env:.12}):brown;
  gridSkin(root,pouch,44,20,(u,v)=>[.341+(right-.361)*u,-.300-.146*v,-.724+.009*Math.sin(v*Math.PI*20)]);
  for(let i=0;i<6;i++)cord(root,brown,[[.341,-.312-i*.021,-.711],[right-.020,-.312-i*.021,-.711]],.002,18,6);

  gear(.31,-.625,-.403);push(root,.17,-.321,-.695,.038,.036,'△','hazards','Détresse');
 }else if(second){
  // 2003/169: tall central silver pod, radio high, two circular vents,
  // four lower circular climate controls, dashboard-mounted shifter.
  gauges(0,-.222,-.73,.27,.12);
  mold(root,silver,.375,-.366,-.704,.335,.384,.079,.055);
  radio(.375,-.221,-.648,.28,.083);
  vent(.264,-.331,-.637,.102,.102,true);vent(.485,-.331,-.637,.102,.102,true);
  vent(edge+.082,-.265,-.73,.104,.104,true);vent(right-.079,-.265,-.73,.104,.104,true);
  for(const [x,y,key,txt] of [[.267,-.43,'cool','−'],[.337,-.4,'air','AC'],[.413,-.4,'fan','FAN'],[.485,-.43,'warm','+']]){
   round(x,y,-.624,.038,knob,root,.021);lettering(root,txt,x,y,-.606,.052,.026);pin(null,txt,key,x,y,-.595,.081,.081,root)
  }
  push(root,.375,-.325,-.613,.032,.031,'△','hazards','Détresse');
  gear(.375,-.514,-.595);mold(root,black,.797,-.361,-.717,.374,.123,.039,.037);
  mold(root,graphite,.797,-.368,-.693,.332,.092,.019,.027);
  mold(root,black,.797,-.324,-.678,.093,.017,.007,.006)
 }else if(grande){
  // 2025 La Prima: dual digital display in dark rounded oblong, bamboo
  // coloured wrap, yellow trim and horizontal rectangles beneath display.
  mold(root,ivory,cx,-.31,-.747,W,.20,.074,.042);
  mold(root,blue,.31,-.213,-.73,.865,.183,.072,.077);
  const bamboo=photo06.ready?photoMaterial06('wood',{color:0xc9a66c,repeatX:2.5,repeatY:1,normal:.16,roughness:.83,env:.14}):tan;
  mold(root,bamboo,.88,-.308,-.699,.451,.125,.027,.039);
  for(let i=0;i<6;i++)mold(root,blue,.70+.069*i,-.308,-.681,.0028,.098,.003,.001);
  mold(root,yellow,.31,-.211,-.693,.842,.165,.018,.062);
  mold(root,black,.31,-.211,-.682,.824,.151,.02,.057);
  gauges(0,-.209,-.648,.244,.118);
  display(.457,-.211,-.647,.231,.129,'nav',-.024);
  vent(.386,-.355,-.674,.159,.052);vent(.563,-.355,-.674,.159,.052);vent(edge+.10,-.277,-.725,.093,.092);vent(right-.10,-.277,-.725,.093,.092);
  push(root,.47,-.355,-.623,.038,.039,'△','hazards','Détresse');
  mold(root,graphite,.48,-.465,-.614,.27,.086,.036,.023);
  for(const [i,t,key] of [[0,'−','cool'],[1,'AC','air'],[2,'FAN','fan'],[3,'+','warm']])push(root,.397+i*.054,-.469,-.589,.046,.039,t,key);
  const lever=mold(root,knob,.38,-.568,-.494,.084,.061,.089,.023);pin(lever,'Sélecteur P R N D','selector',.38,-.542,-.443,.12,.08,root);
  for(const d of [-1,1])push(root,.38+d*.097,-.574,-.451,.052,.043,d<0?'P':'D',d<0?'parking':'drive')
 }else{
  // 2012 and Pandina: the iconic wraparound squircle fascia and passenger
  // storage cubby, high gearlever and four climate knobs. Pandina gets the
  // factory digital instrument cluster and 7-inch touchscreen.
  mold(root,ivory,cx,-.318,-.746,W,.236,.065,.088);
  mold(root,black,.812,-.316,-.704,.435,.130,.026,.054);
  mold(root,graphite,.812,-.315,-.688,.399,.106,.017,.043);
  mold(root,black,.812,-.318,-.678,.372,.080,.009,.033);
  gridSkin(root,black,32,8,(u,v)=>[.603+.416*u,-.325-.065*v,-.715+.065*v]);
  gauges(0,-.211,-.704,.276,.133);
  vent(edge+.084,-.316,-.691,.069,.151);vent(right-.084,-.316,-.691,.069,.151);
  vent(.324,-.19,-.681,.098,.039);vent(.436,-.19,-.681,.098,.039);
  if(modern)display(.38,-.282,-.65,.155,.095,'nav',-.095);
  else radio(.38,-.281,-.672,.251,.079);
  for(const [i,t,key] of [[0,'CITY','driveMode'],[1,'△','hazards'],[2,'MAX','demist'],[3,'AC','air']])push(root,.292+i*.059,-.337,-.638,.054,.03,t,key);
  mold(root,ivory,.38,-.421,-.687,.304,.136,.071,.047);
  for(const [x,y,key,txt] of [[.257,-.435,'cool','−'],[.334,-.398,'fan','FAN'],[.418,-.397,'air','AC'],[.498,-.437,'warm','+']]){
   const knob19=mold(root,black,x,y,-.641,.061,.058,.027,.021);
   lettering(root,txt,x,y,-.624,.046,.024);pin(knob19,txt,key,x,y,-.618,.068,.064,root)
  }
  gear(.38,-.504,-.625)
 }
 // Steering wheel with generation-specific hub and spokes; hand-sized
 // clickable horn and separate stalks. 1980 has no modern infotainment.
 wheel.position.set(0,-.306,-.604);wheel.rotation.order='XYZ';wheel.rotation.x=-.225;scene.add(wheel);
 const r=old?.166:.172,grip=old?black:photo06.ready?photoMaterial06('leather',{color:0xb1b1b1,repeatX:4,repeatY:.7,normal:.24,roughness:.77,env:.24}):black;
 quadMesh(wheel,new T.TorusGeometry(r,.018,12,72),grip);
 const spokes=old?2:3;
 for(let i=0;i<spokes;i++){
  const a=old?(i===0?-.63:Math.PI+.63):Math.PI/2+TAU*(i+.5)/3;
  const p=grp(wheel,.085*Math.cos(a),.085*Math.sin(a),.006);p.rotation.z=a;
  mold(p,old?graphite:grande?silver:knob,0,0,0,.136,.043,.022,.010)
 }
 mold(wheel,old?graphite:knob,0,-.009,.028,old?.103:.144,old?.082:.115,.046,old?.016:.049);
 if(old)mold(wheel,black,0,0,.054,.064,.043,.012,.004);
 else round(0,0,.052,.034,m(0x9c2025,.43,.32),wheel,.009);
 lettering(wheel,'FIAT',0,0,.059,.055,.024,'#e9e9e9',700);
 pin(null,'Klaxon','horn',0,0,.063,.113,.109,wheel);
 for(const d of [-1,1]){
  const st=grp(root,d*.078,-.26,-.724);
  cord(st,black,[[0,0,0],[d*.081,.007,0],[d*.159,.018,.012]],.011);
  mold(st,knob,d*.153,.019,.016,.083,.026,.024,.009);
  pin(null,d<0?'Clignotant gauche':'Essuie-glace',d<0?'left':'wiper',d*.153,.018,.033,.087,.038,st)
 }
 // Doors, cloth seams, mirrors, crank/rockers. Front windows remain interactive.
 for(const d of [-1,1]){
  const x=d<0?edge-.018:right+.018;
  mold(root,old?tan:graphite,x,-.449,-.342,.105,.445,1.42,.046);
  cord(root,black,[[x,-.212,-1.145],[x,.047,-.813],[x,.424,-.27]],old?.017:.028);
  cord(root,old?tan:graphite,[[x+d*.015,-.206,-1.14],[x+d*.015,.053,-.81],[x+d*.015,.431,-.27]],.017);
  mold(root,old?brown:textile,x-d*.049,-.356,-.414,.021,.18,.77,.018);
  for(let i=0;i<19;i++){const z=-.751+i*.035; cord(root,old?tan:black,[[x-d*.064,-.434,z],[x-d*.064,-.434,z+.012]],.0012,2,4);}
  mold(root,black,x-d*.059,-.439,-.31,.016,.079,.55,.013);
  mold(root,old?tan:graphite,x-d*.072,-.291,-.45,.027,.064,.39,.015);
  cord(root,old?black:silver,[[x-d*.064,-.302,-.613],[x-d*.079,-.305,-.465],[x-d*.059,-.312,-.401]],.012);
  const window=quadMesh(root,new T.PlaneGeometry(.91,.42),new T.MeshBasicMaterial({color:0xb5cddc,transparent:true,opacity:.08,depthWrite:false,side:T.DoubleSide}),x+d*.015,.005,-.438);
  window.rotation.y=A;windows.push(window);
  if(old){round(x-d*.058,-.382,-.39,.028,black,root,.014);pin(null,'Vitre manuelle',d<0?'win0':'win1',x-d*.078,-.382,-.389,.074,.07,root)}
  const holder=grp(root,x+d*.134,-.103,-.78);holder.rotation.y=-d*.35;
  mold(holder,old?black:bodyColor,0,0,-.019,old?.151:.209,.096,.051,.035);
  const mirror=quadMesh(holder,new T.ShapeGeometry(smoothRect(old?.137:.187,.078,.018)),new T.MeshBasicMaterial({color:0xc4d2db}),0,0,.014);
  mirrors.push({mirror,d});pin(null,'Rétroviseurs','mirror',0,0,.021,.19,.09,holder)
 }
 const mirror=grp(root,cx,.242,-.734);
 mold(mirror,black,0,0,-.014,.226,.069,.029,.019);
 const glass=quadMesh(mirror,new T.ShapeGeometry(smoothRect(.213,.055,.014)),new T.MeshBasicMaterial({color:0xffffff}),0,0,.004);
 mirrors.push({mirror:glass,d:0});
 mold(root,old?tan:graphite,cx,.469,-.602,W+.16,.084,1.24,.035);
 return {update(sim){root.userData.lastGear=sim.control.gear;for(let i=0;i<windows.length;i++){const y=sim.control.pandaWindows?.[i]||0;windows[i].position.y=.005-.43*y;windows[i].visible=y<.96}}}
}
