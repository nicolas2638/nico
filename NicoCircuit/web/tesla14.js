// Low-frequency irradiance traced with Cycles, independent of the live screen,
// specular reflections, moving wheel and road. Only the static Model Y cabin
// receives this atlas; other models keep their existing physically based path.
function selectGeometryGI14(geo,raw){
 const uv=pako11.inflate(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)));
 const old=geo.index.array;if(uv.length!==old.length*4)throw Error('Atlas de lumière incompatible avec la géométrie');
 const view=new DataView(uv.buffer,uv.byteOffset,uv.byteLength),map=new Map(),orig=[],coords=[],indices=new Uint32Array(old.length);
 for(let i=0;i<old.length;i++){
  const u=view.getUint16(i*4,true),v=view.getUint16(i*4+2,true),key=old[i]+';'+u+';'+v;
  let j=map.get(key);if(j===undefined){j=orig.length;map.set(key,j);orig.push(old[i]);coords.push(u/65535,v/65535)}
  indices[i]=j;
 }
 const g=new T.BufferGeometry();
 for(const [name,attr] of Object.entries(geo.attributes)){
  const a=new attr.array.constructor(orig.length*attr.itemSize);
  for(let i=0;i<orig.length;i++)for(let j=0;j<attr.itemSize;j++)a[i*attr.itemSize+j]=attr.array[orig[i]*attr.itemSize+j];
  g.setAttribute(name,new T.BufferAttribute(a,attr.itemSize,attr.normalized))
 }
 g.setAttribute('giUV14',new T.Float32BufferAttribute(coords,2));g.setIndex(new T.BufferAttribute(indices,1));g.computeBoundingSphere();geo.dispose();return g
}
function indirectCabin14(material,shared=null){
 const map=shared||photoTexture06('gi14-y.webp',true,1,1,false);if(!map)return;
 map.anisotropy=Math.min(8,photo06.anisotropy||4);
 const orig=material.onBeforeCompile,key=material.customProgramCacheKey();material.customProgramCacheKey=()=>key+'-bounced14';
 const amount={value:1};material.userData.gi14Amount=amount;material.userData.gi14Texture=map;
 material.onBeforeCompile=shader=>{
  orig.call(material,shader);
  shader.uniforms.giLight14={value:map};shader.uniforms.giAmount14=amount;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 giUV14; varying vec2 giV14;').replace('#include <begin_vertex>','#include <begin_vertex>\ngiV14=giUV14;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 giV14; uniform sampler2D giLight14; uniform float giAmount14;')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   vec3 lm14=texture2D(giLight14,giV14).rgb;
   vec3 irr14=lm14*lm14*1.15;
   vec3 diffuseGI14=diffuseColor.rgb*(vec3(.22)+irr14*2.45)*giAmount14;
   reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse*.65,diffuseGI14,.71);
   reflectedLight.directDiffuse*=.34;
   reflectedLight.indirectSpecular*=mix(.48,.78,giAmount14);
  `)
 };
 if(!shared)material.addEventListener('dispose',()=>map.dispose())
}
function updateGI14(root,sim,inside){
 if(root.userData.asset11!=='model-y-2021')return;
 const fade=sim.params.light==='night'?.065:sim.params.light==='dusk'?.48:1;
 // Low-frequency sky bake is daylight only; scale it with game weather/time.
 const gain=fade*(1-.45*(sim.sport?.rainfall||0));
 root.traverse(o=>{if(o.isMesh&&o.material?.userData.gi14Amount)o.material.userData.gi14Amount.value=inside?gain:1})
}
function splitRoof14(geo,material){
 // The panoramic glass contains coincident inner and outer surfaces.
 // Keep a physically dark, opaque top glass roof and transparent window triangles.
 const a=geo.attributes.position,old=geo.index.array,roof=[],windows=[];
 for(let i=0;i<old.length;i+=3){
  const ia=old[i],ib=old[i+1],ic=old[i+2],x=(a.getX(ia)+a.getX(ib)+a.getX(ic))/3,y=(a.getY(ia)+a.getY(ib)+a.getY(ic))/3,z=(a.getZ(ia)+a.getZ(ib)+a.getZ(ic))/3;
  (y>1.45&&Math.abs(x)<.72&&z>-.55&&z<1.52?roof:windows).push(ia,ib,ic)
 }
 if(!roof.length||!windows.length)return null;
 const g=new T.BufferGeometry();for(const [k,v] of Object.entries(geo.attributes))g.setAttribute(k,v);
 const top=g.attributes.position.clone();for(let i=0;i<top.count;i++)top.setY(i,top.getY(i)+.004);g.setAttribute('position',top);g.setIndex(new T.Uint32BufferAttribute(roof,1));g.computeBoundingSphere();geo.setIndex(new T.Uint32BufferAttribute(windows,1));
 const m=new T.MeshPhysicalMaterial({color:0x10171c,metalness:.06,roughness:.25,clearcoat:.55,clearcoatRoughness:.22,side:T.FrontSide,envMapIntensity:.63,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-7});
 m.userData.roof14=true;const mesh=new T.Mesh(g,m);mesh.name='glass_roof14';mesh.userData.car11part='glass_roof14';mesh.userData.wheel11=0;mesh.visible=false;
 const surface=new T.BufferGeometry();surface.setAttribute('position',new T.Float32BufferAttribute(roof14Data.positions,3));surface.setIndex(roof14Data.indices);surface.computeVertexNormals();surface.computeBoundingSphere();
 const skin=new T.Mesh(surface,m);skin.name='panoramic_roof14';skin.userData.roofSkin14=true;return {original:mesh,skin}
}

function sampledGI14(hit){
 const g=hit?.object?.geometry,uv=g?.attributes?.giUV14,f=hit?.face;if(!uv||!f)return null;
 const p=g.attributes.position,a=new T.Vector3().fromBufferAttribute(p,f.a),b=new T.Vector3().fromBufferAttribute(p,f.b),c=new T.Vector3().fromBufferAttribute(p,f.c),q=hit.object.worldToLocal(hit.point.clone());
 const t=T.Triangle.getBarycoord(q,a,b,c,new T.Vector3());
 if(!Number.isFinite(t.x)||t.x<-.001)return null;
 return [uv.getX(f.a)*t.x+uv.getX(f.b)*t.y+uv.getX(f.c)*t.z,uv.getY(f.a)*t.x+uv.getY(f.b)*t.y+uv.getY(f.c)*t.z]
}
