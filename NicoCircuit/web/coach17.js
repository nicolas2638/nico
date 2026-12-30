// Proportions of the daylight opening. Values are fractions of body length
// (windshield foot, roof tangent, rear roof tangent, backlight foot),
// followed by cowl, deck, roof width and edge curvature.
const sections17={
 mini:[.233,.327,.806,.923,.594,.625,.842,.17],
 hatch:[.201,.378,.762,.956,.598,.665,.799,.26],
 sedan:[.265,.429,.681,.852,.605,.650,.788,.245],
 fastback:[.224,.418,.606,.924,.597,.618,.769,.365],
 wagon:[.244,.412,.803,.958,.583,.637,.817,.22],
 suv:[.233,.392,.752,.944,.594,.649,.802,.232],
 box:[.251,.328,.894,.979,.595,.612,.873,.1],
 van:[.138,.274,.879,.978,.555,.585,.855,.137],
 truck:[.028,.138,.427,.477,.532,.56,.873,.115],
 pickup:[.248,.352,.595,.629,.596,.627,.834,.137],
 coupe:[.298,.469,.655,.835,.629,.677,.746,.223],
 muscle:[.321,.437,.652,.803,.615,.69,.796,.169],
 gt:[.324,.492,.628,.876,.624,.665,.757,.276],
 super:[.196,.409,.572,.791,.641,.687,.681,.318],
 roadster:[.309,.466,.595,.716,.612,.64,.749,.26],
 cyber:[.142,.458,.46,.88,.563,.692,.781,.145]
};
function bodyProfile17(car,p){
 return shape18(car,p).section
}
// A mostly planar slope, rounded only at the glazing/roof transition.
// The old polynomial was already >.65 at half run: a pinched, balloon-like
// windshield. Vary the transition radius without inflating the entire pane.
function glassRise18(t,round){
 const u=clamp(t,0,1),blend=clamp(.10+round*.17,.11,.21);
 const slope=1/(1-blend*.5),edge=1-blend;
 if(u<=edge)return u*slope;
 const x=(u-edge)/blend;
 return edge*slope+slope*blend*(x-x*x*.5)
}
function archEnvelope18(z,axle,radius,arch){
 const d=Math.abs(z-axle);
 return d<arch?radius+Math.sqrt(arch*arch-d*d):0
}
function bodyContour18(car,p,round){
 const box=['box','van','pickup'].includes(p.type),road=['super','gt','roadster','coupe','muscle'].includes(p.type);
 const vintage=p.era<1990;
 // Corner radius independent of canopy curvature; classics have sharp
 // belt creases with radiused bumpers, not wholly rectangular body blocks.
 return {corner:clamp(box?.078:vintage?.13:road?.14+round*.36:.16+round*.34,.075,.36),
  shoulder:box?.014:road?.021:.012,roofArc:box?.014:vintage?.022:.032,
  crownDrop:box?.013:vintage?.025:road?.028:.038};
}

function buildFleet17(car,paint,low=false){
 const p=profile17(car),root=new T.Group(),m=finishes17(paint,car,p,low),body=new Panels17();
 root.name=car.key;
 if(photoReference19(car))root.userData.photoRef19=photoReference19(car).src;
 if(p.type==="truck"||p.type==="cyber")return truck17(root,body,car,p,m,low);
 if(car.f1)return formula17(root,body,car,p,m,low);
 const {type,l:L,h:H,era}=p,X=p.w/2,R=p.wheel;
 const design=shape18(car,p);
 const [foot,crown,bend,back,scuttle,boot,roofWidth,round]=design.section;
 const old=era<1990,pickup=type==='pickup';
 const photo=design.photo,j01=photo===photoProfiles19.miniJ01,panda=pandaGeneration19(car);
 const electric=electric22(car,p),reference=electric||photo||contour22(car,p);
 if(reference)root.userData.elevation22=true;
 const mini=car.brand==='MINI',porsche=car.brand==='Porsche', bugatti=car.brand==='Bugatti';
 const sport=['super','gt','roadster','coupe','muscle'].includes(type),supercar=type==='super';
 const square=['box','van','pickup'].includes(type),raised=square||type==='suv';
 const soft=type==='roadster',sill=panda==='p80'?.123:panda==='p03'||panda==='p12'?.145:panda?.176:raised?.202:sport?.113:.148;
 const a=p.front,b=a+p.wb,arch=R+(raised?.061:sport?.031:.039);
 const contour=bodyContour18(car,p,round);
 const cf=panda==='p80'?.041:panda==='p03'?.073:panda==='pg'?.080:panda?.117:contour.corner;
 const aerodynamicTesla=car.brand==='Tesla'&&/^Model [Y3SX]/.test(car.name);
 const noseDrop=design.noseDrop??(supercar?.234:porsche&&sport?.186:aerodynamicTesla?.19:sport&&!old?.143:square?.047:.121);
 const frontH=Math.max(.435,H*(scuttle-noseDrop));
 const rearH=H*(boot+(sport?.011:.015));
 const bump=u=>Math.exp(-u*u);
 const sat=t=>clamp(t,0,1),smooth=t=>sat(t)**2*(3-2*sat(t));
 const shoulders=t=>bump((t*L-a)/(arch*1.41))+bump((t*L-b)/(arch*1.5));
 const archWidth=design.archTrim??(raised||mini?.046:.022);
 const belt=t=>{
  const middle=H*mix(scuttle,boot,smooth((t-foot)/(back-foot)));
  const flow=mix(mix(frontH,middle,1-(1-sat(t/foot))**2),rearH,smooth((t-back)/(1-back)));
  // Clearance follows the actual circular opening, including both returns.
  // Never inflate an entire fender to satisfy the height at a single point.
  const sculpt=(reference?H*photoCurve19(reference.belt,t):flow)+contour.shoulder*shoulders(t)-.009*bump((t-.53)/.155);
  const z=t*L,clearance=raised?.035:.021,outerArch=arch+archWidth;
  const required=Math.max(archEnvelope18(z,a,R,outerArch),archEnvelope18(z,b,R,outerArch));
  const peak=required?required+clearance:0;
  const blend=Math.max(0,.063-Math.abs(peak-sculpt));
  return Math.max(sculpt,peak)+blend*blend/.252
 };
 const noseTaper=design.taper??(square?.032:cf*.34);
 const tailTaper=design.rearTaper??(square?.021:cf*.215);
 const taper=t=>1-noseTaper*bump(t/.103)-tailTaper*bump((1-t)/.094);
 const depth=u=>Math.min((panda==='p80'?.024:panda==='p03'?.057:panda==='pg'?.045:panda?.089:.167)+cf*.65,(Math.min(a,L-b)-arch*.84)*.508)*(u*u*.49+u**8*.51);
 const frontReturn=Math.min(design.corner??(.125+round*.62),(a-arch*.87)*.492);
 const rearReturn=Math.min(design.rearCorner??(.105+round*.42),(L-b-arch*.87)*.492);
 const stepZ=t=>smooth(1-t*L/(a-arch*.88))-smooth(1-(1-t)*L/(L-b-arch*.88));
 const waist=(t,k)=>{
  const blister=shoulders(t);
  // The shoulder, door concavity and lower return each vary along
  // the flank. Keep the two fenders full and pull the door skin in.
  const door=smooth((t*L-a)/(.43*p.wb))*smooth((b-t*L)/(.43*p.wb));
  const shoulder=.802+.069*smooth((t-.18)*1.46);
  const relief=door*((sport?.027:.016)*bump((k-.4-.074*t)/.266)
   +.009*bump((k-.194-.07*t)/.061)-.006*bump((k-shoulder)/.067));
  const x=1-(j01?.026:sport?.037:.02)*(1-blister)-.054*(1-k)**4-.045*k**8-.009*bump((k-.36)/.197)+.004*bump((k-shoulder)/.071)-relief;
  return X*taper(t)*x
 };
 function station(t,u,k,extrude=0){
  const lean=supercar?.104:porsche&&sport?.087:.043;
  const lip=(1-k)**6*(panda?.018:.031)+(panda?.009:.017)*bump((k-.4)/.144)+(panda==='p80'?.009:panda==='pg'?.019:lean)*k**10+(j01&&t<.5?.24*k**2.5:panda&&t<.5?(panda==='p80'?.013:panda==='p03'?.057:panda==='pg'?.027:.081)*k**3:0);
  const corner=photo?depth(u):(t<.5?frontReturn:rearReturn)*(.361*u*u+.272*u**6+.367*u**14);
  const undercut=photo?0:(t<.5?.036:.095)*(1-k)**4;
  return [u*waist(t,k),mix(sill,belt(t),k),(t-.5)*L+stepZ(t)*(corner+lip+undercut-extrude)]
 }
 function flank(t,s,k,out=0){const pt=station(t,s,k);pt[0]+=s*out;return pt}
 function deck(t,u,dy=0){
  const pt=station(t,u,1);
  const relief=panda==='p80'?(.006*(1-u*u)+.007*(1-u**12)):panda==='pg'?(.011*(1-u*u)+.010*(1-u**12)):panda==='p03'?(.014*(1-u*u)+.017*(1-u**12)):.021*(1-u*u)+(.013+cf*.057)*(1-u**12);
  const shoulder=(.010+(sport?.025:.014)*shoulders(t))*bump((Math.abs(u)-.79)/.164);
  const dent=(supercar||porsche)?.062*bump((t-.151)/.143)*(1-u*u):0;
  // Roll the hood and deck down to the shared end section so that neither
  // has an open edge above the bumper. The shoulder itself stays raised.
  const roll=Math.sqrt(1-(1-sat(Math.min(t,1-t)*L/.132))**2);
  pt[1]+=roll*(relief+shoulder*(1-u**12)-dent)+dy;

  return pt
 }
 function yz(t,s,y,dx=0){return flank(t,s,(y-sill)/(belt(t)-sill),dx)}
 const span=low?9:30;
 // Crowd the samples against both rolled edges.
 const deckT=t=>t*.28+.72*(1-Math.cos(t*Math.PI))*.5;
 body.grid('paint',low?26:104,low?12:48,(t,u)=>deck(deckT(t),u*2-1));
 // Follow the bumper returns so the floor never sticks through a curved nose.
 body.grid('liner',low?4:10,low?4:12,(t,u)=>{
  const pt=station(t,(u-.5)*1.78,0);
  pt[1]+=.008;pt[2]+=.012*(1-2*t);
  return pt
 });
 for(const s of [-1,1]){
  // Each arch is cut into the side skin. The inner return has a dark
  // wheelhouse, a vertical stop at both ends, and a rolled outer edge.
  const skin=(n,row)=>{
   body.grid('paint',n,low?4:20,(u,v)=>{
    const [t,y]=row(u);return yz(t,s,mix(y,belt(t),v))
   })
  };
  const lower=(z0,z1)=>{
   const n=low?4:Math.max(9,Math.ceil((z1-z0)*17));
   skin(n,u=>[mix(z0,z1,u)/L,sill]);
   body.grid(raised||mini?'rubber':'trim',n,3,(u,v)=>{
    const t=mix(z0,z1,u)/L;
    return yz(t,s,sill+v*(raised?.084:.034),.011+.012*Math.sin(v*Math.PI))
   })
  };
  lower(0,a-arch);lower(a+arch,b-arch);lower(b+arch,L);
  for(const z of [a,b]){
   function cut(u,extra=0){
    const phi=(1-u)*Math.PI;
    return [(z+(arch+extra)*Math.cos(phi))/L,R+(arch+extra)*Math.sin(phi)]
   }
   skin(span,u=>cut(u));
   const liner=(u,v)=>{
    const [t,y]=cut(u);return yz(t,s,y,.004-v*.36)
   };
   body.grid('liner',span,1,liner);
   body.grid('liner',span,1,(u,v)=>{const [t,y]=cut(u);return yz(t,s,mix(sill,y,v),-.35)});
   for(const end of [0,1])body.grid('liner',1,1,(u,v)=>yz(cut(end)[0],s,mix(sill,R,v),.002-u*.36));
   if(!low){
    const width=archWidth;
    body.grid(raised||mini?'rubber':'paint',span,5,(u,v)=>{
     const [t,y]=cut(u,v*width);
     return yz(t,s,y,.003+.011*Math.sin(Math.PI*(v*.8+.17)))
    });
    for(const dir of [-1,1])body.grid(raised||mini?'rubber':'paint',3,4,(u,v)=>yz((z+dir*(arch+v*width))/L,s,mix(sill,R,u),.003+.011*Math.sin(Math.PI*(v*.8+.17))));
    if(raised||mini)body.cord('edge',.004,span,u=>{const [t,y]=cut(u,.009);return yz(t,s,y,.014)})
   }
  }
  if(!low){
   // Rocker return, cut lines on bonnet and boot, flank accent.
   body.cord('edge',panda?.0016:.0021,32,u=>deck(mix(.022,foot+.042,u),s*(.635+.135*u),.001));
   body.cord('edge',.0021,20,u=>deck(mix(back-.033,.994,u),s*(.702-.058*u),.002));
   body.grid(raised||mini?'rubber':'paint',24,6,(u,v)=>{
    const t=mix(a+arch,b-arch,u)/L;return flank(t,s,v*.159,.006+.035*(1-v)**3)
   });
   if(panda){
    // Wide protective rub strips: original Panda's lower corrugated
    // black panels, and the 169/319 bumper-side mouldings.
    const lo=(a+arch+.014)/L,hi=(b-arch-.014)/L;
    body.grid('rubber',30,5,(u,v)=>flank(mix(lo,hi,u),s,panda==='p80'?.03+.39*v:panda==='pg'||panda==='p26'?.055+.205*v:panda==='p03'?.34+.083*v:.30+.095*v,.008+.005*Math.sin(v*Math.PI)));
    if(panda==='p80')for(let j=0;j<5;j++)body.cord('edge',.003,30,u=>flank(mix(lo,hi,u),s,.047+j*.052,.015));
    if(panda==='pg'||panda==='p26')for(const ax of [a,b])body.cord('rubber',.014,32,u=>yz((ax+(arch+.031)*Math.cos(u*Math.PI))/L,s,R+(arch+.031)*Math.sin(u*Math.PI),.012));
   }else if(old||square)body.cord('trim',.009,35,u=>flank(mix(.02,.98,u),s,.771,.009));
   if(type==='muscle'||supercar){
    body.grid('trim',24,3,(u,v)=>flank(mix(a+arch,b-arch,u)/L,s,.029*v,.018+.041*(1-v)));
    body.cord('edge',.003,28,u=>deck(mix(.016,foot-.01,u),s*(.237+.206*u),.003))
   }
   // The crease rolls into both arches over the rocker cover.
   body.cord(raised?'rubber':'paint',.006,36,u=>flank(mix((a+arch+.014)/L,(b-arch-.014)/L,u),s,.186+.081*u**4,.004));
   for(const t of [(a-arch-.063)/L,(b+arch+.063)/L])if(t>.012&&t<.989){
    body.cord('edge',.0021,18,u=>flank(t+(t<.5?-1:1)*Math.min(.068,t<.5?t:1-t)*u,s,.748+.046*u,.002))
   }
   if(bugatti){
    body.cord('chrome',.016,32,u=>flank((b-.814+.382*Math.sin(Math.PI*u))/L,s,.546+.436*Math.cos(Math.PI*u),.023),8)
   }
   if(supercar){
    const point=(u,v)=>flank((b-arch-.052-u*.33*(1-.46*v))/L,s,.165+.408*v*(1-u*.77)+u*.011,.009+.019*(1-u));
    body.grid('black',9,8,point);
    for(const y of [.22,.51,.79])body.cord('trim',.006,10,u=>point(u,y));
    body.cord('paint',.016,10,u=>point(.01,u));body.cord('trim',.008,10,u=>point(u,1))
   }
  }
 }
 // Canopy loft: sloping end panes meet a curved roof. The top rail and
 // lower glass seal share actual skin coordinates with the window patches.
 const zGlass=(t,u)=>t+((panda==='p80'?.047:panda==='pg'?.071:.15)*bump((t-foot)/.121)-(panda==='p80'?.034:panda==='pg'?.062:.115)*bump((t-back)/.133))*u*u/L;
 const bow=design.glassBow??(square?.012:.021);
 const rounded=(u,curve,base)=>photo?glassRise18(u,base):paneRise21(u,curve);
 function rise(t){
  if(t<crown)return rounded(sat((t-foot)/(crown-foot)),design.frontRise??.391,round*.92);
  if(t>bend)return rounded(sat((back-t)/(back-bend)),design.rearRise??.427,round*1.4);
  return 1
 }
 function rail(t,u){
  const z=zGlass(t,u),rising=rise(t),across=u*(.931+(roofWidth-.931)*rising);
  const line=deck(z,across);
  // Evaluate the crown over a physical distance. Normalizing by the short
  // flat part of a fastback roof gave it a second apex over the B-pillar.
  const crownOffset=(t-(crown+bend)*.5)*L;
  const sag=contour.crownDrop*crownOffset**2/(crownOffset**2+.41);
  const roofArc=panda==='p80'?.011:panda==='pg'?.017:contour.roofArc,roofLip=panda==='p80'?.004:panda==='pg'?.006:.010;
  const top=H-(sag+roofArc*u*u+roofLip*u**8);
  const shape=reference?Math.max(line[1]-.01,H*photoCurve19(reference.top,t)-roofArc*u*u-roofLip*u**8):null;
  const loft=mix(line[1]-.01,top,rising);
  const height=reference?mix(loft,shape,smooth(Math.min(t-foot,back-t)*L/.37)):loft;
  return [u*mix(.913*X*taper(z),roofWidth*X,rising),height,(z-.5)*L]
 }
 function windowSide(t,s,v,dx=0){
  const top=rail(t,s),z=zGlass(t,s),base=deck(z,s*.927,-.018);
  const x=mix(.922*X*taper(z),Math.abs(top[0]),v)+bow*Math.sin(Math.PI*v)*rise(t);
  return [s*(x+dx),mix(base[1],top[1],v),top[2]]
 }
 function pane(t,u,dy=0){
  const top=rail(t,u);top[1]+=dy;return top
 }
 const frontGlass=foot+(crown-foot)*.885,rearGlass=bend+(back-bend)*.118;
 const allGlass=car.brand==='Tesla'||/Ioniq|Z9 GT|Air Sapphire/.test(car.name);
 const cap=(lo,hi,mat,steps)=>{
  body.grid(mat,low?4:steps,low?8:28,(u,v)=>pane(mix(lo,hi,u),v*2-1))
 };
 cap(foot,frontGlass,'glass',12);
 if(!soft){
  cap(frontGlass,rearGlass,allGlass?'black':car.brand==='MINI'?'roof17':'paint',21);
  cap(rearGlass,back,pickup?'tint17':'glass',12)
 }
 m.roof17=j01?new T.MeshStandardMaterial({color:0xe9e9e3,roughness:.27,metalness:.18,side:T.DoubleSide}):m.black;m.tint17=m.glass;
 const base17=(u,v)=>{
  const z=mix(foot+.004,back-.006,u),k=(v*2-1)*.906;
  return deck(zGlass(z,k),k,.003)
 };
 body.grid('liner',low?5:42,low?6:23,base17);
 const rearPillar=design.rearPillar??(j01?.083:porsche&&sport?.149:supercar?.129:type==='muscle'?.111:square?.03:sport?.072:.058);
 const cutFront=foot+(electric?.017:.028);
 const cutBack=electric?Math.min(back-.049,electric.lightEnd+.001):back-rearPillar;
 const post=electric&&p.doors===4?clamp(.536,cutFront+.12,cutBack-.15):mix(cutFront,cutBack,p.doors===4?.49:mini?.535:.62);
 // The rear quarter window narrows into the pillar. Its lower edge
 // reaches farther back than the roof seal on fastbacks and coupes.
 const rake=photo||square?0:Math.min(rearPillar*.718,sport||type==='fastback'?.092:.046);
 const edgeFront=v=>cutFront+(photo?0:.006*v*v);
 // The oval quarter-light turns into the C-pillar around a point
 // above the sill. The weatherstrip follows the same curved seam.
 const edgeRear=v=>electric?cutBack+.012-.046*(1-v)**3-.018*v**5:
  cutBack+rake*(.81-v-.32*v**5);
 for(const s of [-1,1]){
  const side=(lo,hi,material)=>body.grid(material,low?6:30,low?3:9,(u,v)=>windowSide(mix(lo(v),hi(v),u),s,v));
  if(!soft){
   side(()=>foot,edgeFront,mini?'black':'paint');
   side(edgeFront,edgeRear,'glass');
   side(edgeRear,()=>back,mini?'black':'paint')
  }
  if(!low){
   if(!soft){
    const tSeal=u=>windowSide(mix(foot,back,u),s,.046,.006);
    body.cord(old?'chrome':'trim',.012,44,tSeal);
    const upper=u=>windowSide(mix(foot,back,u),s,.986,.006);
    body.cord(allGlass||mini?'black':'paint',panda==='p80'?.011:panda?.017:.024,64,upper,8);
    body.cord(old||mini?'chrome':'trim',.005,48,u=>windowSide(mix(edgeFront(.931),edgeRear(.931),u),s,.931,.019));
    body.cord('edge',.009,64,u=>windowSide(mix(edgeFront(.914),edgeRear(.914),u),s,.914,.009));
    for(const edge of [edgeFront,edgeRear])body.cord('edge',.008,14,u=>windowSide(edge(u),s,u,.009));
    const pillars=supercar?[]:[post];
    if(electric) pillars.push(mix(post,cutBack,.716));
    else if((['wagon','suv','box','van'].includes(type)&&rearPillar<.09)||panda&&panda!=='p80')pillars.push(mix(post,cutBack,.68));
    for(const t of pillars)body.grid(old?'trim':'edge',4,7,(u,v)=>windowSide(t+(u-.5)*(electric&&t!==post?.027:panda==='p80'?.048:panda?.071:.084)/L+(v-.5)*(electric&&t!==post?-.026:.012),s,v,.007));
    if(['wagon','suv','box'].includes(type)&&!allGlass&&panda!=='p80'&&rearPillar<.09&&bow>.005){
     body.cord('trim',.016,24,u=>pane(mix(crown,bend,u),s*.883,.045));
     for(const t of [crown,bend])body.rod('black',.028,pane(t,s*.883,.045),pane(t,s*.883,-.01))
    }
   }else{
    body.cord('paint',.031,18,u=>pane(mix(foot,frontGlass,u),s,.005),8);
    const seatZ=mix(crown,bend,.58);
    body.cord('chrome',.022,16,u=>[s*X*.472+.175*Math.cos(u*Math.PI),belt(seatZ)+.142+.17*Math.sin(u*Math.PI),L*(seatZ-.5)+.164],7)
   }
   // The door cuts stop on the rim of the wheel opening.
   const last=Math.min(cutBack-(electric?.043:.009),(b-.055)/L),first=Math.max(cutFront,(a+.061)/L);
   const lines=p.doors===4?[first,post,last]:[first,Math.min(last,post+.013)];
   lines.forEach((start,idx)=>{
    const end=clamp(start,(a+arch+.018)/L,(b-arch-.016)/L);
    const curve=u=>mix(start,end,smooth(u*1.6));
    const stop=u=>{
     const t=curve(u),y=mix(windowSide(start,s,0)[1],sill+.081,u);
     const z=t*L,d=Math.min(Math.abs(a-z),Math.abs(b-z));
     const p0=yz(t,s,Math.min(y,belt(t)),.002);
     if(d<arch&&y<R+Math.sqrt(arch**2-d**2))return yz(t,s,R+Math.sqrt(arch**2-d**2),.004);
     if(y>belt(t))return [mix(p0[0],windowSide(start,s,0)[0],sat((y-belt(t))/(windowSide(start,s,0)[1]-belt(t)))),y,p0[2]];
     return p0
    };
    body.cord('edge',panda?.002:.0024,26,stop);
    if(idx){
     const t=start-.041;
     if(electric){
      // A recessed pull is flush with the door and follows its shoulder.
      const narrow=/Model [3Y]/.test(car.name);
      const path=(u,v,out)=>flank(t+(u-.5)*.174/L,s,
       .893+.01*u+(v-.5)*(.022+(narrow?.016*u**3:.003)),out);
      body.grid('edge',8,3,(u,v)=>path(u,v,.004));
      body.grid(p.era<=2019?'chrome':'trim',8,3,(u,v)=>path(.045+.91*u,.12+.76*v,.006))
     }else{
      const handlePt=flank(t,s,.879,.009);
      body.volume('edge',handlePt,[.011,.019,.084],.66);
      body.volume(panda==='p80'||panda==='p03'?'rubber':old?'chrome':car.ev?'trim':'paint',[handlePt[0]+s*.012,handlePt[1]+.003,handlePt[2]],[.015,.014,panda==='p80'?.056:.078],panda==='p80'?.23:.5)
     }
    }
   });
   if(aerodynamicTesla){
    const camera=Math.min((a+arch+.002)/L,first-.023);
    body.grid(p.era<2020?'chrome':'trim',8,4,(u,v)=>flank(camera+(u-.5)*.142/L,s,.84+.024*u+(v-.5)*(.047-.034*u),.005));
    body.volume('optic',flank(camera+.006,s,.856,.011),[.012,.013,.018],.87,0,10)
   }
   const mirrorT=foot+(electric?.054:.069),rootPt=windowSide(mirrorT,s,.092);
   const stalk=[s*(X+(panda==='p80'?.031:.044)),rootPt[1]+(panda==='p80'?.044:.067),rootPt[2]-.028];
   body.rod('edge',panda==='p80'?.014:.021,rootPt,stalk,10);
   body.volume('black',stalk,panda==='p80'?[.084,.044,.036]:[.125,.058,.081],panda==='p80'?.26:.62);
   body.volume(panda==='p80'||panda==='p03'?'rubber':old?'chrome':sport?'black':'paint',[stalk[0],stalk[1]+.018,stalk[2]-.011],panda==='p80'?[.085,.037,.034]:[.126,.05,.077],panda==='p80'?.27:.66);
   body.volume('mirror',[stalk[0],stalk[1]+.003,stalk[2]+(panda==='p80'?.034:.066)],panda==='p80'?[.071,.032,.006]:[.105,.043,.012],panda==='p80'?.22:.57)
  }
 }
 if(!low){
  for(const t of [frontGlass,...soft?[]:[rearGlass]])body.cord(soft?'paint':'edge',soft?.022:.006,28,u=>pane(t,2*u-1,.003));
  for(const t of [foot,...soft?[]:[back]])body.cord('black',.008,28,u=>pane(mix(t,t===foot?crown:bend,.038),2*u-1,.006));
  for(const s of [-1,1]){
   body.cord('edge',.006,16,u=>pane(mix(foot,crown,.081+u*.049),s*.5+(u-.5)*.77,.008));
   const t=mix(crown,bend,soft?.61:.405),y=belt(t)+.114,z=(t-.5)*L;
   body.volume('upholstery',[s*.44*X,y,z],panda==='p80'?[.205,.139,.043]:[.237,.172,.078],.56,.18);
   body.volume('upholstery',[s*.44*X,Math.min(H-.141,y+(panda==='p80'?.159:.205)),z+.025],panda==='p80'?[.103,.051,.041]:[.136,.09,.069],.55,.18)
  }
  if(pickup){
   body.grid('liner',12,12,(u,v)=>deck(mix(back+.014,.96,u),(v*2-1)*.845,.012));
   for(const s of [-1,1])body.cord('edge',.028,20,u=>deck(mix(back,.979,u),s*.86,.019))
  }
  if(lampsOnHood17(car,p)){
   for(const s of [-1,1])hoodLamp17(body,car,p,s,deck)
  }
  if(p.wing){
   const t=back>.91?bend+.036:.918,baseY=back>.91?H-.014:belt(t)+.07;
   const height=baseY+(supercar?.186:back>.91?.036:.137);
   for(const s of [-1,1])body.rod('trim',.022,[s*.53*X,baseY-.049,L*(t-.5)],[s*.53*X,height,(t-.475)*L]);
   body.volume('black',[0,height,(t-.475)*L],[.91*X,.026,.097],.41,-.09,24);
   for(const s of [-1,1])body.volume('trim',[s*.907*X,height,(t-.475)*L],[.008,.044,.114],.46,-.085)
  }
 }
 const badge=fronts17(body,car,p,station,belt,sill,low);
 if(badge){
  const mount=quadMesh(root,new T.PlaneGeometry(.505,.111),badge.plate,...badge.rear);
  mount.name='coach17_plate'
 }
 return finishCar17(root,body,car,p,m,low)
}
