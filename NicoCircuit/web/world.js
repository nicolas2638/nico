function lighting(scene,dusk=false){
 scene.add(new T.HemisphereLight(dusk?0x9abaff:0xe6f3ff,dusk?0x936157:0x9c978b,dusk?1.31:1.75));
 const sun=new T.DirectionalLight(dusk?0xffb57e:0xfff2d9,dusk?2.36:2.08);sun.position.set(-80,82,-93);scene.add(sun)
}
function skyDome(scene,dusk){
 const sky=new T.Mesh(new T.SphereGeometry(860,36,22),new T.ShaderMaterial({
  uniforms:{top:{value:new T.Color(dusk?0x364083:0x247bd4)},horizon:{value:new T.Color(dusk?0xffab77:0xd9eeff)},evening:{value:dusk?1:0}},
  side:T.DoubleSide,depthWrite:false,vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;uniform vec3 top,horizon;uniform float evening;
  float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(12.32,78.64)))*34728.45);}
  float cloud(vec2 v){vec2 p=floor(v);vec2 t=fract(v);t=t*t*(3.-2.*t);return mix(mix(hash(p),hash(p+vec2(1,0)),t.x),mix(hash(p+vec2(0,1)),hash(p+vec2(1,1)),t.x),t.y);}
  void main(){vec3 d=normalize(dir);float h=max(.0,d.y);vec2 p=d.xz/(h+.08)*2.1;float n=cloud(p)*.57+cloud(p*2.7)*.29+.14*cloud(p*6.7);
  vec3 col=mix(horizon,top,1.-exp(-h*4.6));
  col=mix(col,mix(vec3(1.),vec3(.86,.61,.59),evening),smoothstep(.46,.79,n)*smoothstep(.03,.24,h)*.82);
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
 const rng=randomStream(pine?174:343),{ctx:g,texture}=sheet(256,416);
 g.fillStyle='#372f25';g.fillRect(123,97,10,321);
 if(pine){
  for(let i=0;i<1900;i++){
   const height=10+rng()*337,dir=rng()>.5?-1:1,span=Math.pow((height-5)/351,.85)*100;
   const tip=128+dir*span*(.16+rng()),y=height+17+span*.23*rng(),v=rng();
   g.fillStyle=v>.85?'#447145':v>.45?'#27583b':v>.18?'#1d4c35':'#12382b';
   g.beginPath();g.moveTo(128,height-3);g.lineTo(tip,y);g.lineTo(128,height+15);g.fill();
   for(let j=0;j<4;j++)g.fillRect(tip+dir*rng()*6,y+rng()*6,3,7)
  }
 }else{
  for(let i=0;i<2700;i++){
   const a=rng()*TAU,r=Math.sqrt(rng()),x=128+Math.cos(a)*r*112,y=169+Math.sin(a)*r*148;
   g.fillStyle=['#1b4832','#2b5833','#326639','#497638','#668c45','#708e43'][clamp(Math.floor(rng()*3+(325-y)/95),0,5)];
   g.beginPath();g.arc(x,y,3+rng()*12,0,TAU);g.fill()
  }
 }
 return texture
}
function woodlot(scene,trees,tex){
 if(!trees.length)return;
 const xyz=[],uv=[],colors=[];
 for(const [x,y,z,h,phase,shade] of trees){
  for(let k=0;k<2;k++){
   const dx=Math.cos(phase+A*k)*h*.36,dz=Math.sin(phase+A*k)*h*.36;
   const a=[x-dx,y,z-dz],b=[x+dx,y,z+dz],c=[x+dx,y+h,z+dz],d=[x-dx,y+h,z-dz];
   xyz.push(...a,...b,...c,...a,...c,...d);uv.push(0,0,1,0,1,1,0,0,1,1,0,1);
   for(let n=0;n<6;n++)colors.push(shade,shade,shade)
  }
 }
 const geom=new T.BufferGeometry();
 for(const [attr,arr,size] of [['position',xyz,3],['uv',uv,2],['color',colors,3]])geom.setAttribute(attr,new T.Float32BufferAttribute(arr,size));
 const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map:tex,vertexColors:true,side:T.DoubleSide,alphaTest:.43}));
 scene.add(mesh)
}
function world(track,dusk){
 const scene=new T.Scene(),sky=skyDome(scene,dusk);lighting(scene,dusk);
 const {list,n,width:w,at,atS,sand,city,step,length,id}=track,rnd=randomStream(seedFor(id)),isSuzuka=id==='jp-1962',spa=id==='be-1925',monaco=id==='mc-1929';
 scene.fog=new T.FogExp2(dusk?0xe5a081:0xc2dcf5,.0031);
 const grass=sand?0xbfa475:city?0x858991:0x72974a;
 const ground=new T.Mesh(new T.PlaneGeometry(7500,7500),new T.MeshLambertMaterial({color:grass}));
 ground.rotation.x=-A;ground.position.y=Math.min(...list.map(p=>p.y))-.36;scene.add(ground);
 const grid=new Map();
 function key(x,z){return Math.floor(x/25)*10000+Math.floor(z/25)}
 for(const p of list){let i=key(p.x,p.z);if(!grid.has(i))grid.set(i,[]);grid.get(i).push(p)}
 function clear(p,min){const c=key(p.x,p.z);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const a=grid.get(c+i*10000+j);if(a&&a.some(v=>(v.x-p.x)**2+(v.z-p.z)**2<min*min))return false
  }return true
 }
 const asphalt=sheet(512,512),ctx=asphalt.ctx;
 ctx.fillStyle='#484a51';ctx.fillRect(0,0,512,512);
 for(let i=0;i<42000;i++){
  ctx.fillStyle=rnd()>.49?'#dadce014':'#00000023';ctx.fillRect(rnd()*512,rnd()*512,1+rnd()*1.8,1+rnd()*2.2)
 }
 for(let i=0;i<680;i++){
  ctx.fillStyle=i%2?'#0000000a':'#c6cee607';ctx.fillRect(rnd()*512,rnd()*512,1+rnd()*3,35+rnd()*158)
 }
 for(const i of [188,324]){
  const gr=ctx.createLinearGradient(i-47,0,i+47,0);
  gr.addColorStop(0,'#00000000');gr.addColorStop(.5,'#03060a4d');gr.addColorStop(1,'#00000000');ctx.fillStyle=gr;ctx.fillRect(i-47,0,94,512)
 }
 const tex=asphalt.texture;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
 const roadXYZ=[],roadUV=[];
 const pt=(p,d,h=0)=>[p.x+p.dx*d,p.y+h,p.z+p.dz*d];
 const roadPoint=(p,d,i)=>{roadXYZ.push(...pt(p,d));roadUV.push(d<0?0:1,i/n*Math.round(length/13))};
 const board=city?w+1.6:w+4.05;
 const curbRed=id==='it-1922'?0x218b54:id==='nl-1948'?0xc84624:0xd32739;
 const foliageTex=foliage(spa||id==='at-1969'||id==='de-1927');
 for(let block=0;block<n;block+=68){
  const b=new Batch(),l=new Batch(),crowd=new Batch(),trees=[];
  const box=(s,d,y,dx,dy,dz,col)=>{
   const p=atS(s,d,y);b.box(p.x,p.y,p.z,dx,dy,dz,col,-p.a,p.grade)
  };
  for(let i=block;i<Math.min(n,block+68);i++){
   const p=at(i),q=at(i+1),s=i*step;
   const band=(a,c,h,k,col,group=b)=>group.quad(pt(p,a,h),pt(q,a,h),pt(q,c,k),pt(p,c,k),col);
   roadPoint(p,-w,i);roadPoint(q,-w,i+1);roadPoint(q,w,i+1);
   roadPoint(q,w,i+1);roadPoint(p,w,i);roadPoint(p,-w,i);
   for(const a of [-1,1]){
    band(a*(w-.315),a*(w-.128),.022,.022,white,l);
    const bending=Math.max(p.sharp,at(i+3).sharp,at(i-3).sharp)>.0017;
    band(a*w,a*(w+.98),0,bending?.063:.018,bending?(i%2?0xf9f4e7:curbRed):0x55575c);
    band(a*(w+.98),a*(board+.45),.048,-.061,city?0x8e929b:p.sharp>.003?(id==='fr-1969'?(i%4<2?0x35578e:0xa94445):id==='it-1922'||id==='gb-1948'?0xb3a38b:0x368879):grass);
    const bridge=isSuzuka&&s>4550&&s<4850;
    if(!bridge){
     band(a*(board+.15),a*21,-.076,-.26,grass);
     band(a*20,a*33,-.28,-7,grass)
    }else band(a*board,a*board,-.05,-.76,0x596573);
    const wallColor=i%40<17?0x1d394d:i%40<25?0xff6339:0xe2e5e9;
    band(a*board,a*board,0,.92,wallColor);
    band(a*(board-.032),a*(board-.032),.12,.18,0x263344);
    band(a*board,a*(board+.38),.92,.93,alloy);
    if(city||s<340||s>length-158||i%120<33){
     const top=2.84;
     if(i%2===0)box(s,a*board,1.85,.077,2.1,.09,0x3f4a54);
     for(const y of [1.32,1.88,2.51,top])band(a*board,a*board,y,y+.031,0x586776)
    }
    const startZone=s<133||s>length-78;
    if(startZone&&i%4===0){
     if(a<0){
      const offset=board+5.25;
      box(s,-offset,2.02,8.2,4.1,step*4.02,0xc0c5d0);
      box(s,-offset+4.151,1.48,.142,2.77,step*3.47,0x1c2a38);
      box(s,-offset+4.212,3.55,.18,.54,step*3.49,i%8?0xfc5e31:0x176d87);
      box(s,-offset,5.63,8.95,2.48,step*4.03,0x31516a);
      for(const h of [4.23,7.02])box(s,-offset,h,10.48,.39,step*4.04,0xe9eff5);
      box(s,-offset+4.57,5.6,.15,2.7,.26,0x93a4b9)
     }else{
      const k=board+2;
      for(let j=0;j<7;j++){
       box(s,k+j*1.21,.66+j*.65,1.44,.37,step*4.04,j%2?0x293d5d:0x48576a);
       for(let m=0;m<13;m++){
        const d=atS(s+(m-6)*step*.296,k+j*1.21,1.33+j*.65);
        crowd.box(d.x,d.y,d.z,.47,.77,.45,[0xf69f1f,0x192237,0xbfd8ed,0xe03532,0xdae4f2,0x3f6ebe][Math.floor(rnd()*6)])
       }
      }
      box(s,k+8.8,4.51,.254,9,.29,alloy);box(s,k+4.5,8.54,12,.31,step*4.1,0xe2e7ec)
     }
    }
    if(!startZone&&i%5===(a>0?0:2)&&!bridge){
     const d=board+(city?13:7)+rnd()*(city?26:24),o=atS(s,a*d,-.38);
     if(!clear(o,city?23:15))continue;
     if(city){
      const h=10+rnd()*(monaco?22:47),col=[0x747c8a,0xe6c6a4,0xa9bbc1,0xded3bf,0x7592a2][Math.floor(rnd()*5)];
      b.box(o.x,o.y+h*.5-2,o.z,12,h+4,10,col);
      for(let j=3;j<h-1;j+=3.8)b.box(o.x,o.y+j,o.z,12.09,1.9,10.09,0x3d5367)
     }else if(!sand||rnd()>.89){
      const h=(spa?9:5.7)+rnd()*9;
      trees.push([o.x,o.y-1.11,o.z,h+2,rnd()*TAU,.68+rnd()*.47]);
      if(!sand)for(let k=0;k<6;k++){
       const p=atS(s+(rnd()-.5)*18,a*(board+9+22*rnd()+k*3),-2.7-rnd()*1.7);
       if(clear(p,17))trees.push([p.x,p.y,p.z,h*.66+9*rnd()+6,rnd()*TAU,.57+rnd()*.61])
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
  b.mesh(scene);l.mesh(scene,'flat');crowd.mesh(scene,'flat');woodlot(scene,trees,foliageTex)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(roadXYZ,3));g.setAttribute('uv',new T.Float32BufferAttribute(roadUV,2));g.computeVertexNormals();
 scene.add(new T.Mesh(g,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide})));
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
 return {scene,sky}
}
const edgeStone=0x5e6572;
