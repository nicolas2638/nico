// Verify the new body construction at the same profile key, including all
// applicable body types, official exact dimensions and stable save keys.
const fs=require('node:fs'),assert=require('node:assert/strict');
const THREE=require('../web/three.min.js'),noop=()=>{};
const document={createElement:()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:s=>({width:String(s).length*12})},{get:(o,k)=>k in o?o[k]:noop})})};
const game=fs.readFileSync('build/index.html','utf8').split('<script>')[2].split('const $=id=>')[0];
const api=new Function('THREE','document',game+'\nreturn {cars,ROUTES,seedFor,profile17,bodyProfile17,shape18,paneRise21,electric22,contour22,photoCurve19,glassRise18,archEnvelope18,bodyContour18,wheelFit18,buildCar,dispose}')(THREE,document);
const {cars,ROUTES,seedFor,profile17,bodyProfile17,shape18,paneRise21,electric22,contour22,photoCurve19,glassRise18,archEnvelope18,bodyContour18,wheelFit18,buildCar,dispose}=api;
assert.equal(cars.length,840);assert.equal(ROUTES.length,40);
assert.equal(seedFor(cars.slice(0,837).map(c=>c.key).join('\n')),3437463378);
const sections=new Set(),measured=new Set(),labels=[];
const narrowCanopies=new Set(['Aston Martin Valhalla','Aston Martin Valkyrie',
 'Mercedes-Benz AMG One','Mercedes-Benz CLK GTR','McLaren Speedtail','Toyota GR010']);
let roads=0,special=0,verifiedWheels=0;
for(const c of cars){
 const p=profile17(c);assert(p);
 if(['truck','cyber','formula'].includes(p.type)){special++;continue}
 roads++;
 const [foot,crown,bend,back,scuttle,boot,width,round]=bodyProfile17(c,p);
 assert([foot,crown,bend,back,scuttle,boot,width,round].every(Number.isFinite),c.key);
 assert(foot>0&&foot<crown&&crown<bend&&bend<back&&back<1,c.key+' greenhouse');
 // Some two-seat prototypes have a central canopy and the Beetle's
 // deck extends below the belt. Keep stricter bounds on ordinary profiles.
 assert(width>(narrowCanopies.has(c.key)?.53:.6)&&width<.95&&scuttle>.4&&
        boot>(c.key==='Volkswagen Coccinelle'?.38:.4),c.key+' height/width');
 const design=shape18(c,p);
 const ref=electric22(c,p)||contour22(c,p);
 if(ref){
  measured.add(ref);labels.push(c.key);
  for(const line of [ref.top,ref.belt]){
   assert.equal(line[0][0],0);assert.equal(line.at(-1)[0],1);
   for(let i=0;i<line.length;i++){
    const [x,h]=line[i];
    assert(i===0||x>line[i-1][0],c.key+' station order');
    assert(h>0&&h<=1.01&&Math.abs(photoCurve19(line,x)-h)<1e-8,c.key+' landmark');
   }
  }
  for(let i=0;i<=100;i++){
   const x=i/100,y=photoCurve19(ref.top,x);
   assert(Number.isFinite(y)&&y<=1.01&&y>0,c.key+' height');
   if(x>=crown&&x<=bend)assert(y>photoCurve19(ref.belt,x),c.key+' roof clearance')
  }
 }
 sections.add(JSON.stringify(design.section));
 assert(design.photo||Object.keys(design).length>1,c.key+' missing profile');
 for(const k of ['corner','rearCorner','archTrim','glassBow','taper','rearTaper','noseDrop']){
  if(k in design)assert(design[k]>=0&&design[k]<.5,c.key+' '+k)
 }
 for(const curvature of [design.frontRise??.391,design.rearRise??.427]){
  assert.equal(paneRise21(0,curvature),0);
  assert(Math.abs(paneRise21(1,curvature)-1)<1e-8);
  let y=0;
  for(let n=1;n<=64;n++){
   const h=paneRise21(n/64,curvature);
   assert(h>=y&&h<=1.00001,c.key+' glazing');y=h
  }
 }
 const shape=bodyContour18(c,p,round);
 assert(shape.corner>=.075&&shape.corner<=.36&&shape.shoulder<.03&&shape.roofArc>0,c.key+' contour');
 // A glass point at half-run must stay below 57% elevation instead of ballooning.
 assert(glassRise18(.5,round)<.57);
 assert(Math.abs(glassRise18(0,round))<1e-8&&Math.abs(glassRise18(1,round)-1)<1e-8);
 let prev=-1;for(let i=0;i<=100;i++){const y=glassRise18(i/100,round);assert(y>=prev-1e-9&&y>=0&&y<1.00001);prev=y}
 const r=p.wheel,arch=r+.04;
 assert(Math.abs(archEnvelope18(p.front,p.front,r,arch)-r-arch)<1e-8);
 assert.equal(archEnvelope18(p.front+arch+.01,p.front,r,arch),0);
 for(const front of [true,false]){
  const spec=wheelFit18(c,p,front);if(spec){verifiedWheels++;assert(spec.track>1&&spec.track<p.w&&spec.width>(c.brand==='Fiat'&&c.name.startsWith('Panda')?.13:.17)&&spec.width<.30)}
 }
}
assert.equal(roads+special,840);
assert(sections.size>=296);
assert(measured.size>=25);
console.log(measured.size,'manufacturer profiles for',labels.length,'cars');
assert.notEqual(electric22(cars[0],profile17(cars[0])),electric22(cars[3],profile17(cars[3])));
assert.notEqual(electric22(cars[6],profile17(cars[6])),electric22(cars[9],profile17(cars[9])));
console.log(sections.size,'distinct roof and belt sections');
const get=key=>cars.find(c=>c.key===key);
for(const [key,expected] of [
 ['Tesla Model S Plaid 2026',[5.046,1.987,1.43,2.96,.963]],
 ['Tesla Model Y Juniper',[4.797,1.92,1.621,2.89,.896]],
 ['Tesla Model X Plaid',[5.057,1.999,1.68,2.965,.988]],
 ['Tesla Model Y 2023',[4.751,1.921,1.624,2.890,.875]],
 ['BYD Dolphin 2023',[4.29,1.77,1.57,2.70,.83]],
 ['MINI Cooper SE',[3.858,1.756,1.460,2.526,.746]],
 ['Tesla Model 3 Highland',[4.720,1.850,1.440,2.875,.868]],
 ['Nissan Skyline GT-R R34',[4.600,1.780,1.360,2.665,.93]]
]){
 const c=get(key),p=profile17(c);assert.deepEqual([p.l,p.w,p.h,p.wb,p.front],expected);
 const root=buildCar(c,'#376d97',true,true);
 const wheels=root.userData.wheels11;for(const front of [true,false]){
  const spec=wheelFit18(c,p,front);
  if(spec){const [l,r]=wheels.filter(w=>w.front===front).map(w=>w.hub.position.x);assert(Math.abs(Math.abs(r-l)-spec.track)<1e-6,key+' track')}
 }
 dispose(root)
}
assert.equal(profile17(get('MINI Cooper S Cabrio')).type,'roadster');
assert.equal(profile17(get('MINI JCW Cabrio')).type,'roadster');
console.log(roads,'cabin silhouette profiles validated;',special,'specialized formula/truck/cyber profiles kept;',verifiedWheels,'verified model/axle geometry overrides.');
