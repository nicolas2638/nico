const fs=require('node:fs'),THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
// Use the game's actual camera branch, with no renderer or WebGL context.
const game=fs.readFileSync('build/index.html','utf8').split('<script>')[2];
const code=game.split('const $=id=>')[0];
const move=game.slice(game.indexOf('function moveCar('),game.indexOf('function renderRace('));
const view=game.split('if(sourceInside){')[1].split('}else if(follow){')[0];
eval(code+move+`
const assert=require('node:assert/strict');
for(const key of Object.keys(PHOTO06_ASSETS))if(/[.](jpg|webp)$/.test(key))photo06.images.set(key,{width:512,height:512});
photo06.ready=true;
const track=buildTrack(ROUTES[0]);
let sim,player,camera;
for(const name of ['model-y-2021','model3']){
 const car=cars.find(c=>c.mesh11===name),paint='#a92631';
 sim=new Session(track,car,{mode:'free',laps:1,assist:'normal',light:'day'});
 player=buildCar(car,paint);
 const d=attachSourceScreen12(player,car,track,paint,{mirrorTexture:new T.Texture(),parkingTexture:new T.Texture()});
 updateSourceScreen12(player,sim,true);
 const ray=new T.Raycaster(),seat=new T.Vector3().fromArray(sourceEye12(car));
 function first(pt){
  ray.setFromCamera(pt,camera);
  return ray.intersectObject(player,true).find(h=>{
   for(let o=h.object;o;o=o.parent)if(!o.visible)return false;
   return !h.object.material.transparent
  })
 }
 function aim(s,angleX=0,angleY=0){
  sim.s=s;sim.v=24;
  const p=track.atS(s,sim.d),a=p.a+sim.yaw,fx=Math.sin(a),fz=-Math.cos(a);
  moveCar(player,sim,0);
  ${view}
  player.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  assert(player.worldToLocal(camera.position.clone()).distanceTo(seat)<1e-8,name+' siège '+s)
 }
 for(const aspect of [1366/768,874/402]){
  camera=new T.PerspectiveCamera(sourcePerspective13(aspect,true)+(name==='model3'?5:0),aspect,.075,1000);
  for(let s=0;s<track.length;s+=10){
   sim.bodyPitch=.025*Math.sin(s);sim.bodyRoll=.04*Math.cos(s);aim(s)
  }
  sim.bodyPitch=sim.bodyRoll=0;
  for(const s of [0,610,1000,1055,2000,4200]){
   aim(s);
   const h=first(new T.Vector2());
   assert(!h||h.distance>.4,name+' obstacle '+h?.object.name+' à '+s);
   aim(s,.055,-.02);
   const t=d.art.targets.find(t=>t.key==='climate'),p=d.screen.geometry.parameters;
   const pt=d.screen.localToWorld(new T.Vector3(((t.x+t.a/2)/1152-.5)*p.width,(.5-(t.y+t.b/2)/698)*p.height,0)).project(camera);
   assert(Math.abs(pt.x)<1&&Math.abs(pt.y)<1);
   assert.equal(sourceScreenHit12(pt.x,pt.y)?.key,t.key);
   const hit=first(pt);
   assert(hit?.object===d.screen,name+' écran masqué par '+hit?.object.name+' à '+s)
  }
 }
 assert(act(sim,'climate'));assert.equal(sim.control.tablet,3);
 console.log(name,'Spa, caméra et climatisation vérifiées sur PC et mobile');
 dispose(player)
}
`);
