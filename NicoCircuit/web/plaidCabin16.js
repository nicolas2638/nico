// Planche, revêtement et Yoke construits en mètres, depuis l'œil conducteur.
function plaidWeave16(width,height){
 const {ctx:g,texture}=sheet(256,256);
 // Sergé 2/2. Les reflets traversent les fils dans deux directions.
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const warp=(x+y)%4<2;
  g.save();g.translate(x*16+8,y*16+8);if(warp)g.rotate(A);
  const c=g.createLinearGradient(0,-8,0,8);
  c.addColorStop(0,'#101216');c.addColorStop(.52,warp?'#454950':'#282c32');c.addColorStop(1,'#141619');
  g.fillStyle=c;g.fillRect(-8,-8,16,16);
  g.fillStyle='#07080866';for(let j=-8;j<8;j+=3)g.fillRect(-8,j,16,1);
  g.restore()
 }
 texture.wrapS=texture.wrapT=T.RepeatWrapping;
 texture.repeat.set(width/.084,height/.084);texture.anisotropy=8;
 return new T.MeshPhysicalMaterial({map:texture,roughness:.48,metalness:.22,clearcoat:.32,clearcoatRoughness:.35,envMapIntensity:.35,side:T.DoubleSide})
}
function plaidDashboard16({scene,display,group,grain,noir,soft,satin,inner,tube,accent,tag,callbacks}){
 const carbon=plaidWeave16(1.82,.06),slit=solid(0x040505);
 const crown=x=>Math.exp(-((x/.203)**6)),line=x=>-.864+.13*(x-.39)**2;
 const along=(f,v,n=80)=>Array.from({length:n+1},(_,i)=>f(i/n,v));
 // Traverse avec casquette galbée au-dessus de l'instrumentation.
 const top=(u,v)=>{
  const x=-.521+1.82*u,h=crown(x),r=v*v;
  return [x,-.203+.018*Math.sin(Math.PI*v)+.012*v+h*.096*r-.016*r**15,mix(-1.39,line(x)+.106*h,v)]
 };
 gridSkin(scene,grain,144,36,top);
 const lip=(u,v)=>{
  const [x,y,z]=top(u,1);
  return [x,mix(y,-.235,v),mix(z,line(x)-.006,v)+.006*Math.sin(Math.PI*v)]
 };
 gridSkin(scene,soft,144,10,lip);
 const sew=new Batch();
 for(let i=0;i<196;i++){
  const [x,y,z]=top(i/196,.941),[a,b,c]=top((i+.58)/196,.941);
  sew.rod([x,y+.0006,z],[a,b+.0006,c],.00064,0x92918d,4)
 }
 sew.mesh(scene);
 const band=(u,v)=>{const x=-.521+1.82*u;return [x,-.257-.063*v,line(x)+.006+.021*v+.006*Math.sin(Math.PI*v)]};
 gridSkin(scene,slit,84,5,(u,v)=>{const [x,y,z]=band(u,0);return [x,y+.023*v,z-.012*v]});
 gridSkin(scene,carbon,84,9,band);
 gridSkin(scene,inner,84,8,(u,v)=>{const [x,y,z]=band(u,1);return [x,y-v*.231,z-.054*v]});
 tube(scene,satin,along(band,1),.0017,90);
 tube(scene,accent,along(band,0),.0018,90);
 tube(scene,noir,along(lip,1),.003,90);
 for(const x of [-.333,.899])tag(scene,'climate','Climatisation',x,-.246,line(x)+.016,x<0?.21:.50,.034);
 for(const d of [-1,1]){
  const x=d<0?-.503:1.284;
  const post=[[x,-.203,-1.167],[x,.026,-.922],[x*.985,.243,-.629],[x*.94,.446,-.321]];
  tube(scene,noir,post,.056,30,15);
  tube(scene,grain,post.map(([a,b,c])=>[a+d*.026,b,c+.02]),.056,30,15);
  tube(scene,soft,post.map(([a,b,c])=>[a-d*.011,b-.026,c+.054]),.002,30);
 }
 // 17 pouces, dalle orientée vers le conducteur, et combiné 12,3 pouces.
 display(.440,-.226,-.755,.372,.22,'tesla',-.158,-.218);
 const pod=display(0,-.184,-.726,.294,.105,'cluster',-.174);
 molded(pod,noir,0,0,-.032,.379,.147,.059,.044,.008);
 molded(pod,soft,0,0,-.018,.344,.133,.029,.036,.004);
 const pad=group(scene,.415,-.43,-.682,0,-.525);
 molded(pad,noir,0,0,0,.276,.202,.04,.027);
 for(const d of [-1,1])molded(pad,inner,.065*d,0,.017,.119,.172,.013,.014);
 molded(pad,soft,0,-.081,.027,.257,.012,.021,.005);
 // Sélecteur de secours en haut du chargeur de la console.
 const keys=group(pad,0,.063,.031);
 molded(keys,noir,0,0,0,.22,.043,.018,.011);
 for(const [i,key] of ['park','reverse','neutral','drive'].entries()){
  const x=(i-1.5)*.05;
  const {texture,ctx:g}=sheet(64,64);g.fillStyle='white';g.font='600 44px Arial';g.textAlign='center';g.fillText('PRND'[i],32,48);
  const letter=panel(keys,x,0,.01,.021,.021,texture);
  const led=solid(0x5ca7ff);
  molded(keys,led,x,-.014,.0095,.021,.002,.001,.0005);
  callbacks.push(c=>{
   const selected=c.gear==='PRND'[i];
   letter.material.color.set(selected?0x80caff:0xcdced2);
   led.color.set(selected?0x5ca7ff:0x151619)
  });
  tag(keys,key,['Stationnement','Reculer','Point mort','Avancer'][i],x,0,.011,.05,.042)
 }
}
function plaidYoke16({wheel,shape,tube,roller,lettering,tag,callbacks,grip,piano,rubber,satin,soft,group}){
 const hide=photo06.ready?photoMaterial06('leather',{color:0xe9e9ea,repeatX:4,repeatY:1,normal:.28,env:.22,roughness:.72}):grip;
 // Chaque poignée suit une spline dont le rayon varie au niveau du pouce.
 const half=[[0,-.116,0],[.095,-.115,0],[.136,-.106,.004],[.167,-.071,.009],[.178,-.005,.014],[.174,.056,.01],[.156,.083,.004],[.121,.089,-.002]];
 const path=new T.CatmullRomCurve3([...half.slice(1).reverse().map(([x,y,z])=>new V(-x,y,z)),...half.map(p=>new V(...p))]);
 const rim=(u,v)=>{
  const p=path.getPointAt(u),t=path.getTangentAt(u),a=v*TAU;
  const r=(.017+.0055*Math.exp(-(((Math.abs(p.x)-.177)/.034)**2)))*Math.sqrt(1-Math.max(0,1-Math.min(u,1-u)*56)**2);
  return [p.x-t.y*Math.cos(a)*r,p.y+t.x*Math.cos(a)*r,p.z+r*Math.sin(a)*1.14]
 };
 gridSkin(wheel,hide,220,24,rim);
 const stitch=new Batch();
 for(let i=4;i<157;i++)stitch.rod(rim(i/160,.119),rim((i+.53)/160,.119),.00084,0x939495,4);
 stitch.mesh(wheel);
 const icon=(parent,x,y,key,label,draw,active)=>{
  const {texture,ctx:g}=sheet(96,96);
  g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle='white';g.lineWidth=7;
  draw(g,(...points)=>{g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.stroke()});
  const m=panel(parent,x,y,.007,.0165,.0165,texture);
  if(active)callbacks.push(c=>m.material.color.set(active(c)?0x63ffb7:0xf7fbff));
  tag(parent,key,label,x,y,.011,.024,.026)
 };
 for(const d of [-1,1]){
  const body=[[.052,.038],[.153,.029],[.167,.013],[.153,-.026],[.099,-.044],[.062,-.064],[.045,-.111],[.027,-.116],[.033,-.034]];
  shape(wheel,rubber,body.map(([x,y])=>[d*x,y]),.017,.006);
  tube(wheel,satin,[[d*.154,-.025,.022],[d*.091,-.046,.023],[d*.061,-.068,.022],[d*.045,-.108,.014]],.0026,24);
  const control=group(wheel,d*.115,0,.022,-d*.058,0,-d*.067);
  molded(control,piano,0,0,0,.087,.063,.01,.019,.0015);
  const scroll=roller(control,satin,0,0,.009,.017,.0084);
  callbacks.push(c=>scroll.rotation.x=.037*(d<0?c.volume:c.target));
  for(const [j,key] of (d<0?['quieter','mute','louder']:['slower','cruise','faster']).entries()){
   const y=(j-1)*.021;
   if(j!==1){
    const paint=solid(0xebebed);
    molded(control,paint,0,y,.006,.008,.0013,.001,.0005);
    if(j===2)molded(control,paint,0,y,.0062,.0013,.008,.001,.0005)
   }
   tag(control,key,(d<0?['Volume −','Muet','Volume +']:['Consigne −','Régulateur','Consigne +'])[j],0,y,.02,.026,.02)
  }
  if(d<0){
   for(const side of [-1,1])icon(control,-.027,-side*.014,side<0?'left':'right',side<0?'Clignotant gauche':'Clignotant droit',(g,line)=>{
    line(48-side*34,48,48+side*34,48);line(48+side*8,22,48+side*34,48,48+side*8,74)
   },c=>c.pulse&&(c.ind===2||c.ind===side));
   icon(control,.026,.014,'lamps','Phares',(g,line)=>{
    g.beginPath();g.moveTo(45,18);g.bezierCurveTo(100,18,100,78,45,78);g.closePath();g.stroke();
    for(let i=26;i<=70;i+=22)line(10,i,31,i)
   },c=>c.lamp);
   icon(control,.026,-.014,'prev','Précédent',(g,line)=>{line(21,24,21,72);line(74,23,35,48,74,73,74,23)})
  }else{
   icon(control,.027,.014,'wiper','Essuie-glace',(g,line)=>{
    g.beginPath();g.moveTo(10,30);g.quadraticCurveTo(48,6,86,30);g.lineTo(66,70);g.quadraticCurveTo(48,60,30,70);g.closePath();g.stroke();line(47,76,65,41)
   },c=>c.wiper);
   icon(control,.027,-.014,'assistant','Assistant de piste',(g,line)=>{
    g.beginPath();g.roundRect(35,8,26,47,12);g.stroke();g.beginPath();g.arc(48,43,26,0,Math.PI);g.stroke();line(48,69,48,85)
   });
   icon(control,-.026,.014,'camToggle','Caméras',(g,line)=>{
    g.strokeRect(10,27,76,49);g.beginPath();g.arc(48,51,13,0,TAU);g.stroke();line(30,26,38,16,58,16,66,26)
   },c=>c.cam);
   icon(control,-.026,-.014,'next','Suivant',(g,line)=>{line(75,24,75,72);line(22,23,61,48,22,73,22,23)})
  }
 }
 // Couvercle d'airbag bombé et bas plus étroit que le sommet.
 gridSkin(wheel,grip,88,24,(u,v)=>{
  const a=TAU*u,t=v*A,cp=Math.cos(t)**.39,rounded=x=>Math.sign(x)*Math.abs(x)**.63;
  const y=rounded(Math.sin(a))*cp;
  return [.074*rounded(Math.cos(a))*cp*(.922+.105*y),-.018+.067*y,.006+.048*Math.sin(t)**.51]
 });
 lettering(wheel,'T E S L A',0,-.006,.055,.092,.019,'#dadce1',600);
 lettering(wheel,'AIRBAG',0,-.051,.055,.036,.009,'#808187',500);
 tag(wheel,'horn','Klaxon',0,-.017,.057,.137,.115)
}
