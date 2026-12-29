function instrumentArtwork(style,car,track,paint){
 const landscape=['tesla','byd','nav','vertical'].includes(style),mini=style==='mini',classic=style==='gauges'||style==='five';
 const family=cabinType(car),traditional=family==='retro',wide=family==='curved'||family==='digital';
 const highlight=traditional?'#e4be80':family==='truck'?'#ffb34e':family==='stuttgart'?'#f25938':car.brand==='BMW'?'#80b3ff':car.ev?'#73dbbe':'#e4effa';
 const tex=sheet(mini?720:style==='five'?1160:960,mini?720:landscape?590:style==='five'?326:340),{ctx:g,c,texture}=tex;
 texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
 const txt=(value,x,y,size,color='#f5fbff',bold=500,align='center',max=900)=>{
  g.fillStyle=color;g.textAlign=align;g.font=Math.round(bold/100)*100+' '+size+'px Arial, sans-serif';g.fillText(String(value),x,y,max)
 };
 function rect(x,y,w,h,fill,r=0){
  g.fillStyle=fill;if(!r){g.fillRect(x,y,w,h);return}
  g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
 }
 function circ(x,y,r,f){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=f;g.fill()}
 function arc(x,y,r,a,b,width,color){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.arc(x,y,r,a,b);g.stroke()
 }
 function dial(x,y,r,max,reading,label,color){
  const rr=g.createRadialGradient(x,y,0,x,y,r);rr.addColorStop(0,'#1c2736');rr.addColorStop(.85,'#0c1016');rr.addColorStop(.955,'#28303a');rr.addColorStop(1,'#0b111c');
  circ(x,y,r,rr);arc(x,y,r-2,0,TAU,4,'#959ead');arc(x,y,r*.927,0,TAU,2,'#262b31');
  const sections=max===8?8:max===100?5:10,begin=2.295,span=4.83,theta=begin+span*clamp(reading/max,0,1);
  if(max===8)arc(x,y,r*.864,begin+span*.79,begin+span,7,'#c43219');
  if(traditional)arc(x,y,r*.733,begin,begin+span,2,'#9b886a');
  for(let i=0;i<=sections*5;i++){
   const a=begin+span*i/(sections*5),cs=Math.cos(a),sn=Math.sin(a);
   g.lineWidth=i%5?2:4;g.strokeStyle=max===8&&i>sections*4?'#ef5941':traditional?'#f2ebcf':'#cfdfef';g.beginPath();g.moveTo(x+r*.86*cs,y+r*.86*sn);g.lineTo(x+r*(i%5?.81:.747)*cs,y+r*(i%5?.81:.747)*sn);g.stroke();
   if(i%5===0)txt(Math.round(max*i/sections/5),x+.633*r*cs,y+.63*r*sn+.062*r,.144*r,'#f3f5f9',650)
  }
  g.save();g.translate(x,y);g.rotate(theta);g.fillStyle=color;g.beginPath();g.moveTo(-.18*r,-.035*r);g.lineTo(.9*r,0);g.lineTo(-.18*r,.035*r);g.fill();g.restore();
  circ(x,y,r*.104,'#b9babc');circ(x,y,r*.073,'#171a20');txt(label,x,y+.318*r,.126*r,'#bac9d9',600)
 }
 function signs(state,w,y){
  const c=state.control;
  for(const s of [-1,1])if(c.pulse&&(c.ind===s||c.ind===2)){
   const x=w*(s===-1?.085:.915);
   g.fillStyle='#22f280';g.beginPath();g.moveTo(x+31*s,y);g.lineTo(x-3*s,y-23);g.lineTo(x-3*s,y-10);g.lineTo(x-27*s,y-10);g.lineTo(x-27*s,y+10);g.lineTo(x-3*s,y+10);g.lineTo(x-3*s,y+23);g.fill()
  }
  if(c.lamp)txt(c.lamp===2?'MAX':'ON',w*.251,y+10,25,c.lamp===2?'#5686ff':'#16cc7d',750);
  if(c.parking)txt('(P)',w*.757,y+11,31,'#ff553f',730);
  if(c.cruise)txt(c.target,w*.748,y+10,29,'#39a1f1',750);
 }
 function navMap(sim,x,y,w,h,day){
  const light=day?'#e7ebef':'#132d46',road=day?'#ffffff':'#264a68';
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();rect(x,y,w,h,light);g.save();g.translate(x+w/2,y+h/2);g.rotate(-.43);
  const k=randomStream(seedFor(track.id));
  for(let i=-6;i<6;i++)for(let j=-5;j<6;j++){
   rect(i*107+1,j*91+2,99,81,k()<.23?(day?'#cfdfd1':'#10414c'):(day?'#dce2e7':'#1b3853'),9);
   if(k()>.47)rect(i*107+17,j*91+11,25+k()*54,19+k()*33,day?'#d4dade':'#17314e',6)
  }
  for(let i=-5;i<6;i++)rect(i*107-6,-730,6,1500,road);
  g.restore();
  const data=track.data.xy,xx=data.map(p=>p[0]),yy=data.map(p=>p[1]),a=Math.min(...xx),b=Math.min(...yy),dx=Math.max(...xx)-a,dy=Math.max(...yy)-b,
        scale=Math.min(w*.81/dx,h*.72/dy),ox=x+(w-dx*scale)/2-a*scale,oy=y+(h-dy*scale)/2-b*scale+15;
  g.beginPath();for(const [u,v] of data)g.lineTo(ox+u*scale,oy+v*scale);g.closePath();g.lineWidth=17;g.strokeStyle=day?'#fff':'#102035';g.stroke();g.lineWidth=9;g.strokeStyle=day?'#2679ec':'#42daf7';g.stroke();
  const p=track.atS(sim.s),px=ox+p.x*10*scale/(track.scale||1),py=oy+p.z*10*scale/(track.scale||1);
  circ(px,py,15,'#fff');circ(px,py,10,day?'#1460df':'#008db2');
  rect(x+18,y+14,w-36,53,day?'#fcfdff':'#0b2031',13);txt(track.data.name,x+38,y+49,25,day?'#283543':'#e8fbff',600,'left',w-156);
  txt((track.length/1000).toFixed(1)+' km',x+w-34,y+48,22,day?'#4574a0':'#97dce7',550,'right');
  g.restore()
 }
 function topCar(y,scale=1){
  g.save();g.translate(0,y);g.scale(scale,scale);g.shadowColor='#172b4660';g.shadowBlur=15;g.shadowOffsetY=9;rect(-42,-79,84,162,paint,23);g.shadowBlur=0;g.shadowOffsetY=0;rect(-36,-51,72,103,'#293442',17);rect(-32,-32,64,52,'#151c25',12);
  for(const s of [-1,1]){rect(s*43-5,-38,11,9,paint,4);rect(s*29-9,64,18,6,'#ef3526',3);rect(s*29-8,-71,16,5,'#fff',3)}g.restore()
 }
 function render(sim){
  const ctrl=sim.control,portrait=style==='vertical'||style==='byd'&&ctrl.rotated,light=style==='tesla'&&sim.params.light==='day',ink=light?'#17212b':'#f1f8ff',sub=light?'#485a6f':'#a0b6d2';
  const w=portrait?c.height:c.width,h=portrait?c.width:c.height,v=Math.round(Math.abs(sim.v)*3.6),gear=gearLabel(sim),rpm=sim.rpm;
  g.save();g.clearRect(0,0,c.width,c.height);if(portrait){g.translate(c.width,0);g.rotate(A)}
  const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,mini?'#152757':style==='byd'?'#0c3660':'#070d17');bg.addColorStop(1,mini?'#09374e':style==='byd'?'#16283c':'#08121c');
  if(mini){g.beginPath();g.arc(360,360,360,0,TAU);g.clip()}
  rect(0,0,w,h,light?'#f4f6fb':bg);
  if(!ctrl.on){
   txt(car.brand.toUpperCase(),w/2,h*.45,52,ink,740,'center',w*.73);txt('CONTACT COUPÉ',w/2,h*.63,26,sub,600);signs(sim,w,h*.16)
  }else if(mini){
   const hues=['#78ebad','#28e5fb','#ff7143'],hue=hues[ctrl.driveMode];
   arc(360,360,333,.22,TAU+.225,16,'#143f5a');arc(360,360,333,2.1,2.13+5.23*clamp(v/car.vmax,0,1),16,hue);
   for(let j=0;j<67;j++)arc(360,360,307,2.1+j*.079,2.106+j*.079,j%5?7:19,hue);
   txt(v,360,221,128,ink,750);txt('km/h',360,259,34,'#c7feff');txt(gear,218,191,51,hue,750);
   if(!ctrl.tablet)drawMap(g,track,sim,172,278,376,193,10);
   else{txt(ctrl.tablet===1?clock(sim.lapTime):ctrl.airTemp.toFixed(1)+' °C',360,398,70,hue,620)}
   txt(ctrl.tablet===0?track.data.name:ctrl.tablet===1?'TOUR '+(sim.completed+1):modeNames[ctrl.driveMode],360,507,34,ink,650,'center',426);
   txt('−    '+ctrl.temp+'°    +',360,592,46,ink,640);signs(sim,720,339)
  }else if(classic){
   const step=style==='five'?w/5:w/3,count=style==='five'?5:3;
   for(let i=0;i<count;i++){
    const isRPM=i===Math.floor(count/2),isSpeed=i===0&&count===3||i===3;
    dial((i+.5)*step,h*.5,step*(isRPM?.496:.436),isRPM?8:isSpeed?Math.ceil(car.vmax/50)*50:100,
    isRPM?rpm*8:isSpeed?v:i===1?sim.gas*100:i===0?sim.sport.temp:sim.sport.energy*100,
    isRPM?'×1000':isSpeed?'km/h':i===1?'GAZ %':i===0?'°C PNEU':car.ev?'BATT.':'FUEL',traditional?highlight:'#ec432f')
   }
   rect(w*.5-63,h*.71,126,44,'#122434',6);txt(v+'  '+gear,w*.5,h*.71+34,34,ink,750);signs(sim,w,h*.13)
  }else if(!landscape){
   const hue=ctrl.driveMode===2?'#ff643c':ctrl.driveMode===0?'#62f7ae':highlight;
   const load=clamp(car.ev?sim.gas:rpm,0,1),energy=clamp(sim.sport.energy,0,1);
   if(wide||style==='cluster'&&car.brand==='BYD'){
    const a=2.293,span=4.844;
    for(const [x,frac,title,val] of [[152,load,car.ev?'PUISSANCE':'RÉGIME',Math.round(load*100)+' %'],[808,energy,car.ev?'BATTERIE':'RÉSERVE',Math.round(energy*100)+' %']]){
     arc(x,181,119,a,a+span,14,'#253441');arc(x,181,119,a,a+span*frac,9,hue);
     for(let i=0;i<41;i++){
      const t=a+span*i/40;arc(x,181,99,t,t+(i%5?.011:.022),i%5?7:13,i/40<frac?hue:'#435665')
     }
     txt(title,x,154,22,sub,500);txt(val,x,209,46,ink,600)
    }
    txt(v,456,211,172,ink,670);txt('km/h',451,260,32,sub,550);
    txt(gear,640,193,74,hue,740);txt(modeNames[ctrl.driveMode].toUpperCase(),455,293,25,hue,650);
    signs(sim,w,35)
   }else{
    rect(42,27,w-84,5,'#30445b');rect(42,27,(w-84)*load,5,hue);
    for(let i=0;i<61;i++)rect(42+i*(w-84)/60,37,2,i%5?8:16,i/60<=load?hue:'#536170');
    txt(v,434,213,183,ink,670);txt('km/h',433,268,36,sub,550);txt(gear,663,184,86,hue,740);
    txt(modeNames[ctrl.driveMode].toUpperCase(),145,178,38,hue,720);
    txt('T'+(sim.completed+1),837,180,51,ink,680);txt(clock(sim.lapTime),802,238,30,sub,550);
    rect(29,303,889,8,'#253441');rect(29,303,889*energy,8,hue);signs(sim,w,72)
   }
  }else{
   const frac=portrait?1:.379,left=w*frac,edge=portrait?h*.40:h-80;
   if(!portrait)rect(left-1,0,2,h,light?'#d1dce7':'#386281');
   txt(v,left*.46,153,132,ink,620);txt('km/h',left*.465,195,31,sub,540);txt(gear,left*.861,128,48,light?'#2a6ca3':'#4de0ef',680);
   const cx=left/2;
   g.save();g.translate(cx,0);
   for(const s of [-1,1]){
    g.beginPath();g.moveTo(65*s,235);g.lineTo(106*s,edge-63);g.lineWidth=4;g.strokeStyle=light?'#c3cfd9':'#435769';g.stroke()
   }
   topCar((edge+179)/2,portrait?.69:1.04);g.restore();
   txt(modeNames[ctrl.driveMode],left*.5,edge-18,27,sub,600);
   const x=portrait?0:left,y=portrait?edge:0,dx=portrait?w:w-left,dy=portrait?h-edge-81:edge;
   if(!ctrl.tablet)navMap(sim,x,y,dx,dy,light);
   else if(ctrl.tablet===1){
    txt('TOUR  '+(sim.completed+1),x+dx/2,y+dy*.243,34,sub,650);
    txt(clock(sim.lapTime),x+dx/2,y+dy*.544,91,ink,700,'center',dx*.884);
    txt(track.data.name,x+dx/2,y+dy*.77,32,sub,610,'center',dx*.89)
   }else{
    txt('HABITACLE',x+dx/2,y+dy*.2,31,sub,650);
    txt(ctrl.airTemp.toFixed(1)+' °C',x+dx/2,y+dy*.45,85,ink,630);
    txt('Ventilation  '+ctrl.fan+' / 5',x+dx/2,y+dy*.6,30,sub,570);
    rect(x+dx*.104,y+dy*.762,dx*.792,19,'#405268',7);
    rect(x+dx*.104,y+dy*.762,dx*.792*clamp(sim.sport.energy,0,1),19,'#37d29e',7)
   }
   rect(0,h-80,w,80,'#111a25');
   const keys=[style==='byd'?'ROT.':'MENU','−',ctrl.temp+'°','+','AC',ctrl.silent?'MUET':'VOL'];
   keys.forEach((v,i)=>txt(v,w*(i+.5)/6,h-25,i===1||i===3||i===2?48:30,(i===4&&ctrl.air)?'#62cef4':'#fff',650));
   signs(sim,left,34)
  }
  g.restore();texture.needsUpdate=true
 }
 function command(uv,ctrl){
   let x=uv.x,y=1-uv.y;
   if(mini){if(y>.726&&y<.93)return x<.444?'cool':x>.555?'warm':'air';return 'screen'}
   if(style==='vertical'||style==='byd'&&ctrl.rotated)[x,y]=[y,1-x];
   if(landscape&&y>1-80/(style==='vertical'||style==='byd'&&ctrl.rotated?960:590))return [style==='byd'?'rotate':'controls','cool','air','warm','air','mute'][clamp(Math.floor(x*6),0,5)];
   if(landscape&&x<.32&&y<.4)return 'selector';
   return landscape?'screen':'driveMode'
 }
 return {texture,render,command}
}
