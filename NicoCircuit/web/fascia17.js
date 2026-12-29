// All the trim follows the curvature of its panel, including the return
// around the outer corners. x and y are fractions of half-width and belt.
function fronts17(body,car,p,station,belt,sill,low){
 const {lights,grille,tail,era}=p,X=p.w/2;
 const historic=era<1989,sport=['super','gt','roadster','coupe','muscle'].includes(p.type);
 const mini=car.brand==='MINI',tallBMW=grille==='kidney'&&/^(M3|M4|i4|XM|iX|i7|Série 7)/.test(car.name)&&era>2018;
 const lowNose=p.type==='super'&&car.brand!=='Bugatti',highLamp=lampsOnHood17(car,p);
 const front=station.bind(null,0),rear=station.bind(null,1);
 for(const face of [front,rear]){
  body.grid('paint',low?14:56,low?5:21,(u,v)=>face(2*u-1,v));
  body.grid(historic?'chrome':'edge',low?12:36,3,(u,v)=>face(2*u-1,v*(sport?.118:.135),.016+.015*Math.sin(v*Math.PI)));
  if(!low&&historic)body.grid('chrome',42,6,(u,v)=>face(2*u-1,.324+.157*v,.006+.055*Math.sin(v*Math.PI)))
 }
 const at=(face,finish,x,y,w,h,exp=.43,offset=.013,rake=0,taper=0)=>{
  const sign=t=>Math.sign(t)*Math.pow(Math.abs(t),exp);
  function point(a,b,d){
   const u=x+w*a*(1+taper*b);
   return face(u,y+h*b+rake*a,d*(1-.46*u**4))
  }
  // Square-to-disc mapping avoids pinched centres in the lamp lenses.
  body.grid(finish,low?6:14,low?4:8,(u,v)=>{
   const a=u*2-1,b=v*2-1;
   return point(sign(a*Math.sqrt(1-b*b*.5)),sign(b*Math.sqrt(1-a*a*.5)),offset+.002*(1-a*a)*(1-b*b))
  })
 };
 const stripe=(face,finish,x1,x2,mid,thick,offset,rise=0,arch=0)=>{
  body.grid(finish,low?5:24,2,(u,v)=>face(mix(x1,x2,u),mid+rise*u+arch*4*u*(1-u)+thick*(v-.5),offset))
 };
 function grillePanel(center,y,w,h,exponent,taper=0,vertical=false){
  const edge=historic||['spindle','kidney','shield'].includes(grille)?'chrome':'trim';
  if(!low)at(front,edge,center,y,w+.014,h+.017,exponent,.009,0,taper);
  at(front,'black',center,y,w,h,exponent,.018,0,taper);
  if(low)return;
  const count=vertical?Math.max(3,Math.floor(w*31)):Math.max(3,Math.floor(h*35));
  for(let i=1;i<=count;i++){
   const k=i/(count+1)*1.78-.89;
   if(vertical){
    body.grid('trim',1,5,(u,v)=>{
     const b=(v-.5)*1.87*(1-Math.abs(k)**(2/exponent))**(exponent*.5);
     return front(center+k*w*(1+taper*b)+.007*(u-.5),y+h*b,.022)
    })
   }else{
    const width=w*(1+taper*k)*(1-Math.abs(k)**(2/exponent))**(exponent*.5)*.964;
    stripe(front,historic?'chrome':'trim',center-width,center+width,y+k*h,.009,.023)
   }
  }
 }
 if(mini){
  at(front,'chrome',0,.536,.556,.321,.61,.009,0,.081);
  at(front,'edge',0,.536,.529,.298,.61,.017,0,.081);
  if(car.ev)at(front,'paint',0,.542,.473,.256,.61,.026,0,.085);
  if(!car.ev&&!low)for(let k=-2;k<=2;k++)stripe(front,'trim',-.46,.46,.54+.082*k,.013,.028);
  stripe(front,'trim',-.468,.468,.412,.079,.034);
  stripe(front,'chrome',-.111,.111,.924,.023,.014);
  at(front,'black',0,.925,.039,.037,.99,.02)
 }else if(lowNose){
  for(const s of [-1,1]){
   at(front,'trim',s*.586,.39,.33,.23,.47,.008,.057*s,-.218);
   at(front,'liner',s*.586,.39,.313,.213,.47,.013,.057*s,-.218);
   if(!low)for(let k=-2;k<=2;k++)stripe(front,'edge',s*.351,s*.818,.328+.052*k,.015,.022,.113)
  }
  at(front,'edge',0,.276,.261,.146,.41,.011,0,-.331);
  stripe(front,'trim',-.919,.919,.109,.029,.041,0,-.043)
 }else if(grille==='slots'){
  for(let i=-3;i<=3;i++)at(front,'black',i*.123,.713,.041,.203,.47,.018)
 }else if(grille==='kidney'||grille==='split'){
  for(const s of [-1,1]){
   if(tallBMW){
    grillePanel(s*.206,.529,.182,.376,.438,-.055);
    if(!low)for(const y of [.261,.446,.641,.81])stripe(front,'trim',s*.057,s*.362,y,.014,.033)
   }else grillePanel(s*.213,.736,.184,grille==='kidney'?.175:.136,.55,-.046,true)
  }
 }else if(grille==='shield')grillePanel(0,.605,.183,.309,.46,.39,true);
 else if(grille==='spindle')grillePanel(0,.51,.423,.346,.36,-.21);
 else if(grille==='oval')grillePanel(0,.576,car.brand==='Bugatti'?.191:.459,car.brand==='Bugatti'?.36:.211,.91,.08,car.brand==='Bugatti');
 else if(grille==='mesh')grillePanel(0,.537,.455,.303,.39,-.06);
 else if(grille==='wide')grillePanel(0,.692,.552,.175,.42,-.124);
 else if(grille==='bar'){
  grillePanel(0,.67,.491,.201,.36);
  stripe(front,'chrome',-.475,.475,.68,.039,.037)
 }
 if(!lowNose&&!tallBMW&&!mini&&!['spindle','mesh','oval','shield'].includes(grille)){
  const w=grille==='closed'?.56:.49;
  at(front,'edge',0,.273,w+.028,.123,.36,.011,0,-.106);
  at(front,'liner',0,.273,w,.109,.42,.019,0,-.106);
  if(!low)for(const y of [.208,.26,.312])stripe(front,'trim',-.932*w,.932*w,y,.009,.025)
 }
 if(tail==='bar'){
  stripe(rear,'ruby',-.94,.94,.768,.118,.008,0,-.01);
  stripe(rear,'tail',-.94,.94,.793,.034,.018,0,-.01)
 }
 for(const s of [-1,1]){
  const ind=s===-1?'left':'right';
  if(!low&&!historic&&!lowNose&&!mini){
   const narrow=lights==='vertical';
   at(front,'edge',.77*s,.317,narrow?.063:.135,.147,.48,.012,-.025);
   at(front,'liner',.77*s,.317,narrow?.048:.122,.122,.46,.021,-.025);
   if(sport)for(const y of [.277,.343])stripe(front,'trim',s*.668,s*.865,y,.015,.029,.008)
  }
  const lens=(face,x,y,rad,isHead)=>{
   const h=rad*X/(belt(face===front?0:1)-sill);
   if(!low)at(face,isHead?'chrome':'edge',s*x,y,rad+.013,h+.018,.99,.017);
   at(face,isHead?'optic':'ruby',s*x,y,rad,h,.99,.028);
   at(face,isHead?'head':'tail',s*x,y,rad*.804,h*.811,.99,.034);
   if(!low){
    at(face,isHead?'mirror':'ruby',s*x,y,rad*.566,h*.581,.99,.041);
    at(face,isHead?'running':'stop',s*x,y,rad*.276,h*.305,.99,.046)
   }
  };
  if(highLamp){
   if(low)stripe(front,'head',s*.533,s*.862,.876,.082,.01,.033)
  }else if(lights==='round'||lights==='twin'){
   if(lights==='round')lens(front,mini?.749:.732,.738,Math.min(.147,(belt(0)-sill)*.212/X),true);
   else for(const x of [.633,.807])lens(front,x,.741,Math.min(.075,(belt(0)-sill)*.156/X),true);
   if(mini&&!low){
    body.cord('running',.009,35,u=>front(s*(.749+.126*Math.sin(u*TAU)),.738+.126*X/(belt(0)-sill)*Math.cos(u*TAU),.036));
    at(front,'black',s*.77,.284,.064,.082,.91,.019);
    at(front,'head',s*.77,.284,.042,.055,.91,.031)
   }
   at(front,ind,.857*s,.558,.062,.026,.54,.021)
  }else if(lights==='pop'){
   at(front,'edge',.717*s,.609,.17,.078,.31,.013);
   at(front,'head',.669*s,.612,.107,.041,.31,.022);
   at(front,ind,.822*s,.612,.039,.041,.36,.022)
  }else{
   const thin=lights==='slim',block=lights==='rect',vert=lights==='vertical';
   const w=vert?.078:block?.196:grille==='wide'?.187:.232,h=vert?.203:thin?.078:block?.126:.106;
   const center=vert?.828:grille==='wide'?.751:.716;
   const y=vert?.695:thin?.837:.775,tilt=s*(block?.003:vert?.017:thin?.038:.092),ex=block?.25:.565;
   at(front,'edge',center*s,y,w+.018,h+.021,ex,.014,tilt);
   at(front,'optic',center*s,y,w,h,ex,.023,tilt);
   if(!low){
    for(const delta of [-.24,.32]){
     at(front,'head',s*(center+delta*w),y+Math.abs(tilt)*delta,w*.193,h*.514,.78,.029,tilt*.219);
     at(front,'mirror',s*(center+delta*w),y+Math.abs(tilt)*delta,w*.123,h*.33,.79,.036,tilt*.132)
    }
    const rail=(u,v)=>front(s*(center+w*(u*1.72-.86)),y+(u*1.72-.86)*Math.abs(tilt)+(v-.48)*.018+h*(.48+.172*Math.sin(u*Math.PI)),.044);
    body.grid('running',14,1,rail);
    if(vert||['Peugeot','Cadillac'].includes(car.brand))body.cord('running',.009,8,u=>front(s*(center+.82*w-.026*u),y+.033-u*.358,.032))
   }else stripe(front,'head',s*(center-w*.8),s*(center+w*.8),y-Math.abs(tilt)*.8,.047,.03,Math.abs(tilt)*1.6);
   at(front,ind,s*(center+w*.796),y+.68*Math.abs(tilt)-.015,w*.082,h*.49,.48,.041)
  }
  if(tail==='round'){
   for(const x of [.611,.812])lens(rear,x,.744,.087,false);
   at(rear,ind,s*.77,.552,.091,.022,.47,.016)
  }else{
   const vertical=mini||tail==='vertical',bar=tail==='bar',square=tail==='rect';
   const w=vertical?mini?.136:.088:square?.205:.244,h=vertical?.251:bar?.064:square?.123:.105;
   const x=vertical?mini?.775:.862:.704,y=vertical?.655:.757,tilt=s*(vertical?.022:square||bar?0:.056);
   at(rear,'edge',x*s,y,w+.012,h+.016,.415,.012,tilt);
   at(rear,'ruby',x*s,y,w,h,.398,.02,tilt);
   if(!low&&vertical){
    at(rear,'tail',x*s,y,w*.749,.203,.58,.029,tilt);
    if(mini){
     at(rear,'ruby',x*s,y,w*.622,.167,.58,.036);
     for(const d of [-1,1])stripe(rear,'tail',(x-.064)*s,(x+.064)*s,y+d*.122,.017,.041,-d*.244)
    }
    at(rear,ind,x*s,y-.106,.04,.031,.4,.037)
   }else{
    for(const dy of (low?[0]:[-.34,.384])){
     const d=w*.896;
     stripe(rear,'tail',(x-d)*s,(x+d)*s,y+dy*h-Math.abs(tilt)*.896,h*.247,.029,Math.abs(tilt)*1.792,.008)
    }
    at(rear,ind,(x+w*.61)*s,y+Math.abs(tilt)*.61,w*.237,h*.126,.42,.036,tilt*.228)
   }
  }
  if(!low){
   at(rear,'ruby',.767*s,.241,.104,.018,.4,.012,.014*s);
   if(!car.ev){
    for(const dx of (sport&&car.rank>2?[-.056,.056]:[0])){
     const xx=(.671+dx)*s;
     at(rear,'chrome',xx,.102,.049,.058,.8,.034);
     at(rear,'liner',xx,.102,.04,.046,.8,.047)
    }
   }
  }
 }
 if(!low){
  stripe(rear,'stop',-.166,.166,.962,.013,.012);
  stripe(rear,'edge',-.941,.941,.341,.009,.007,0,-.096);
  stripe(rear,'trim',-.322,.322,.633,.015,.009,0,.025);
  stripe(rear,'trim',-.88,.88,.137,.018,.034);
  if(!historic&&p.type!=='super')at(rear,'chrome',0,.748,.048,.036,.824,.013);
  const {ctx:g,texture}=sheet(640,144);
  g.fillStyle='#11151c';g.fillRect(0,0,640,144);g.strokeStyle='#737d88';g.lineWidth=5;g.strokeRect(4,4,632,136);
  g.fillStyle='#edf2f5';g.textAlign='center';g.textBaseline='middle';g.font='600 74px Arial';
  g.fillText(car.name.split(' · ')[0].toUpperCase(),320,77,594);texture.anisotropy=4;
  const plate=new T.MeshStandardMaterial({map:texture,roughness:.43});
  return {plate,rear:rear(0,.494,.052)}
 }
}

function lampsOnHood17(car,p){
 return p.lights!=='pop'&&(p.type==='super'&&car.brand!=='Bugatti'||car.brand==='Porsche'||/Model 3|Model Y|Model S|Model X/.test(car.name)||/Corvette C[678]|Alpine A110|Mazda MX-5/.test(car.key))
}
function hoodLamp17(body,car,p,s,deck){
 const oval=car.brand==='Porsche'||p.lights==='round';
 const ferrari=car.brand==='Ferrari',lamborghini=car.brand==='Lamborghini';
 function sample(a,b,layer){
  const u=oval?.756+a*.142:.712+a*.213+(ferrari?.108:.038)*b;
  const t=oval?.072+b*.049:.048+b*(ferrari?.035:.024)+a*(ferrari?.037:.02);
  return deck(clamp(t,.009,.139),s*clamp(u,.424,.958),layer)
 }
 function fill(mat,x,y,w,h,exp,d){
  const pow=v=>Math.sign(v)*Math.pow(Math.abs(v),exp);
  body.grid(mat,16,12,(u,v)=>{
   const a=u*2-1,b=v*2-1;
   return sample(x+w*pow(a*Math.sqrt(1-b*b/2)),y+h*pow(b*Math.sqrt(1-a*a/2)),d)
  })
 }
 fill('black',0,0,1.055,1.037,oval?1:.59,.008);
 fill('optic',0,0,.977,.914,oval?1:.59,.011);
 if(oval){
  fill('mirror',0,0,.829,.824,1,.014);
  fill('optic',0,0,.691,.655,1,.019);
  for(const a of [-1,1])for(const b of [-1,1])fill('head',a*.319,b*.314,.17,.154,1,.023)
 }else{
  for(const a of [-.22,.21]){
   fill('head',a,0,.153,.369,.8,.017);
   fill('mirror',a,0,.097,.241,.91,.022)
  }
  body.cord('running',.008,20,t=>sample(1.63*t-.842,.512+.121*Math.sin(t*Math.PI),.019));
  if(lamborghini)for(const d of [-1,1])body.cord('running',.006,9,t=>sample(-.03+t*.758,d*t*.592,.025));
 }
 body.cord(s<0?'left':'right',.007,8,t=>sample(.77,t-.5,.018))
}
