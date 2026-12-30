// Géométrie paramétrique en mètres. L'axe -Z pointe vers l'avant du véhicule.
function cabinType(c){
 const b=c.brand,n=c.name;
 if(c.film==='charger')return 'charger10';if(c.film==='skyline')return 'skyline10';
 if(c.f1)return 'formula';
 if(b==='Tesla'){
  if(/Cybertruck|Cybercab/.test(n))return 'cyber';
  if(/Model [SX]/.test(n))return 'plaid';
  if(/Juniper|Highland|Model Y L/.test(n))return 'highland';
  if(/Roadster 2008/.test(n))return 'sport';
  return 'tesla'
 }
 if(b==='BYD')return /Dolphin|Seagull|Atto 1/.test(n)?'dolphin':/Atto|Yuan/.test(n)?'atto':'ocean';
 if(b==='Fiat'&&pandaGeneration19(c))return 'panda19';
 if(b==='MINI')return /Classic/.test(n)?'retro':'mini';
 if(/2CV|Coccinelle|500 C|Panda$|F40|F50|Testarossa|Countach|Miura|Saxo|205 |R32|R34|E30|E46|GT40|Manta|4L$|Escort|Stratos|911 Carrera 73|MGB|250 GTO|EB110|131 Abarth|Civic Type R EK|22B/.test(n))return 'retro';
 if(b==='Porsche')return 'stuttgart';
 if(b==='BMW')return 'curved';
 if(b==='Mercedes-Benz')return 'luxury';
 if(['Ferrari','Lamborghini','McLaren','Pagani','Bugatti','Koenigsegg','Rimac'].includes(b))return 'super';
 if(c.shape==='T')return 'truck';
 if(c.ev)return 'digital';
 if(c.shape==='R'||c.rank>=3)return 'sport';
 if(['Y','U','W'].includes(c.shape))return 'touring';
 return 'road'
}
const cockpitTitles={panda19:'Habitacle Panda de la génération',charger10:'Muscle car cinéma',skyline10:'R34 cinéma · volant à droite',formula:'Monoplace',cyber:'Volant rectangulaire',plaid:'Double affichage',highland:'Bandeau lumineux',tesla:'Écran central',dolphin:'Dolphin',atto:'Aérateurs sportifs',ocean:'Ocean',mini:'Écran circulaire',retro:'Cadrans classiques',stuttgart:'Cinq cadrans',curved:'Dalle panoramique',luxury:'Console verticale',super:'Supercar',truck:'Tout-terrain',digital:'Numérique',sport:'Sport',touring:'Grand tourisme',road:'Route'};
function bodyStyle(c){
 const type=cabinType(c),mini=c.brand==='MINI',dolphin=type==='dolphin',sport=c.shape==='R',truck=c.shape==='T',sedan=c.shape==='S',tesla=c.brand==='Tesla',suv='UY'.includes(c.shape);
 const aero=tesla&&!truck&&!sport,compact='MC'.includes(c.shape);
 const fastback=aero||sedan||sport,classic=type==='retro';
 const size=c.size.slice();let axles=[.176,.819];
 if(c.brand==='Tesla'&&/^Model Y/.test(c.name)&&type==='tesla'){size.splice(0,3,4.751,1.921,1.624);axles=[.875/4.751,1-.986/4.751]}
 if(dolphin&&/^Dolphin (2023|Design|Comfort|Active)/.test(c.name)){size.splice(0,3,4.29,1.77,1.57);axles=[.83/4.29,1-.76/4.29]}
 if(mini&&c.shape==='M'){axles=[.184,.834]}
 if(sport)axles=[.202,.798];
 return {c,type,mini,dolphin,sport,truck,sedan,tesla,suv,aero,compact,fastback,classic,size,axles}
}
function quadMesh(parent,geo,mat,x=0,y=0,z=0){
 const o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o
}
function gridSkin(parent,mat,n,m,f){
 const points=[],indices=[],uv=[];
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  const u=i/n,v=j/m;
  points.push(...f(u,v));uv.push(u,v);
  const a=i*(m+1)+j,b=a+m+1;if(i<n&&j<m)indices.push(a,b,a+1,b,b+1,a+1)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 return quadMesh(parent,g,mat)
}
function pathTube(parent,mat,points,r=.006,n=16,sides=6,closed=false){
 const v=points.map(a=>new V(...a));
 const line=points.length===2?new T.LineCurve3(v[0],v[1]):new T.CatmullRomCurve3(v,closed);
 return quadMesh(parent,new T.TubeGeometry(line,n,r,sides,closed),mat)
}
function smoothRect(w,h,r=.02){
 r=Math.min(w/2,h/2,r);const a=w/2,b=h/2,p=new T.Shape();
 p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.quadraticCurveTo(a,-b,a,-b+r);p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b);
 p.lineTo(-a+r,b);p.quadraticCurveTo(-a,b,-a,b-r);p.lineTo(-a,-b+r);p.quadraticCurveTo(-a,-b,-a+r,-b);return p
}
function molded(parent,mat,x,y,z,w,h,d,r=.02,bevel=.004){
 const f=clamp(bevel,0,Math.min(w,h,d)*.33);
 const g=new T.ExtrudeGeometry(smoothRect(w-2*f,h-2*f,r),{depth:d-2*f,bevelThickness:f,bevelSize:f,bevelSegments:3,curveSegments:6,bevelEnabled:f>0});
 g.translate(0,0,-d*.5+f);return quadMesh(parent,g,mat,x,y,z)
}
const coat=(c,spec=0x32353b,sh=33)=>new T.MeshPhongMaterial({color:c,specular:spec,shininess:sh,side:T.DoubleSide});
const solid=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide});
function surface(c,glass=false){
 if(typeof photo06!=='undefined'&&photo06.ready){
  // Physically-based color/clearcoat, reflections from measured panoramic light.
  return new T.MeshPhysicalMaterial({color:c,side:T.DoubleSide,
   metalness:glass?.08:.48,roughness:glass?.095:.21,clearcoat:glass?.63:1,
   clearcoatRoughness:glass?.085:.11,envMapIntensity:glass?.66:1.04,
   ior:glass?1.50:1.47,reflectivity:glass?.72:.5})
 }

 const m=coat(c,glass?0x40505a:0x47464b,glass?118:87);
 m.customProgramCacheKey=()=>glass?'crystal02':'clearcoat02';
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 r = inverseTransformDirection(reflect(-normalize(vViewPosition), normal),viewMatrix);
   vec3 N = inverseTransformDirection(normal,viewMatrix);
   float F=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
   float sky=smoothstep(-.12,.28,r.y);
   float stripe=1.-smoothstep(.0,.034,abs(r.y-.15+.044*sin(r.x*6.)));
   float streak=1.-smoothstep(.022,.048,abs(r.x*.94+r.z*.35-.55));
   float ceiling=(1.-smoothstep(.028,.073,abs(r.x+.47*r.z+.18)))*smoothstep(.25,.55,r.y);
   float windows=step(.02,sin(14.*r.x+4.*r.z))*.07*smoothstep(-.02,.12,r.y)*(1.-smoothstep(.2,.35,r.y));
   float band=(1.-smoothstep(.007,.039,abs(r.y-.43+.12*r.x+.09*r.z)))*.21;
   float strip=(1.-smoothstep(.001,.013,abs(r.y+.04-.045*r.x)))*.14;
   vec3 env=mix(vec3(.015,.021,.032),vec3(.27,.355,.49),sky)+vec3(.95,.97,1.)*(band+strip);
   env+=vec3(.35,.39,.45)*(stripe*.48+windows)+vec3(.87,.9,.98)*(ceiling+streak*sky*.55);
   ${glass?'outgoingLight=outgoingLight*.17+env*(.19+F*.58)+vec3(.003,.011,.018);':'outgoingLight=outgoingLight*(.42+.27*sky+.14*N.y)+env*(.084+F*.36)+vec3(.15)*ceiling;'}
   #include <opaque_fragment>`)
 };return m
}
function polyCurve(samples){
 const p=samples;return x=>{
  const u=clamp(x,0,1)*(p.length-1),k=Math.min(Math.floor(u),p.length-2),t=u-k,b=p[k],c=p[k+1],a=p[Math.max(0,k-1)],d=p[Math.min(p.length-1,k+2)];
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
 }
}
function detailedWheel(root,pr,side,f,r,axle,w){
 const hub=new T.Group(),spin=new T.Group(),steel=new Batch(),rim=new Batch();
 const half=(pr.sport?.278:pr.compact?.205:.241)*.5;
 const x=side*(w-half-.016),m=half*side;
 hub.position.set(x,r,axle);hub.add(spin);root.add(hub);
 const tire=new T.MeshStandardMaterial({color:0x242526,roughness:.93,metalness:0,envMapIntensity:.22}),polish=new T.MeshStandardMaterial({color:0xb8bec4,roughness:.29,metalness:.8,envMapIntensity:.7});
 const tireGeo=new T.LatheGeometry([[.64,-.91],[.78,-1],[.94,-.98],[.99,-.84],[1,-.68],[1,.68],[.99,.84],[.94,.98],[.78,1],[.64,.91]].map(([rad,y])=>new T.Vector2(rad*r,y*half)),48);
 quadMesh(spin,tireGeo,tire).rotation.z=A;
 // Circumferential tire tread channels and small diagonal sipes rotate with the rim.
 if(pr.tesla&&pr.type==='tesla'){
  const grooves=new Batch();
  for(const x of [-.062,-.023,.024,.062]){
   const ring=quadMesh(spin,new T.TorusGeometry(r*.998,.0019,5,72),new T.MeshStandardMaterial({color:0x141618,roughness:1}),x,0,0);ring.rotation.y=A
   for(let j=0;j<52;j++){
    const a=TAU*j/52,rr=r*.999;
    grooves.rod([x-.012,Math.cos(a)*rr,Math.sin(a)*rr],[x+.013,Math.cos(a+.024)*rr,Math.sin(a+.024)*rr],.0016,0x141518,4)
   }
  }
  grooves.mesh(spin);
 }
 const torus=(prad,rad,z,c)=>{const o=quadMesh(spin,new T.TorusGeometry(r*prad,rad,6,56),c,side*z,0,0);o.rotation.y=A};
 torus(.945,.0033,half*.964,tire);torus(.794,.0035,half,tire);torus(.721,.008,half*.994,polish);
 steel.rod([-half,0,0],[side*(half-.05),0,0],.711*r,0x11161d,44);
 steel.rod([0,0,0],[side*(half-.039),0,0],.57*r,0x6b707a,40);
 steel.rod([0,0,0],[side*(half-.034),0,0],.32*r,0x2a3035,24);
 steel.box(side*(half-.024),0,r*.454,.027,r*.523,r*.173,pr.c.rank>=2?0xc92821:0x373d46);
 const spokeCount=pr.c.film==='charger'?5:pr.c.film==='skyline'?6:pr.mini?6:pr.tesla?10:pr.dolphin?5:5+pr.c.id%4;
 const silver=pr.sport||pr.c.rank>=3?0x49505d:0xc2c9d4;
 for(let j=0;j<spokeCount;j++){
  const a=j*TAU/spokeCount;
  const point=(t,offset,depth)=>[side*(half+depth),Math.sin(a+offset)*t*r,Math.cos(a+offset)*t*r];
  for(const s of [-1,1]){
   const k=s*.047;
   rim.quad(point(.133,k-.14,-.011),point(.368,k-.017,.003),point(.718,k*1.72+.017,-.005),point(.693,k*1.72+.094,-.006),silver);
   rim.rod(point(.174,k,-.011),point(.713,k*1.62+.086,-.005),.015,0x353942,6,.008);
  }
  if(pr.dolphin||pr.mini||pr.c.rank<2)rim.quad(point(.231,-.027,-.004),point(.55,-.043,.003),point(.71,.026,-.004),point(.68,.216,-.008),0x6d7682)
 }
 for(let i=0;i<5;i++){
  const a=TAU*i/5;rim.rod([m,.13*r*Math.cos(a),.13*r*Math.sin(a)],[m+side*.012,.13*r*Math.cos(a),.13*r*Math.sin(a)],.009,alloy,6)
 }
 rim.rod([0,0,0],[m,0,0],r*.186,0x363a42,18);rim.rod([m,0,0],[m+side*.008,0,0],r*.094,0x111821,18);
 steel.mesh(hub);rim.mesh(spin);if((pr.tesla&&/^Model Y/.test(pr.c.name)||pr.dolphin))tireSide09(spin,side,half,r,pr.c.brand);return {hub,spin,f}
}
function detailedCar(car,paint){
 const pr=bodyStyle(car),{mini,dolphin,sport,truck,sedan,tesla,suv,aero,compact,fastback,classic,size:[L,W,H],axles}=pr;
 const w=W/2,root=new T.Group(),parts=new Batch(),wheels=[],style=(car.id%11)/10;
 const r=(dolphin?.321:mini?.317:truck?.413:suv?.366:sport?.342:.335);
 const Y23=tesla&&pr.type==='tesla'&&/^Model Y/.test(car.name);
 const shell=surface(paint),glassMat=surface(Y23?0x18202a:0x132331,true),rubber=coat(0x10141b,0x11141b,16),trimMat=coat(0x242930),chrome=coat(0xbbc5d0,0xffffff,110),joint=coat(0x151822);
 const lamp=solid(0xe4f6ff),brakes=solid(0xd81021),rev=solid(0x363440),indicators=[solid(0x462317),solid(0x462317)];
 const baseY=truck?.222:sport?.108:.153;
 const shoulder=polyCurve(mini?[.518,.627,.64,.641,.644,.649,.658,.652,.592]:dolphin?[.48,.574,.619,.636,.656,.686,.718,.72,.663]:aero?(Y23?[.405,.520,.597,.618,.637,.663,.715,.718,.622]:[.474,.587,.629,.63,.643,.668,.708,.713,.595]):truck?[.619,.659,.67,.67,.68,.682,.68,.68,.65]:sport?[.424,.561,.65,.66,.68,.713,.755,.71,.623]:[.522,.633,.652,.638,.644,.659,.682,.678,.619]);
 const widthAt=polyCurve(truck?[.94,.994,1,.998,.992,.999,1,.991,.95]:Y23?[.86,.975,1,.962,.954,.971,1,.98,.897]:dolphin?[.865,.97,1,.978,.968,.974,1,.979,.897]:[.82,.978,1,.974,.964,.974,1,.988,.845]);
 const centers=axles.map(x=>(x-.5)*L);
 const arch=z=>{let dist=Math.min(...centers.map(c=>Math.abs(c-z))),rt=r+.034;
   if(dist>rt+.025)return baseY;
   return dist<rt?r+Math.sqrt(rt*rt-dist*dist):mix(r,baseY,(dist-rt)/.025)
 };
 const edge=(u,k)=>Math.pow(Math.abs(k),3.95)*(.232*Math.pow(1-u,13)-.19*Math.pow(u,13));
 const lid=(u,v)=>{
  const t=Math.abs(v),y=H*shoulder(u);
  return [v*w*.937*widthAt(u),y+(.039+.013*Math.cos(4*u))*(1-t*t)+Math.pow(t,6)*.008,(u-.5)*L+edge(u,v)]
 };
 const body=(u,v,s)=>{
  const z=(u-.5)*L,base=arch(z),y=H*shoulder(u)+.008;
  const q=Math.max(base,y-v*(y-baseY)),a=Math.min(1,(y-q)/(y-baseY));
  const f=.937+.064*(1-Math.exp(-a*20))-.046*a*a+.011*Math.sin(a*7.2)-.024*Math.exp(-((a-.717)**2)/.021);
  return [s*w*widthAt(u)*f,q,z+edge(u,s)]
 };
 const end=(back,x,t)=>{
  const u=back?1:0,b=lid(u,x),q=body(u,t,1),y=mix(b[1],q[1],Math.min(1,2.2*t));
  const round=(.103*Math.sin(t*3.28)+.021*Math.sin(t*11)+.038*Math.exp(-((t-.531)**2)/.021))*(back?1:-1);
  return [x*q[0]*(1+.023*Math.sin(t*10)*(1-x*x)),y,(u-.5)*L+edge(u,x)+round*(1-Math.pow(Math.abs(x),3))]
 };
 const onEnd=(back,k,t,extra=.007)=>{const p=end(back,k,t);p[2]+=extra*(back?1:-1);return p};
 const grille=(mat,back,a,b,c,d,delta=.01)=>gridSkin(root,mat,25,5,(u,v)=>onEnd(back,mix(a,b,u)*(1-v*.077),mix(c,d,v),delta));
 gridSkin(root,shell,74,32,(i,j)=>lid(i,2*j-1));
 for(const back of [0,1])gridSkin(root,shell,40,16,(a,b)=>end(back,2*a-1,b));
 for(const s of [-1,1]){
  const side=s<0?0:1;
  gridSkin(root,shell,185,20,(u,v)=>body(u,v,s));
  const skirt=(a,b)=>[s*w*(.963+b*.019),baseY+.066*b,mix(centers[0]+r+.043,centers[1]-r-.043,a)];
  gridSkin(root,suv||dolphin||truck?trimMat:shell,14,3,skirt);
  pathTube(root,trimMat,[skirt(0,0),skirt(.5,0),skirt(1,0)],.017);
  for(const [j,z] of centers.entries()){
   const sweep=(v,t)=>{
    const a=TAU*(.5*v),x=(r+.033+.035*t)*Math.cos(a),y=r+(r+.033+.035*t)*Math.sin(a);
    const u=(z+x)/L+.5;
    return [s*(w*.997*widthAt(u)+.006*(1-t)),y,z+x]
   };
   gridSkin(root,suv||dolphin||truck?trimMat:shell,36,3,sweep);
   gridSkin(root,rubber,36,3,(u,v)=>{const q=sweep(u,0);q[0]-=s*v*.19;return q});
   const ao=quadMesh(root,new T.CircleGeometry(r+.055,48),rubber,s*(w-.189),r,z);ao.rotation.y=A;
   wheels.push(detailedWheel(root,pr,s,j?1:-1,r,z,w))
  }
  for(const [u,skew,stop] of [[.285,.004,.95],[.537,.02,.97],[.786,-.059,.35]]){
   if((sport||mini&&car.shape==='M')&&u===.537)continue;
   const path=[];for(let i=0;i<=18;i++){const t=stop*i/18,pt=body(u+t*skew,t,s);pt[0]+=s*.0038;path.push(pt)}
   pathTube(root,joint,path,.0031,20,4)
  }
  for(const u of sport?[.687]:mini&&car.shape==='M'?[.627]:[.488,.724]){
   const [x,y,z]=body(u,.17,s);
   if(Y23){
    const handle=molded(root,rubber,x+s*.006,y,z,.137,.024,.009,.006,.0016);handle.rotation.y=s*A;
    const seam=molded(root,joint,x+s*.010,y,z+.035,.047,.021,.004,.004,.001);seam.rotation.y=s*A
   }else parts.box(x+s*.005,y,z,.014,.028,.16,tesla?black:alloy)
  }
  const lampSide=indicators[side];
  if(mini||car.brand==='Porsche'||classic){
   const [x,y,z]=onEnd(0,s*.66,.201,-.024);
   const p=new T.Group();p.position.set(x,y,z);p.rotation.y=-s*.237;p.rotation.x=.283;root.add(p);
   const rad=mini?.143:.136;
   quadMesh(p,new T.CylinderGeometry(rad,rad,.094,36),trimMat).rotation.x=A;
   quadMesh(p,new T.TorusGeometry(rad*.99,.013,8,42),chrome,0,0,-.049);
   quadMesh(p,new T.TorusGeometry(rad*.826,.011,8,42),lamp,0,0,-.061);
   quadMesh(p,new T.SphereGeometry(rad*.497,16,14),glassMat,0,0,-.055).scale.z=.35;
   pathTube(p,lampSide,[[-.073,-.044,-.083],[0,-.061,-.099],[.073,-.044,-.083]],.009)
  }else{
   const slant=tesla?.102:dolphin?.069:.072;
   const head=(u,t)=>{
    const l=clamp(1.0-(u-.54)**2*3.29,.065,1);
    const p=onEnd(0,s*(.437+.55*u),.188+slant*(1-u)-.083*u+.097*l*(2*t-1),.006);
    p[1]+=.003*u;return p
   };
   gridSkin(root,glassMat,26,6,head);
   const line=(t,offset)=>Array.from({length:11},(_,i)=>{const u=(i+.13)/10.25,p=head(u,t);p[2]-=offset;return p});
   pathTube(root,chrome,line(.07,.003),.005);pathTube(root,lamp,line(.85,.005),.0077);
   pathTube(root,lampSide,line(.205,.005).slice(5),.006);
   for(let j=0;j<3;j++){
    const p=head(.342+j*.163,.50);p[2]-=.009;
    const lens=quadMesh(root,new T.SphereGeometry(.019,12,8),lamp,...p);lens.scale.set(1.19,.66,.56)
   }
  }
  if(Y23||dolphin){
   // Swept headlamp housing wraps onto front quarter rather than floating on the front plane.
   const wingLamp=(u,v)=>{const a=body(mix(.008,Y23?.135:.108,u),.025+.117*v*(1-u*.85),s);
    a[0]+=s*.0065;a[1]+=.006*Math.sin(Math.PI*u);return a};
   gridSkin(root,glassMat,24,7,wingLamp);
   const upper=Array.from({length:19},(_,i)=>{const a=wingLamp(i/18,.13);a[0]+=s*.007;return a});
   pathTube(root,lamp,upper,.0062,25,6);
  }
  const trail=(mat,y,outer,inner,thick,offset)=>pathTube(root,mat,Array.from({length:12},(_,i)=>onEnd(1,s*mix(inner,outer,i/11),y-.053*(i/11)**3,offset)),thick);
  if(mini){
   const p=onEnd(1,.72*s,.301,.021);molded(root,rubber,...p,.223,.275,.051,.056);
   molded(root,brakes,p[0],p[1],p[2]+.03,.168,.224,.029,.045)
  }else{
   gridSkin(root,rubber,28,6,(u,v)=>onEnd(1,s*mix(.285,.995,u),.154+.153*v-.064*u**3,.009));
   trail(brakes,.189,.981,.308,.019,.016);
   trail(lampSide,.25,.96,.611,.013,.017);trail(rev,.25,.582,.366,.009,.017);
   if(dolphin||pr.type==='highland'||/Taycan|911/.test(car.name))trail(brakes,.191,.414,0,.013,.018)
  }
  if(Y23||dolphin){
   // Model-specific corner lamp assemblies follow the rear quarter and retain live braking.
   const corner=(u,v)=>{const a=body(mix(.929,1,u),.13+.10*v-.055*u,s);a[0]+=s*.0062;return a};
   gridSkin(root,rubber,18,6,corner);
   const stripe=Array.from({length:13},(_,i)=>{const a=corner(i/12,.23+.24*Math.sin(i/12*Math.PI*.5));a[0]+=s*.004;return a});
   pathTube(root,brakes,stripe,Y23?.008:.010,20,7);
   const line2=Array.from({length:9},(_,i)=>{const a=corner(.37+.62*i/8,.77);a[0]+=s*.005;return a});
   pathTube(root,rev,line2,.0038,14,6);
   // Continuous side sill with modest highlight and the wheel arch trim.
   const sill=Array.from({length:26},(_,j)=>{const a=body(.29+.47*j/25,.79,s);a[0]+=s*.003;return a});
   pathTube(root,Y23?trimMat:rubber,sill,.005,26,6);
  }
  const outline=(u,t)=>onEnd(0,s*(.659+.218*u-.05*t),.559+.25*t+.047*u,.007);
  gridSkin(root,trimMat,10,5,outline);
  const lip=(u,t)=>onEnd(0,s*(.591+.371*u),.86+.069*t-.054*u,.006);
  gridSkin(root,rubber,15,2,lip);
  pathTube(root,lamp,[outline(.08,.58),outline(.4,.55),outline(.89,.51)].map(p=>[p[0],p[1],p[2]-.01]),.008);
  pathTube(root,joint,Array.from({length:16},(_,i)=>{const a=lid(.013+i*.014,s*(.657+i*.006));a[1]+=.002;return a}),.003,22,4);
  if(dolphin){
   pathTube(root,trimMat,[[-.01*s+s*w*.935,.203,-L*.161],[s*w*.954,.227,0],[s*w*.967,.285,L*.18]],.044);
   gridSkin(root,trimMat,15,4,(a,b)=>{let pt=body(.3+.405*a,.716+b*.23,s);pt[0]+=s*.013;return pt})
  }
  const start=[s*.855*w,H*.62,-.202*L],tip=[s*(w+.067),H*.706,-.173*L];
  pathTube(root,rubber,[start,tip],.034,4);
  const housing=quadMesh(root,new T.SphereGeometry(.12,24,14),shell,...tip);
  housing.scale.set(1.074,.527,.708);housing.rotation.y=-s*.23;
  const mirror=quadMesh(root,new T.SphereGeometry(.109,24,14),glassMat,tip[0],tip[1],tip[2]+.047);mirror.scale.set(.93,.50,.341);
  const a=[tip[0],tip[1],tip[2]-.083],b=[tip[0]+s*.103,tip[1],tip[2]-.052];
  pathTube(root,lampSide,[a,b],.006,2)
 }
 grille(trimMat,0,-.675,.675,Y23?.82:.701,.925);
 grille(rubber,0,-.988,.988,.919,1,.012);
 for(const side of [-1,1]) {
  const lip=Array.from({length:18},(_,i)=>onEnd(0,side*(.06+i*.052),.69-.07*i/17,.006));
  pathTube(root,shell,lip,.008,24,7);
 }
 grille(trimMat,1,-.971,.971,.829,.999,.032);
 if(tesla||dolphin||mini){
   const b=onEnd(0,0,dolphin?.294:.232,.009),emblem=sheet(320,125),g=emblem.ctx;
   g.fillStyle='#dedfe2';g.font='bold 72px Arial';g.textAlign='center';if(Y23){
    g.beginPath();g.moveTo(117,31);g.quadraticCurveTo(160,13,203,31);g.lineTo(198,45);g.quadraticCurveTo(160,29,122,45);g.closePath();g.fill();
    g.beginPath();g.moveTo(142,48);g.lineTo(178,48);g.lineTo(160,108);g.closePath();g.fill()
   }else g.fillText(car.brand.toUpperCase(),160,89,293);
   panel(root,...b,mini?.127:.158,.058,emblem.texture).rotation.y=Math.PI
 }
 for(let i=0;i<(Y23?2:4);i++)grille(rubber,0,-.649,.649,(Y23?.845:.748)+i*.042,(Y23?.856:.759)+i*.042,.014);
 if(dolphin||pr.type==='highland'||pr.type==='cyber'){
  grille(rubber,0,-.58,.58,.128,.26,.016);grille(lamp,0,-.47,.47,.132,.149,.024)
 }else if(!tesla&&!car.ev){
  grille(trimMat,0,-.461,.461,.249,.623,.014);
  for(let i=0;i<6;i++)grille(i===0?chrome:rubber,0,-.449,.449,.258+i*.066,.271+i*.066,.019)
 }
 grille(rubber,1,-.765,.765,.832,.986,.012);
 for(const back of [0,1]){
  const b=onEnd(back,0,back?.548:.633,.018);
  const s=sheet(512,108);s.ctx.fillStyle='#0a1119';s.ctx.fillRect(0,0,512,108);s.ctx.fillStyle='#dce2e5';s.ctx.font='italic bold 52px Arial';s.ctx.textAlign='center';s.ctx.fillText('NICO  CIRCUIT',256,73);
  const plate=panel(root,...b,.43,.092,s.texture);plate.rotation.y=back?0:Math.PI;
 }
 const [a,b,d]=onEnd(1,0,.309,.035),logo=sheet(512,80);logo.ctx.font='bold 54px Arial';logo.ctx.textAlign='center';logo.ctx.fillStyle='#edf1f8';logo.ctx.fillText(Y23?'T':car.brand.toUpperCase().split('').join(' '),256,59,Y23?100:508);
 panel(root,a,b,d,Y23?.175:.55,Y23?.057:.084,logo.texture);
 if(Y23){const p=onEnd(1,.73,.57,.018),art=sheet(320,82);art.ctx.fillStyle='#c9d0d5';art.ctx.font='600 55px Arial';art.ctx.textAlign='center';art.ctx.fillText('DUAL MOTOR',160,59,314);panel(root,...p,.22,.036,art.texture)}
 const zGlass=truck?[.309,.373,.677,.701]:mini?[.306,.407,.824,.923]:aero?(Y23?[.227,.438,.657,.929]:[.226,.415,.616,.91]):dolphin?[.198,.38,.76,.929]:sport?[.251,.471,.61,.848]:sedan?[.267,.445,.655,.848]:[.25,.408,.771,.918];
 const [p0,p1,p2,p3]=zGlass;
 const archProfile=polyCurve(Y23?[0,.34,.65,.87,.985,1,.982,.90,.72,.43,0]:aero?[0,.313,.597,.836,.968,1,.982,.865,.649,.377,0]:dolphin?[0,.58,.89,.98,1,1,.995,.98,.92,.79,0]:sport?[0,.344,.623,.839,.95,1,.912,.78,.563,.313,0]:[0,.585,.914,.992,1,1,.995,.972,.923,.743,0]);
 const roofValue=u=>{
  const f=clamp((u-p0)/(p3-p0),0,1),a=(p1-p0)/(p3-p0),b=(p2-p0)/(p3-p0);
  return Math.max(.001,archProfile(fastback?f:f<a?.26*f/a:f>b?.74+.26*(f-b)/(1-b):.26+.48*(f-a)/(b-a)))
 };
 const canopy=(u,v)=>{
  const t=roofValue(u),q=lid(u,v),dx=(Y23?.83:dolphin?.872:mini?.97:truck?.934:.862)*w;
  const x=mix(q[0],v*dx,t),z=q[2]+(.005+Math.cos(u*Math.PI)*.076)*(v*v-1);
  return [x,mix(q[1]-.016,H-(Y23?.115:dolphin?.073:.039)*v*v,t),z]
 };
 const rooftop=mini||dolphin?rubber:tesla||sport?glassMat:shell;
 for(const [a,b,m] of [[p0,p1,glassMat],[p1,p2,rooftop],[p2,p3,glassMat]])gridSkin(root,m,24,24,(u,v)=>canopy(mix(a,b,u),v*2-1));
 for(const s of [-1,1]){
  const face=(u,v)=>{
   const top=canopy(u,s),bottom=lid(u,s),t=roofValue(u);
   return [mix(bottom[0],top[0],v)+s*t*.012*Math.sin(v*Math.PI),mix(bottom[1]-.022,top[1]+.002,v),mix(bottom[2],top[2],v)]
  };
  gridSkin(root,glassMat,64,5,(u,v)=>face(mix(p0,p3,u),v));
  const seal=(a,b,where,mat,r)=>pathTube(root,mat,Array.from({length:26},(_,j)=>face(mix(a,b,j/25),where)),r,42);
  seal(p0,p3,0,rubber,.015);seal(p0,p3,1,rubber,.025);
  seal(p0,p1,1,mini||dolphin?rubber:shell,.026);seal(p1,p2,1,mini||dolphin?rubber:shell,.029);seal(p2,p3,1,mini||dolphin?rubber:shell,.04);
  if(!sport)gridSkin(root,rubber,6,5,(u,v)=>{const o=face((mini&&car.shape==='M'?.656:.517)+.032*u+.014*v,v);o[0]+=s*.006;return o});
  const ci=fastback?.769:mini?.836:.768;
  if(!truck)gridSkin(root,dolphin||mini?rubber:shell,12,6,(u,v)=>{const o=face(mix(ci+.045*(1-v),p3,u),v);o[0]+=s*.007;return o});
  if(aero||mini||dolphin){
   const outline=Array.from({length:20},(_,i)=>{const a=body(.253+i*.028,.087+.016*Math.sin(i/4),s);a[0]+=s*.002;return a});
   pathTube(root,shell,outline,.006,24,7)
  }
  if(dolphin||classic)seal(p0,p3,.04,chrome,.006);
  if(dolphin)seal(p0,p3,.07,shell,.012);
  if(aero)seal(.552,.811,.012,rubber,.009)
 }
 if(Y23||dolphin){
  for(const u of [.163,.958]){pathTube(root,joint,Array.from({length:28},(_,j)=>{const p=lid(u,j/13.5-1);p[1]+=.003;return p}),.0028,32,5)}
 }
 for(const i of [p0,p1,p2,p3])pathTube(root,rubber,Array.from({length:20},(_,j)=>canopy(i,j/9.5-1)),.009,30);
 parts.mesh(root);shadow(root,W*1.04,L);
 root.userData.damageBodies07=root.children.filter(o=>o.isMesh&&o.material===shell&&o.geometry?.attributes.position);
 root.userData.update=(steer,v,h,brake,ctrl)=>{
  for(const k of wheels){if(k.f===-1)k.hub.rotation.y=-steer*.363;k.spin.rotation.x-=v*h/r}
  brakes.color.set(brake>.05?0xff3d33:ctrl?.lamp?0xea171b:0x9e0713);
  rev.color.set(ctrl?.gear==='R'?white:0x505664);lamp.color.set(ctrl?.lamp===2?white:ctrl?.lamp===1?0xc3ebff:0x98b1c6);
  indicators.forEach((m,i)=>m.color.set(ctrl?.pulse&&(ctrl.ind===2||ctrl.ind===2*i-1)?0xff9a15:0x44291d))
 };
 return root
}
