// Projection des commandes 3D et vérification des coordonnées tactiles des écrans.
const fs=require('node:fs'),THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const source=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0]
try{eval(source+`
const track=buildTrack(ROUTES[0]),paint='#812730';
for(const id of [0,27,cars.findIndex(c=>c.plaid16)]){
 const car=cars[id],s=new Session(track,car,{mode:'free',light:'day'});
 if(!s.control.model)throw Error(car.key);
 let cmd='';const v=cockpit(car,paint,track,key=>{cmd=key});
 const readable=v.hits.filter(a=>typeof a.userData.key==='string');
 const keys=new Set(readable.map(a=>a.userData.key));
 for(const aspect of [874/402,1366/768]){
  const cam=new T.PerspectiveCamera(clamp(68-(aspect-1.6)*11,53,70),aspect,.075,1000);
  const hits=new Set(),shown=new Set();
  for(let f=0;f<=6;f++){
   s.control.focus=f;
   for(let j=0;j<8;j++){s.control.elapsed+=.11;v.update(s,cam,0,0)}
   v.scene.updateMatrixWorld(true);v.eye.updateMatrixWorld(true);
   for(const obj of v.hits){
    const key=obj.userData.key;
    let pos=obj.getWorldPosition(new THREE.Vector3()).project(v.eye);
    if(Math.abs(pos.x)>.995||Math.abs(pos.y)>.99||pos.z>1||pos.z<0)continue;
    if(f>0&&(pos.y<-.742||pos.y>.82&&pos.x>.48))continue;
    cmd='';v.tap(pos.x,pos.y);
    if(cmd===key){hits.add(obj);shown.add(key)}
    if(f===0&&['rotate','horn'].includes(key)&&cmd!==key)throw Error(key+' failed')
   }
  }
  const missing=readable.filter(e=>!hits.has(e)).map(e=>e.userData.key);
  if(missing.length)throw Error(car.key+' '+missing.join(', '));
  console.log(car.key,aspect,hits.size,'zones 3D accessibles');
 }
 let tests=0;
 for(const d of v.displays){
  const c=s.control;
  for(const rotated of s.control.model==='Y'?[false]:[false,true])for(let n=0;n<11;n++){
   c.rotated=rotated;c.tablet=n;d.art.render(s);
   for(const t of d.art.targets){
    const x=(t.x+t.a/2)/(d.format==='cluster'?854:rotated?698:1152),y=(t.y+t.b/2)/(d.format==='cluster'?328:rotated?1152:698);
    const uv=rotated&&d.format!=='cluster'?{x:1-y,y:1-x}:{x,y:1-y};
    const r=d.art.command(uv,c);
    if(t.key!=='screen'&&r!==t.key)throw Error('Écran '+t.key+' obtenu '+r);
    keys.add(t.key);tests++
   }
  }
 }
 for(const k of keys){
  const session=new Session(track,car,{mode:'free',light:'day'});const msg=act(session,k);
  if(!msg)throw Error('Missing '+k);
 }
 console.log('screen tests',tests,'total keys',keys.size)
 const c=s.control,d=v.displays[0];c.focus=2;
 for(const aspect of [874/402,1366/768]){
 const cam=new T.PerspectiveCamera(62,aspect,.075,1000);
 for(const rotated of s.control.model==='Y'?[false]:[false,true]){
 let misses={},tests=0; c.rotated=rotated;c.rotateAngle=+rotated;
 for(let n=0;n<11;n++){
  c.tablet=n;
  for(let f=0;f<7;f++){c.elapsed+=.12;v.update(s,cam,0,0)}
  v.scene.updateMatrixWorld(true);v.eye.updateMatrixWorld(true);
  for(const t of d.art.targets){
    const x=(t.x+t.a/2)/(rotated?698:1152),y=(t.y+t.b/2)/(rotated?1152:698);
    const uv=rotated?{x:1-y,y:1-x}:{x,y:1-y};
    const g=d.screen.geometry.parameters;
    const pos=d.screen.localToWorld(new T.Vector3((uv.x-.5)*g.width,(uv.y-.5)*g.height,0)).project(v.eye);
    cmd='';v.tap(pos.x,pos.y); tests++;
    if(cmd!==t.key||Math.abs(pos.x)>.995||Math.abs(pos.y)>.99||pos.y<-.742)misses[t.key]=[cmd,pos.x.toFixed(2),pos.y.toFixed(2)]
   }
 }
 if(Object.keys(misses).length)throw Error('Tablette inaccessible '+JSON.stringify(misses));
 console.log(car.key,aspect,rotated?'portrait':'paysage',tests,'touches de la tablette vérifiées en 3D')
 }
 }
 dispose(v.scene)
}
`)}catch(e){console.error(e.stack.slice(0,800));process.exitCode=1}
