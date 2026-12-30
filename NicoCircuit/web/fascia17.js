// All the trim follows the curvature of its panel, including the return
// around the outer corners. x and y are fractions of half-width and belt.
function fronts17(body,car,p,station,belt,sill,low){
 const {lights,grille,tail,era}=p,X=p.w/2,panda=pandaGeneration19(car);
 const historic=era<1989,sport=['super','gt','roadster','coupe','muscle'].includes(p.type);
 const photo=photoReference19(car),mini=car.brand==='MINI',j01=photo===photoProfiles19.miniJ01,tallBMW=grille==='kidney'&&/^(M3|M4|i4|XM|iX|i7|Série 7)/.test(car.name)&&era>2018;
 const audi=car.brand==='Audi'&&grille==='shield';
 const rs=audi&&/^RS [67]/.test(car.name),g80=tallBMW&&/^M[34] /.test(car.name);
 const r5=car.brand==='Renault'&&/^5 (E-Tech|Turbo 3E)/.test(car.name);
 const r34=car.brand==='Nissan'&&car.name.includes('R34');
 const charger=car.brand==='Dodge'&&car.name.startsWith('Charger')&&era>=2015;
 const lowNose=p.type==='super'&&car.brand!=='Bugatti'&&!audi,highLamp=lampsOnHood17(car,p);
 const camaro=car.brand==='Chevrolet'&&car.name.startsWith('Camaro');
 const challenger=car.brand==='Dodge'&&car.name.startsWith('Challenger');
 const juniper=car.brand==='Tesla'&&car.name.includes('Juniper');
 // Exterior-view drawings in Tesla's manuals and the BYD EU studio
 // galleries distinguish the intake paths even where the platforms match.
 const tesla=car.brand==='Tesla'&&/^Model [3YSX]/.test(car.name);
 const highland=tesla&&car.name.includes('Highland');
 const executive=tesla&&/^Model [SX]/.test(car.name);
 const dolphin=car.brand==='BYD'&&/^Dolphin(?! Mini| Surf)/.test(car.name);
 const sealion=car.brand==='BYD'&&/^Sea ?[Ll]ion 7/.test(car.name);
 const seal=car.brand==='BYD'&&/^Seal($| AWD)/.test(car.name);
 const ocean=seal||sealion;
 const rolls=car.brand==='Rolls-Royce';
 const porsche=car.brand==='Porsche'&&sport;
 const truck=car.brand==='Chevrolet'&&['box','pickup'].includes(p.type);
 const benz=car.brand==='Mercedes-Benz'&&!car.ev&&!lowNose;
 const wrapRear=!photo&&!mini&&era>=2000&&(tail==='split'||tail==='bar');
 const front=station.bind(null,0),rear=station.bind(null,1);
 for(const face of [front,rear]){
  body.grid('paint',low?14:56,low?5:21,(u,v)=>face(2*u-1,v));
  const finish=panda==='p80'?'rubber':historic?'chrome':'edge';
  const lip=(x,v)=>face(x,v*(sport?.118:.135),.016+.015*Math.sin(v*Math.PI));
  body.grid(finish,low?12:36,3,(u,v)=>lip(2*u-1,v));
  // Wrap the projecting lower lip around each corner into the sill trim.
  const end=face===front?0:1;
  const raised=['box','van','pickup','suv'].includes(p.type);
  for(const s of [-1,1])body.grid(finish,3,3,(u,v)=>{
   const point=lip(s,v);
   const side=face(s,v*(raised||mini?.084:.034)/(belt(end)-sill));
   side[0]+=s*(.011+.012*Math.sin(v*Math.PI));
   return point.map((n,k)=>mix(n,side[k],u))
  });
  if(!low&&historic&&!panda)body.grid('chrome',42,6,(u,v)=>face(2*u-1,.324+.157*v,.006+.055*Math.sin(v*Math.PI)))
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
 // Lamp sections [distance across the nose, bottom, top]. Beyond 1 the
 // distance is measured in metres down the wing, limited by the arch.
 // Share the corner sample and turn the lens offset from Z towards X.
 function ribbon(face,s,finish,rows,d,layers=1){
  const nose=face===front,end=nose?0:1,dir=nose?1:-1;
  const overhang=nose?p.front:p.l-p.front-p.wb;
  const run=Math.min(1,Math.max(0,overhang-p.wheel-.11)/.24);
  const steps=low?2:4,count=rows.length-1;
  body.grid(finish,count*steps,low?1:layers,(u,v,i)=>{
   const k=Math.min(count-1,Math.floor(i/steps)),a=rows[k],b=rows[k+1],f=i/steps-k;
   const x=mix(a[0],b[0],f),y=mix(mix(a[1],b[1],f),mix(a[2],b[2],f),v);
   const t=end+dir*Math.max(0,x-1)*run/p.l;
   const pt=station(t,s*Math.min(x,1),y,d*clamp((1.045-x)/.09,0,1));
   pt[0]+=s*d*clamp((x-.88)/.15,0,1);
   return pt
  })
 }
 // Closed perimeter between the shadowed back of a recess and its
 // projecting edge. The outer edge rolls back into the bumper.
 function throat(x,y,w,h,exp,taper,rake=0){
  if(low)return;
  const sp=t=>Math.sign(t)*Math.abs(t)**exp;
  const ring=(u,k,d)=>{
   const a=sp(Math.cos(u*TAU)),b=sp(Math.sin(u*TAU));
   return front(x+w*k*a*(1+taper*b),y+h*k*b+rake*a,d)
  };
  body.grid('trim',48,2,(u,v)=>ring(u,1+.046*v,.009+.019*v));
  body.grid('edge',48,2,(u,v)=>ring(u,1.046+.036*v,.028-.025*v))
 }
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
 // Curved recesses with a bevel and a separate back wall. The width
 // samples describe the left and right edges from the bottom up.
 function duct(center,y,h,widths,bezel='trim'){
  const rows=widths.length-1;
  const edge=(row,side,offset)=>front(center+side*widths[row],y+h*row/rows,offset);
  body.grid('liner',low?6:20,rows,(u,v,i,j)=>edge(j,2*u-1,.014));
  if(low)return;
  for(const s of [-1,1]){
   body.grid(bezel,2,rows,(u,v,i,j)=>edge(j,s*(1+.035*u),.015+.025*Math.sin(u*2.7)));
   const row=s<0?0:rows;
   body.grid(bezel,20,2,(u,v)=>front(center+(u*2-1)*widths[row]*(1+.035*v),
    y+h*row/rows+s*.019*v,.015+.025*Math.sin(v*2.7)))
  }
  for(let j=1;j<rows;j++){
   const span=widths[j]*.976;
   stripe(front,'trim',center-span,center+span,y+h*j/rows,.012,.022)
  }
 }
 function roundel(x,y,r){
  const height=r*X/(belt(0)-sill);
  body.cord('chrome',.005,32,u=>front(x+r*Math.cos(TAU*u),y+height*Math.sin(TAU*u),.048));
  return height
 }
 if(panda){
  // Fiat generations: Panda 30 asymmetric painted grille, 169 horizontal
  // grille, 319 squircle bumper and the pixel-lit Grande Panda.
  if(panda==='p80'){
   at(front,'rubber',0,.305,.955,.265,.17,.017);
   at(front,'paint',0,.791,.92,.16,.18,.006);
   for(let i=0;i<14;i++)at(front,'liner',.06+i*.038,.79,.011,.123,.36,.025);
   stripe(front,'edge',-.9,.9,.345,.042,.034);
   for(let i=0;i<8;i++)at(front,'liner',-.8+i*.23,.252,.073,.023,.34,.026);
   at(front,'chrome',-.253,.807,.063,.029,.25,.017);
   if(!low)for(let i=0;i<6;i++)stripe(front,'edge',-.925,.925,.122+i*.032,.007,.023);
  }else if(panda==='p03'){
   // 169: straight bonnet edge; broad, shallow horizontal upper grille with
   // narrow dark grille slots and two bars. Body-coloured bumper separated
   // by a black rubbed strip, unlike the big rounded 319 lower intake.
   at(front,'black',0,.755,.474,.068,.25,.012);
   for(let j=0;j<3;j++)stripe(front,'trim',-.455,.455,.717+j*.035,.010,.018);
   at(front,'ruby',0,.782,.047,.048,.8,.025);
   stripe(front,'edge',-.932,.932,.518,.052,.016);
   for(const side of [-1,1]){
    grillePanel(side*.663,.277,.234,.107,.22);
    at(front,'ruby',side*.79,.272,.008,.008,.8,.024);
   }
   duct(0,.205,.168,[.39,.42,.45,.46,.45,.41],'edge');
  }else if(panda==='pg'){
   at(front,'black',0,.778,.958,.164,.27,.013);
   for(let i=-13;i<=13;i++)for(let row=0;row<3;row++){
    const x=i*.066;if(Math.abs(i)>8||Math.abs(i)>2&&i%2===0)at(front,Math.abs(i)>9&&(row===0||row===2||Math.abs(i)===13)?'head':'trim',x,.714+row*.061,.021,.022,.18,.031)
   }
   for(let i=-8;i<=8;i++)at(front,'edge',i*.047,.415,.018,.02,.22,.022);
   duct(0,.162,.26,[.68,.73,.756,.759,.754,.74],'edge');
   stripe(front,'chrome',-.593,.593,.121,.046,.039)
  }else{
   grillePanel(0,.754,panda==='p03'?.416:.369,.071,.38);
   stripe(front,'chrome',-.33,.33,.768,.024,.029);
   at(front,'ruby',0,.778,.049,.048,.8,.034);
   duct(0,.194,panda==='p03'?.235:.315,[.39,.465,.50,.525,.54,.508],panda==='p26'?'chrome':'trim');
   if(panda==='p26'){
    stripe(front,'chrome',-.61,.61,.103,.08,.032);
    at(front,'rubber',0,.418,.91,.068,.18,.012);
    for(const side of [-1,1])at(front,'edge',side*.742,.289,.188,.139,.23,.018);
   }
   for(const side of [-1,1]){
    at(front,'black',side*.761,.277,.137,.113,.44,.017);
    at(front,'head',side*.757,.277,.054,.066,.99,.029);
    if(panda==='p26')stripe(front,'running',side*.676,side*.871,.581,.031,.024,0,.013);
   }
  }
 }else if(audi&&!rs){
  duct(0,.172,.677,[.413,.48,.524,.546,.512,.453,.395],car.name.startsWith('RS')?'trim':'chrome');
  if(!low){
   for(const k of [-3,-1,1,3])roundel(k*.034,.718,.047);
   for(let j=-8;j<=8;j++)body.cord('trim',.003,9,u=>front(j*.057*(1-.088*u),.265+.465*u,.023))
  }
 }else if(r5){
  stripe(front,'black',-.57,.57,.829,.047,.012);
  at(front,'black',0,.812,.103,.15,.71,.021);
  if(!low)for(const s of [-1,1])for(const v of [-1,1]){
   body.cord('chrome',.006,5,u=>front(s*.071*u,.812+v*.112*(1-u),.031))
  }
 }else if(rs){
  duct(0,.179,.642,[.399,.477,.505,.53,.555,.516,.451],'edge');
  if(!low)for(const x of [-.1035,-.0345,.0345,.1035])roundel(x,.691,.043);
 }else if(camaro||challenger){
  if(challenger){
   at(front,'black',0,.742,.94,.18,.35,.01);
   grillePanel(0,.745,.493,.104,.43)
  }else{
   duct(0,.688,.226,[.485,.557,.612,.681]);
   if(!low){
    stripe(front,'chrome',-.104,.104,.80,.042,.044);
    at(front,'chrome',0,.8,.047,.048,.22,.045)
   }
  }
  duct(0,.154,.401,[.647,.617,.591,.556,.516,.478]);
  stripe(front,'trim',-.964,.964,.102,.049,.048,0,-.041)
 }else if(rolls){
  at(front,'chrome',0,.588,.349,.385,.135,.022);
  at(front,'black',0,.564,.319,.337,.153,.031);
  if(!low)for(let i=-11;i<=11;i++)body.cord('chrome',.005,9,u=>front(.026*i,.233+.666*u,.045))
 }else if(truck){
  duct(0,.243,.69,[.541,.568,.573,.58,.58,.584,.592]);
  for(const y of [.435,.713])stripe(front,'chrome',-.562,.562,y,.055,.034);
  stripe(front,'trim',-.947,.947,.174,.098,.055)
 }else if(benz){
  grillePanel(0,.631,.455,.241,.545,.066,car.name.includes('AMG'));
  if(!low){
   stripe(front,'chrome',-.446,.446,.641,.029,.026);
   at(front,'black',0,.641,.11,.11*X/(belt(0)-sill),.99,.035);
   const h=roundel(0,.641,.109);
   for(const angle of [0,TAU/3,2*TAU/3])body.cord('chrome',.007,7,u=>front(.107*u*Math.sin(angle),.641+h*u*Math.cos(angle),.051))
  }
 }else if(dolphin){
  // Dark glass panel rising towards each headlamp. A narrow bright
  // surround traces its lower edge and turns up at the outer corners.
  duct(0,.122,.237,[.738,.703,.649,.596,.529,.477],'trim');
  body.grid('black',low?14:40,low?3:9,(u,v)=>front((2*u-1)*(.473+.116*v),.677+.279*v,.013));
  stripe(front,'chrome',-.478,.478,.682,.016,.024);
  stripe(front,'chrome',-.591,.591,.951,.015,.022);
  if(!low)for(const s of [-1,1]){
   body.cord('chrome',.0063,10,u=>front(s*(.474+.113*u),.68+.272*u,.026));
   body.cord('trim',.004,10,u=>front(s*(.051+.108*u),.843-.017*u,.024))
  }
 }else if(ocean){
  duct(0,.107,.194,[.779,.725,.677,.625,.571,.493],'edge');
  if(!low)for(const s of [-1,1]){
   body.cord('edge',.003,21,u=>front(s*.525*u,.899+.014*u*u,.006));
   stripe(front,'trim',s*.025,s*.124,.931,.012,.014)
  }
 }else if(tesla&&!juniper){
  const half=executive?.638:highland?.682:.588;
  duct(0,.131,highland?.18:.216,[half,half-.015,half-.045,half-.077,half-.125],'trim');
  if(executive){
   stripe(front,'black',-.482,.482,.894,.058,.014,.0,.024);
   stripe(front,'chrome',-.468,.468,.922,.012,.019,0,.027)
  }
  if(!low)for(const s of [-1,1]){
   // Short supports below the intake lip.
   for(const x of [.165,.348])body.cord('edge',.0043,6,u=>front(s*x,.146+.146*u,.029))
  }
 }else if(juniper){
  stripe(front,'black',-.962,.962,.934,.067,.017,0,-.056);
  stripe(front,'running',-.958,.958,.945,.024,.027,0,-.056);
  duct(0,.153,.248,[.562,.557,.533,.485,.448])
 }else if(porsche){
  duct(0,.187,.281,[.455,.46,.463,.457,.453]);
  for(const s of [-1,1]){
   duct(.718*s,.185,.326,[.149,.175,.182,.169,.151]);
   stripe(front,'running',.527*s,.88*s,.558,.029,.032,.048)
  }
 }else if(j01){
  // J01: broad octagonal bright surround, painted closed upper panel,
  // full-width black lower air intake. Match the manufacturer 3/4 reference.
  const contour=[[-.42,.176],[.42,.176],[.65,.301],[.658,.611],[.531,.777],[-.531,.777],[-.658,.611],[-.65,.301]];
  const oct=(u,k,d)=>{const a=u*contour.length,i=Math.floor(a)%contour.length,t=a-Math.floor(a),p=contour[i],q=contour[(i+1)%contour.length];return front(k*mix(p[0],q[0],t),.477+k*(mix(p[1],q[1],t)-.477),d)};
  body.grid('chrome',low?16:56,2,(u,v)=>oct(u,.975+v*.025,.011+.006*Math.sin(Math.PI*v)));
  body.grid('edge',low?16:56,3,(u,v)=>oct(u,.94+v*.035,.015));
  body.grid('paint',low?16:56,4,(u,v)=>oct(u,v*.94,.010));
  duct(0,.204,.23,[.437,.512,.525,.528,.529,.516],'edge');
  stripe(front,'trim',-.54,.54,.697,.061,.023);
  stripe(front,'edge',-.531,.531,.674,.017,.024);
  stripe(front,'chrome',-.105,.105,.914,.023,.01);
  at(front,'black',0,.913,.038,.033,.99,.016);
 }else if(mini){
  at(front,'chrome',0,.536,.556,.321,.61,.009,0,.081);
  at(front,'edge',0,.536,.529,.298,.61,.017,0,.081);
  if(car.ev)at(front,'paint',0,.542,.473,.256,.61,.026,0,.085);
  if(!car.ev&&!low)for(let k=-2;k<=2;k++)stripe(front,'trim',-.46,.46,.54+.082*k,.013,.028);
  stripe(front,'trim',-.468,.468,.412,.079,.034);
  stripe(front,'chrome',-.111,.111,.924,.023,.014);
  at(front,'black',0,.925,.039,.037,.99,.02)
 }else if(lowNose&&car.brand==='Lamborghini'){
  for(const s of [-1,1]){
   duct(s*.587,.165,.479,[.331,.382,.364,.298,.214,.124]);
   body.cord('paint',.018,12,u=>front(s*(.261+.478*u),.152+.462*u,.041));
  }
  duct(0,.153,.212,[.211,.191,.157]);
  stripe(front,'trim',-.966,.966,.095,.073,.059,0,-.036)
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
 }else if(grille==='split'){
  grillePanel(0,.744,.509,.128,.39,.066)
 }else if(grille==='kidney'){
  for(const s of [-1,1]){
   if(g80){
    duct(s*.188,.177,.689,[.138,.161,.167,.168,.168,.164,.158,.121],'edge')
   }else if(tallBMW){
    grillePanel(s*.206,.529,.182,.376,.438,-.055);
    if(!low)for(const y of [.261,.446,.641,.81])stripe(front,'trim',s*.057,s*.362,y,.014,.033)
   }else grillePanel(s*.213,.736,.184,.175,.55,-.046,true)
  }
 }else if(grille==='shield'&&car.brand==='Alfa Romeo')grillePanel(0,.605,.183,.309,.46,.39,true);
 else if(grille==='shield')duct(0,.302,.541,[.282,.336,.385,.421,.444,.453],'chrome');
 else if(grille==='spindle')grillePanel(0,.51,.423,.346,.36,-.21);
 else if(grille==='oval')grillePanel(0,.576,car.brand==='Bugatti'?.191:.459,car.brand==='Bugatti'?.36:.211,.91,.08,car.brand==='Bugatti');
 else if(grille==='mesh')grillePanel(0,.537,.455,.303,.39,-.06);
 else if(grille==='wide')grillePanel(0,.692,.552,.175,.42,-.124);
 else if(grille==='bar'){
  grillePanel(0,.67,.491,.201,.36);
  stripe(front,'chrome',-.475,.475,.68,.039,.037)
 }
 const fullBumper=tesla||ocean||dolphin||!!panda||lowNose||tallBMW||mini||camaro||challenger||porsche||truck||rolls||juniper;
 if(!fullBumper&&!['spindle','mesh','oval','shield'].includes(grille)){
  const w=grille==='closed'?.56:.49;
  if(!low)throat(0,.273,w,.109,.42,-.106);
  at(front,'edge',0,.273,w+.028,.123,.36,.011,0,-.106);
  at(front,'liner',0,.273,w,.109,.42,.019,0,-.106);
  if(!low)for(const y of [.208,.26,.312])stripe(front,'trim',-.932*w,.932*w,y,.009,.025)
 }
 if(charger){
  stripe(rear,'black',-.92,.92,.758,.218,.009);
  for(const y of [.686,.83])stripe(rear,'tail',-.528,.528,y,.022,.021)
 }else if(r5){
  stripe(rear,'black',-.864,.864,.772,.095,.011)
 }else if(juniper){
  stripe(rear,'black',-.953,.953,.826,.165,.015,0,-.013);
  stripe(rear,'tail',-.94,.94,.792,.027,.025,0,-.018)
 }else if(tail==='bar'&&!rs){
  const span=wrapRear?.416:.94;
  stripe(rear,'ruby',-span,span,.768,.118,.008,0,-.01);
  stripe(rear,'tail',-span,span,.793,wrapRear?.024:.034,.018,0,-.01)
 }
 for(const s of [-1,1]){
  const ind=s===-1?'left':'right';
  if(r5){
   // Squared daytime lamps in the lower bumper, with the inner corner cut.
   at(front,'black',s*.758,.327,.12,.143,.27,.012);
   if(!low){
    const loop=[[.665,.36],[.711,.434],[.851,.434],[.851,.219],[.665,.219],[.665,.36]];
    for(let i=1;i<loop.length;i++){
     const a=loop[i-1],b=loop[i];
     body.cord('running',.006,6,u=>front(s*mix(a[0],b[0],u),mix(a[1],b[1],u),.024))
    }
   }
  }else if(tesla){
   // The Model 3 Highland has an uninterrupted bumper. Legacy Y/3
   // and the SX family carry a narrow lamp above a vertical brake duct.
   if(!highland&&!juniper){
    const lower=executive&&car.name.startsWith('Model S');
    const slit=lower?[[.58,.499,.549],[.81,.303,.607],[.948,.292,.63],[.98,.379,.598]]:
     [[.676,.479,.509],[.813,.487,.547],[.94,.486,.579],[.963,.439,.573]];
    ribbon(front,s,'black',slit,.016,4);
    if(!low){
     ribbon(front,s,'head',[[.71,.504,.514],[.849,.517,.532],[.953,.537,.551]],.024);
     ribbon(front,s,'trim',[[.914,.397,.505],[.942,.294,.509],[.956,.264,.538],[.97,.412,.526]],.017,4);
     ribbon(front,s,'liner',[[.929,.424,.476],[.953,.317,.487],[.967,.424,.518]],.026,3)
    }
   }
  }else if(dolphin){
   ribbon(front,s,'black',[[.475,.508,.546],[.761,.525,.57],[.816,.478,.557],[.878,.16,.454],[.939,.125,.146]],.018,5);
   if(!low)ribbon(front,s,'chrome',[[.49,.508,.518],[.751,.525,.535],[.784,.503,.514]],.025)
  }else if(ocean){
   const outline=sealion?[[.469,.298,.315],[.817,.361,.552],[.93,.274,.556],[.992,.292,.315]]:
    [[.574,.483,.514],[.662,.383,.635],[.77,.309,.616],[.884,.269,.468],[.965,.298,.315]];
   ribbon(front,s,'trim',outline,.014,5);
   ribbon(front,s,'liner',outline.map(([x,a,b])=>[x,mix(a,b,.09),mix(a,b,.91)]),.024,4);
   if(sealion)ribbon(front,s,'edge',[[.517,.718,.726],[.783,.658,.701],[.922,.415,.645],[.995,.3,.34]],.027,3);
   else if(!low)for(let k=0;k<4;k++){
    const dx=.038*k;
    ribbon(front,s,k===0?'head':'trim',[[.609+dx,.49,.509],[.676+dx,.588-.013*k,.604-.013*k]],.032);
    ribbon(front,s,k===0?'head':'trim',[[.609+dx,.49,.509],[.775+dx,.344+.016*k,.36+.016*k]],.032)
   }
  }else if(rs||g80){
   if(rs)duct(s*.752,.183,.405,[.171,.157,.148,.136,.092],'edge');
   else duct(s*.638,.191,.318,[.205,.204,.174,.144,.083],'edge');
  }else if(!low&&!historic&&!lowNose&&!mini&&!porsche&&!truck&&!juniper&&!panda){
   const narrow=lights==='vertical';
   const rake=-.025*s;
   const width=narrow?.048:.122;
   at(front,'edge',.77*s,.317,narrow?.063:.135,.147,.48,.012,rake);
   at(front,'liner',.77*s,.317,width,.122,.46,.016,rake);
   throat(.77*s,.317,width,.122,.46,0,rake);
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
  if(panda){
   if(panda==='p80'){
    at(front,'rubber',s*.741,.79,.167,.151,.105,.010);
    at(front,'optic',s*.741,.79,.158,.137,.13,.016);
    at(front,'head',s*.741,.79,.135,.117,.18,.021);
    const xc=s*.741;
    at(front,'mirror',xc,.79,.086,.084,.88,.025);
    at(front,'head',xc,.79,.077,.075,.94,.027);
    for(let i=0;i<6;i++)stripe(front,'trim',s*(.612+.044*i),s*(.62+.044*i),.79,.215,.027);
    at(front,ind,s*.927,.79,.039,.127,.17,.027)
   }else if(panda==='p03'){
    // High squared vertical lamp housing and distinctive stacked reflector
    // sections from the Fiat 169 manual, not the later squircle projector.
    const x=.758,y=.816,w=.196,h=.177;
    at(front,'edge',s*x,y,w+.009,h+.012,.21,.010,s*.035);
    at(front,'optic',s*x,y,w,h,.23,.014,s*.035);
    at(front,'mirror',s*(x-.027),y+.052,w*.66,h*.49,.89,.018,s*.018);
    at(front,'head',s*(x-.027),y+.054,w*.57,h*.41,.91,.021,s*.018);
    at(front,'reverseLens',s*(x+.035),y-.066,w*.65,h*.31,.33,.021,s*.03);
    at(front,ind,s*(x+w*.74),y-.008,w*.13,h*.65,.22,.022,s*.025);
    if(!low)stripe(front,'chrome',s*(x-w*.72),s*(x+w*.62),y-.012,.009,.025);
   }else if(panda!=='pg'){
    const x=.748,y=.804,w=.19,h=.13;
    at(front,'edge',s*x,y,w+.011,h+.013,.41,.012,s*.02);
    at(front,'optic',s*x,y,w,h,.47,.02,s*.025);
    at(front,'head',s*(x-.027),y,w*.63,h*.72,.66,.025,s*.018);
    at(front,'mirror',s*(x-.027),y,w*.43,h*.49,.85,.029,s*.018);
    at(front,ind,s*(x+w*.74),y-.021,w*.17,h*.52,.3,.03)
   }
  }else if(juniper){
   ribbon(front,s,'optic',[[.676,.645,.669],[.757,.563,.697],[.919,.571,.722],[1,.606,.742],[1.1,.68,.698]],.016,4);
   ribbon(front,s,'head',[[.729,.645,.665],[.935,.668,.691],[1,.67,.68]],.028);
   if(!low)ribbon(front,s,'liner',[[.955,.498,.623],[.976,.23,.648],[.989,.276,.641],[.996,.45,.65]],.016,3)
  }else if(dolphin||ocean){
   const lens=dolphin?[[.476,.684,.697],[.576,.697,.947],[.796,.715,.958],[.965,.837,.978],[1,.894,.972],[1.185,.953,.968]]:
    [[.444,.814,.827],[.556,.809,.887],[.815,.817,.979],[.933,.844,.988],[1,.907,.986],[1.134,.961,.969]];
   ribbon(front,s,'black',lens,.016,4);
   if(!low){
    ribbon(front,s,'optic',lens.map(([x,a,b])=>[x,mix(a,b,.13),mix(a,b,.84)]),.022,4);
    for(const x of [.634,.781]){
     const y=dolphin?.809:.845+(x-.446)*.112;
     at(front,'mirror',s*x,y,.056,dolphin?.092:.046,.897,.028,.018*s);
     at(front,'optic',s*x,y,.046,dolphin?.078:.041,.91,.032,.018*s);
     at(front,'head',s*x,y,.024,dolphin?.048:.028,.91,.037,.008*s)
    }
   }
   ribbon(front,s,'running',dolphin?[[.496,.694,.71],[.816,.739,.754],[.942,.844,.867],[1,.925,.934]]:
     [[.483,.807,.822],[.821,.816,.831],[.942,.84,.859],[1,.905,.92]],.033);
   if(ocean)ribbon(front,s,'edge',[[.703,.733,.75],[.902,.741,.768],[.977,.865,.878]],.017);
   ribbon(front,s,ind,[[.903,.917,.943],[1,.947,.958],[1.098,.962,.964]],.029)
  }else if(highLamp){
   if(low)stripe(front,'head',s*.533,s*.862,.876,.082,.01,.033)
  }else if(lights==='round'||lights==='twin'){
   if(lights==='round'){
    if(j01){
     const x=.769,y=.796,r=.159,h=r*X/(belt(0)-sill)*1.02;
     at(front,'edge',s*x,y,r+.008,h+.011,1,.008);
     at(front,'optic',s*x,y,r,h,1,.013);
     body.cord('running',.0053,low?20:52,u=>front(s*(x+r*.86*Math.sin(u*TAU)),y+h*.86*Math.cos(u*TAU),.017));
     stripe(front,'head',s*(x-r*.61),s*(x+r*.61),y+.008,.026,.019);
     at(front,'black',s*x,y-.026,r*.365,h*.23,1,.019);
    }else if(mini&&!low){
     // The Cooper's circular lamps have a thin DRL around a dark housing,
     // not three bright stacked discs projecting above the front panel.
     const x=.748,y=.771,r=Math.min(.143,(belt(0)-sill)*.212/X),h=r*X/(belt(0)-sill);
     at(front,'edge',s*x,y,r+.009,h+.011,1,.008);
     at(front,'optic',s*x,y,r,h,1,.013);
     at(front,'mirror',s*x,y,r*.54,h*.54,1,.019);
     at(front,'black',s*x,y+.013,r*.38,h*.38,1,.021);
     at(front,'head',s*x,y+.013,r*.22,h*.22,1,.024);
     body.cord('running',.0053,40,u=>front(s*(x+r*.86*Math.sin(u*TAU)),y+h*.86*Math.cos(u*TAU),.023));
    }else lens(front,mini?.749:.732,.738,Math.min(.147,(belt(0)-sill)*.212/X),true);
   }
   else for(const x of [.633,.807])lens(front,x,.741,Math.min(.075,(belt(0)-sill)*.156/X),true);
   if(mini&&!low&&!car.ev){
    at(front,'black',s*.77,.284,.064,.082,.91,.019);
    at(front,'head',s*.77,.284,.042,.055,.91,.031)
   }
   at(front,ind,.857*s,.558,.062,.026,.54,.021)
  }else if(lights==='pop'){
   at(front,'edge',.717*s,.609,.17,.078,.31,.013);
   at(front,'head',.669*s,.612,.107,.041,.31,.022);
   at(front,ind,.822*s,.612,.039,.041,.36,.022)
  }else if(!photo&&!truck&&!rolls&&!camaro&&!challenger&&(r5||r34||era>=2000&&['slim','swept','rect'].includes(lights))){
   const block=lights==='rect',wide=grille==='wide'||grille==='split';
   const inner=wide?.565:.49;
   const outline=r5?[[.482,.789,.882],[.549,.685,.901],[.812,.675,.909],[.942,.734,.913],[1,.791,.892],[1.09,.822,.834]]:
    g80?[[.361,.775,.829],[.489,.722,.863],[.654,.74,.881],[.824,.772,.923],[1,.837,.948],[1.164,.884,.901]]:
    audi?[[.508,.815,.864],[.568,.722,.899],[.681,.72,.904],[.728,.771,.909],[.896,.778,.936],[1,.829,.949],[1.159,.873,.886]]:
    block?[[inner,.717,.854],[.588,.664,.88],[.798,.673,.904],[.928,.686,.904],[1,.735,.883],[1.101,.806,.828]]:
    lights==='swept'?[[inner,.723,.772],[.615,.637,.817],[.774,.644,.893],[.927,.745,.948],[1,.822,.962],[1.177,.872,.893]]:
    [[inner,.771,.832],[.625,.716,.866],[.765,.733,.902],[.942,.798,.943],[1,.831,.944],[1.144,.87,.883]];
   if(!low)ribbon(front,s,'edge',outline.map(([x,a,b])=>[x,a-.013,b+.013]),.01,3);
   ribbon(front,s,'optic',outline,.017,4);
   if(r34){
    lens(front,.762,.782,.068,true);
    at(front,'head',s*.605,.778,.055,.076,.26,.033);
   }else{
    const centres=g80?[.535,.729]:[.638,.795];
    for(const x of centres){
     const y=(r5?.767:block?.761:.803)+(x-.635)*.23;
     at(front,'head',s*x,y,.052,block?.047:.031,.61,.028,s*.006);
     if(!low)at(front,'mirror',s*x,y,.031,block?.032:.019,.81,.035,s*.004)
    }
    if(g80)for(const x of centres){
     const y=.753+(x-.535)*.18;
     ribbon(front,s,'running',[[x-.073,y+.046,y+.078],[x-.047,y,y+.018],[x+.038,y+.007,y+.025],[x+.076,y+.078,y+.091]],.034)
    }
    else if(audi){
     stripe(front,'running',s*.57,s*.875,.88,.014,.028,.03);
     if(!low)for(let j=0;j<5;j++){
      const x=.717+.042*j;
      ribbon(front,s,'running',[[x,.844+.008*j,.88+.008*j],[x+.023,.831+.008*j,.861+.008*j]],.032)
     }
    }else if(r5){
     ribbon(front,s,'running',[[.519,.839,.859],[.557,.853,.875],[.872,.863,.886],[.944,.797,.862]],.03)
    }else if(era>=2010){
     const top=outline.slice(1).map(([x,a,b])=>[x,b-.037,b-.019]);
     top.pop();
     ribbon(front,s,'running',top,.029)
    }
   }
   const base=block?.766:.838,tip=block?.815:.865;
   ribbon(front,s,ind,[[.903,base,base+.029],[1,tip-.008,tip+.018],[1.058,tip,tip+.012]],.026);
   if(!low&&car.brand==='Peugeot')body.cord('running',.008,9,u=>front(s*(.911-.026*u),.805-.353*u,.032))
  }else{
   const thin=lights==='slim',block=lights==='rect',vert=lights==='vertical';
   const w=vert?.078:truck?.152:block?.196:audi||grille==='wide'?.187:.232,h=vert?.203:thin?.078:block?.126:.106;
   const center=vert?.828:truck?.784:audi||grille==='wide'?.751:.716;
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
    if(audi)for(let j=0;j<6;j++){
     const x=.618+.049*j;
     body.cord('running',.005,3,u=>front(s*(x+.035*u),y+.009+.013*j-.067*u,.044))
    }
    if(vert||['Peugeot','Cadillac'].includes(car.brand))body.cord('running',.009,8,u=>front(s*(center+.82*w-.026*u),y+.033-u*.358,.032))
   }else stripe(front,'head',s*(center-w*.8),s*(center+w*.8),y-Math.abs(tilt)*.8,.047,.03,Math.abs(tilt)*1.6);
   at(front,ind,s*(center+w*.796),y+.68*Math.abs(tilt)-.015,w*.082,h*.49,.48,.041)
  }
  at(rear,'reverseLens',s*.477,.531,.063,.023,.47,.026);
  if(panda){
   const x=panda==='pg'?.849:.873,y=panda==='p80'?.706:panda==='p03'?.897:.834,w=panda==='pg'?.086:panda==='p03'?.086:.073,h=panda==='p80'?.174:panda==='p03'?.223:.139;
   at(rear,'edge',s*x,y,w+.014,h+.009,.23,.012);
   at(rear,'ruby',s*x,y,w,h,.26,.02);
   if(panda==='pg'){
    for(let j=0;j<3;j++)for(let k=0;k<2;k++)at(rear,'tail',s*(x+(k-.5)*.064),y+(j-1)*.063,.025,.025,.15,.033)
   }else{
    stripe(rear,'tail',s*(x-w*.72),s*(x+w*.72),y+h*.50,.044,.031);
    at(rear,ind,s*x,y-.032,w*.69,.04,.32,.034);
    at(rear,'reverseLens',s*x,y-h*.51,w*.63,.033,.31,.033)
   }
   if(!low&&panda==='p80')at(rear,'rubber',0,.243,.95,.18,.22,.02);
  }else if(j01){
   // Triangular, chamfered rear lights sit flush in the rear quarters.
   const triangle=[[.598,.811],[.871,.858],[.851,.538]];
   const tri=(u,v,d)=>{const a=mix(triangle[0][0],triangle[1][0],u),b=mix(triangle[0][1],triangle[1][1],u);return rear(s*mix(a,triangle[2][0],v),mix(b,triangle[2][1],v),d)};
   body.grid('edge',low?5:18,low?4:10,(u,v)=>tri(u,v,.008));
   body.grid('ruby',low?5:18,low?4:10,(u,v)=>tri(.055+.89*u,.055+.89*v,.015));
   for(const v of [.17,.39,.61])body.cord('tail',.005,14,u=>tri(.09+.79*u,v,.022));
   body.cord('running',.003,12,u=>tri(.95,u*.78+.12,.02));
  }else if(tail==='round'){
   if(r34){
    lens(rear,.584,.742,.079,false);
    lens(rear,.807,.742,.107,false)
   }else for(const x of [.611,.812])lens(rear,x,.744,.087,false);
   at(rear,ind,s*.77,.552,.091,.022,.47,.016)
  }else if(r5){
   ribbon(rear,s,'edge',[[.792,.63,.903],[.839,.382,.973],[.963,.404,.974],[1,.531,.932],[1.064,.681,.851]],.012,8);
   ribbon(rear,s,'ruby',[[.825,.584,.912],[.864,.427,.948],[.946,.443,.952],[1,.586,.909],[1.05,.706,.833]],.019,8);
   for(const y of [.505,.751,.838])stripe(rear,'tail',s*.862,s*.951,y,.049,.029,.031);
   stripe(rear,ind,s*.86,s*.952,.637,.038,.029)
  }else if(tesla){
   const paired=!highland&&!juniper;
   const arc=juniper?[[.684,.757,.837],[.936,.756,.866],[1,.795,.846],[1.132,.808,.815]]:
    [[.427,.723,.801],[.534,.684,.864],[.79,.673,.886],[.943,.692,.889],[1,.737,.876],[1.143,.801,.833],[1.266,.846,.854]];
   ribbon(rear,s,'edge',arc,.012,4);
   ribbon(rear,s,'ruby',arc.map(([x,a,b])=>[x,a+.004,b-.004]),.019,4);
   ribbon(rear,s,'tail',juniper?[[.606,.773,.801],[.976,.799,.829],[1,.809,.819]]:
    [[.469,.79,.813],[.553,.814,.838],[.88,.838,.858],[1,.816,.841],[1.112,.815,.823]],.028);
   if(!low&&!juniper){
    ribbon(rear,s,'tail',[[paired?.528:.67,.728,.745],[.869,.704,.727],[.948,.726,.76],[.969,.824,.838]],.029);
    ribbon(rear,s,ind,[[.622,.764,.783],[.84,.762,.794],[.927,.792,.801]],.031)
   }
  }else if(wrapRear){
   const inner=charger?.486:.401;
   const outline=[[inner,.696,.808],[.584,.661,.833],[.763,.652,.875],[.913,.693,.882],[1,.737,.874],[1.12,.765,.832],[1.221,.812,.823]];
   if(!low)ribbon(rear,s,'edge',outline.map(([x,a,b])=>[x,a-.012,b+.012]),.01,4);
   ribbon(rear,s,'ruby',outline,.016,4);
   ribbon(rear,s,'tail',[[inner,.777,.801],[.593,.79,.814],[.806,.831,.85],[1,.821,.847],[1.12,.796,.815],[1.187,.81,.82]],.026);
   if(!low||charger){
    const lower=g80?[[.565,.717,.735],[.771,.712,.736],[.854,.747,.78],[.924,.81,.842]]:
     [[inner,.706,.725],[.751,.689,.708],[.914,.728,.747],[1,.784,.813]];
    ribbon(rear,s,'tail',lower,.026)
   }
   ribbon(rear,s,ind,[[.61,.746,.767],[.758,.756,.775],[.842,.776,.79]],.03)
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
 if(p.lights==='pop'||car.name.includes('Juniper'))return false;
 return p.type==='super'&&!['Bugatti','Audi'].includes(car.brand)||car.brand==='Porsche'||/Model 3|Model Y|Model S|Model X/.test(car.name)||/Corvette C[678]|Alpine A110|Mazda MX-5/.test(car.key)
}
function hoodLamp17(body,car,p,s,deck){
 if(car.brand==='Tesla'&&/^Model [Y3SX]/.test(car.name)){
  // Measured frame of each lamp in plan view. A transverse slice
  // travels rearwards across the actual bonnet, from the inner notch
  // to the outboard corner. Locations are fractions of body length.
  const highland=car.name.includes('Highland'),exec=/^Model [SX]/.test(car.name);
  const rows=highland?[[.481,.009,.012],[.564,.011,.036],[.766,.022,.072],[.903,.041,.093],[.939,.084,.093]]:
    exec?[[.453,.01,.015],[.576,.011,.049],[.761,.024,.083],[.893,.048,.095],[.948,.088,.095]]:
    [[.517,.009,.011],[.558,.008,.042],[.716,.01,.079],[.823,.021,.104],[.889,.046,.112],[.917,.087,.11],[.914,.1,.102]];
  function lamp(u,v,height){
   const f=u*(rows.length-1),k=Math.min(rows.length-2,Math.floor(f)),a=rows[k],b=rows[k+1];
   // Round the changes in curvature, keeping the three coordinates
   // of the outline and lens registered on the same curved panel.
   const before=rows[Math.max(0,k-1)],after=rows[Math.min(rows.length-1,k+2)];
   const t=f-k,h=t*t*(3-2*t);
   const fit=j=>mix(a[j],b[j],h)+.5*t*(1-t)*((1-t)*(b[j]-before[j])-t*(after[j]-a[j]));
   const x=fit(0),z=mix(fit(1),fit(2),v);
   return deck(z,s*x,height)
  }
  const steps=(rows.length-1)*5;
  // Connect the bonnet cut to the inner tip rather than leaving a
  // free-standing line on the vertical face of the bumper.
  if(!exec)body.cord('edge',.0024,18,u=>deck(.007+.003*u**4,s*rows[0][0]*u,.003));
  // Stamped brightwork on the bonnet centreline and over the plenum.
  body.grid('chrome',12,3,(u,v)=>deck(.041-.005*v-.004*u*u,s*.056*u,.005));
  body.grid('chrome',8,3,(u,v)=>deck(.034-.017*u,s*(.022*(1-u)**5+.006*(1-u))*v,.005));
  body.grid('edge',steps,9,(u,v)=>lamp(u,v,.004));
  body.grid('optic',steps,9,(u,v)=>lamp(.022+.956*u,.05+.9*v,.007));
  // Reflector buckets and small projector lenses sit inside the black
  // masks. The two generations have different upper light guides.
  const facet=(mat,x,y,w,h,d)=>body.grid(mat,10,5,(u,v)=>{
   const a=2*u-1,b=2*v-1;
   return lamp(x+w*a*Math.sqrt(1-b*b*.5),y+h*b*Math.sqrt(1-a*a*.5),d+.002*(1-a*a)*(1-b*b))
  });
  for(const u of [.329,.544]){
   facet('mirror',u,.397,.101,.196,.011);
   facet('black',u,.397,.083,.162,.014);
   facet('head',u,.397,.053,.106,.017);
   facet('optic',u,.397,.04,.078,.02)
  }
  const drl=u=>lamp(.038+.832*u,.636+.183*Math.sin(u*Math.PI)-.178*u**6,.012);
  body.cord('running',highland?.005:.007,27,drl);
  if(!highland&&!exec)body.cord('running',.0048,12,u=>lamp(.118+.327*u,.183+.009*u,.013));
  body.cord(s<0?'left':'right',.0036,12,u=>lamp(.669+.196*u,.198+.205*u,.012));
  return
 }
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
