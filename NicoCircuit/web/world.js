function lighting(scene,dusk=false){
 scene.add(new T.HemisphereLight(dusk?0xa9bbd3:0xc9dcf1,dusk?0x695a4d:0x8c8a77,dusk?.80:1.04));
 const sun=new T.DirectionalLight(dusk?0xffc28e:0xfff4e3,dusk?1.72:2.27);sun.position.set(-80,82,-93);scene.add(sun);return sun
}
function skyDome(scene,dusk){
 const sky=new T.Mesh(new T.SphereGeometry(860,36,22),new T.ShaderMaterial({
  uniforms:{top:{value:new T.Color(dusk?0x485b90:0x477da9)},horizon:{value:new T.Color(dusk?0xe5a581:0xd4e1e9)},evening:{value:dusk?1:0}},
  side:T.DoubleSide,depthWrite:false,vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;uniform vec3 top,horizon;uniform float evening;
  float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(12.32,78.64)))*34728.45);}
  float cloud(vec2 v){vec2 p=floor(v);vec2 t=fract(v);t=t*t*(3.-2.*t);return mix(mix(hash(p),hash(p+vec2(1,0)),t.x),mix(hash(p+vec2(0,1)),hash(p+vec2(1,1)),t.x),t.y);}
  void main(){vec3 d=normalize(dir);float h=max(.0,d.y);vec2 p=d.xz/(h+.08)*2.1;float n=cloud(p)*.53+cloud(p*2.5)*.24+.13*cloud(p*5.7)+.07*cloud(p*12.)+.03*cloud(p*25.);
  vec3 col=mix(horizon,top,1.-exp(-h*4.6));
  float cloudMask=smoothstep(.43,.64,n)*smoothstep(.025,.16,h);vec3 cloudCol=mix(vec3(.81,.85,.89),vec3(.98),smoothstep(.49,.70,n));col=mix(col,mix(cloudCol,vec3(.88,.64,.59),evening),cloudMask*.88);
  float glare=max(0.,dot(d,normalize(vec3(-.69,.39-.25*evening,-.81))));
  col+=vec3(1.,.79,.52)*(.43*pow(glare,24.)+.65*pow(glare,300.)+1.6*pow(glare,2600.));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  }`
 }));sky.renderOrder=-5;scene.add(sky);return sky
}
function drawMap(ctx,track,sim,x,y,w,h,thickness=4){
 if(!track.map){
  const list=track.data.xy,xx=list.map(p=>p[0]),yy=list.map(p=>p[1]),a=Math.min(...xx),b=Math.min(...yy);
  track.map={a,b,dx:Math.max(...xx)-a,dy:Math.max(...yy)-b,coords:list};
 }
 const m=track.map,k=Math.min((w-22)/m.dx,(h-22)/m.dy),ox=x+(w-m.dx*k)/2-m.a*k,oy=y+(h-m.dy*k)/2-m.b*k;
 ctx.save();ctx.translate(ox,oy);ctx.beginPath();
 for(const [u,v] of m.coords)ctx.lineTo(u*k,v*k);ctx.closePath();
 ctx.lineJoin='round';ctx.lineWidth=thickness+3;ctx.strokeStyle='#0a1325';ctx.stroke();ctx.lineWidth=thickness;ctx.strokeStyle=sim?'#e7f2ff':'#8fa6c3';ctx.stroke();
 function dot(u,v,r,c){ctx.beginPath();ctx.arc(u,v,r,0,TAU);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#081727';ctx.lineWidth=1.6;ctx.stroke()}
 dot(0,0,thickness+1,'#ff815e');
 if(sim)for(const obj of [...sim.bots,sim]){
   const p=track.atS(obj.s);dot(p.x*k*10/(track.scale||1),p.z*k*10/(track.scale||1),obj===sim?thickness+3:thickness*.84,obj===sim?'#94ffba':'#ff764d')
 }
 ctx.restore()
}
function foliage(pine){
 const rng=randomStream(pine?174:343),{ctx:g,texture}=sheet(512,768);
 const W=512,H=768;
 g.fillStyle='#504237';g.beginPath();g.moveTo(244,767);g.lineTo(258,105);g.lineTo(270,767);g.fill();
 if(pine){
  // Dense tapered fronds with individually shaded needles, varied branch lengths.
  for(let row=0;row<85;row++){
   const h=35+row*7.7,span=Math.pow((h-23)/700,.72)*218;
   for(const side of [-1,1])for(let branch=0;branch<3;branch++){
    const len=span*(.5+rng()*.49),by=h+(rng()-.5)*10,ex=256+side*len,ey=by+18+len*.09;
    g.strokeStyle='#574637';g.lineWidth=1.3+row*.033;g.beginPath();g.moveTo(256,by);g.lineTo(ex,ey);g.stroke();
    for(let k=0;k<95;k++){
     const t=rng(),x=256+(ex-256)*t,y=by+(ey-by)*t;
     const w=(1-t)*22+3,angle=(rng()-.5)*1.8+side*1.14;
     const c=[27+Math.floor(rng()*27),49+Math.floor(rng()*35),29+Math.floor(rng()*20)];
     g.strokeStyle='rgba('+c.join(',')+',.92)';g.lineWidth=.85+rng()*1.7;
     g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(angle)*w,y-Math.cos(angle)*w-6*rng());g.stroke()
    }
   }
  }
 }else{
  // Layered clusters, twig structure and irregular elliptical leaves instead of circles.
  for(let branch=0;branch<38;branch++){
   const a=rng()*TAU,r=.48+Math.sqrt(rng())*.52,px=256+Math.cos(a)*r*202,py=309+Math.sin(a)*r*268;
   g.strokeStyle='#4b3b2b';g.lineWidth=2+rng()*3;
   g.beginPath();g.moveTo(256,640);g.quadraticCurveTo(256+(px-256)*.3,py+130,px,py);g.stroke();
   for(let j=0;j<620;j++){
    const a2=rng()*TAU,r2=Math.sqrt(rng()),x=px+Math.cos(a2)*r2*65,y=py+Math.sin(a2)*r2*53;
    if(x<12||x>500||y<15||y>690)continue;
    const light=clamp((1-(y/800))*.38+rng()*.48,0,1);
    const c=[36+Math.floor(43*light),62+Math.floor(58*light),30+Math.floor(31*light)];
    g.fillStyle='rgba('+c.join(',')+',.91)';g.beginPath();
    g.ellipse(x,y,1.8+rng()*5.4,1.1+rng()*3.4,rng()*Math.PI,0,TAU);g.fill()
   }
  }
 }
 texture.anisotropy=4;return texture
}
function groundTexture(seed,grass=true,res=512){
 const {ctx,texture}=sheet(res,res),rng=randomStream(seed);
 const im=ctx.createImageData(res,res),d=im.data,H=new Float32Array(res*res);
 for(let y=0;y<res;y++)for(let x=0;x<res;x++){
  const i=y*res+x,grain=rng(),wide=(Math.sin(x/res*TAU*5+Math.cos(y/res*TAU*3))*Math.cos(y/res*TAU*4)+1)*.5;
  const h=grain*.65+wide*.35;H[i]=h;
  const v=grass?33+grain*35+wide*20:55+grain*32+wide*9;
  d[i*4]=v*(grass?.84:1);d[i*4+1]=v*(grass?1.18:1.02);d[i*4+2]=v*(grass?.64:1.04);d[i*4+3]=255
 }
 ctx.putImageData(im,0,0);
 if(grass)for(let i=0;i<18000;i++){
  const x=rng()*res,y=rng()*res,v=Math.floor(48+rng()*65);
  ctx.strokeStyle='rgba('+Math.floor(v*.63)+','+v+','+Math.floor(v*.41)+',.48)';
  ctx.lineWidth=.5+rng();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(rng()-.5)*4,y-1-rng()*6);ctx.stroke()
 }
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=8;
 const normal=sheet(res,res),N=normal.ctx.createImageData(res,res);
 for(let y=0;y<res;y++)for(let x=0;x<res;x++){
  const i=y*res+x,vx=(H[y*res+(x+1)%res]-H[y*res+(x+res-1)%res])*.55,vy=(H[((y+1)%res)*res+x]-H[((y+res-1)%res)*res+x])*.55;
  const l=Math.hypot(vx,vy,1);N.data[i*4]=128-vx/l*127;N.data[i*4+1]=128-vy/l*127;N.data[i*4+2]=128+127/l;N.data[i*4+3]=255
 }
 normal.ctx.putImageData(N,0,0);normal.texture.colorSpace=T.NoColorSpace;normal.texture.wrapS=normal.texture.wrapT=T.RepeatWrapping;normal.texture.anisotropy=8;
 return {texture,normal:normal.texture}
}
function landscape(scene,track,grass,quality,geo=null){
 // A continuous terrain shell around the racing strip. Only Spa's centerline elevation is measured.
 if(track.city||track.sand)return;
 const samples=track.list.filter((p,i)=>i%6===0),xs=samples.map(p=>p.x),zs=samples.map(p=>p.z),mesh=new Batch(),step=quality==='eco'?36:24;
 const x0=Math.floor((Math.min(...xs)-320)/step)*step,z0=Math.floor((Math.min(...zs)-320)/step)*step;
 const nx=Math.ceil((Math.max(...xs)+320-x0)/step),nz=Math.ceil((Math.max(...zs)+320-z0)/step);
 const cache=[],floorY=Math.min(...track.list.map(q=>q.y))-.36;
 for(let iz=0;iz<=nz;iz++)for(let ix=0;ix<=nx;ix++){
  const x=x0+ix*step,z=z0+iz*step;
  let min=Infinity,near=null,sum=0,weights=0;
  for(const p of samples){
   const d=(p.x-x)**2+(p.z-z)**2;if(d<min){min=d;near=p}
   if(d<160000){const w=1/(d+650);sum+=p.y*w;weights+=w}
  }
  const distance=Math.sqrt(min),base=near.y,blend=clamp((distance-40)/120,0,1);
  const relief=Math.sin(x*.021)*Math.cos(z*.018)*8+Math.sin(x*.009+z*.014)*9;
  const y=mix(base,weights?sum/weights:base,blend)-mix(5.1,3.4,clamp((distance-12)/32,0,1))+relief*blend;
  cache.push({p:[x,y,z],distance})
 }
 const at=(x,z)=>cache[z*(nx+1)+x];
 for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
  const a=at(x,z),b=at(x+1,z),c=at(x+1,z+1),d=at(x,z+1);
  mesh.quad(a.p,b.p,c.p,d.p,grass)
 }
 const terrain=grassGeometry06(mesh.mesh(scene,'solid'),quality);spaTerrain10(terrain,track,geo);
 // Sample the exact two triangles of each terrain quad to anchor 3D vegetation.
 return function terrainHeight08(x,z,fallback){
  const u=(x-x0)/step,v=(z-z0)/step,ix=Math.floor(u),iz=Math.floor(v);
  if(ix<0||iz<0||ix>=nx||iz>=nz)return fallback;
  const f=u-ix,g=v-iz,a=at(ix,iz).p[1],b=at(ix+1,iz).p[1],c=at(ix+1,iz+1).p[1],d=at(ix,iz+1).p[1];
  let h=f>=g?a+(b-a)*f+(c-b)*g:a+(d-a)*g+(c-d)*f;
  // The racing-side verge overlaps the terrain and can be higher than its underlying mesh.
  let nearest=Infinity,near=null;
  for(const q of track.list){const dd=(q.x-x)**2+(q.z-z)**2;if(dd<nearest){nearest=dd;near=q}}
  const r=Math.sqrt(nearest);
  if(r<33&&near){const skirt=near.y-(r<20?.26:mix(.28,7,clamp((r-20)/13,0,1)));h=Math.max(h,skirt)}
  return Math.max(h,floorY)-.20;
 }
}
function woodlot(scene,trees,tex,photo=false,quality='auto'){
 if(!trees.length)return;
 const xyz=[],uv=[],colors=[],sideUV=[];
 for(const [x,y,z,h,phase,shade] of trees){
  for(let k=0;k<2;k++){
   const spread=photo?.68:.36;const dx=Math.cos(phase+A*k)*h*spread,dz=Math.sin(phase+A*k)*h*spread;
   const a=[x-dx,y,z-dz],b=[x+dx,y,z+dz],c=[x+dx,y+h,z+dz],d=[x-dx,y+h,z-dz];
   xyz.push(...a,...b,...c,...a,...c,...d);
   const tile=mod(Math.floor(phase*31.7)+k,6);const from=photo?(tile+.006)/6:0,to=photo?(tile+.994)/6:1;
   uv.push(from,0,to,0,to,1,from,0,to,1,from,1);sideUV.push(0,0,1,0,1,1,0,0,1,1,0,1);
   for(let n=0;n<6;n++)colors.push(shade,shade,shade)
  }
 }
 const geom=new T.BufferGeometry();
 for(const [attr,arr,size] of [['position',xyz,3],['uv',uv,2],['color',colors,3],['sideUV',sideUV,2]])geom.setAttribute(attr,new T.Float32BufferAttribute(arr,size));
 // Foliage cards use the authored leaf shading; their crossed planes are not
 // continuous geometry and should not receive Lambert shading without normals.
 const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map:tex,vertexColors:true,side:T.DoubleSide,alphaTest:photo?.46:.40,toneMapped:false}));
 if(photo){
  mesh.material.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec2 sideUV; varying vec2 vTreeEdge;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvTreeEdge=sideUV;');
   shader.fragmentShader='varying vec2 vTreeEdge;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`float edgeW=mix(.11,.20,smoothstep(.35,1.,vTreeEdge.y));float edge=smoothstep(0.,edgeW,min(vTreeEdge.x,1.-vTreeEdge.x));diffuseColor.a*=edge;\n#include <alphatest_fragment>`);
  };
  mesh.material.customProgramCacheKey=()=> 'treeEdge07';
 }
 mesh.userData.foliage05=true;mesh.userData.photo06=photo;mesh.castShadow=quality==='high';scene.add(mesh)
}
function world(track,dusk,quality="auto"){
 const scene=new T.Scene(),sky=skyDome(scene,dusk),sun=lighting(scene,dusk);
 const {list,n,width:w,at,atS,sand,city,step,length,id}=track,rnd=randomStream(seedFor(id)),isSuzuka=id==='jp-1962',spa=id==='be-1925',monaco=id==='mc-1929';
 scene.fog=new T.FogExp2(dusk?0xc6a292:0xc1cfda,spa?.00155:.0018);
 scene.environment=environment06(dusk?'forest':'day');
 scene.add(sun.target);dynamicShadow06(sun,quality);positionSun06(sun,0,0,0,dusk);
 if(spa&&!dusk){
  const pano=photoTexture06('sky.jpg',false,1,1,false);
  pano.mapping=T.EquirectangularReflectionMapping;
  scene.background=pano;sky.visible=false
 }
 const grass=sand?0xb8a587:city?0x858991:0x607a42;
 const ground=new T.Mesh(new T.PlaneGeometry(7500,7500),!city&&!sand?photoMaterial06('grass',{color:0xb9c2a8,repeatX:7500/5,normal:0,env:.12}):new T.MeshLambertMaterial({color:grass}));
 ground.rotation.x=-A;ground.receiveShadow=true;ground.position.y=Math.min(...list.map(p=>p.y))-.36;scene.add(ground);
 const grid=new Map();
 function key(x,z){return Math.floor(x/25)*10000+Math.floor(z/25)}
 for(const p of list){let i=key(p.x,p.z);if(!grid.has(i))grid.set(i,[]);grid.get(i).push(p)}
 function clear(p,min){const c=key(p.x,p.z);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const a=grid.get(c+i*10000+j);if(a&&a.some(v=>(v.x-p.x)**2+(v.z-p.z)**2<min*min))return false
  }return true
 }
 const asphalt=photoMaterial06('asphalt',{color:0xc2c3c4,roughness:1,normal:quality==='eco'?.08:.25,env:.055,physical:true});asphalt.specularIntensity=.32;roadPatina09(asphalt);
 const geo=spa?spaGeo10(track):null;
 const terrainHeight=landscape(scene,track,grass,quality,geo);
 const roadXYZ=[],roadUV=[];let forestPoints=[];
 const fenceMat=new T.MeshLambertMaterial({map:fenceTexture09(),side:T.DoubleSide,alphaTest:.39,depthWrite:true});
 const pt=(p,d,h=0)=>[p.x+p.dx*d,p.y+h,p.z+p.dz*d];
 const roadPoint=(p,d,i)=>{roadXYZ.push(...pt(p,d));roadUV.push(d/2.5,i*step/2.5)};
 const board=city?w+1.6:w+4.05;
 const curbRed=id==='it-1922'?0x218b54:id==='nl-1948'?0xc84624:0xb63336;
 const foliageTex=spa?photoTexture06('trees.webp',false,1,1,false):foliage(id==='at-1969'||id==='de-1927');
 for(let block=0;block<n;block+=68){
  const b=new Batch(),l=new Batch(),crowd=new Batch(),ambientShade=new Batch(),green=new Batch(),trees=[],fence={xyz:[],uv:[]};
  const box=(s,d,y,dx,dy,dz,col)=>{
   const p=atS(s,d,y);b.box(p.x,p.y,p.z,dx,dy,dz,col,-p.a,p.grade)
  };
  for(let i=block;i<Math.min(n,block+68);i++){
   const p=at(i),q=at(i+1),s=i*step;
   const band=(a,c,h,k,col,group=b)=>group.quad(pt(p,a,h),pt(q,a,h),pt(q,c,k),pt(p,c,k),col);
   const spaceGreen=()=>!sand&&!city?green:b;
   roadPoint(p,-w,i);roadPoint(q,-w,i+1);roadPoint(q,w,i+1);
   roadPoint(q,w,i+1);roadPoint(p,w,i);roadPoint(p,-w,i);
   // Subtle rubbered racing line and edge contact shadows, baked lightweight for mobile.
   const line=clamp(-p.k*180,-w*.53,w*.53),line2=clamp(-q.k*180,-w*.53,w*.53);
   for(const d of [-.77,.77])ambientShade.quad(pt(p,line+d-.095,.014),pt(q,line2+d-.095,.014),pt(q,line2+d+.095,.014),pt(p,line+d+.095,.014),0x161b1f);
   for(const a of [-1,1]){
    band(a*(w-.315),a*(w-.128),.022,.022,white,l);
    band(a*(w+.98),a*(w+1.38),.052,.044,0x293329,ambientShade);
    const bending=Math.max(p.sharp,at(i+3).sharp,at(i-3).sharp)>.0017;
    if(bending){
     const nK=Math.max(2,Math.ceil(step/.84));
     for(let k=0;k<nK;k++){
      const s0=k/nK,s1=(k+1)/nK,col=((i*nK+k)%2)?0xe8e5d7:curbRed;
      const interp=(t,d,h)=>{const u=pt(p,d,h),v=pt(q,d,h);return u.map((x,j)=>mix(x,v[j],t))};
      for(const [d0,d1,h0,h1] of [[w,w+.20,.002,.052],[w+.20,w+.82,.052,.061],[w+.82,w+.98,.061,.012]])b.quad(interp(s0,a*d0,h0),interp(s1,a*d0,h0),interp(s1,a*d1,h1),interp(s0,a*d1,h1),col)
     }
    }else band(a*w,a*(w+.98),0,.018,0x55575c);
    const defaultRunoff=city?0x8e929b:p.sharp>.003?(id==='fr-1969'?(i%4<2?0x35578e:0xa94445):id==='it-1922'||id==='gb-1948'?0xb3a38b:0x4d8170):grass;
    const [gx,gy,gz]=pt(p,a*(w+2.6));const mapped=geo?.type(gx,gz);
    const runoff=mapped==='grass'&&bending?0x4d8170:geo?.cover(gx,gz,defaultRunoff)??defaultRunoff;
    band(a*(w+.98),a*(board+.45),.048,-.061,runoff,runoff===grass&&!sand&&!city?green:b);
    const bridge=isSuzuka&&s>4550&&s<4850;
    if(!bridge){
     if(geo?.hasPixels){
      for(const [a0,a1,h0,h1] of [[board+.15,16,-.076,-.16],[16,21,-.16,-.26],[20,25,-.28,-2.8],[25,33,-2.8,-7]]){
       if(a1<=a0)continue;const [x0,yy,z0]=pt(p,a*(a0+a1)*.5),c=geo.cover(x0,z0,grass);
       band(a*a0,a*a1,h0,h1,c,c===grass?green:b)
      }
     }else{
      band(a*(board+.15),a*21,-.076,-.26,grass,spaceGreen());
      band(a*20,a*33,-.28,-7,grass,spaceGreen())
     }
    }else band(a*board,a*board,-.05,-.76,0x596573);
    const wallColor=city||s<140||s>length-100?0x6a7074:0x646b6b;
    if(city||s<140||s>length-100){
     band(a*board,a*board,0,.92,wallColor);
     band(a*board,a*(board+.32),.92,.93,0xa9afad)
    }else{
     // Steel corrugated Armco and supports, not brightly colored flat walls.
     for(const y of [.24,.49,.73]){
      band(a*board,a*board,y-.09,y+.09,0x9ea5a4);
      band(a*(board-.09),a*(board-.09),y-.035,y+.035,0x687373)
     }
     if(i%2===0)box(s,a*(board+.11),.46,.125,.92,.16,0x555d5b)
    }
    if(city||s<340||s>length-158||i%120<33){
     const top=2.84;
     if(i%2===0)box(s,a*board,1.85,.077,2.1,.09,0x3f4a54);
     for(const y of [1.10,1.88,2.51,top])band(a*board,a*board,y,y+.031,0x586776);
     if(quality!=='eco')fenceSegment09(fence,p,q,a,board)
    }
    const startZone=s<133||s>length-78;
    if(startZone&&i%4===0){
     if(a<0){
      const offset=board+5.25;
      box(s,-offset,2.02,8.2,4.1,step*4.02,0xc0c5d0);
      box(s,-offset+4.151,1.48,.142,2.77,step*3.47,0x1c2a38);
      box(s,-offset+4.212,3.55,.18,.54,step*3.49,i%8?0x9c5445:0x426575);
      box(s,-offset,5.63,8.95,2.48,step*4.03,0x31516a);
      for(const h of [4.23,7.02])box(s,-offset,h,10.48,.39,step*4.04,0xe9eff5);
      box(s,-offset+4.57,5.6,.15,2.7,.26,0x93a4b9)
     }else{
      const k=board+2;
      for(let j=0;j<7;j++){
       box(s,k+j*1.21,.66+j*.65,1.44,.37,step*4.04,j%2?0x4f5c69:0x777e84);
       for(let m=0;m<13;m++){
        const d=atS(s+(m-6)*step*.296,k+j*1.21,1.33+j*.65);
        if(rnd()>.20){
        crowd.box(d.x,d.y-.08,d.z,.31,.52,.27,[0xa07d43,0x273440,0x8194a1,0x85423e,0xb7b9b8,0x435969][Math.floor(rnd()*6)]);
        crowd.box(d.x,d.y+.245,d.z,.15,.16,.15,[0xa78a73,0x8d705d,0xc0a28b][Math.floor(rnd()*3)])
        }
       }
      }
      box(s,k+8.8,4.51,.254,9,.29,alloy);box(s,k+4.5,8.54,12,.31,step*4.1,0xe2e7ec)
     }
    }
    if(!startZone&&i%5===(a>0?0:2)&&!bridge){
     const d=board+(city?13:spa?12:7)+rnd()*(city?26:24),o=atS(s,a*d,-.38);
     if(!clear(o,city?23:15))continue;
     if(city){
      const h=10+rnd()*(monaco?22:47),col=[0x747c8a,0xe6c6a4,0xa9bbc1,0xded3bf,0x7592a2][Math.floor(rnd()*5)];
      b.box(o.x,o.y+h*.5-2,o.z,12,h+4,10,col);
      for(let j=3;j<h-1;j+=3.8)b.box(o.x,o.y+j,o.z,12.09,1.9,10.09,0x3d5367)
     }else if(!sand||rnd()>.89){
      const h=(spa?9:5.7)+rnd()*9;
      trees.push([o.x,o.y-1.11,o.z,h+2,rnd()*TAU,spa?.84+rnd()*.22:.68+rnd()*.47]);
      if(!sand)for(let k=0;k<(spa?4:6);k++){
       const p=atS(s+(rnd()-.5)*18,a*(board+9+22*rnd()+k*3),-2.7-rnd()*1.7);
       if(clear(p,17))trees.push([p.x,p.y,p.z,h*.66+9*rnd()+6,rnd()*TAU,spa?.73+rnd()*.3:.57+rnd()*.61])
      }
     }else if(i%3===0)b.box(o.x,o.y+1,o.z,11,5,12,0xbd9671)
    }
   }
   if(s>length-103&&i%3===0)for(const a of [-1,1]){
    box(s,2.32*a,.031,2.47,.012,.162,white);
    for(const k of [-1,1])box(s-.54,2.32*a+k*1.165,.033,.11,.015,1.16,white)
   }
   if(i%16===0&&s>180&&s<length-150&&Math.abs(at(i+9).k)>.004){
    const sign=at(i+9).k>0?-1:1;
    box(s,sign*(board-.09),1.74,2,.97,.162,0x112036);
    for(const tilt of [-1,1]){
     const o=atS(s,sign*(board-.1),1.74+tilt*.169);l.box(o.x,o.y,o.z,.78,.146,.2,0xffac45,-o.a,0,sign*tilt*.43)
    }
   }
   if(monaco&&s>1300&&s<1680){box(s,0,5.14,2*board+.8,.55,step*1.28,trim);for(const d of [-1,1])box(s,d*board,2.7,.42,5.31,step*.49,edgeStone)}
  }
  fenceMesh09(scene,fence,fenceMat);vergeTufts09(scene,track,block,Math.min(n,block+68),board,quality);
  const trackMesh=b.mesh(scene,quality==='eco'?'solid':'scenery');if(trackMesh){trackMesh.receiveShadow=true;trackMesh.castShadow=['high','ultra'].includes(quality)};l.mesh(scene,'flat');crowd.mesh(scene,quality==='eco'?'solid':'scenery');const grassMesh=green.mesh(scene);if(grassMesh)grassGeometry06(grassMesh,quality);
  const shadeMesh=ambientShade.mesh(scene,'flat');if(shadeMesh){shadeMesh.material.transparent=true;shadeMesh.material.opacity=.16;shadeMesh.material.depthWrite=false;shadeMesh.renderOrder=1}if(quality==='eco')woodlot(scene,geo?.hasPixels?trees.filter(t=>['forest','unknown'].includes(geo.type(t[0],t[2]))):trees,foliageTex,spa,quality);else forestPoints.push(...trees)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(roadXYZ,3));g.setAttribute('uv',new T.Float32BufferAttribute(roadUV,2));g.computeVertexNormals();
 const road=new T.Mesh(g,asphalt);road.receiveShadow=true;scene.add(road);
 const start=new Batch();
 for(let j=0;j<28;j++)for(let i=0;i<3;i++){
  const p=atS((i-1)*.52,(j-13.5)*(2*w/28),.04);
  start.box(p.x,p.y,p.z,2*w/28+.014,.013,.534,(i+j)%2?white:black,-p.a,p.grade)
 }
 const pos=atS(10);
 for(const d of [-1,1]){
  const p=atS(10,d*(board-.37),3.29);start.box(p.x,p.y,p.z,.374,6.6,.617,trim,-p.a)
 }
 start.box(pos.x,pos.y+6.04,pos.z,board*2,1.75,.585,0x0d1828,-pos.a);
 start.box(pos.x,pos.y+5.18,pos.z,board*2,.101,.64,0xff6138,-pos.a);
 const sign=sheet(1536,128),gc=sign.ctx;
 gc.fillStyle='#f0f7ff';gc.font='italic 900 78px Arial';gc.textAlign='center';gc.fillText('NICO  /  CIRCUIT     •     '+track.data.name.toUpperCase(),768,93);
 const p=atS(9.68,0,6.04);panel(scene,p.x,p.y,p.z,board*1.79,1.46,sign.texture).rotation.y=-pos.a;
 start.mesh(scene);
 const bay=new Batch(),d=-w*.71;
 for(let s=54;s<82;s+=2){const p=atS(s,d,.042);bay.box(p.x,p.y,p.z,3.8,.019,2.1,0x235f91,-p.a,p.grade)}
 for(const s of [54,82]){const p=atS(s,d,.061);bay.box(p.x,p.y,p.z,3.8,.021,.22,0xc0e1ff,-p.a,p.grade)}
 const pBay=atS(68,-w-1.6,2.1);bay.box(pBay.x,pBay.y-1.04,pBay.z,.11,2.1,.11,0x596568);
 const pitSign=sheet(512,128);pitSign.ctx.fillStyle='#174d77';pitSign.ctx.fillRect(0,0,512,128);pitSign.ctx.fillStyle='#ffffff';pitSign.ctx.font='bold 54px Arial';pitSign.ctx.textAlign='center';pitSign.ctx.fillText('PIT  60',256,83);
 panel(scene,pBay.x,pBay.y,pBay.z,2.8,.7,pitSign.texture).rotation.y=-pBay.a;
 bay.mesh(scene,'flat');
 if(geo)forestPoints=spaForest10(track,forestPoints,geo,clear);
 if(terrainHeight)for(const t of forestPoints)t[1]=terrainHeight(t[0],t[2],t[1]);
 const forest=createForest08(scene,forestPoints,quality);
 return {scene,sky,sun,asphalt,forest,geo,dayBackground:scene.background,dayEnvironment:scene.environment,daySky:sky.visible,hemi:scene.children.find(o=>o.isHemisphereLight),night:false}
}
const edgeStone=0x5e6572;
