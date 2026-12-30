// Interactive cockpit only. The licensed Tesla cameras use the original vehicle space.
function dashSurface15(id){
 const palette={
  black:[0x121418,.58,0], marine:[0x273b4a,.76,.02], mist:[0x78929d,.66,.05],
  pillar:[0x988f84,.91,0], pillarD:[0x46525c,.95,0], pillarS:[0x343338,.92,0],
  aluminium:[0xaeb0b1,.34,.78]
 };
 const timber=id==='oak'||id==='walnut',grip=id==='rim';
 let mat;
 if(timber){
  mat=photoMaterial06('wood',{color:id==='walnut'?0x82594a:0xbf9a76,repeatX:1.75,repeatY:.13,normal:.2,roughness:.65,env:.32});
 }else if(grip||id==='grain'){
  mat=photoMaterial06('leather',{color:grip?0xb7b9b8:0xe5e5e5,repeatX:grip?6:9,repeatY:grip?.64:2.1,normal:.31,roughness:.84,env:.26});
 }else{
  const [color,roughness,metalness]=palette[id];
  mat=new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:.46,side:T.DoubleSide});
 }
 mat.vertexColors=true;
 return mat
}
function dashMesh15(parent,kind){
 const bytes=pako11.inflate(Uint8Array.from(atob(PHOTO06_ASSETS['dash15-'+kind+'.mesh']),c=>c.charCodeAt(0)));
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),mats=new Map();
 let pos=0;
 while(pos<v.byteLength){
  const key=String.fromCharCode(...bytes.subarray(pos,pos+12)).replace(/\0+$/,'');
  const nv=v.getUint16(pos+12,true),ni=3*v.getUint16(pos+14,true);
  pos+=16;
  const xyz=new Float32Array(nv*3),normal=new Int8Array(nv*3),uv=new Uint8Array(nv*2),rgb=new Uint8Array(nv*3);
  for(let i=0;i<nv;i++,pos+=12){
   for(let j=0;j<3;j++){
    xyz[i*3+j]=v.getInt16(pos+2*j,true)/16000;
    normal[i*3+j]=v.getInt8(pos+6+j);
    rgb[i*3+j]=bytes[pos+11]
   }
   uv[i*2]=bytes[pos+9];uv[i*2+1]=bytes[pos+10]
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(xyz,3));
  g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
  g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
  g.setAttribute('color',new T.BufferAttribute(rgb,3,true));
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,bytes.byteOffset+pos,ni),1));
  pos+=ni*2;
  if(!mats.has(key)){
   const mat=dashSurface15(key);
   if(kind==='d'&&['marine','mist','pillarD'].includes(key)){mat.color.setHex(key==='mist'?0x77797a:key==='marine'?0x26292d:0x393c40);mat.roughness=.82}
   mats.set(key,mat)
  }
  const mesh=quadMesh(parent,g,mats.get(key));
  mesh.name='dash15-'+kind+'-'+key;mesh.userData.dash15=kind
 }
}

// Vertical louvres, recessed cambered bezel and satin insert around the Model S screen.
function saloonConsole15(scene,display){
 const black=new T.MeshStandardMaterial({color:0x101217,roughness:.4,metalness:.1});
 const alloy=new T.MeshStandardMaterial({color:0xb5b7ba,roughness:.35,metalness:.75,envMapIntensity:.62});
 const screen=display(.403,-.322,-.704,.352,.216,'vertical',-.214,-.108);
 screen.rotation.z=A;
 screen.userData.portrait15=true;
 const pod=new T.Group();
 scene.add(pod);pod.position.copy(screen.position);pod.rotation.set(-.214,-.108,0,'YXZ');
 molded(pod,alloy,0,0,-.042,.329,.396,.059,.041,.006);
 molded(pod,black,0,0,-.03,.319,.386,.044,.035,.005);
 const fins=new Batch();
 for(const d of [-1,1]){
  const x=d*.137;
  molded(pod,alloy,x,.022,-.007,.036,.277,.013,.012,.002);
  molded(pod,black,x,.022,-.002,.031,.272,.008,.01,.001);
  for(let i=0;i<19;i++)fins.box(x,.146-i*.0138,.002,.029,.0022,.008,0x353639,0,.26);
  molded(pod,alloy,x,.037,.006,.029,.006,.008,.002,.001)
 }
 fins.mesh(pod);
 const cluster=display(0,-.216,-.718,.302,.109,'cluster',-.145);
 molded(cluster,black,0,0,-.03,.354,.146,.039,.037,.005);
 molded(cluster,alloy,0,0,-.018,.33,.13,.023,.027,.003);
 // Recessed defroster and outboard vents.
 for(const x of [-.333,1.103]){
  const vent=new T.Group();scene.add(vent);
  vent.position.set(x,-.256,-.755);vent.rotation.y=x<0?.29:-.32;
  molded(vent,alloy,0,0,0,.119,.084,.032,.024,.004);
  molded(vent,black,0,0,.011,.113,.078,.018,.021,.003);
  const slats=new Batch();
  for(let i=-3;i<=3;i++)slats.box(0,i*.009,.022,.10-.001*i*i,.002,.01,0x3c4042,0,.25);
  slats.mesh(vent);molded(vent,alloy,0,0,.028,.034,.006,.007,.002,.001)
 }
}

function turbine15(parent){
 // Stamped vanes twist from the centre to the outer ring. This group rotates with the input.
 const rotor=new T.Group();parent.add(rotor);
 const blades=new T.MeshStandardMaterial({color:0x656e73,metalness:.59,roughness:.41,side:T.DoubleSide});
 const pts=[],idx=[];
 for(let blade=0;blade<7;blade++){
  const start=pts.length/3;
  for(let j=0;j<=9;j++){
   const r=.012+j*.00391,t=j/9,a=blade*TAU/7+.36*t;
   for(let k=0;k<3;k++){
    const phi=a+(k-1)*(.18+.05*(1-t));
    pts.push(Math.sin(phi)*r,Math.cos(phi)*r,.026+.004*t+.0023*k-.0015*(k-1)**2)
   }
   if(j)for(let k=0;k<2;k++){
    const i=start+(j-1)*3+k;idx.push(i,i+3,i+1,i+1,i+3,i+4)
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();
 quadMesh(rotor,g,blades);
 return rotor
}
