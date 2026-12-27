const TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a+(b-a)*t, mod=(x,n)=>(x%n+n)%n;
const angle=x=>Math.atan2(Math.sin(x),Math.cos(x)), ease=(x,y,k,h)=>mix(x,y,1-Math.exp(-h*k));
function randomStream(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function clock(seconds){
 if(!isFinite(seconds))return '–:––.–––';
 let t=Math.max(0,Math.floor(seconds*1000));
 return Math.floor(t/60000)+':'+String(Math.floor(t/1000)%60).padStart(2,'0')+'.'+String(t%1000).padStart(3,'0')
}
function buildTrack(data){
 const length=data.length,id=data.id,n=Math.ceil(length/3.3),step=length/n,city=['mc-1929','sg-2008','us-2023','az-2016','sa-2021','us-2022'].includes(id),
 sand=['bh-2002','qa-2004','ae-2009','sa-2021','us-2023'].includes(id);
 const width=id==='mc-1929'?5.4:city?6.6:7.8;
 const xy=data.xy.map(([x,z])=>new THREE.Vector3(x*.1,0,z*.1)),points=[];
 xy.forEach((v,i)=>{const end=xy[(i+1)%xy.length],count=Math.ceil(v.distanceTo(end)/11);for(let j=0;j<count;j++)points.push(v.clone().lerp(end,j/count))});
 const path=new THREE.CatmullRomCurve3(points,true,'centripetal');path.arcLengthDivisions=points.length*12;
 let list=path.getSpacedPoints(n);list.pop();
 const at=i=>list[mod(i,n)];
 for(let pass=0;pass<3;pass++)list=list.map((p,i)=>p.clone().multiplyScalar(.5).addScaledVector(at(i-1),.25).addScaledVector(at(i+1),.25));
 const scale=length/list.reduce((t,v,i)=>t+v.distanceTo(at(i+1)),0);
 const height=s=>{
  const u=s/length*TAU;
  if(id==='jp-1962')return Math.abs(s-4695)<190?5.4*(1+Math.cos((s-4695)*Math.PI/190)):0;
  if(id==='mc-1929')return 10*(1-Math.cos(TAU*clamp((s-340)/1150,0,1)));
  if(city||sand||['it-1922','gb-1948','ca-1978','fr-1969','mx-1962','au-1953','us-1909'].includes(id))return 0;
  if(id==='be-1925'){
    const p=[[0,0],[250,2],[780,-28],[890,-24],[1210,15],[2180,42],[2700,35],[3610,-8],[4420,-35],[4970,-28],[5880,-1],[6470,7],[7004,0]];
    const k=p.findIndex(x=>x[0]>s);if(k<=0)return 0;
    return mix(p[k-1][1],p[k][1],.5-.5*Math.cos(Math.PI*(s-p[k-1][0])/(p[k][0]-p[k-1][0])));
  }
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
  const speeds=list.map(p=>Math.min(vmax,Math.sqrt((car.grip+(car.f1?Math.max(0,8-150*p.sharp):0))/Math.max(.000001,p.sharp))));
  for(let i=2*n-1;i>=0;i--){const j=i%n;speeds[j]=Math.min(speeds[j],Math.sqrt(speeds[(j+1)%n]**2+1.54*car.brake*step))}
  return s=>speeds[Math.floor(mod(s,length)/step)%n];
 }
 return {id,data,n,list,at,atS,limits,step,length,city,sand,width}
}
class Session{
 constructor(track,car,params){
  this.track=track;this.car=car;this.control=createControls(car);this.params={...params};this.limit=track.limits(car);
  if(this.control.model==='Y'&&params.light==='dusk')this.control.night=true;
  this.race=params.mode==='race';this.time=0;this.completed=0;this.results=[];this.done=false;
  this.green=this.race?-3:0;this.s=this.race?-31:0;this.d=this.race?2.1:0;this.v=0;this.yaw=0;this.turn=0;
  this.decel=0;this.gas=0;this.lapStart=0;this.started=false;this.hit=0;this.badLap=false;this.trackLoss=0;
  this.distancePeak=0;this.bots=[];this.place=this.race?6:1;
  if(this.race){
   const pool=cars.filter(c=>c.rank===car.rank&&c!==car);
   for(let j=0;j<5;j++){
    const c=pool[(car.id+j*13)%pool.length];
    this.bots.push({s:-4-j*5.4,d:j%2?2.05:-2.05,v:0,car:c,skill:.96-j*.039,phase:j*1.73,finish:null})
   }
  }
 }
 get lap(){return Math.min(this.params.laps,this.completed+1)}
 get lapTime(){return this.started?this.time-this.lapStart:0}
 get gear(){return this.v<-.2?'R':this.car.ev?'D':String(1+Math.min(6,Math.floor(Math.abs(this.v)*3.6/this.car.vmax*7)))}
 get rpm(){return this.car.ev?Math.abs(this.v)*3.6/this.car.vmax:Math.min(1,.17+Math.min(1,Math.abs(this.v)/12)*.35+.46*(Math.abs(this.v)*3.6/this.car.vmax*7%1))}
 resetLine(){
  this.yaw=0;this.turn=0;this.v=0;this.d=0;this.hit=0;this.badLap=true;
  if(this.bots.some(b=>Math.abs(b.s-this.s)<6&&Math.abs(b.d)<2.2))this.d=3.35
 }
 tick(h,input){
  if(this.done)return;
  stepAccessories(this,h);input=driveInputs(this,input);
  this.green+=h;if(this.green<0)return;
  const {car,params,track}=this,L=track.length,w=track.width;
  const assist=params.assist,manual=assist==='pro'&&!this.control.centering,guided=assist==='guide'||this.control.centering;
  const accel=clamp(input.gas,0,1),brake=clamp(input.brake,0,1),steer=clamp(input.steer,-1,1);
  if(!this.race&&!this.started&&!accel&&!brake&&Math.abs(this.v)<.001)return;
  this.time+=h;this.hit=Math.max(0,this.hit-h);this.turn=ease(this.turn,steer,steer?7:10,h);
  const old=this.s,seg=track.atS(old),speed=Math.abs(this.v),off=Math.abs(this.d)>w+.55;
  const vmax=car.vmax/3.6,ratio=speed/vmax;
  const safe=this.limit(old+2+speed*.065),aided=guided&&this.v>safe&&this.v>0;
  this.decel=Math.max(brake,aided?clamp((this.v-safe)*.65,0,1):0);
  this.gas=this.decel?0:accel;
  const ctrl=this.control;const force=[.71,1,1.13][ctrl.driveMode]*30.5/car.zero*(1-Math.pow(Math.min(1,ratio),1.85));
  const reverse=ctrl.gear==='R',idle=ctrl.gear==='N',dir=reverse?-1:1;
  let a=dir*this.gas*(reverse?4*Math.max(0,1-speed/12):force)-Math.sin(seg.grade)*9.81;
  const drag=(off?2+speed*.24:!this.gas&&!this.decel?(idle?.35:car.ev?[.65,1.8,3.8][ctrl.regen]:1.04)+speed*.017:0);
  const v=clamp(this.v+a*h,reverse||idle?-12:0,reverse?0:vmax);
  this.v=ctrl.parking||!ctrl.on?0:Math.sign(v)*Math.max(0,Math.abs(v)-(drag+car.brake*this.decel)*h);
  if(!brake&&!accel&&Math.abs(this.v)<.07)this.v=0;
  const grip=(car.grip+(car.f1?Math.min(16,speed*speed*.006):0))*(off?.61:1)*(ctrl.model&&ctrl.esc===false?.87:1)*(ctrl.model&&ctrl.rain?.86:1);
  const curvature=clamp(seg.k,-.11,.11),k=curvature/clamp(1-this.d*curvature,.55,2);
  if(manual){
   const gain=clamp(grip/Math.max(1,speed*speed),.0014,.168);
   const pSteer=Math.sign(this.turn)*Math.pow(Math.abs(this.turn),1.28);
   this.yaw+=this.v*h*(pSteer*gain-k*Math.cos(this.yaw));this.yaw=clamp(this.yaw,-1.45,1.45)
  }else{
   const aim=guided?this.turn*(w-1.25):this.d+this.turn*4.8;
   const correction=clamp((aim-this.d)*1.95/Math.max(11,speed),-.53,.53);
   const excess=Math.max(0,speed*speed*Math.abs(k)-grip);
   this.yaw=ease(this.yaw,correction-Math.sign(k)*clamp(excess*.016,0,.61),6,h)
  }
  this.d+=Math.sin(this.yaw)*(manual?this.v:Math.abs(this.v))*h;
  const bound=w+(track.city?.62:2.85);
  if(Math.abs(this.d)>bound){this.d=Math.sign(this.d)*(bound-.025);this.yaw=-this.yaw*.19;if(this.hit<=0)this.v*=.63;this.hit=.55;this.badLap=true}
  const travel=this.v*Math.cos(this.yaw)*h/clamp(1-this.d*curvature,.62,1.6);
  this.s=Math.max(-65,old+travel);this.distancePeak=Math.max(this.s,this.distancePeak);
  if(this.s<-64&&this.v<0)this.v=0;
  if(off){this.trackLoss+=h;if(this.trackLoss>.3)this.badLap=true}else this.trackLoss=0;
  if(!this.started&&this.s>=0){this.started=true;this.lapStart=this.time}
  for(const b of this.bots){
   const desired=this.limit(b.s+3)*b.skill;
   b.v=clamp(b.v+clamp(desired-b.v,-car.brake*h,30.5*h/car.zero*b.skill*Math.max(.015,1-(b.v/vmax)**1.85)),0,vmax);
   let want=Math.sin(this.time*.49+b.phase)*(w*.38);
   for(const c of this.bots)if(c!==b&&c.s>b.s&&c.s-b.s<11&&Math.abs(c.d-b.d)<2.35){want=c.d>0?-3:3;if(c.s-b.s<5.4)b.v=Math.min(c.v,b.v)}
   if(this.s>b.s&&this.s-b.s<22&&Math.abs(this.d-b.d)<2.6)want=this.d>=0?-3.2:3.2;
   b.d=ease(b.d,want,1.28,h);b.s+=b.v*h;
   if(!b.finish&&b.s>=params.laps*L)b.finish=this.time;
   const ds=mod(b.s-this.s+L/2,L)-L/2;
   if(Math.abs(ds)<(car.size[0]+b.car.size[0])*.454&&Math.abs(this.d-b.d)<1.86&&this.green>.1){
    const sign=Math.sign(this.d-b.d)||1;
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
