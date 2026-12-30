const TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a+(b-a)*t, mod=(x,n)=>(x%n+n)%n;
const angle=x=>Math.atan2(Math.sin(x),Math.cos(x)), ease=(x,y,k,h)=>mix(x,y,1-Math.exp(-h*k));
function randomStream(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function clock(seconds){
 if(!isFinite(seconds))return '–:––.–––';
 let t=Math.max(0,Math.floor(seconds*1000));
 return Math.floor(t/60000)+':'+String(Math.floor(t/1000)%60).padStart(2,'0')+'.'+String(t%1000).padStart(3,'0')
}
// Force model in SI units. Known dimensions/power are separated from estimated chassis parameters.
const G=9.81, RHO=1.225;
const exactDynamics={
 // Original Fiat brochure and Fiat technical booklets. Mass is factory only
 // where verified; other chassis coefficients remain simulation approximations.
 'Fiat Panda 30 1980':{mass:650,wheelbase:2.160,power:22100,drive:'FWD',label:'Fiat Panda 30 · 1980, dimensions et moteur'},
 'Fiat Panda 2003':{wheelbase:2.299,power:40000,drive:'FWD',label:'Fiat Panda 169 · 2003, modèle essence'},
 'Fiat Panda':{mass:940,wheelbase:2.300,power:51000,drive:'FWD',label:'Fiat Panda 319 1.2 FIRE 69 ch'},
 'Fiat Pandina Cross 2026':{wheelbase:2.300,power:47800,drive:'FWD',label:'Fiat Pandina Cross 1.0 GSE 65 ch, MY26'},
 'Fiat Grande Panda':{wheelbase:2.540,power:83000,drive:'FWD',label:'Fiat Grande Panda Electric La Prima'},
 // Track hardware. Power from 1,020 hp. Frontal area and peak traction are game estimates.
 'Tesla Model S Plaid 2026':{mass:2197,wheelbase:2.960,power:760600,drive:'AWD',cda:.23*2.35,mu:1.38,label:'Plaid · 3 moteurs · configuration circuit'},
 'Dodge Charger R/T 1970 · Dom':{mass:1750,wheelbase:2.972,power:395000,drive:'RWD',label:'Version cinéma inspirée, performances estimées'},
 'Nissan Skyline GT-R R34 · 2 Fast 2 Furious':{mass:1560,wheelbase:2.665,power:260000,drive:'AWD',label:'R34 V-spec II comme base, préparation cinéma estimée'},
 'BYD Dolphin 2023':{mass:1658,wheelbase:2.7,power:150000,drive:'FWD',label:'BYD Europe 60 kWh, Comfort/Design'},
 'BYD Dolphin Comfort':{mass:1658,wheelbase:2.7,power:150000,drive:'FWD',label:'BYD Europe 60 kWh'},
 'BYD Dolphin Design':{mass:1658,wheelbase:2.7,power:150000,drive:'FWD',label:'BYD Europe 60 kWh'},
 'MINI Cooper SE':{power:160000,drive:'FWD',label:'MINI Cooper SE génération 2024 (puissance)'}
};
function chassis(car){
 const override=exactDynamics[car.key]||{},shape=car.shape,rank=car.rank;
 const baseMass={M:1320,U:1580,C:1400,R:1460,S:1750,W:1830,Y:2000,T:2440,F:800}[shape];
 const mass=override.mass??Math.round(baseMass+(car.ev&&shape!=='F'?130:0)+(car.id%91-45));
 const wheelbase=override.wheelbase??car.size[0]*(car.f1?.66:shape==='R'?.59:.61);
 const drive=override.drive??car.drive11??(car.f1?'RWD':/Model Y Grande Autonomie|Performance|ALL4|AWD|4MATIC|Plaid|Quattro|GT-R|Evolution|Impreza|Cybertruck|Model X/.test(car.name)?'AWD':/Tesla/.test(car.brand)||shape==='R'||shape==='S'&&rank>=2?'RWD':'FWD');
 const mu=override.mu??(car.f1?1.57:clamp(car.grip/G*.86,.78,1.30));
 const cda=car.f1?1.05:({M:.64,U:.77,C:.65,R:.65,S:.62,W:.72,Y:.83,T:1.04}[shape]||.7);
 const cg=car.f1?.29:car.ev?.43:/[YUT]/.test(shape)?.68:.52;
 const target=27.7778/car.zero;
 const launch=clamp(target*(car.f1?1.41:1.24),1.2,car.f1?17:14);
 const power=override.power??Math.max(mass*target*24.5,(.5*RHO*cda*(car.vmax/3.6)**3+mass*G*.013*(car.vmax/3.6))*1.16);
 return {mass,wheelbase,drive,mu,cda:override.cda??cda,cg,launch,power,downforce:car.f1?2.45:shape==='R'&&rank>=3?.21:0,label:override.label||'paramètres estimés'};
}
function availableGrip(p,speed,wet,off){
 return p.mu*(wet?.70:1)*(off?.59:1)*(G+Math.min(G*2.7,.5*RHO*p.downforce*speed*speed/p.mass));
}
function roadForces(p,car,speed,gas,brake,steerAccel,wet,off,grade,ctrl){
 const grip=availableGrip(p,speed,wet,off);
 const lateral=clamp(Math.abs(steerAccel)/Math.max(.01,grip),0,1);
 const circle=Math.sqrt(Math.max(.04,1-lateral*lateral));
 const transfer=clamp(p.cg/p.wheelbase*Math.max(0,gas)*p.launch/G,0,.19);
 const axle=p.drive==='AWD'?1:p.drive==='FWD'?.65-transfer:.64+transfer;
 const powerLimited=p.power*.94/(p.mass*Math.max(3,speed));
 const mechanical=Math.min(p.launch*[.71,1,1.13][ctrl.driveMode],powerLimited,grip*axle*circle);
 const drag=.5*RHO*p.cda*speed*speed/p.mass;
 const roll=(off?.10:.012)*G;
 const regen=car.ev&&!gas&&ctrl.gear!=='N'?[.35,1.35,2.7][ctrl.regen]*Math.min(1,speed/2):0;
 const stop=Math.min(car.brake,grip*circle)*brake;
 return {drive:mechanical*gas,drag,roll,regen,stop,grip,grade:G*Math.sin(grade)};
}
// MNT Wallonie 2021–2022, SPW, CC BY 4.0: ground samples along the MIT centerline.
// Distances normalized to the published 7004 m; ground is not a laser survey of racing surface/banking.
const SPA_ELEVATION=[[0.0,417.004],[50.0,417.921],[100.0,418.853],[107.75,419.037],[150.0,420.282],[200.0,422.364],[215.51,422.926],[250.0,423.254],[300.0,420.835],[323.26,419.442],[350.0,417.839],[400.0,414.7],[431.01,412.636],[450.0,411.492],[500.0,408.372],[538.77,406.218],[550.0,405.651],[600.0,403.279],[646.52,400.967],[650.0,400.794],[700.0,398.188],[750.0,395.589],[754.28,395.383],[800.0,393.319],[850.0,391.271],[862.03,390.765],[900.0,389.719],[950.0,390.626],[969.78,392.397],[1000.0,396.425],[1050.0,403.959],[1077.54,407.496],[1100.0,409.851],[1150.0,413.792],[1185.29,415.482],[1293.05,420.342],[1400.8,425.259],[1508.55,430.176],[1616.31,435.045],[1724.06,439.92],[1831.82,444.811],[1939.57,449.745],[2047.32,454.624],[2155.08,459.584],[2262.83,464.408],[2370.58,467.475],[2478.34,468.873],[2586.09,467.706],[2693.85,464.402],[2801.6,458.971],[2909.35,451.52],[3017.11,443.824],[3124.86,436.301],[3232.62,428.914],[3340.37,421.338],[3448.12,413.836],[3555.88,406.302],[3663.63,398.914],[3771.39,391.29],[3879.14,383.998],[3986.89,378.764],[4094.65,376.039],[4202.4,375.634],[4310.15,376.631],[4417.91,377.443],[4525.66,377.338],[4633.42,376.099],[4741.17,373.722],[4848.92,369.932],[4956.68,366.943],[5064.43,367.092],[5172.18,370.057],[5279.94,373.429],[5387.69,376.854],[5495.45,379.703],[5603.2,381.956],[5710.95,384.267],[5818.71,386.739],[5926.46,389.723],[6034.22,392.68],[6141.97,394.804],[6249.72,396.172],[6357.48,398.734],[6465.23,402.469],[6572.98,406.28],[6680.74,410.077],[6788.49,412.878],[6896.25,414.933]];
function spaGroundElevation(s){
 const a=SPA_ELEVATION,n=a.length,L=7004;
 s=mod(s,L);let i=0;
 while(i<n-1&&a[i+1][0]<=s)i++;
 const p=a[i],q=i===n-1?[L,a[0][1]]:a[i+1],before=i===0?[a[n-1][0]-L,a[n-1][1]]:a[i-1],
 next=i>=n-2?[L+a[(i+2)%n][0],a[(i+2)%n][1]]:a[i+2];
 const d=(q[1]-p[1])/(q[0]-p[0]),d0=(p[1]-before[1])/(p[0]-before[0]),d1=(next[1]-q[1])/(next[0]-q[0]);
 const harmonic=(u,v)=>u*v<=0?0:2*u*v/(u+v);
 const h=q[0]-p[0],t=(s-p[0])/h,m0=harmonic(d,d0),m1=harmonic(d,d1);
 return (2*t*t*t-3*t*t+1)*p[1]+(t*t*t-2*t*t+t)*h*m0+(-2*t*t*t+3*t*t)*q[1]+(t*t*t-t*t)*h*m1
}
function buildTrack(data){
 const length=data.length,id=data.id,n=Math.ceil(length/3.3),step=length/n,city=['mc-1929','sg-2008','us-2023','az-2016','sa-2021','us-2022'].includes(id),
 sand=['bh-2002','qa-2004','ae-2009','sa-2021','us-2023'].includes(id);
 const width=id==='mc-1929'?5.4:city?6.6:7.8;
 const xy=data.xy.map(([x,z])=>new THREE.Vector3(x*.1,0,z*.1)),points=[];
 xy.forEach((v,i)=>{const end=xy[(i+1)%xy.length],count=Math.ceil(v.distanceTo(end)/11);for(let j=0;j<count;j++)points.push(v.clone().lerp(end,j/count))});
 const path=new THREE.CatmullRomCurve3(points,true,'centripetal');path.arcLengthDivisions=points.length*18;
 let list=path.getSpacedPoints(n);list.pop();
 const at=i=>list[mod(i,n)];
 for(let pass=0;pass<1;pass++)list=list.map((p,i)=>p.clone().multiplyScalar(.5).addScaledVector(at(i-1),.25).addScaledVector(at(i+1),.25));
 const scale=length/list.reduce((t,v,i)=>t+v.distanceTo(at(i+1)),0);
 const height=s=>{
  const u=s/length*TAU;
  if(id==='jp-1962')return Math.abs(s-4695)<190?5.4*(1+Math.cos((s-4695)*Math.PI/190)):0;
  if(id==='mc-1929')return 10*(1-Math.cos(TAU*clamp((s-340)/1150,0,1)));
  if(city||sand||['it-1922','gb-1948','ca-1978','fr-1969','mx-1962','au-1953','us-1909'].includes(id))return 0;
  if(id==='be-1925')return spaGroundElevation(s)-SPA_ELEVATION[0][1];
  return (Math.sin(u*2)*.74+Math.sin(u*4)*.26)*(['at-1969','br-1940','pt-2008','us-2012','it-1914'].includes(id)?17:6);
 };
 list.forEach((p,i)=>{p.multiplyScalar(scale);p.y=height(i*step)});
 list.forEach((p,i)=>{
  const d=at(i+1).clone().sub(at(i-1));p.a=Math.atan2(d.x,-d.z);p.grade=Math.atan2(d.y,Math.hypot(d.x,d.z));p.dx=Math.cos(p.a);p.dz=Math.sin(p.a);
 });
 list.forEach((p,i)=>{p.k=angle(at(i+2).a-at(i-2).a)/(4*step);p.sharp=Math.max(Math.abs(p.k),Math.abs(angle(at(i+4).a-at(i-4).a)/(8*step))*.86)});
 const atS=(s,d=0,h=0)=>{
  const u=mod(s,length)/step,i=Math.floor(u),t=u-i,p=at(i),q=at(i+1),a=p.a+angle(q.a-p.a)*t;
  return {x:mix(p.x,q.x,t)+Math.cos(a)*d,y:mix(p.y,q.y,t)+h,z:mix(p.z,q.z,t)+Math.sin(a)*d,a,grade:mix(p.grade,q.grade,t),k:mix(p.k,q.k,t)};
 };
 function limits(car){
  let vmax=car.vmax/3.6;
  const dyn=chassis(car);
  const speeds=list.map(p=>{let lo=0,hi=vmax;for(let i=0;i<18;i++){const cand=(lo+hi)/2;if(cand*cand*p.sharp<=availableGrip(dyn,cand,false,false)*.87)lo=cand;else hi=cand}return Math.max(4,lo)});
  for(let i=2*n-1;i>=0;i--){const j=i%n;speeds[j]=Math.min(speeds[j],Math.sqrt(speeds[(j+1)%n]**2+1.54*car.brake*step))}
  return s=>speeds[Math.floor(mod(s,length)/step)%n];
 }
 return {id,data,n,list,at,atS,limits,step,length,city,sand,width,scale}
}
class Session{
 constructor(track,car,params){
  this.track=track;this.car=car;this.dynamics=chassis(car);this.accelLong=0;this.accelLat=0;this.bodyPitch=0;this.bodyRoll=0;this.tireLoad=0;this.roadVibration=0;this.control=createControls(car);this.params={...params};this.sport=raceState07(car,params);this.control.rain=this.sport.rainfall>.15;this.limit=track.limits(car);
  if(this.control.model==='Y'&&['dusk','night'].includes(params.light))this.control.night=true;
  this.race=params.mode==='race';this.time=0;this.completed=0;this.results=[];this.done=false;
  this.green=this.race?-3:0;this.s=this.race?-31:0;this.d=this.race?2.1:0;this.v=0;this.yaw=0;this.turn=0;
  this.decel=0;this.gas=0;this.lapStart=0;this.started=false;this.hit=0;this.badLap=false;this.trackLoss=0;
  this.distancePeak=0;this.bots=[];this.place=this.race?6:1;
  if(this.race){
   const pool=cars.filter(c=>c.rank===car.rank&&c!==car);
   for(let j=0;j<5;j++){
    const c=pool[(car.id+j*13)%pool.length];
    this.bots.push({s:-4-j*5.4,d:j%2?2.05:-2.05,v:0,car:c,dynamics:chassis(c),limit:track.limits(c),skill:.96-j*.039,phase:j*1.73,finish:null,pitTarget:[28,39,48,92,102][j],sport:raceState07(c,params)})
   }
  }
 }
 get lap(){return Math.min(this.params.laps,this.completed+1)}
 get lapTime(){return this.started?this.time-this.lapStart:0}
 get gear(){return this.v<-.2?'R':this.car.ev?'D':this.sport.manualGear>0?String(this.sport.manualGear):String(1+Math.min(6,Math.floor(Math.abs(this.v)*3.6/this.car.vmax*7)))}
 get rpm(){return this.car.ev?Math.abs(this.v)*3.6/this.car.vmax:Math.min(1,.17+Math.min(1,Math.abs(this.v)/12)*.35+.46*(Math.abs(this.v)*3.6/this.car.vmax*7%1))}
 resetLine(){
  this.yaw=0;this.turn=0;this.v=0;this.d=0;this.hit=0;this.accelLong=0;this.accelLat=0;this.bodyPitch=0;this.bodyRoll=0;this.badLap=true;
  if(this.bots.some(b=>Math.abs(b.s-this.s)<6&&Math.abs(b.d)<2.2))this.d=3.35
 }
 tick(h,input){
  if(this.done)return;
  const sport=this.sport;
  weather07(sport,h);this.control.rain=sport.override!==null?sport.override>0:sport.rainfall>.18;
  stepAccessories(this,h);input=driveInputs(this,input);
  if(sport.manual&&!this.car.ev){sport.clutch=clamp(input.clutch||0,0,1);input.gas*=this.control.gear==='R'||sport.manualGear>0?1-sport.clutch:0}
  input=pitControl07(this,input,h);
  this.green+=h;if(this.green<0)return;
  const {car,params,track}=this,L=track.length,w=track.width;
  const assist=params.assist,manual=assist==='pro'&&!this.control.centering,guided=assist==='guide'||this.control.centering;
  const accel=clamp(input.gas,0,1),brake=clamp(input.brake,0,1),steer=clamp(input.steer,-1,1);
  if(!this.race&&!this.started&&!accel&&!brake&&Math.abs(this.v)<.001)return;
  this.time+=h;this.hit=Math.max(0,this.hit-h);this.turn=ease(this.turn,steer,steer?7:10,h);
  const old=this.s,seg=track.atS(old),speed=Math.abs(this.v),off=Math.abs(this.d)>w+.55;
  const vmax=car.vmax/3.6,ratio=speed/vmax;
  const safe=this.limit(old+2+speed*.065)*Math.sqrt(tyreGrip07(sport,speed)),aided=guided&&this.v>safe&&this.v>0;
  this.decel=Math.max(brake,aided?clamp((this.v-safe)*.65,0,1):0);
  this.gas=this.decel?0:accel;
  const ctrl=this.control,p={...this.dynamics,mu:this.dynamics.mu*tyreGrip07(sport,speed),power:this.dynamics.power*(1-.52*sport.damage)*(sport.energy>0?1:0)};
  if(sport.manualGear>0&&!car.ev){const ratios=[0,3.55,2.2,1.58,1.21,.98,.79];const ratioGear=ratios[sport.manualGear];p.launch*=clamp(ratioGear/2.2,.35,1.2);p.power*=clamp(1-Math.max(0,speed*ratioGear-64)/55,.22,1)}
  const reverse=ctrl.gear==='R',idle=ctrl.gear==='N',dir=reverse?-1:1;
  const curvature=clamp(seg.k,-.11,.11),k=curvature/clamp(1-this.d*curvature,.55,2);
  const desiredLat=speed*speed*(manual?Math.tan(this.turn*.49)/p.wheelbase:k);
  const f=roadForces(p,car,speed,idle?0:this.gas,this.decel,desiredLat,false,off,seg.grade,ctrl);
  const oldV=this.v, direction=Math.sign(this.v)||dir;
  let drive=reverse?Math.min(f.drive,4)*Math.max(0,1-speed/12):f.drive;
  if(car.plaid16)this.tractionKW=drive*p.mass*speed/940;
  let propelled=this.v+(dir*drive-f.grade)*h;
  const loss=(f.drag+f.roll+f.regen+f.stop)*h;
  propelled=Math.sign(propelled)*Math.max(0,Math.abs(propelled)-loss);
  this.v=ctrl.parking||!ctrl.on?0:clamp(propelled,reverse||idle?-12:0,reverse?0:vmax);
  if(this.v===0||(!accel&&Math.abs(this.v)<(brake>.01?.06:.07)))this.v=0;
  this.accelLong=(this.v-oldV)/h;
  const grip=f.grip*(ctrl.model&&ctrl.esc===false?.94:1);
  const used=clamp(Math.abs(this.accelLong)/Math.max(grip,.1),0,.99);
  const latLimit=grip*Math.sqrt(1-used*used);
  if(manual){
   const steerAngle=.49*Math.sign(this.turn)*Math.pow(Math.abs(this.turn),1.25);
   const targetK=Math.tan(steerAngle)/p.wheelbase;
   const actualK=clamp(targetK,-latLimit/Math.max(1,speed*speed),latLimit/Math.max(1,speed*speed));
   this.yaw+=this.v*h*(actualK-k*Math.cos(this.yaw));this.yaw=clamp(this.yaw,-1.45,1.45);
   this.accelLat=actualK*speed*speed;
  }else{
   const aim=guided?this.turn*(w-1.25):this.d+this.turn*4.8;
   const correction=clamp((aim-this.d)*1.95/Math.max(11,speed),-.53,.53);
   const excess=Math.max(0,speed*speed*Math.abs(k)-latLimit);
   this.yaw=ease(this.yaw,correction-Math.sign(k)*clamp(excess*.016,0,.61),6,h);
   this.accelLat=clamp(speed*speed*k,-latLimit,latLimit)
  }
  this.tireLoad=clamp(Math.hypot(this.accelLong,this.accelLat)/Math.max(grip,.1),0,1.2);
  this.bodyPitch=ease(this.bodyPitch,clamp(-this.accelLong*p.cg/p.wheelbase*.024,-.075,.075),7,h);
  this.bodyRoll=ease(this.bodyRoll,clamp(-this.accelLat*p.cg*.015,-.09,.09),6,h);
  const kerb=Math.abs(this.d)>w-.22&&Math.abs(this.d)<w+1;
  this.roadVibration=ease(this.roadVibration,(kerb||off?Math.sin(this.s*(off?6:9))*(off?.035:.055)*Math.min(1,speed/20):0),18,h);
  this.d+=Math.sin(this.yaw)*this.v*h;
  const bound=w+(track.city?.62:2.85);
  if(Math.abs(this.d)>bound){this.d=Math.sign(this.d)*(bound-.025);this.yaw=-this.yaw*.19;if(this.hit<=0){damage07(sport,Math.abs(this.v*Math.sin(this.yaw))+.24*speed);this.v*=.63;}this.hit=.55;this.badLap=true}
  consume07(sport,car,Math.abs(this.v),this.gas,this.decel,this.tireLoad,off,h);
  if(this.control.model)sport.energy=this.control.battery/100;
  const travel=this.v*Math.cos(this.yaw)*h/clamp(1-this.d*curvature,.62,1.6);
  this.s=Math.max(-65,old+travel);this.distancePeak=Math.max(this.s,this.distancePeak);
  if(this.s<-64&&this.v<0)this.v=0;
  if(off){this.trackLoss+=h;if(this.trackLoss>.3)this.badLap=true}else this.trackLoss=0;
  if(!this.started&&this.s>=0){this.started=true;this.lapStart=this.time}
  for(const b of this.bots){
   const pit=botSport07(b,this,h);b.sport.water=sport.water;
   const desired=Math.min(pit?.speed??Infinity,b.limit(b.s+3)*b.skill*Math.sqrt(tyreGrip07(b.sport,b.v))),botVmax=b.car.vmax/3.6;
   const bf=roadForces(b.dynamics,b.car,b.v,desired>b.v?1:0,desired<b.v?1:0,0,!!ctrl.rain,false,track.atS(b.s).grade,{...ctrl,gear:"D",driveMode:1,regen:0});
   b.v=clamp(b.v+clamp(desired-b.v,-(bf.stop+bf.drag+bf.roll)*h,Math.max(0,bf.drive-bf.drag-bf.roll-bf.grade)*h*b.skill),0,botVmax);
   let want=pit?.side??Math.sin(this.time*.49+b.phase)*(w*.38);
   for(const c of this.bots)if(c!==b&&c.s>b.s&&c.s-b.s<11&&Math.abs(c.d-b.d)<2.35){want=c.d>0?-3:3;if(c.s-b.s<5.4)b.v=Math.min(c.v,b.v)}
   if(this.s>b.s&&this.s-b.s<22&&Math.abs(this.d-b.d)<2.6)want=this.d>=0?-3.2:3.2;
   if(pit)want=pit.side;b.d=ease(b.d,want,1.28,h);if(b.sport.pitPhase==='service')b.v=0;b.s+=b.v*h;
   if(!b.finish&&b.s>=params.laps*L)b.finish=this.time;
   const ds=mod(b.s-this.s+L/2,L)-L/2;
   if(Math.abs(ds)<(car.size[0]+b.car.size[0])*.454&&Math.abs(this.d-b.d)<1.86&&this.green>.1){
    damage07(sport,Math.abs(this.v-b.v)+2);damage07(b.sport,Math.abs(this.v-b.v)+2);const sign=Math.sign(this.d-b.d)||1;
    this.d=clamp(this.d+sign*h*2,-bound,bound);b.d-=sign*h*3;
    if(ds>0&&this.v>b.v)this.v=Math.max(0,b.v-.4);
    if(ds<=0&&b.v>this.v)b.v=Math.max(0,this.v-.3);
    this.hit=Math.max(this.hit,.16)
   }
  }
  this.place=1+this.bots.filter(b=>b.s>this.s).length;
  if(this.s>=(this.completed+1)*L){
   this.results.push({time:this.lapTime,valid:!this.badLap});
   this.completed++;this.lapStart=this.time;this.badLap=false;
   if(params.mode!=='free'&&this.completed>=params.laps)this.done=true
  }
 }
}
