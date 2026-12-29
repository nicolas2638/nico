// Four open-wheel chassis. Section rings describe the tub and engine spine.
// The floor and multi-element airfoils are separate from the suspension.
function formula17(root,q,car,p,m,low){
 const {l,w,wheel:r,h}=p,f=p.front-l/2,b=f+p.wb;
 const electric=car.ev,junior=car.name.includes('Junior'),v10=p.era<2010;
 const pod=electric?.79:junior?.644:.728;
 const n=low?10:28;
 function loft(finish,rows,shift=0){
  q.grid(finish,rows.length-1,n,(u,v,i)=>{
   const [z,y,a,c]=rows[i],s=Math.sin(TAU*v),k=Math.cos(TAU*v);
   return [shift+Math.sign(s)*Math.abs(s)**.74*a,y+Math.sign(k)*Math.abs(k)**.74*c,z]
  })
 }
 loft('paint',[[-l*.5+.09,.212,.049,.043],[-l*.5+.19,.244,.092,.084],[f-.41,.298,.128,.081],[f,.328,.167,.102],
  [f+.57,.35,.245,.164],[-.42,.373,.296,.233],[.065,.375,.327,.258],[.52,.36,.33,.278],
  [.674,.411,.323,.34],[1.08,.383,.248,.292],[b,.295,.171,.191],[l*.479,.281,.112,.12]]);
 q.volume('liner',[0,.595,.099],[.249,.134,.429],.72,-.06);
 q.volume('trim',[0,.62,.155],[.194,.127,.234],.84);
 loft('paint',[[.463,.606,.232,.144],[.583,.655,.198,h-.655],[.797,.629,.162,.287],[1.21,.56,.117,.239],[b,.436,.078,.199],[b+.25,.38,.032,.123]]);
 q.volume('black',[0,h-.107,.56],[.092,.071,.061],.71);
 q.volume('edge',[0,.097,.625],[pod+.046,.041,1.336],.188);
 if(!v10){
  q.cord('trim',.032,22,t=>[.306*Math.cos(Math.PI*t),.809-.077*Math.sin(Math.PI*t),.493-.877*Math.sin(Math.PI*t)],9);
  q.rod('trim',.028,[0,.73,-.384],[0,.564,-.289])
 }
 function foil(z,y,half,chord,theta){
  const sections=[[-.42,.063],[-.5,.02],[-.463,-.064],[-.27,-.11],[.23,-.063],[.5,0],[.24,.015],[-.14,.074],[-.42,.063]];
  q.grid('trim',low?6:20,8,(u,v,i,j)=>{
   const [k,d]=sections[j],x=2*u-1;
   return [x*half,y+chord*(k*theta+d)+.042*x**2,z+chord*k+.04*x**2]
  })
 }
 for(const s of [-1,1]){
  const mid=s*pod*.623;
  loft('paint',[[-.484,.407,.138,.101],[-.403,.398,.224,.141],[-.267,.373,pod*.371,.193],[.091,.337,pod*.367,.207],[.47,.293,.205,.152],[1.07,.21,.128,.112],[b-.26,.18,.061,.095]],mid);
  q.volume('liner',[mid,.413,-.45],[.162,.078,.065],.51);
  for(const z of [f,b]){
   for(const y of [.205,.423])for(const offset of [-.244,.256]){
    q.rod('edge',.017,[.146*s,y,z+offset],[(w/2-.155)*s,y*.56+r*.44,z],6)
   }
   q.rod('trim',.019,[.167*s,.462,z+.114],[(w/2-.155)*s,.191,z-.042])
  }
  q.rod('edge',.024,[s*.136,.256,-l*.456],[s*.136,.147,-l*.433]);
  q.volume('paint',[s*(w*.464),.216,-l*.432],[.014,.102,.296],.285,-.092);
  q.volume('paint',[s*.49,.693,l*.447],[.014,.211,.242],.31);
  q.rod('trim',.036,[s*.149,.277,b],[s*.149,.678,l*.45]);
  q.rod('trim',.013,[s*.273,.467,-.19],[s*.542,.597,-.144]);
  q.volume('paint',[s*.54,.608,-.155],[.103,.051,.056],.47);
  q.volume('mirror',[s*.54,.608,-.11],[.089,.041,.016],.45)
 }
 for(let i=0;i<3;i++)foil(-l*.474+.149*i,.126+i*.044,.467*w,.209-i*.028,.13+.073*i);
 foil(l*.444,.738,.49,.344,.33);foil(l*.471,.84,.49,.108,.66);
 q.volume('tail',[0,.29,l*.482],[.062,.07,.012],.37);
 return finishCar17(root,q,car,p,m,low)
}
