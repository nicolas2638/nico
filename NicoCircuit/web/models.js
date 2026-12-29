const V=THREE.Vector3,T=THREE,A=TAU/4,white=0xf5f8ff,black=0x10131a,trim=0x242937,alloy=0xc6d3e2,glass=0x132339,light=0xe4fdff,red=0xff2039;
const colorCache=new Map();
function rgb(c){if(!colorCache.has(c))colorCache.set(c,new T.Color(c));return colorCache.get(c)}
const baseBox=new T.BoxGeometry(1,1,1),cylinders=new Map();
class Batch{
 constructor(){this.xyz=[];this.colors=[]}
 tri(a,b,c,col){
  this.xyz.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
  const m=rgb(col);for(let i=0;i<3;i++)this.colors.push(m.r,m.g,m.b)
 }
 quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
 add(geom,pos,size,rot,col){
  const m=new T.Matrix4().compose(pos,rot,size),p=geom.attributes.position,arr=[],v=new V();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);arr.push([v.x,v.y,v.z])}
  const index=geom.index.array;for(let i=0;i<index.length;i+=3)this.tri(arr[index[i]],arr[index[i+1]],arr[index[i+2]],col);
 }
 box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
  this.add(baseBox,new V(x,y,z),new V(w,h,d),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),c)
 }
 rod(a,b,r,c,segments=8,r2=r){
  const u=new V(...a),v=new V(...b),dir=v.clone().sub(u);
  const key=segments+':'+(r2/r).toFixed(3);
  if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(r2/r,1,1,segments));
  this.add(cylinders.get(key),u.lerp(v,.5),new V(r,dir.length(),r),new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()),c)
 }
 mesh(parent,style='solid'){
  if(!this.xyz.length)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
  g.computeVertexNormals();
  if(style==='paint'||style==='glass'){
   const groups=new Map(),normal=g.attributes.normal,original=normal.clone(),pos=g.attributes.position;
   for(let j=0;j<pos.count;j++){
    const k=[pos.getX(j),pos.getY(j),pos.getZ(j)].map(v=>Math.round(v*10000)).join('/');
    if(!groups.has(k))groups.set(k,[]);groups.get(k).push(j)
   }
   const v=new V(),a=new V(),d=new V();
   for(const set of groups.values())for(const j of set){
    a.fromBufferAttribute(original,j);v.set(0,0,0);
    for(const k of set){d.fromBufferAttribute(original,k);if(d.dot(a)>.53)v.add(d)}
    v.normalize();normal.setXYZ(j,v.x,v.y,v.z)
   }
  }
  const params={vertexColors:true,side:T.DoubleSide};
  let m=style==='paint'||style==='glass'?new T.MeshPhongMaterial({...params,shininess:style==='glass'?100:44,specular:0x9caec4}):style==='flat'?new T.MeshBasicMaterial(params):new T.MeshLambertMaterial(params);
  if(style==='paint'||style==='glass'){
   m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 reflectV = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float fres=pow(1.0-abs(dot(normalize(vViewPosition),normal)),2.0);
     float above=smoothstep(-0.02,0.07,reflectV.y);
     float band=1.0-smoothstep(0.0,0.075,abs(reflectV.y-0.21));
     float strip=step(.971,cos(5.0*reflectV.x+1.4*reflectV.z))*smoothstep(.2,.6,reflectV.y);
     outgoingLight*=0.58+0.45*above;
     outgoingLight+=(0.087+0.24*fres)*above*vec3(.39,.55,.72)+band*.18+strip*.30+fres*.1;
     #include <opaque_fragment>`)
   }
  }
  if(style==='scenery'){
   m.customProgramCacheKey=()=> 'nico-scenery05';
   m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vNicoPos;').replace('#include <begin_vertex>','#include <begin_vertex>\nvNicoPos=position;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
     varying vec3 vNicoPos;
     float nHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
     float nSmooth(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(nHash(i),nHash(i+vec3(1,0,0)),f.x),mix(nHash(i+vec3(0,1,0)),nHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(nHash(i+vec3(0,0,1)),nHash(i+vec3(1,0,1)),f.x),mix(nHash(i+vec3(0,1,1)),nHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
    `).replace('#include <color_fragment>',`#include <color_fragment>
     float broad=nSmooth(vNicoPos*.19)*.6+nSmooth(vNicoPos*1.8)*.4;
     float fine=nSmooth(vNicoPos*15.);
     float fade=1.-smoothstep(45.,160.,length(vViewPosition));
     diffuseColor.rgb*=.78+.34*broad+.10*(fine-.5)*fade;
    `)
   }
  }
  const mesh=new T.Mesh(g,m);parent.add(mesh);return mesh
 }
}
function dispose(root){
 root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const k of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap','bumpMap'])if(o.material[k])o.material[k].dispose();o.material.dispose()}});
 if(root.background?.isTexture)root.background.dispose();
 root.removeFromParent()
}
function sheet(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d'),texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 return {c,ctx,texture}
}
function panel(parent,x,y,z,w,h,texture){
 const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false}));
 p.position.set(x,y,z);parent.add(p);return p
}
function shadow(parent,w,l){
 const {ctx,texture}=sheet(128,128);let g=ctx.createRadialGradient(64,64,5,64,64,64);g.addColorStop(0,'rgba(2,7,13,0.99)');g.addColorStop(.59,'rgba(2,7,13,.83)');g.addColorStop(1,'rgba(2,7,13,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 panel(parent,0,.026,0,w*1.72,l*1.52,texture).rotation.x=-A
}
function hero17(car){return car.mesh11==='charger'||car.mesh11==='skyline'}
function buildCar(car,paint,cheap=false,original=false){
 // Each on-track opponent has a lighter version of its own body, with
 // the same proportions and moving wheels. Preserve the earlier fallback.
 if(typeof buildFleet17==='function'&&typeof profile17==='function'){
  if(cheap)return buildFleet17(car,paint,true);
  if(hero17(car)){
   const hero=buildHero17(car,paint);if(hero)return hero
  }
  if(!car.dolphin15&&!car.plaid16&&(original||(!car.mesh11&&!car.sourceBase12)))return buildFleet17(car,paint)
 }
 if(car.plaid16&&!cheap){const detail=buildPlaid16(car,paint);if(detail)return detail}
 if(car.dolphin15&&!cheap){const detail=buildDolphin15(car,paint);if(detail)return detail}
 if(car.mesh11&&!cheap){const detail=importCar11(car,paint);if(detail)return detail}
 if(car.film&&!cheap)return filmCar10(car,paint);
 if(!cheap&&!car.f1&&!car.name.includes('Cybertruck'))return detailedCar(car,paint)
 const root=new T.Group(),body=new Batch(),win=new Batch(),parts=new Batch(),lit=new Batch(),rear=new Batch(),wheels=[];
 const [L,W,H]=car.size,z=L/2,x=W/2,h=H,kind=car.shape,tesla=car.brand==='Tesla',byd=car.brand==='BYD',mini=car.brand==='MINI',cyber=car.name.includes('Cybertruck'),sport=kind==='R',truck=kind==='T',tall='CWUMTY'.includes(kind);
 const radius=car.f1?.36:Math.min(.425,h*.129+.164+(sport?.026:0)),axle=L*(sport?.326:truck?.334:.329);
 const many=cheap?10:28;
 shadow(root,W,L);
 function wheel(side,f){
  const set=new T.Group(),spin=new T.Group(),tyre=new Batch(),rim=new Batch();
  const width=car.f1?f<0?.32:.41:sport?.285:.239,mid=width*.5,r=radius,s=side;
  set.position.set(s*(x-mid+(car.f1?0:.029)),r,axle*f);set.add(spin);root.add(set);
  tyre.rod([-mid,0,0],[mid,0,0],r,0x10121a,many);
  const ring=(a,b,rad,col)=>tyre.rod([s*a,0,0],[s*b,0,0],rad,col,many);
  ring(mid,mid+.011,r*.92,0x222531);ring(mid+.012,mid+.018,r*.79,car.f1?paint:alloy);ring(mid+.019,mid+.021,r*.72,black);
  if(!cheap){
   ring(mid+.022,mid+.023,r*.57,0x636b7a);
   tyre.box(s*(mid+.03),0,.41*r,.025,.75*r,.053,0xff3f1a);
   const spokes=mini?8:tesla?10:(car.id%4)+5;
   for(let j=0;j<spokes;j++){
    const ang=j*TAU/spokes;
    rim.box(s*(mid+.046),Math.sin(ang)*r*.39,Math.cos(ang)*r*.39,.024,r*.149,r*.73,j%2?0x535f70:alloy,0,-ang-.13)
   }
   rim.rod([s*(mid+.056),0,0],[s*(mid+.063),0,0],r*.186,0x141b29,14);
   rim.rod([s*(mid+.063),0,0],[s*(mid+.069),0,0],r*.09,alloy,12);
   rim.mesh(spin)
  }else ring(mid+.023,mid+.031,r*.46,0x586579);
  tyre.mesh(set);wheels.push({set,spin,f})
 }
 for(const s of [-1,1])for(const f of [-1,1])wheel(s,f);
 if(car.f1){
  body.box(0,.35,-.12,.52,.45,3.8,paint);body.box(0,.38,.45,1.52,.47,1.68,paint);
  parts.box(0,.153,.12,1.66,.08,3.4,black);
  for(const s of [-1,1]){
   body.rod([s*.51,.42,-.45],[s*.38,.41,1.66],.31,paint,10,.17);
   for(const f of [-1,1])for(const o of [-1,1])parts.rod([s*.76,.37,f*axle],[0,.44+.117*o,f*axle+.28*o],.034,trim,6);
   parts.box(s*.903,.24,-z+.23,.065,.37,.45,trim);body.box(s*.54,.76,z-.24,.066,.58,.48,paint);
   parts.box(s*.45,.67,-.5,.18,.08,.105,trim);parts.rod([s*.49,.67,-.49],[s*.29,.44,-.48],.025,black)
  }
  body.rod([0,.45,-1.22],[0,.26,-z+.03],.276,paint,10,.11);
  body.rod([0,.77,.45],[0,.54,1.84],.27,paint,10,.13);
  body.box(0,.966,.52,.33,.23,.5,paint);
  parts.box(0,.994,.257,.242,.118,.043,black);
  parts.box(0,.68,-.08,.56,.11,.84,0x0d1016);
  parts.rod([0,.69,0],[0,.853,0],.17,0xffcd48,14);win.box(0,.796,-.137,.277,.073,.065,glass);
  for(const s of [-1,1])parts.rod([0,.911,-.42],[s*.27,.816,.31],.038,black);
  parts.rod([0,.62,-.51],[0,.91,-.42],.031,black);
  for(let i=0;i<3;i++)(i===2?body:parts).box(0,.118+i*.052,-z+.12+i*.11,1.88,.053,.19,i===2?paint:black,0,.19);
  parts.box(0,.51,2.4,.15,.78,.14,trim);body.box(0,.955,z-.22,1.13,.14,.4,paint,0,-.17);
  parts.box(0,.82,z-.13,1.05,.08,.29,black);rear.box(0,.31,2.506,.16,.17,.037,red)
 }else{
  const roofW=mini?.89:truck?.9:sport?.716:.782;
  const belt=h*(sport?.605:mini?.619:truck?.636:.615);
  const hood=cyber?-.95:mini?-.47:sport?-.57:tesla?-.68:-.55+(car.id%6)*.012;
  const roofZ=mini?-.32:truck?-.295:sport?-.065:tesla?-.19:-.153+(car.id%7)*.006;
  const end=cyber?.04:mini?.81:truck?.33:kind==='W'?.735:kind==='S'?.403:tall&&!tesla?.622:.37;
  const hatch=mini?.931:truck?.47:kind==='W'?.95:sport?.81:.866;
  const rows=[[-1,.786,.72],[-.96,.93,.854],[-.81,1,.95],[hood,.996,1],[-.08,.973,1.016],[.4,.987,1.04],[.72,1,1.048],[.942,.962,1.025],[1,.826,.949]].sort((a,b)=>a[0]-b[0]);
  const cross=([u,m,e])=>[[-.82,.14],[-.97,.23],[-1,.65],[-.968,.911],[-.86,1],[-.56,1.012],[0,1.027],[.56,1.012],[.86,1],[.968,.911],[1,.65],[.97,.23],[.82,.14]].map(([i,y])=>[i*m*x,e*y*belt,u*z]);
  const profile=rows.map(cross);
  if(!cheap&&!cyber){
   const lines=profile[0].map((_,i)=>new T.CatmullRomCurve3(profile.map(row=>new V(...row[i]))));
   profile.length=0;
   for(let i=0;i<=40;i++)profile.push(lines.map(l=>l.getPoint(i/40).toArray()))
  }
  for(let i=1;i<profile.length;i++)for(let j=1;j<profile[0].length;j++)body.quad(profile[i-1][j-1],profile[i-1][j],profile[i][j],profile[i][j-1],paint);
  for(const row of [profile[0],profile.at(-1)])for(let k=1;k<row.length;k++)body.tri([0,belt*.42,row[0][2]],row[k-1],row[k],paint);
  const top=mini?0x161b22:cyber?paint:tesla?glass:paint;
  for(const s of [-1,1]){
   const roofLine=[[s*.92*x,belt*.936,hood*z],[s*roofW*x,h*.931,roofZ*z],[s*roofW*x,h*.949,end*z],[s*.925*x,belt*.987,hatch*z]];
   if(!cyber)roofLine.splice(2,0,[s*roofW*x,h*.981,(roofZ+end)*z*.5]);
   const roofCurve=new T.CatmullRomCurve3(roofLine.map(v=>new V(...v)));
   const total=cheap||cyber?roofLine.length-1:16;
   let last=null;
   for(let i=0;i<=total;i++){
    const u=i/total,k=roofCurve.getPoint(u),frac=(k.z-hood*z)/((hatch-hood)*z);
    const edge=k.toArray(),bottom=[s*x*(.923+.008*frac),belt*(.93+.055*frac),k.z];
    const center=[0,k.y+h*(.021+.025*Math.pow(2*u-1,4)),k.z+.061*(u-.5)];
    if(i>0){
     win.quad(last.bottom,last.edge,edge,bottom,glass);
     const roof=u>.25&&u<=.75&&!tesla||cyber;
     (roof?body:win).quad(last.edge,last.center,center,edge,roof?top:glass);
     body.rod(last.edge,edge,u>.76&&!cyber?(mini?.047:.059):.026,paint,7);
     parts.rod(last.bottom,bottom,.019,black,6)
    }
    last={edge,bottom,center}
   }
   if(!sport&&!cyber){
    parts.rod([s*x*.93,belt*.974,z*.126],[s*roofW*x,h*.978,z*.147],.047,black,6);
    for(const i of [-1,1])parts.box(s*.993*x,belt*.829,z*(i>0?.51:.024),.023,.031,.163,mini?alloy:black)
   }
   if(!cheap){
    parts.rod([s*x*.978,belt*.874,z*.123],[s*x*.977,belt*.268,z*.155],.007,trim,4);
    parts.rod([s*x*.949,belt*.896,z*hood],[s*x*.994,belt*.27,z*(hood+.065)],.007,trim,4)
   }
   parts.box(s*x*.971,belt*.224,0,.07,.092,L*.6,trim);
   parts.rod([s*.87*x,belt*1.01,hood*z+.21],[s*x*1.085,belt*1.093,hood*z+.328],.028,black,6);
   body.rod([s*.978*x,belt*1.113,hood*z+.259],[s*1.2*x,belt*1.123,hood*z+.268],.081,paint,10,.041);
   win.box(s*1.09*x,belt*1.119,hood*z+.321,.156,.078,.023,0x7591a3,-s*.21);
   if(mini||car.brand==='Porsche'){
    const c=s*x*.66;
    parts.rod([c,belt*.605,-z+.034],[c,belt*.605,-z-.042],.167,alloy,18);
    lit.rod([c,belt*.605,-z-.044],[c,belt*.605,-z-.053],.131,light,18);
    rear.box(s*x*.712,belt*.652,z,.171,.245,.052,red)
   }else{
    const c=[s*.77*x,belt*.607,-z-.012],e=[s*.39*x,belt*.55,-z-.016],g=[s*.921*x,belt*.708,-z*.934];
    parts.rod(c,e,.071,black,6,.041);parts.rod(c,g,.071,black,6,.046);
    lit.rod([c[0],c[1]+.019,c[2]-.064],[e[0],e[1]+.024,e[2]-.041],.022,light,5,.013);
    lit.rod([c[0],c[1]+.019,c[2]-.066],[g[0],g[1]+.018,g[2]-.045],.024,light,5,.014);
    rear.box(s*.626*x,belt*.748,z+.01,x*.445,.083,.061,red);
    rear.rod([s*x*.81,belt*.749,z+.016],[s*x*.956,belt*.78,z*.914],.051,red,6,.023);
    if(!tesla&&!byd&&!cyber)parts.box(s*.686*x,belt*.31,-z-.016,.274,.101,.038,black)
   }
  }
  for(const s of [-1,1]){
   if(!cheap)for(const f of [-1,1]){
    let prev=null;
    for(let i=0;i<=16;i++){
     const a=-.21+(Math.PI+.42)*i/16;
     const pt=[s*(x+.011),radius+Math.sin(a)*(radius+.03),axle*f+Math.cos(a)*(radius+.031)];
     if(prev)parts.rod(prev,pt,.021,tall?0x242631:trim,6);prev=pt
    }
   }
   if(!cheap){
    parts.rod([s*.79*x,belt*.36,-z+.002],[s*.7*x,belt*.235,-z-.014],.019,black,4);
    parts.rod([s*.47*x,belt*.254,-z-.018],[s*.68*x,belt*.233,-z-.014],.014,black,4)
   }
  }
  if(cyber||byd||/Juniper/.test(car.name))lit.box(0,belt*.604,-z-.041,1.47*x,.03,.021,light);
  if(cyber||byd||/Juniper|Highland|Taycan|911/.test(car.name))rear.box(0,belt*.754,z+.023,1.61*x,.043,.041,red);
  if(!tesla&&!byd&&(!car.ev||mini))parts.box(0,belt*.468,-z-.035,mini?.78:.604,mini?.28:.15,.056,black);
  parts.box(0,belt*.26,-z-.032,x*.949,.106,.064,black);
  if(!cheap){
   parts.box(0,belt*.435,-z-.041,.386,.092,.03,trim);
   const plate=sheet(256,64);plate.ctx.fillStyle='#111b2b';plate.ctx.fillRect(0,0,256,64);
   plate.ctx.font='italic bold 40px Arial';plate.ctx.textAlign='center';plate.ctx.fillStyle='#f8fbff';plate.ctx.fillText('CIRCUIT',128,46);
   panel(root,0,belt*.435,-z-.059,.372,.088,plate.texture).rotation.y=Math.PI
  }
  parts.box(0,belt*.173,-z+.128,1.74*x,.069,.408,trim);
  parts.box(0,belt*.226,z-.061,1.67*x,belt*.18,.216,trim);
  parts.box(0,belt*.507,z+.026,.458,.116,.029,white);
  if(!cheap)parts.box(0,belt*.515,z+.044,.35,.035,.017,black);
  if(!car.ev)for(const s of [-1,1])parts.rod([s*x*.6,.168,z],[s*x*.6,.168,z+.11],.064,alloy,9);
  if((car.rank>=3&&!tesla&&!byd&&sport)||/GT3|STO|Turbo 16|WRX|Evolution/.test(car.name)){
   for(const s of [-1,1])parts.box(s*.55,belt*1.12,z*.923,.04,.27,.11,black);
   parts.box(0,belt*1.29,z*.932,W*.87,.061,.215,black,0,-.15)
  }
 }
 root.userData.damageBodies07=[body.mesh(root,'paint')].filter(Boolean);win.mesh(root,'glass');parts.mesh(root);lit.mesh(root,'flat');const tail=rear.mesh(root,'flat');
 root.userData.update=(steer,v,h,brake)=>{
  for(const w of wheels){if(w.f===-1)w.set.rotation.y=-steer*.38;w.spin.rotation.x-=v*h/radius}
  tail.material.color.setScalar(brake>.08?1.95:.65)
 };return root
}
