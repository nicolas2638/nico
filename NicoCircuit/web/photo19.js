// Photo-referenced reconstruction, not image textures or photogrammetry.
// Coordinates are normalized manual landmarks from the publicly rendered
// manufacturer views. All photographs stay outside the packaged game.
// x is length from bumper to bumper, h is height above ground / real height.
const photoProfiles19=Object.freeze({
 y23:{
  // Tesla Model Y 2020–24 owner's manual, Exterior (front/side/rear).
  top:[[0,.446],[.04,.513],[.09,.569],[.15,.626],[.24,.678],[.28,.742],[.33,.827],[.38,.9],[.45,.966],[.52,.994],[.58,1],[.65,.98],[.73,.95],[.81,.9],[.88,.845],[.94,.786],[.985,.764],[1,.64]],
  belt:[[0,.445],[.09,.544],[.24,.661],[.39,.662],[.56,.686],[.73,.712],[.85,.721],[.93,.726],[1,.654]],
  rail:[.249,.522,.656,.921,.666,.711,.788,.25],
  src:"https://www.tesla.com/ownersmanual/2020_2024_modely/en_us/GUID-6C6C3944-9674-4E81-A0E8-94D60B6D87B9.html"
 },
 dolphin:{
  // EU dimensions and the actual cream-white side-view studio image.
  top:[[0,.43],[.028,.49],[.073,.575],[.145,.634],[.215,.682],[.29,.797],[.37,.901],[.45,.97],[.54,.998],[.62,1],[.73,.991],[.84,.968],[.9,.945],[.944,.81],[.978,.746],[1,.59]],
  belt:[[0,.45],[.065,.563],[.15,.632],[.23,.655],[.36,.676],[.53,.70],[.72,.725],[.86,.738],[.96,.724],[1,.666]],
  rail:[.226,.46,.802,.957,.645,.728,.81,.21],
  src:"https://www.byd.com/eu/electric-cars/dolphin"
 },
 miniJ01:{
  // MINI Belgium's dimensioned SE/J01 3/4 render; heights/curvature interpreted
  // from that view, rather than claimed as an orthographic measurement.
  top:[[0,.47],[.04,.585],[.095,.65],[.19,.695],[.257,.708],[.315,.895],[.385,.974],[.49,1],[.68,.993],[.79,.977],[.858,.951],[.922,.754],[.97,.691],[1,.61]],
  belt:[[0,.58],[.058,.642],[.17,.668],[.26,.683],[.48,.678],[.71,.686],[.86,.691],[.95,.681],[1,.61]],
  rail:[.263,.379,.84,.945,.681,.685,.845,.16],
  src:"https://www.mini.be/fr_BE/home/range/all-electric-mini-cooper/technical-data.html"
 }
});
function photoReference19(car){
 const panda=pandaReference19(car);if(panda)return panda;
 if(car.brand==='Tesla'&&/^Model Y (2023|Grande Autonomie|Performance)$/.test(car.name))return photoProfiles19.y23;
 if(car.brand==='BYD'&&/^Dolphin (2023|Active|Comfort|Design)$/.test(car.name))return photoProfiles19.dolphin;
 if(car.brand==='MINI'&&/^(Cooper E|Cooper SE|John Cooper Works E)$/.test(car.name))return photoProfiles19.miniJ01;
 return null;
}
// Monotone cubic Hermite interpolation: measured samples are exact and
// overshoot into the roof/glass/arches is prevented. Bounded on both ends.
function photoCurve19(points,t){
 t=clamp(t,points[0][0],points.at(-1)[0]);
 let i=0;while(i<points.length-2&&points[i+1][0]<t)i++;
 const [a,y]=points[i],[b,z]=points[i+1],h=b-a,d=(z-y)/h;
 const slope=j=>{
  if(j===0||j===points.length-1)return (points[Math.min(j+1,points.length-1)][1]-points[Math.max(j-1,0)][1])/(points[Math.min(j+1,points.length-1)][0]-points[Math.max(j-1,0)][0]);
  const p=(points[j][1]-points[j-1][1])/(points[j][0]-points[j-1][0]),q=(points[j+1][1]-points[j][1])/(points[j+1][0]-points[j][0]);
  return p*q<=0?0:2*p*q/(p+q);
 };
 const u=(t-a)/h,m=slope(i),n=slope(i+1);
 return (2*u*u*u-3*u*u+1)*y+(u*u*u-2*u*u+u)*h*m+(-2*u*u*u+3*u*u)*z+(u*u*u-u*u)*h*n
}
// A continuous surface refit of the existing dedicated Model Y shell using
// the measured longitudinal outline. Normal correction is analytic through
// the local Jacobian; independent from tire rotation, steering and physics.
const teslaSourceTop19=[[0,.722],[.05,.844],[.1,.908],[.15,.962],[.2,.997],[.25,1.084],[.3,1.208],[.35,1.341],[.4,1.446],[.45,1.529],[.5,1.563],[.55,1.571],[.6,1.569],[.65,1.558],[.7,1.530],[.75,1.492],[.8,1.443],[.85,1.362],[.9,1.271],[.95,1.193],[1,1.167]];
// The projected envelope includes a pixel-scale registration error and the
// antenna/trim. Low-pass the residual over 0.6m before deforming the skin;
// this prevents isolated photo landmarks from creating dents in the roof.
const photoDeltaCache19=new Map();
function photoDelta19(t,target,source,height,min,max){
 let values=photoDeltaCache19.get(target);
 if(!values){
  values=Array.from({length:257},(_,j)=>[-2,-1,0,1,2].reduce((sum,i)=>{
   const u=clamp(j/256+i*.0575,0,1);
   return sum+[1,4,6,4,1][i+2]*clamp(photoCurve19(target,u)*height-photoCurve19(source,u),min,max)/16
  },0));
  photoDeltaCache19.set(target,values)
 }
 const q=clamp(t,0,1)*256,j=Math.min(255,Math.floor(q));
 return mix(values[j],values[j+1],q-j)
}
function teslaHeight19(y,z){
 const t=clamp(z/4.75+.5,0,1);
 const delta=photoDelta19(t,photoProfiles19.y23.top,teslaSourceTop19,1.624,-.065,.115);
 const k=clamp((y-.59)/.80,0,1),blend=k*k*(3-2*k);
 return y+delta*blend
}
function refitExterior19(root,included,height,tag){
 const done=new Set(),h=.0005;
 for(const o of root.children){
  if(!o.isMesh||o.userData.wheel11||!included.test(o.name)||!o.geometry||done.has(o.geometry))continue;
  const g=o.geometry,p=g.attributes.position,n=g.attributes.normal;if(!p||!n)continue;done.add(g);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const a=(height(y+h,z)-height(y-h,z))/(2*h),b=(height(y,z+h)-height(y,z-h))/(2*h);
   const ny=n.getY(i)/a,nx=n.getX(i),nz=n.getZ(i)-b*ny,l=Math.hypot(nx,ny,nz)||1;
   p.setXYZ(i,x,height(y,z),z);n.setXYZ(i,nx/l,ny/l,nz/l)
  }
  p.needsUpdate=n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()
 }
 root.userData.photoRef19=tag
}

function refitTesla19(root,car){
 if(car.mesh11!=='model-y-2021')return;
 refitExterior19(root,/^(body|glass_body|metal|chrome|black|panoramic_roof14|exterior15_|glass_front_lights|glass_lights|chrome_rear|black2)/,teslaHeight19,'Tesla Model Y 2020–24')
}
const dolphinSourceTop19=[[0,.761],[.05,.924],[.1,.999],[.15,1.051],[.2,1.101],[.25,1.226],[.3,1.332],[.35,1.412],[.4,1.527],[.45,1.545],[.5,1.562],[.55,1.568],[.6,1.569],[.65,1.566],[.7,1.561],[.75,1.596],[.8,1.586],[.85,1.527],[.9,1.485],[.95,1.279],[1,1.066]];
function dolphinHeight19(y,z){
 const t=clamp(z/4.29+.5,0,1);
 const delta=photoDelta19(t,photoProfiles19.dolphin.top,dolphinSourceTop19,1.57,-.055,.042);
 const k=clamp((y-.65)/.82,0,1);
 return y+delta*k*k*(3-2*k)
}
function refitDolphin19(root){
 if(root)refitExterior19(root,/^(paint|glass|roof|tint|black|graphite|chrome|ruby|tail|brake|joint|rubber|optic|head|running|left|right|mirror)$/,dolphinHeight19,'BYD Dolphin EU')
}
