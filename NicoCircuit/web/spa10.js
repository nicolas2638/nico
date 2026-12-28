// Service public de Wallonie, Orthophotos 2024, CC BY 4.0.
// Geographic extent returned by ArcGIS export in EPSG:4326; original MIT centerline origin.
// The imagery is a real overhead view, not an actual road-level photo or a surveyed safety barrier.
const SPA_GEO10={lon0:5.96502,lat0:50.444251,west:5.952999082568808,east:5.984000917431194,south:50.42,north:50.453};
function spaUV10(track,x,z){
 const m=SPA_GEO10,lon=m.lon0+x/(track.scale*111320*Math.cos(m.lat0*Math.PI/180)),lat=m.lat0-z/(track.scale*111200);
 return [(lon-m.west)/(m.east-m.west),(lat-m.south)/(m.north-m.south)]
}
function spaGeo10(track){
 if(track.id!=='be-1925'||!photo06.images.has('spa-ortho10.jpg'))return null;
 const image=photo06.images.get('spa-ortho10.jpg'),texture=photoTexture06('spa-ortho10.jpg',false,1,1,false);
 const W=768,H=818,buf=sheet(W,H);let pixels=null;
 try{buf.ctx.drawImage(image,0,0,W,H);pixels=buf.ctx.getImageData(0,0,W,H)?.data}catch(e){}
 buf.texture.dispose();
 const uv=(x,z)=>spaUV10(track,x,z);
 function colorAt(x,z){
  const [u,v]=uv(x,z);if(!pixels||u<.005||v<.005||u>.995||v>.995)return null;
  const px=Math.round(u*(W-1)),py=Math.round((1-v)*(H-1));
  let r=0,g=0,b=0,k=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const j=((py+dy)*W+px+dx)*4;r+=pixels[j];g+=pixels[j+1];b+=pixels[j+2];k++;
  }
  return [r/k,g/k,b/k]
 }
 // Forest classification is deliberately approximate; no claim to individual scanned trees.
 function type(x,z){
  const c=colorAt(x,z);if(!c)return 'unknown';
  const [r,g,b]=c,l=(r+g+b)/3;
  if(l<86&&g>r*.995&&g>b*1.035)return 'forest';
  if(g>r*1.045&&g>b*1.06)return 'grass';
  if(r>g*.995&&r>b*1.12&&l>80)return 'gravel';
  return 'paved'
 }
 function cover(x,z,def){
  return ({forest:0x607a42,grass:0x607a42,gravel:0xb9aa8b,paved:0x6a6b63})[type(x,z)]??def
 }
 return {texture,uv,colorAt,type,cover,width:W,height:H,hasPixels:!!pixels}
}
function spaTerrain10(mesh,track,geo){
 if(!geo||!mesh)return;
 const mat=mesh.material,old=mat.onBeforeCompile,prior=mat.customProgramCacheKey?.();
 const [ax,ay]=spaUV10(track,0,0),[bx,by]=spaUV10(track,1,1);
 mat.userData.spaOrtho10=true;
 mat.customProgramCacheKey=()=>prior+'-georef10';
 mat.onBeforeCompile=shader=>{
  old?.call(mat,shader);
  shader.uniforms.spaMap10={value:geo.texture};
  shader.uniforms.spaAffine10={value:new T.Vector4(ax,ay,bx-ax,by-ay)};
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D spaMap10; uniform vec4 spaAffine10;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 orthoUV10=spaAffine10.xy+vSurface09.xz*spaAffine10.zw;
   float edge10=smoothstep(.00,.065,min(min(orthoUV10.x,orthoUV10.y),min(1.-orthoUV10.x,1.-orthoUV10.y)));
   float distant10=smoothstep(29.,92.,length(vViewPosition));
   vec3 aerial10=texture2D(spaMap10,clamp(orthoUV10,0.,1.)).rgb;
   diffuseColor.rgb=mix(diffuseColor.rgb,aerial10*1.35,edge10*distant10*.86);
  `)
 };
}
function spaForest10(track,trees,geo,clear){
 if(!geo?.hasPixels)return trees;
 const original=trees.length,filtered=trees.filter(t=>{const type=geo.type(t[0],t[2]);return type==='forest'||type==='unknown'});
 const rnd=randomStream(7134918),n=track.n;
 // Populate genuine forested patches behind the verge, avoiding roads and mapped open areas.
 for(let i=0;i<n;i+=9)for(const d of [-1,1]){
  const p=track.at(i);
  for(let j=0;j<4;j++){
   const offset=d*(31+21*j+17*rnd()),s=i*track.step+(rnd()-.5)*16,o=track.atS(s,offset,0);
   if(geo.type(o.x,o.z)!=='forest'||!clear(o,22))continue;
   filtered.push([o.x,o.y-2,o.z,10+10*rnd(),rnd()*TAU,.76+.24*rnd()]);
  }
 }
 filtered.originalCount=original;return filtered
}
