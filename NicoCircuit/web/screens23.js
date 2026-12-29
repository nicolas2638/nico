// Une seule grille sert à la fois au dessin des pages et à leur détection tactile.
function cockpitDisplay23(car,track,paint,cluster=false){
 const Y=model23(car)==='Y',plaid=car.plaid16,W=cluster?854:1152,H=cluster?328:698;
 const tex=sheet(W,H),g=tex.ctx,inkLight='#1c293a';
 tex.texture.generateMipmaps=false;tex.texture.minFilter=T.LinearFilter;
 const targets=[];let w=W,h=H,portrait=false,ink,muted,active,paper,card,hot;
 const rand=randomStream(324);
 const blocks=Array.from({length:400},(_,i)=>[i%20-10,Math.floor(i/20)-10,rand(),rand()]);
 const points=track.data.xy,xx=points.map(v=>v[0]),yy=points.map(v=>v[1]);
 const x0=Math.min(...xx),y0=Math.min(...yy),dx=Math.max(...xx)-x0,dy=Math.max(...yy)-y0;
 function textAt(text,x,y,size,color=ink,weight=500,align='center',max=w){
  g.font=weight+' '+size+'px Arial, sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
  g.fillText(String(text),x,y,max)
 }
 function box(x,y,a,b,color,r=0){g.fillStyle=color;if(r){g.beginPath();g.roundRect(x,y,a,b,r);g.fill()}else g.fillRect(x,y,a,b)}
 function circle(x,y,r,color){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=color;g.fill()}
 function stroke(p,color,size=2){
  g.beginPath();for(let i=0;i<p.length;i++){const [x,y]=p[i];if(i)g.lineTo(x,y);else g.moveTo(x,y)}
  g.strokeStyle=color;g.lineWidth=size;g.lineJoin=g.lineCap='round';g.stroke()
 }
 function zone(key,x,y,a,b){targets.push({key,x,y,a,b})}
 function tile(x,y,a,b,key,label,on=false,sub=''){
  zone(key,x,y,a,b);box(x+4,y+4,a-8,b-8,on?active:card,Math.min(16,b*.18));
  textAt(label,x+a/2,y+b*(sub?.39:.51),Math.min(31,b*.31),on?'white':ink,600,'center',a-27);
  if(sub)textAt(sub,x+a/2,y+b*.707,Math.min(25,b*.206),on?'#daeefa':muted,500,'center',a-24)
 }
 function outline(s,x,y,scale){
  g.save();g.translate(x,y);g.scale(scale,scale);
  for(const d of [-1,1]){
   const lane=s.centering?active:muted;
   stroke([[d*58,-116],[d*82,-5],[d*120,116]],lane,3);
   for(let j=0;j<4;j++)stroke([[d*(90+j*21),-102+j*62],[d*(99+j*21),-78+j*62]],lane,2)
  }
  g.shadowColor='#03091464';g.shadowBlur=14;g.shadowOffsetY=9;box(-41,-93,82,186,paint,23);g.shadowBlur=0;g.shadowOffsetY=0;
  box(-34,-63,68,132,'#151c25',19);box(-29,-56,58,47,'#51647c',8);box(-28,44,56,17,'#33485c',6);
  for(const d of [-1,1]){box(d*41-6,-37,12,10,paint,4);box(d*24-10,78,20,7,'#eb282b',3);box(d*24-10,-85,20,6,'#eff9ff',3)}
  if(s.openDoor)stroke([[-41,-30],[-86,18]],paint,9);
  g.restore()
 }
 function map(sim,x,y,a,b,light){
  g.save();g.beginPath();g.rect(x,y,a,b);g.clip();
  box(x,y,a,b,light?'#e7ebee':'#152941');g.save();
  g.translate(x+a*.54,y+b*.51);g.rotate(-.43);
  for(const [i,j,r,v] of blocks){
   const u=i*97,t=j*91;box(u+5,t+6,91,83,r<.21?(light?'#c3dcc6':'#154247'):(light?'#dce2e6':'#1c354e'),8);
   if(v>.41)box(u+11,t+14,58*r+7,31*v+13,light?'#d0d7dc':'#192e45',3)
  }
  for(let i=-6;i<7;i++)box(i*97-1,-720,5,1510,light?'#fff':'#274868');
  stroke([[-540,290],[-210,249],[-125,203],[167,130],[465,137],[590,5]],light?'#a2d0eb':'#114c76',42);
  g.restore();
  const scale=Math.min((a-98)/dx,(b-161)/dy),offsetX=x+a/2-(x0+dx/2)*scale,offsetY=y+b/2+21-(y0+dy/2)*scale;
  const path=points.map(([u,v])=>[offsetX+u*scale,offsetY+v*scale]);path.push(path[0]);
  stroke(path,light?'#ffffff':'#091c27',20);stroke(path,light?'#367bea':'#36e8f4',9);
  for(const bot of sim.bots){
   const p=track.atS(bot.s);circle(offsetX+p.x*10*scale/(track.scale||1),offsetY+p.z*10*scale/(track.scale||1),7,'#ff7b32')
  }
  const pos=track.atS(sim.s);
  g.save();g.translate(offsetX+10*pos.x*scale,offsetY+10*pos.z*scale);g.rotate(pos.a);
  circle(0,0,20,'#fff');circle(0,0,17,'#1853c2');g.beginPath();g.moveTo(0,-12);g.lineTo(10,9);g.lineTo(0,5);g.lineTo(-10,9);g.fillStyle='#fff';g.fill();g.restore();
  box(x+19,y+18,a-38,67,light?'#fffffffa':'#0a1a2eec',18);
  textAt(track.data.name,x+43,y+52,30,light?inkLight:'#fff',600,'left',a-208);
  textAt((track.length/1000).toFixed(2)+' km',x+a-40,y+52,24,light?'#255ec7':'#6deaff',600,'right');
  g.restore()
 }
 function meters(s,v,gear){
  for(const d of [-1,1])if(s.pulse&&(s.ind===d||s.ind===2)){
   const x=d<0?48:w-47;stroke([[x-12*d,27],[x+10*d,27],[x+3*d,19],[x+10*d,27],[x+3*d,36]],'#2bc77e',6)
  }
  if(s.lamp||s.highFlash)textAt(s.lamp===2||s.highFlash?'MAX':'ON',110,29,25,s.lamp===2?'#4191ff':'#13ca76',700);
  if(s.parking)textAt('(P)',w-98,29,27,'#ed4d3e',700)
 }
 // Les deux afficheurs de la Plaid reprennent les limites de la simulation.
 function plaidGauge(sim,x,y,width,height,fg,bg){
  const k=sim.control.powerKW,zero=x+width*.2;
  box(x,y,width,height,bg,height*.5);
  const fraction=clamp(k/(k<0?72:sim.dynamics.power/1000),-1,1);
  box(zero,y,width*(k<0?.2:.8)*fraction,height,k<0?'#29ce8b':fg);
  box(zero-1,y-3,2,height+6,fg)
 }
 function plaidCluster(sim,v,gear){
  const c=sim.control,white='#f6f7fa',gray='#b3bcc9',blue='#6db6ff',green='#4ee6a4';
  box(0,0,w,h,'#07090e');
  if(!c.on){
   textAt('M O D E L   S',w/2,125,52,white,600);
   textAt('P L A I D',w/2,202,36,gray,600);zone('power',0,0,w,h);return
  }
  const tone=[green,blue,'#ff554c'][c.driveMode];
  textAt(c.cruise?'ACC  '+Math.round(c.target*(c.units?.621371:1)):'P L A I D',w/2,38,28,tone,700);
  textAt(v,w/2,141,158,white,600);
  textAt(c.units?'mi/h':'km/h',w/2,239,36,gray);
  for(let i=0;i<4;i++){
   const k='PRND'[i],x=88+43*i;
   if(gear===k)box(x-20,79,40,47,white,9);
   textAt(k,x,104,34,gear===k?'#080b10':gray,600)
  }
  const soc=clamp(c.battery/100,0,1);
  box(62,157,72,35,gray,5);box(135,167,5,15,gray);box(65,160,66,29,'#07090e',4);
  box(68,163,soc*60,23,soc<.15?'#ff6348':green,2);
  textAt(Math.round(c.battery)+' %',208,177,38,white,600);
  textAt(c.odo.toFixed(1)+' km',161,232,31,gray);
  const title=['TRAJET','ÉNERGIE','TEMPÉRATURE','CHRONO'][c.computer];
  const value=[c.trip.toFixed(2)+' km',c.used.toFixed(2)+' kWh',c.airTemp.toFixed(1)+' °C',clock(sim.lapTime)][c.computer];
  textAt(c.tabMenu?title:'PUISSANCE',688,97,26,gray,600);
  textAt(c.tabMenu?value:c.powerKW.toFixed(1)+' kW',688,163,46,c.powerKW<0&&!c.tabMenu?green:white,600,'center',244);
  textAt(c.tabMenu?'‹     '+(c.computer+1)+' / 4     ›':c.holding?'HOLD':modeNames[c.driveMode].toUpperCase(),688,230,30,tone,600);
  plaidGauge(sim,108,284,638,10,white,'#3b4149');
  meters(c,v,gear);
  zone('computer',0,0,w,h);
  if(c.tabMenu){zone('prev',560,50,128,220);zone('next',688,50,128,220)}
 }
 function clusterView(sim,v,gear){
  const c=sim.control;box(0,0,W,H,'#06101c');
  const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#123746');sky.addColorStop(.4,'#0b263e');sky.addColorStop(1,'#04101e');box(6,5,W-12,H-12,sky,21);
  const a=c.snow?'SNOW':modeNames[c.driveMode].toUpperCase();
  if(!c.on){textAt('BYD',w/2,135,76,'#badcef',700);textAt('P',w/2,241,61,'#80eac9');return}
  if(c.tabMenu){
   textAt(['TRAJET','ÉNERGIE','TEMPÉRATURE','CHRONO'][c.computer],408,63,38,'#9dddff',700);
   textAt([c.trip.toFixed(2)+' km',c.powerKW.toFixed(1)+' kW',c.airTemp.toFixed(1)+' °C',clock(sim.lapTime)][c.computer],409,161,96,'white',700);
   textAt(v+' '+(c.units?'mi/h':'km/h'),410,266,45,'#66e8f9',600);zone('next',0,0,w,h);return
  }
  const hue=['#45eab0','#5bdaff','#ff6938'][c.driveMode];
  for(const d of [-1,1]){
   const x=d<0?159:w-159,y=171;
   for(let i=0;i<42;i++){
    const a=2.39+i*.113;
    const r=i%5?117:108,level=d<0?c.battery/100:Math.abs(c.powerKW)/(Y?220:150);
    stroke([[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a)*127,y+Math.sin(a)*127]],i/42<level?hue:'#2d4d70',5)
   }
  }
  textAt(v,420,121,139,'#f9fcff',700);textAt(c.units?'mi/h':'km/h',419,206,29,'#c8d8ea');
  textAt(gear,560,92,65,hue,700);textAt(a,418,265,30,hue,700);
  textAt(Math.round(c.battery)+'%',159,159,47,'white',600);textAt((c.odo).toFixed(1)+' km',159,213,27,muted);
  textAt(Math.round(c.powerKW),w-158,157,58,'white',600);textAt('kW',w-158,218,27,muted);
  textAt(c.cruise?'ACC '+c.target:'READY',419,26,23,'#62edb9',700);meters(c,v,gear);
  zone('computer',0,0,w,h)
 }
 function render(sim){
  const c=sim.control;targets.length=0;
  const light=!c.night;
  portrait=!cluster&&!Y&&c.rotated;w=portrait?H:W;h=portrait?W:H;
  ink=light?inkLight:'#edf6ff';muted=light?'#53657a':'#a9c5e0';paper=light?'#f2f4f8':Y?'#151d29':'#081d37';card=light?'#fff':Y?'#263343':'#183656';
  active=light?'#206de1':Y?'#286edb':'#087fc5';hot=light?'#2262bc':'#69dcfa';
  const v=Math.round(Math.abs(sim.v)*(c.units?2.23694:3.6)),gear=c.gear;
  g.save();if(portrait){g.translate(W,0);g.rotate(A)}
  box(0,0,w,h,paper);
  if(cluster&&plaid)plaidCluster(sim,v,gear);
  else if(cluster)clusterView(sim,v,gear);
  else if(!c.on){textAt(Y?'T E S L A':'BYD',w/2,h*.45,85,ink,600);textAt('Mettre le contact',w/2,h*.61,38,muted);zone('power',0,0,w,h)}
  else{
   const status=50,foot=h-89;
   if(!Y){const grad=g.createLinearGradient(0,0,w*.5,h);grad.addColorStop(0,light?'#d7eaff':'#0c3359');grad.addColorStop(1,paper);box(0,0,w,h,grad)}
   const cut=Y?409:0;
   textAt(plaid?'MODEL S   /   PLAID':Y?'NICO   /   '+track.data.name:'BYD    '+track.data.name,151,27,23,ink,600,'left',w*.45);
   textAt(c.airTemp.toFixed(1)+' °C    '+Math.round(c.battery)+' %',w-116,27,23,muted,600,'right');
   textAt(clock(sim.time).split('.')[0],w*.625,27,24,ink,600);
   if(Y){
    box(0,status,cut,foot-status,card);stroke([[cut,status],[cut,foot]],paper,4);
    for(const [i,k] of ['park','reverse','neutral','drive'].entries()){
     let label='PRND'[i];textAt(label,65+48*i,81,gear===label?35:26,gear===label?active:muted,700);zone(k,42+48*i,52,48,57)
    }
    textAt(c.locked?'FERMÉ':'OUVERT',314,81,21,muted,600);zone('lock',253,53,144,61);
    textAt(v,186,178,132,ink,600);textAt(c.units?'mi/h':'km/h',186,255,31,muted);
    if(c.cruise){circle(343,169,39,active);textAt(c.target,343,169,28,'white',700)}
    if(plaid)plaidGauge(sim,36,287,337,6,ink,paper);
    else{box(36,287,337,6,paper);box(156,287,clamp(c.powerKW,-72,220)*.85,6,c.powerKW<0?'#2ac489':ink)}
    outline(c,206,434,.9);zone('vehicle',45,298,317,235);
    textAt(c.openDoor?'Porte ouverte':c.holding?'HOLD':c.centering?'Centrage actif':modeNames[c.driveMode],201,575,28,c.openDoor?'#ff6348':muted,600);
   }
   const x=cut,y=status,a=w-x,b=foot-status;
   const page=c.tablet;
   if(page===0){
    map(sim,x,y,a,b,light);zone('screen',x,y,a,b);
    if(!Y){tile(x+12,foot-91,a*.30,81,'energy',Math.round(c.battery)+' %',false);tile(x+a*.30+15,foot-91,a*.38,81,'chrono',clock(sim.lapTime),false);tile(x+a*.68+14,foot-91,a*.3-15,81,'vehicle','Véhicule',false)}
   }else{
    textAt(names23[page],x+27,y+43,36,ink,700,'left',a-177);tile(w-132,y+6,117,69,'nav','Carte',true);
    const top=y+92,B=b-107,ax=x+11,ww=a-22;
    function tiles(items,n){const rows=Math.ceil(items.length/n),sw=ww/n,sh=B/rows;items.forEach(([key,name,on,sub],i)=>tile(ax+i%n*sw,top+Math.floor(i/n)*sh,sw,sh,key,name,on,sub))}
    if(page===1){
     textAt('TOUR  '+(sim.completed+1),x+a/2,top+B*.16,35,muted,600);
     textAt(clock(sim.lapTime),x+a/2,top+B*.419,111,hot,700,'center',ww*.92);zone('screen',x,top,a,B*.61);
     textAt(sim.results.length?'Dernier  '+clock(sim.results.at(-1).time):track.data.name,x+a/2,top+B*.64,37,ink,600,'center',ww*.78);
     tile(ax,top+B*.79,ww/2,B*.21,'energy','Énergie');tile(ax+ww/2,top+B*.79,ww/2,B*.21,'pit','Stands')
    }else if(page===2){
     const cy=top+B*(plaid?.53:.45);
     textAt(c.powerKW.toFixed(1)+' kW',ax+15,top+42,53,hot,700,'left');textAt(c.battery.toFixed(1)+' %',w-32,top+42,45,ink,700,'right');
     stroke([[ax,cy],[ax+ww,cy]],muted,1);
     const scale=plaid?.34/(sim.dynamics.power/1000):.0013;
     for(const [i,k] of c.energyLog.entries()){
      const height=-k*B*scale;
      box(ax+i*ww/52,cy,ww/52-2,height,k>=0?active:'#20c992')
     }
     textAt(c.trip.toFixed(2)+' km    /    +'+c.restored.toFixed(2)+' kWh récupérés',ax+ww/2,top+B*.686,30,ink,600,'center',ww-20);
     tile(ax,top+B*.79,ww/2,B*.21,'tripReset','Remise à zéro');tile(ax+ww/2,top+B*.79,ww/2,B*.21,'pitReset','Recharge')
    }else if(page===3){
     tiles([['cool','− 1 °C'],['autoAir',c.temp+' °C',c.autoAir,'Mode auto'],['warm','+ 1 °C'],['ventDown','Ventil. −'],['air','A/C  '+c.fan+'/5',c.air],['ventUp','Ventil. +'],['demist','Pare-brise',c.demist],['recirculate','Recyclage',c.recirc],['backHeat','Lunette',c.rearHeat],['heatL','Siège G',!!c.seats[0],c.seats[0]+'/3'],['wheelHeat','Volant',c.heatedWheel],['heatR','Siège D',!!c.seats[1],c.seats[1]+'/3'],['ventDir',['Visage','Pieds','Vitrage'][c.airFlow]],['cabin','Plafonnier',c.light],['weather',c.rain?'Pluie':'Sec',c.rain]],3)
    }else if(page===4){
     tiles([['lock','Verrouiller',c.locked],['glove','Boîte à gants',c.box],['mirrorPage','Rétroviseurs',c.fold],['windowsAll','Vitres',c.targetWindow.some(x=>x)],['lamps','Phares',!!c.lamp],['wiper','Balais',!!c.wiper],['driveMode',modeNames[c.driveMode]],['regen','Récupération',c.regen===2],['gearPage','Rapport '+c.gear],['camToggle','Caméras'],['energy','Énergie'],['settings','Réglages'],['door','Porte',c.openDoor],['center','Centrage',c.centering],['power','Couper'] ],3)
    }else if(page===5){
     box(ax,top,ww,B*.732,'#102233');
     const keys=['rearView','frontView','portView','starboardView','aboveView'];
     keys.forEach((v,i)=>tile(ax+ww*i/5,top+B*.76,ww/5,B*.24,v,feeds23[i+1],c.cam===i+1));
     zone('camNext',ax,top,ww,B*.735)
    }else if(page===6){
     textAt('Messages simulés',ax+ww*.5,top+B*.15,31,muted);
     textAt(tripReadout(sim),ax+ww*.5,top+B*.37,55,ink,700,'center',ww*.91);
     tile(ax,top+B*.59,ww/4,B*.32,'prev','Précédent');tile(ax+ww/4,top+B*.59,ww/4,B*.32,'next','Suivant');tile(ax+ww*.5,top+B*.59,ww/4,B*.32,'requestPit','Arrêt',!!sim.sport?.pitRequested);tile(ax+ww*.75,top+B*.59,ww/4,B*.32,'pitTyre','Pneus')
    }else if(page===7){
     tiles([['theme','Thème nuit',c.night],['luminosity','Luminosité',false,Math.round(c.brightness*100)+' %'],['units',c.units?'mi/h':'km/h'],['wheelUp','Volant ↑'],['wheelDown','Volant ↓'],['autoLights','Feux auto',c.autoLights],['ambient','Ambiance',c.ambient],['hold','Auto Hold',c.hold],['hints','Repères',c.showHints],['wash','Lavage'],['windowLock','Verrou vitres',c.inhibit],['assistant','Assistant']],3)
    }else if(page===8){
     tiles([['nav','Afficher la carte'],['camToggle','Voir derrière'],['climate','Régler la clim'],['energy','Voir la batterie'],['wash','Nettoyer la vitre'],['pit','Infos des stands']],2)
    }else if(page===9){
     tiles([['park','P',gear==='P','Stationnement'],['reverse','R',gear==='R','Reculer'],['neutral','N',gear==='N','Point mort'],['drive','D',gear==='D','Avancer']],2)
    }else if(page===10){
     tiles([['mirrorLeft','Gauche',c.selected===0],['adjustUp','↑'],['mirrorRight','Droit',c.selected===1],['adjustLeft','←'],['mirrorReset','Centrer'],['adjustRight','→'],['fold','Rabattre',c.fold],['adjustDown','↓'],['backHeat','Chauffage',c.rearHeat]],3)
    }
   }
   meters(c,v,gear);
   const keys=Y?['vehicle','cool','climate','warm','nav','camToggle','chrono','energy','mute']:['rotate','cool','climate','warm','nav','vehicle','camToggle','mute'];
   const labels=Y?['AUTO','−',c.temp+'°','+','Carte','Cam','Tour','kWh',c.silent?'OFF':'VOL']:['ROT.','−',c.temp+'°','+','Carte','Auto','Cam',c.silent?'OFF':'VOL'];
   box(0,foot,w,90,'#0e1828');const seg=w/keys.length;
   keys.forEach((key,i)=>{zone(key,i*seg,foot,seg,90);textAt(labels[i],(i+.5)*seg,foot+45,i>=1&&i<=3?42:27,i===2&&c.air?'#78d8ff':'#f3f6fe',600,'center',seg-12)})
  }
  if(!cluster&&c.brightness!==1)box(0,0,w,h,'rgba(0,0,0,'+(1-c.brightness)+')');
  g.restore();tex.texture.needsUpdate=true
 }
 function command(uv,c){
  let x=uv.x,y=1-uv.y;
  if(portrait)[x,y]=[y,1-x];
  x*=w;y*=h;
  for(let i=targets.length-1;i>=0;i--){const a=targets[i];if(x>=a.x&&x<=a.x+a.a&&y>=a.y&&y<=a.y+a.b)return a.key}
  return cluster?'computer':'nav'
 }
 return {texture:tex.texture,command,render,targets}
}
