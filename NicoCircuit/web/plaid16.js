// Model S Plaid refresh. The fastback has its own exterior asset, distinct
// from the first generation S and the earlier parametric Plaid.
function buildPlaid16(car,paint){
 return buildCoach15(car,paint,'plaid16',{
  wheel:makePlaidWheel16,
  materials:{
   paint:[paint,.235,.39],roof:[0x10141b,.12,.32],
   glass:[0x18202b,.11,.17,.69],tint:[0x111921,.136,.24,.8],
   carbon:[0x22252c,.35,.47],graphite:[0x292c31,.26,.54],joint:[0x17181c,.51,.1],
   optic:[0x192331,.125,.6],head:[0x9cafc4,.08,.51],running:[0xe3f4ff,.19,.3],
   ruby:[0x500410,.22,.21],tail:[0xdc0418,.198,.25]
  },
  trim:detailPlaid16
 })
}
function detailPlaid16(root){
 function emblem(key,x,y,z,rx=0,ry=0){
  const badge=makePlaidBadge16(key);
  badge.position.set(x,y,z);badge.rotation.set(rx,ry,0);root.add(badge);
  return badge
 }
 emblem('T',0,.572,-2.499,.46,Math.PI).scale.setScalar(.85);
 emblem('TESLA',0,.885,2.491);
 emblem('PLAID',.472,.688,2.421,.06,.073).scale.set(.76,1,1);
 const {ctx,texture}=sheet(768,168);
 ctx.fillStyle='#0c1015';ctx.fillRect(0,0,768,168);
 ctx.strokeStyle='#444b56';ctx.lineWidth=7;ctx.strokeRect(4,4,760,160);
 ctx.fillStyle='#f0f3f5';ctx.textBaseline='middle';ctx.textAlign='center';
 ctx.font='600 82px Arial';ctx.fillText('MODEL  S',384,91);
 const plate=new T.Mesh(new T.BoxGeometry(.52,.111,.008),new T.MeshStandardMaterial({map:texture,roughness:.43}));
 plate.position.set(0,.696,2.447);plate.name='plaid16_plate';root.add(plate)
}
