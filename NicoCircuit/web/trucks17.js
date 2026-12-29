// Two independent surface layouts for the folded pickup and the tractor.
// Local coordinates in metres. The nose is at negative Z.
function truck17(root,q,car,p,m,low){
 const half=p.w/2,F=-p.l/2,R=-F,zf=F+p.front,zr=zf+p.wb;
 const tractor=p.type==='truck';
 const face=(material,a,b,c,d)=>q.grid(material,1,1,(u,v)=>u?(v?c:b):(v?d:a));
 const rail=(material,a,b,c,d,r=.005)=>{
  face(material,a,b,c,d);
  if(!low){q.rod('edge',r,a,d);q.rod('edge',r,b,c)}
 };
 function blend(a,b,t){return a.map((v,i)=>mix(v,b[i],t))}
 function link(mat,vertices,r){
  for(let i=1;i<vertices.length;i++)q.rod(mat,r,vertices[i-1],vertices[i],6)
 }
 function block(mat,center,extent,power=.22,pitch=0){
  q.volume(mat,center,extent,power,pitch,low?8:20)
 }

 // Planar stainless-steel folds. The selector controls the wrap colour.
 // The wheel arch has three independent paths: cutout, flare and liner.
 function cyber(){
  const X=half-.054,S=.315;
  m.paint.metalness=.68;m.paint.roughness=.314;
  m.spoke.color.setHex(0x282c33);m.spoke.roughness=.35;
  if(car.name.includes('Cyberbeast'))m.brakes.color.setHex(0xc0231b);
  const cowl=-1.67,kink=-.12,bed=1.06;
  const belt=z=>.965+.196*clamp((z-F)/(cowl-F),0,1)+.109*(z-F)/p.l;
  const line=z=>z<kink?mix(.965,p.h,(z-F)/(kink-F)):mix(p.h,belt(R),(z-kink)/(R-kink));
  const top=(s,z,h=0)=>[s*(.96-(line(z)-belt(z))*.25),line(z)+h,z];
  const side=(s,z,y,dx=0)=>[s*(X-.086*Math.max(0,.72-y)-.064*Math.max(0,y-.72)+dx),y,z];
  const rim=(s,z,dx)=>side(s,z,belt(z),dx);

  const bars=[[-.589,S],[-.475,.758],[-.274,.991],[.274,.991],[.475,.758],[.589,S]];
  const opening=[[-.512,S],[-.419,.709],[-.234,.936],[.234,.936],[.419,.709],[.512,S]];
  // A sealed central floor and dished wheelhouses leave the tires free to steer.
  face('liner',[-.7,S,F],[.7,S,F],[.7,S,R],[-.7,S,R]);
  for(const s of [-1,1]){
   const flank=(a,b,h0,h1)=>{
    const row=(z,h)=>side(s,z,h);
    const v0=row(a,h0),v1=row(b,h1),c0=row(a,Math.max(h0,.72)),c1=row(b,Math.max(h1,.72));
    if(h0<.72||h1<.72)face('paint',v0,v1,c1,c0);
    face('paint',c0,c1,rim(s,b),rim(s,a));
   };
   for(const [a,b] of [[F,zf-.589],[zf+.589,zr-.589],[zr+.589,R]]){
    flank(a,b,S,S);
    const lo=z=>side(s,z,S,.018),hi=z=>side(s,z,S+.092,.019);
    face('rubber',lo(a),lo(b),hi(b),hi(a));
    face('liner',lo(a),lo(b),[.69*s,S,b],[.69*s,S,a]);
    if(!low)q.rod('trim',.009,hi(a),hi(b))
   }
   for(const z of [zf,zr]){
    const map=(k,i,x)=>[s*x,k[i][1],z+k[i][0]];
    for(let i=0;i<5;i++){
     const [a,y]=bars[i],[b,t]=bars[i+1];
     if(a+z<cowl&&b+z>cowl){
      const cross=mix(y,t,(cowl-a-z)/(b-a));
      flank(a+z,cowl,y,cross);flank(cowl,b+z,cross,t)
     }else flank(a+z,b+z,y,t);
     const o=j=>map(bars,j,half-.018),cut=j=>map(opening,j,half);
     const inset=j=>map(opening,j,.628);
     face('edge',o(i),o(i+1),cut(i+1),cut(i));
     face('trim',side(s,z+a,y),side(s,z+b,t),o(i+1),o(i));
     face('liner',cut(i),cut(i+1),inset(i+1),inset(i));
     face('liner',inset(i),inset(i+1),[s*.628,S,z+opening[i+1][0]],[s*.628,S,z+opening[i][0]]);
     if(!low)q.rod('trim',.0045,o(i),o(i+1))
    }
    const turn=z===zf?(s<0?'left':'right'):'ruby';
    q.rod(turn,.012,[s*(half+.001),.724,z-.453],[s*(half+.001),.81,z-.388])
   }
   // Cut the side glass at the B-pillar; the rear sail joins the bed cover.
   const limits=[F,cowl,kink,.064,bed,R];
   for(let j=1;j<limits.length;j++){
    const a=limits[j-1],b=limits[j];
    face(j===1||j===5?'paint':'glass',rim(s,a),rim(s,b),top(s,b),top(s,a));
    if(j>1&&j<5)q.rod('black',.015,rim(s,a),rim(s,b));
    if(!low)q.rod(j===1?'paint':'trim',j===1?.008:.017,top(s,a),top(s,b))
   }
   for(const z of [cowl,.064,bed]){
    const dir=z===bed?-1:1;
    const inset=z+dir*(z===bed?.103:.063);
    face('black',rim(s,z,.005),rim(s,inset,.005),top(s,inset,.006),top(s,z,.006))
   }
   q.rod('paint',.018,rim(s,bed),top(s,bed));
   if(!low){
    for(const z of [-1.22,.056,1.036]){
     link('edge',[rim(s,z,.004),side(s,z,.72,.004),side(s,z+.006,S+.09,.005)],.0046)
    }
    const v=[s*1.104,1.293,-1.12];
    q.rod('black',.021,side(s,-1.226,1.17),v);
    block('black',v,[.126,.057,.089],.44,.09);
    block('mirror',[v[0],v[1],v[2]+.073],[.113,.046,.017],.34);
    block('upholstery',[s*.447,1.20,.148],[.223,.188,.07],.57,.14);
    block('black',[s*.447,1.423,.187],[.131,.112,.069],.44);
    block('black',[s*.951,.928,zf+.645],[.039,.042,.044],.48)
   }
  }
  for(const [a,b,mat] of [[F,cowl,'paint'],[cowl,kink,'glass'],[kink,bed,'black']]){
   face(mat,top(-1,a),top(1,a),top(1,b),top(-1,b));
   if(!low&&a!==F)q.rod('black',.017,top(-1,a),top(1,a))
  }
  face('black',rim(-1,bed),rim(1,bed),top(1,bed),top(-1,bed));
  face('liner',rim(-1,cowl),rim(1,cowl),rim(1,bed),rim(-1,bed));
  if(!low){
   // Single windshield wiper and dashboard.
   q.rod('edge',.014,top(-.926,cowl+.021,.019),top(-.93,kink-.164,.019));
   block('black',[0,1.214,-1.102],[.867,.05,.22],.38)
  }
  const cover=(s,z,dy=0)=>[.815*s,line(z)-.037+dy,z];
  face('edge',cover(-1,bed),cover(1,bed),cover(1,R),cover(-1,R));
  for(const s of [-1,1]){
   face('paint',top(s,bed),cover(s,bed),cover(s,R),top(s,R));
   q.rod('trim',.017,cover(s,bed),cover(s,R))
  }
  if(!low)for(let i=1;i<23;i++){
   const z=mix(bed,R,i/23);q.rod('trim',.0056,cover(-1,z,.004),cover(1,z,.004))
  }
  // Wraparound blades, recessed headlamps and black lower valances.
  for(const z of [F,R]){
   const front=z===F,sign=front?-1:1;
   const lampY=front?.919:1.156;
   const faceAt=(s,y,d=0)=>[...side(s,z,y).slice(0,2),z+d*sign];
   const band=(k,y0,y1,d0,d1)=>face(k,faceAt(-1,y0,d0),faceAt(1,y0,d0),faceAt(1,y1,d1),faceAt(-1,y1,d1));
   band('edge',S,.411,-.112,.008);band('black',.411,.552,.008,.01);
   band('paint',.552,lampY-.045,.01,.009);band('optic',lampY-.045,lampY+.036,.009,.009);
   band('paint',lampY+.036,belt(z),.009,0);
   face('paint',rim(-1,z),rim(1,z),top(1,z),top(-1,z));
   band(front?'running':'tail',lampY-.015,lampY+.012,.014,.014);
   for(const s of [-1,1]){
    const turn=s<0?'left':'right',left=[s*.711,.526,z+sign*.026],right=[s*.953,.526,z+sign*.026];
    q.rod(front?'head':'ruby',.023,left,right,9);
    if(!front)q.rod('reverseLens',.016,[s*.551,.526,z+.026],[s*.683,.526,z+.026]);
    q.rod(turn,.012,[s*.851,lampY,z+.018*sign],[s*.944,lampY,z+.018*sign]);
    if(!low){
     block('edge',[s*.856,.43,z+.032*sign],[.126,.067,.042],.31);
     q.rod('running',.008,[s*.904,lampY+.02,z+.018*sign],[s*.946,lampY+.02,z+.018*sign]);
     if(!front)q.rod('stop',.017,[s*.95,lampY,z+.017],[s*.95,.989,z+.017]);
    }
   }
   if(!low){
    if(front){
     block('liner',[0,.429,F-.012],[.542,.061,.024]);
     for(let i=0;i<4;i++)q.rod('trim',.005,[-.514,.39+.022*i,F-.037],[.514,.39+.022*i,F-.037])
    }else{
     block('edge',[0,.459,R+.016],[.252,.079,.016]);
     block('trim',[0,.46,R+.036],[.236,.066,.007]);
     q.rod('stop',.012,[-.278,1.244,R+.012],[.278,1.244,R+.012])
    }
   }
  }
 }
 // Tilted, rounded cab, twin rear axles, exposed fifth wheel and chassis.
 function semi(){
  const rows=[
   [.286,1.10,F+.098,-.035],[.387,1.19,F+.017,.035],[.675,1.215,F+.002,.058],
   [.954,1.222,F+.015,.067],[1.22,1.224,F+.058,.065],[1.31,1.223,F+.074,.087],
   [1.59,1.221,F+.155,.149],[1.94,1.214,F+.304,.193],[2.39,1.208,F+.535,.216],
   [2.77,1.197,F+.756,.264],[2.87,1.191,F+.824,.298],[3.22,1.178,F+1.04,.494],
   [3.59,1.13,F+1.381,.613],[3.794,1.065,F+1.616,.668],[3.896,.939,F+1.853,.673],
   [3.95,.816,F+2.189,.651]
  ];
  const contour=(i,u)=>{
   const [y,x,z]=rows[i];return [x*u,y,z+u*u*.169+u**8*.169]
  };
  const corners=(i,s)=>contour(i,s);
  function rowsOf(mat,from,to){
   q.grid(mat,low?10:32,to-from,(u,v,i,j)=>contour(from+j,2*u-1))
  }
  rowsOf('trim',0,1);rowsOf('paint',1,5);rowsOf('glass',5,9);rowsOf('black',9,10);rowsOf('paint',10,15);
  face('paint',corners(15,-1),corners(15,1),[.816,3.95,.651],[-.816,3.95,.651]);
  for(let i=0;i<15;i++){
   const rear=(j,s)=>[rows[j][1]*s,rows[j][0],rows[j][3]];
   face('trim',rear(i,-1),rear(i,1),rear(i+1,1),rear(i+1,-1));
   for(const s of [-1,1]){
    const split=j=>blend(corners(j,s),rear(j,s),.71);
    const mat=i>=5&&i<9?'glass':i===9?'black':'paint';
    // The front wheel sits inside a pressed steel arch rather than behind
    // a solid painted side. The recess runs all the way to the sill.
    if(i<4){
     // Sample the top of the arch along the wheel, up to the shoulder.
     for(const dir of [-1,1]){
      const outer=dir<0?corners:rear;
      const start=outer(i,s),end=outer(i+1,s);
      const arc=t=>{
       const pt=blend(start,end,t);
       const dy=Math.max(0,pt[1]-p.wheel);
       pt[2]=zf+dir*Math.sqrt(Math.max(0,.592**2-dy**2));
       return pt
      };
      const steps=low?2:10;
      q.grid('paint',1,steps,(u,v)=>u?arc(v):blend(start,end,v));
      q.grid('liner',1,steps,(u,v)=>{
       const pt=arc(v);pt[0]*=1-.327*u;return pt
      })
     }
    }else{
     face(mat,corners(i,s),split(i),split(i+1),corners(i+1,s));
     face('paint',split(i),rear(i,s),rear(i+1,s),split(i+1));
     if(!low&&i<10){
      q.rod('black',.036,corners(i,s),corners(i+1,s));
      q.rod('trim',.027,split(i),split(i+1))
     }
    }
   }
  }
  // Driver, bulkhead and dark interior behind the glazing.
  block('liner',[0,1.256,-1.249],[1.177,.089,1.44]);
  block('upholstery',[0,1.903,-.374],[.951,.734,.22]);
  block('trim',[0,2.77,-.915],[1.148,.074,1.177]);
  for(const s of [-1,1]){
   block('trim',[s*.44,.626,.487],[.104,.126,2.571]);
   block('rubber',[s*.837,.522,.011],[.296,.228,1.081]);
   q.grid('edge',low?10:27,1,(u,v)=>[s*(.78+v*.49),p.wheel+.59*Math.sin(u*Math.PI),zf+.59*Math.cos(u*Math.PI)]);
   q.grid('trim',low?10:27,1,(u,v)=>[s*1.27,p.wheel+(.614-v*.05)*Math.sin(u*Math.PI),zf+(.614-v*.05)*Math.cos(u*Math.PI)]);
   const frontBand=(name,i,y,h,dx)=>{
    q.grid(name,10,1,(u,v)=>{
     const pt=contour(i,s*(.727+.237*u));return [pt[0],y+u*.094+h*v,pt[2]-dx]
    })
   };
   frontBand('optic',3,.731,.204,.014);frontBand('head',3,.762,.093,.027);
   frontBand('running',3,.89,.032,.03);frontBand(s<0?'left':'right',3,.846,.022,.03);
   block('edge',[s*.932,1.098,zr+.504],[.321,.036,1.132]);
   block('trim',[s*.902,.623,R-.147],[.317,.136,.075]);
   block('tail',[s*.913,.657,R-.067],[.224,.058,.017]);
   block('reverseLens',[s*.804,.562,R-.067],[.103,.026,.015]);
   if(!low){
    for(let i=0;i<4;i++)block('trim',[s*1.219,.426+i*.19,-.794],[.046,.044,.46]);
    block('black',[s*1.318,1.932,-1.883],[.08,.14,.12],.55);
    q.rod('edge',.027,[s*1.178,1.849,-1.89],[s*1.316,1.903,-1.878]);
    q.rod('edge',.014,[s*1.21,1.28,-.427],[s*1.19,2.828,-.415]);
    block('trim',[s*1.222,1.197,-.632],[.012,.025,.104],.65);
    q.rod('trim',.006,[s*1.221,1.279,-.427],[s*1.219,.343,-.427]);
    q.rod('black',.012,[s*.306,1.326,F+.074],[s*.636,1.503,F+.145]);
    q.rod('trim',.017,[s*.181,1.496,F+.112],[s*.916,1.547,F+.209]);
    for(let i=0;i<4;i++)block('edge',[s*.559,.594,.45+i*.263],[.058,.083,.086])
   }
  }
  block('edge',[0,.707,R-.263],[.773,.102,.136]);
  block('black',[0,.789,zr+.413],[.64,.056,.589],.87);
  block('trim',[0,.826,zr+.425],[.552,.044,.472],.96);
  block('liner',[0,.502,F-.012],[.782,.133,.037],.35);
  for(let i=0;i<6;i++)q.rod('trim',.008,[-.692,.432+i*.028,F-.052],[.692,.432+i*.028,F-.052]);
  q.rod('stop',.025,[-.31,.731,R-.105],[.31,.731,R-.105])
 }
 if(tractor)semi();else cyber();
 const result=finishCar17(root,q,car,p,m,low);
 if(tractor){
  const wheels=result.userData.wheels11;
  for(const w of wheels.filter(k=>!k.front)){
   const hub=w.hub.clone(),spin=hub.children[w.hub.children.indexOf(w.spin)];
   hub.position.z+=1.098;root.add(hub);wheels.push({hub,spin,front:false,r:w.r});
   hub.traverse(o=>{if(o.isMesh)result.userData.triangles11+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3})
  }
 }
 return result
}
