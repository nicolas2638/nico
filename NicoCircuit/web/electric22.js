// Heights in thousandths of the ground-to-roof dimension. The roof
// samples come from side elevations in the manufacturer's dimension sheets.
// Belt heights and quarter-window endpoints are separate visual estimates.
// Links and generations are documented in README.md.
function elevation22(top,belt,lightEnd){
 const knots=[.025,.05,.1,.15,.2,.24,.28,.32,.37,.42,.47,.52,.57,.62,.67,.72,.77,.82,.87,.92,.97];
 const base=[0,.05,.12,.23,.32,.5,.68,.78,.85,.96,1];
 return {top:[[0,belt[0]/1000],...knots.map((x,i)=>[x,top[i]/1000]),[1,belt.at(-1)/1000]],
  belt:base.map((x,i)=>[x,belt[i]/1000]),lightEnd}
}
const elevations22={
 y23:elevation22([494,531,588,631,669,688,744,806,875,931,969,994,1000,994,981,962,938,900,862,812,769],
  [431,504,568,631,636,651,673,694,714,725,644],0.855),
 y:elevation22([484,522,584,621,658,683,739,807,875,938,975,994,1000,1000,987,969,938,906,863,814,764],
  [413,485,560,618,625,652,682,706,716,719,605],0.858),
 m3:elevation22([492,537,603,639,655,662,728,794,867,926,963,985,1000,1000,992,971,941,897,845,794,750],
  [423,491,563,609,621,647,678,700,721,706,571],0.862),
 m3h:elevation22([463,504,571,611,637,652,712,778,853,913,954,980,994,1000,994,974,947,899,846,785,738],
  [397,471,534,602,606,639,672,687,698,690,582],0.857),
 ms:elevation22([475,511,566,615,651,672,699,769,853,916,965,986,1000,993,979,958,923,881,825,755,727],
  [408,469,546,625,645,673,706,726,731,695,556],0.802),
 msp:elevation22([474,519,585,630,652,674,704,770,852,919,963,985,1000,993,978,956,919,881,822,756,726],
  [398,470,553,621,641,665,701,721,728,701,558],0.808),
 mx:elevation22([517,550,597,638,671,685,752,812,879,933,966,987,993,1000,993,980,960,919,879,819,799],
  [442,511,583,633,622,646,672,704,724,743,638],0.859),
 mxp:elevation22([549,580,630,667,697,722,772,827,888,939,969,994,1000,1000,994,981,963,926,882,833,821],
  [458,543,613,659,622,641,665,704,732,744,649],0.87),
 atto:elevation22([577,616,659,677,692,701,722,792,873,949,982,994,1000,1000,997,994,988,979,961,849,713],
  [492,574,633,658,665,678,692,716,723,681,615],0.88),
 surf:elevation22([434,551,602,630,700,716,770,826,893,951,967,991,994,1000,1000,997,985,979,970,961,587],
  [378,507,572,648,646,682,724,772,779,736,534],0.851),
 seal:elevation22([475,532,593,632,655,681,708,776,855,924,970,993,1000,1000,993,977,947,898,844,783,742],
  [389,489,563,623,641,673,693,713,717,697,577],0.852),
 lion:elevation22([558,604,649,673,695,712,755,817,888,951,982,1000,1000,997,989,975,951,933,909,793,744],
  [455,543,621,669,665,682,704,721,728,724,627],0.854),
}
function electric22(car,p){
 const {brand,name}=car,ref=elevations22;
 if(brand==='Tesla'){
  if(name.startsWith('Model Y'))return name.includes('Juniper')||name.endsWith(' L')?ref.y:ref.y23;
  if(name.startsWith('Model 3'))return name.includes('Highland')?ref.m3h:ref.m3;
  if(name.startsWith('Model S'))return p.era<2021?ref.ms:ref.msp;
  if(name.startsWith('Model X'))return p.era<2021?ref.mx:ref.mxp
 }
 if(brand==='BYD'){
  if(name==='Seal'||name==='Seal AWD Performance')return ref.seal;
  if(name.startsWith('Sealion 7')||name==='Sea Lion 07 EV')return ref.lion;
  if(name==='Atto 2')return ref.atto;
  if(name==='Dolphin Surf')return ref.surf
 }
 return null
}
