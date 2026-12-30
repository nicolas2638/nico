// Nom, silhouette et classe de pilotage. Les paramètres sont ceux du jeu.
const FLEET = `
Tesla|Y1 Model Y 2023|Y2 Model Y Grande Autonomie|Y3 Model Y Performance|Y2 Model Y Juniper|Y3 Model Y Performance Juniper|Y2 Model Y L|S2 Model 3|S3 Model 3 Performance|S2 Model 3 Grande Autonomie|S2 Model 3 Highland|S3 Model 3 Performance Highland|S2 Model S 85|S3 Model S P85D|S3 Model S P100D|S3 Model S Grande Autonomie|S4 Model S Plaid|Y2 Model X|Y3 Model X P100D|Y4 Model X Plaid|T2 Cybertruck|T3 Cybertruck Cyberbeast|R3 Roadster 2008|R3 Roadster Sport|R4 Roadster Concept|R1 Cybercab Concept|C1 Model 2 · concept libre|T1 Semi · tracteur
BYD|C1 Dolphin 2023|C0 Dolphin Active|C1 Dolphin Comfort|C1 Dolphin Design|C0 Dolphin Surf|C1 Dolphin Plus|C0 Seagull|C0 Dolphin Mini|C0 Atto 1|Y1 Atto 2|Y1 Atto 2 DM-i|Y1 Atto 3|Y2 Atto 3 EVO|S2 Seal|S3 Seal AWD Performance|S1 Seal 5 DM-i|S1 Seal 6 DM-i|W1 Seal 6 DM-i Touring|Y1 Seal U|Y2 Seal U DM-i|Y1 Sealion 5 DM-i|Y1 Sealion 6|Y2 Sealion 7|Y3 Sealion 7 Excellence|Y2 Sea Lion 07 EV|Y2 Sea Lion 07 DM-i|Y2 Sealion 8|S2 Seal 07 DM-i|S1 Seal 06 DM-i|C2 Seal 06 GT|S2 Seal 06 EV|W1 Seal 06 Touring|S2 Han EV|S3 Han AWD|S2 Han DM-i|S3 Han DM-p|S3 Han L|Y2 Tang|Y2 Tang EV|Y2 Tang DM-i|Y3 Tang DM-p|Y3 Tang L|T2 Shark 6|Y1 Song|Y1 Song Pro|Y1 Song Plus|Y2 Song L EV|Y1 Song L DM-i|W1 Song Max|Y1 Yuan|Y1 Yuan Pro|Y1 Yuan Plus|Y1 Yuan Up|S1 Qin|S1 Qin Pro|S1 Qin Plus EV|S1 Qin Plus DM-i|S1 Qin L|S1 Qin L EV|W1 Xia|W1 M6|W1 e6|C0 e1|C0 e2|S0 e3|S1 e5|S1 e7|S1 e9|C0 F0|C0 F3R|S0 F3|S1 F3DM|S0 F6|R1 S8|Y1 S6|Y1 S7|S0 G3|S1 G5|S1 G6|S0 L3|S1 Sirui|S1 Destroyer 05|Y2 Frigate 07|Y1 Song Ultra|S3 Han 9|Y3 Tang 9|Y3 Sealion 08|S3 Seal 08
MINI|M0 Classic Mini|M1 Cooper|M1 Cooper 5 portes|M2 Cooper S|M1 Cooper D|M1 Cooper SD|M1 Cooper E|M1 Cooper SE|M2 Cooper S Cabrio|M2 John Cooper Works|M2 John Cooper Works E|M3 John Cooper Works GP|M2 JCW Cabrio|M0 One|M0 One D|M1 Aceman E|M1 Aceman SE|M2 Aceman JCW|U1 Countryman|U1 Countryman C|U2 Countryman S ALL4|U1 Countryman E|U2 Countryman SE ALL4|U2 Countryman JCW|M1 Clubman|M2 Clubman S|M2 Clubman JCW|U1 Paceman|U2 Paceman JCW|M2 Coupé Cooper S|M2 Roadster Cooper S|M2 Coupé JCW|M2 Roadster JCW|M1 Clubvan
Nico Racing|F5 Formula 01|F5 Formula V10|F5 Formula Électrique|F5 Formula Junior
Abarth|C1 500|C1 595|C2 695 Biposto|C2 500e|Y2 600e|R2 124 Spider|C1 Grande Punto
Alfa Romeo|C1 MiTo|C2 Giulietta QV|R3 4C|R3 8C Competizione|S2 Giulia|S3 Giulia Quadrifoglio|S3 Giulia GTAm|Y3 Stelvio Quadrifoglio|Y1 Tonale|Y1 Junior Elettrica|R4 33 Stradale|S2 156 GTA|C2 147 GTA|S2 159|R2 Brera
Alpine|R2 A110|R3 A110 R|R2 A310|C2 A290|Y2 A390
Aston Martin|R3 DB9|R3 DB11|R3 DB12|R3 Vantage|R3 Vanquish|R4 Valkyrie|R4 Valhalla|Y3 DBX707|R4 One-77|S3 Rapide
Audi|C1 A1|C1 A3|C2 S3|C3 RS 3|S1 A4|W3 RS 4 Avant|S2 A5|R3 RS 5|S2 A6|W3 RS 6 Avant|S3 RS 7|S2 A8|R2 TT|R3 TT RS|R4 R8 V10|Y1 Q2|Y1 Q3|Y2 Q4 e-tron|Y2 Q5|Y2 Q6 e-tron|Y2 Q7|Y3 RS Q8|S3 e-tron GT|S4 RS e-tron GT|R3 Sport quattro|W2 RS 2 Avant
BMW|C1 118i|C2 M135i|R2 230i|R3 M2|S1 320d|S2 330i|S2 M340i|S3 M3 E30|R3 M3 E46|S3 M3 Competition|W3 M3 Touring|R3 M4 CSL|R3 M4 Competition|S2 530e|S3 M5|S3 M5 CS|W3 M5 Touring|S3 M6|S2 Série 7|R3 M8|C1 i3|S3 i4 M50|S2 i5|S3 i7|R3 i8|Y2 iX|Y1 X1|Y2 X2|Y3 X3 M|Y3 X4 M|Y3 X5 M|Y3 X6 M|Y2 X7|Y3 XM|R2 Z3|R2 Z4 M40i|R3 Z8|R3 M1
Bugatti|R4 EB110|R4 Veyron|R4 Chiron|R4 Chiron Super Sport|R4 Divo|R4 Bolide|R4 Tourbillon|R4 Centodieci|R4 Mistral
Cadillac|S3 CT4-V Blackwing|S3 CT5-V Blackwing|Y2 Escalade|Y2 Lyriq|R3 CTS-V Coupé
Chevrolet|R2 Camaro SS|R3 Camaro ZL1|R3 Corvette C6|R3 Corvette C7 Z06|R3 Corvette C8|R4 Corvette ZR1|C1 Bolt EV|T2 Silverado|Y2 Tahoe|S1 Impala|C0 Spark|S1 Cruze
Citroën|C0 2CV|C0 Saxo|C1 Saxo VTS|C0 C1|C0 C2|C1 C3|C0 ë-C3|C1 C4|S1 C5|Y1 C5 Aircross|S1 DS 21|W0 Berlingo|C1 Xsara VTS|C2 BX 4TC|C0 Ami
CUPRA|C2 Born|C2 León|Y2 Formentor|Y3 Formentor VZ5|Y2 Ateca|Y2 Tavascan|Y2 Terramar
Dacia|C0 Sandero|C0 Spring|Y1 Duster|W1 Jogger|S0 Logan|Y1 Bigster
Denza|W2 D9|Y2 N7|Y2 N8|S3 Z9|W4 Z9 GT|Y3 N9|T2 B5|T2 B8
Dodge|R2 Challenger|R3 Challenger Hellcat|R4 Challenger Demon 170|S3 Charger SRT|R3 Viper GTS|R4 Viper ACR|Y3 Durango SRT|R3 Charger Daytona
DS|C1 3|C1 4|Y2 7|S2 9|Y2 N°8
Fang Cheng Bao|T2 Bao 5|T2 Bao 8|Y2 Tai 3|Y2 Tai 7
Ferrari|R3 250 GTO|R3 288 GTO|R3 Testarossa|R4 F40|R4 F50|R3 360 Modena|R3 F430|R3 458 Italia|R4 488 Pista|R3 F8 Tributo|R4 296 GTB|R4 SF90 Stradale|R4 LaFerrari|R4 Enzo|R3 Roma|R3 California|R3 Portofino|R3 812 Superfast|R4 12Cilindri|R4 Daytona SP3|R4 F80|Y3 Purosangue|W3 FF|R3 F12berlinetta
Fiat|C0 500|C0 500e|C0 500 C|Y1 500X|W0 500L|C0 Panda|C0 Grande Panda|C0 Punto|C0 Uno|C1 Tipo|C0 600|R1 124 Spider|R2 Coupé Turbo|C1 Bravo|W0 Doblò|W0 Multipla|C1 131 Abarth
Ford|C1 Fiesta|C2 Fiesta ST|C1 Focus|C2 Focus ST|C3 Focus RS|R2 Mustang GT|R3 Mustang Dark Horse|R3 Shelby GT500|Y2 Mustang Mach-E|R4 GT|R3 GT40|T2 F-150 Raptor|T2 F-150 Lightning|T2 Ranger Raptor|T1 Bronco|Y1 Puma|Y1 Kuga|Y2 Explorer|S1 Mondeo|C2 Escort RS Cosworth|S2 Sierra Cosworth|W1 Transit
Honda|C0 Jazz|C1 Civic|C2 Civic Type R|S1 Accord|R2 S2000|R3 NSX|R2 Integra Type R|Y1 HR-V|Y1 CR-V|C1 e|C1 CR-X|R2 Prelude|R1 Beat|C2 Civic Type R FK8
Hyundai|C0 i10|C1 i20|C2 i20 N|C2 i30 N|S2 Elantra N|Y1 Tucson|Y1 Kona|Y2 Kona N|Y2 Ioniq 5|Y3 Ioniq 5 N|S2 Ioniq 6|Y1 Santa Fe|R2 Veloster N|Y1 Inster
Jaguar|R3 F-Type|R3 E-Type|R4 XJ220|S2 XE|S2 XF|Y2 I-Pace|Y2 F-Pace|S2 XJ
Jeep|T1 Wrangler|Y1 Renegade|Y1 Compass|Y1 Avenger|Y3 Grand Cherokee Trackhawk|T1 Gladiator
Kia|C0 Picanto|C1 Rio|C1 Ceed|S2 Stinger|Y1 Sportage|Y2 Sorento|Y1 Niro|Y1 EV3|Y2 EV6|Y3 EV6 GT|Y2 EV9|Y1 EV5|S1 EV4
Koenigsegg|R4 CCX|R4 Agera RS|R4 Regera|R4 Jesko Absolut|R4 Gemera|R4 One:1|R4 CC850
Lamborghini|R3 Miura|R3 Countach|R3 Diablo|R3 Murciélago|R3 Gallardo|R3 Huracán|R4 Huracán STO|R4 Aventador SVJ|R4 Revuelto|R4 Temerario|R4 Sian|R4 Veneno|Y3 Urus|R4 Centenario
Lancia|C1 Ypsilon|C2 Delta HF Integrale|R3 Stratos|R3 037|C3 Delta S4|S1 Thema
Land Rover|T1 Defender|Y2 Discovery|Y2 Range Rover|Y3 Range Rover Sport SV|Y2 Range Rover Velar|Y1 Range Rover Evoque
Lexus|R4 LFA|R3 LC 500|R3 RC F|S2 IS 500|S2 LS|Y1 UX|Y2 RX|Y2 NX|Y1 LBX
Lotus|R2 Elise|R3 Exige|R3 Evora|R3 Emira|R4 Evija|Y3 Eletre|S3 Emeya
Lucid|S3 Air|S4 Air Sapphire|Y3 Gravity
Maserati|R3 GranTurismo|R4 MC20|R4 MC12|S3 Ghibli|S3 Quattroporte|Y2 Grecale|Y3 Levante
Mazda|C1 2|C1 3|S1 6|R2 MX-5|R2 MX-5 RF|R2 RX-7|R2 RX-8|Y1 CX-30|Y1 CX-5|Y2 CX-60|Y1 MX-30
McLaren|R4 F1|R4 P1|R4 Senna|R4 Speedtail|R4 720S|R4 750S|R3 570S|R4 Artura|R4 W1
Mercedes-Benz|C1 Classe A|C3 AMG A 45 S|W1 Classe B|S2 Classe C|S3 AMG C 63 S|S2 CLA|S3 AMG CLA 45|S2 Classe E|W3 AMG E 63 S|S2 Classe S|S3 AMG S 63|R3 SL 63|R3 SLS AMG|R4 AMG GT Black Series|R4 AMG One|R4 CLK GTR|R4 SLR McLaren|Y1 GLA|Y2 GLB|Y2 GLC|Y3 GLE 63|Y2 GLS|T2 AMG G 63|Y1 EQA|Y1 EQB|S2 EQE|S3 EQS|T2 G 580 EQ|W1 Classe V|R2 300 SL
MG|C1 MG3|C1 MG4|C3 MG4 XPower|Y1 ZS|Y1 HS|R3 Cyberster|R1 MGB|W1 MG5
Mitsubishi|C0 Space Star|S2 Lancer Evolution VI|S3 Lancer Evolution IX|S3 Lancer Evolution X|R3 3000GT|R2 Eclipse|Y1 Outlander|T1 Pajero
Nio|S2 ET5|S3 ET7|Y2 EL6|Y3 ES8|R4 EP9
Nissan|C0 Micra|C1 Leaf|Y1 Juke|Y1 Qashqai|Y2 Ariya|Y1 X-Trail|R2 350Z|R2 370Z|R3 Z Nismo|R3 Skyline GT-R R32|R3 Skyline GT-R R34|R4 GT-R Nismo|R2 Silvia S15|R2 180SX|T1 Navara|R2 Fairlady 240Z
Opel|C0 Corsa|C1 Corsa Electric|C2 Corsa OPC|C1 Astra|C2 Astra OPC|Y1 Mokka|Y1 Grandland|S1 Insignia|R2 Speedster|C1 Kadett GSi|R1 Manta
Pagani|R4 Zonda R|R4 Huayra|R4 Utopia
Peugeot|C0 106|C1 205 GTI|C3 205 Turbo 16|C1 206 RC|C1 207 RC|C1 208|C1 e-208|C2 208 GTi|C1 306 S16|C1 308|C2 308 GTi|S1 406|S2 508 PSE|Y1 2008|Y1 3008|Y1 5008|R2 RCZ R|W1 Rifter|C0 108|C1 408
Polestar|R3 1|S2 2|Y2 3|Y2 4|S3 5
Porsche|R2 718 Cayman|R3 718 Cayman GT4 RS|R2 Boxster|R3 911 Carrera|R4 911 GT3 RS|R4 911 Turbo S|R4 911 GT2 RS|R3 911 Dakar|R4 918 Spyder|R4 Carrera GT|R3 959|S3 Panamera|S3 Taycan|S4 Taycan Turbo GT|Y2 Macan|Y3 Cayenne Turbo GT|R2 944|R3 928|R4 911 GT1
Renault|C0 Twingo|C1 Clio|C2 Clio RS|C2 Clio V6|C1 5 E-Tech|C2 5 Turbo|C0 4L|C1 Zoé|C1 Mégane|C2 Mégane RS Trophy|C1 Mégane E-Tech|S1 Laguna|Y1 Captur|Y1 Austral|Y1 Scénic E-Tech|W1 Espace|Y1 Arkana|W0 Kangoo|R2 Spider|C1 Supercinq GT Turbo|C2 5 Turbo 3E
Rimac|R4 Nevera|R4 Nevera R|R4 Concept One
Rolls-Royce|S2 Phantom|S2 Ghost|R3 Spectre|Y2 Cullinan|R3 Wraith
SEAT|C1 Ibiza|C2 Ibiza Cupra|C1 León|C2 León Cupra|Y1 Ateca|Y1 Arona|S1 Toledo
Škoda|C1 Fabia|S1 Octavia|W2 Octavia RS|S2 Superb|Y1 Kamiq|Y1 Karoq|Y1 Kodiaq|Y2 Enyaq|Y1 Elroq
smart|C0 Fortwo|C0 Forfour|R1 Roadster|Y2 #1 Brabus|Y2 #3|Y2 #5
Subaru|S2 Impreza WRX|S3 WRX STI|R2 BRZ|Y1 Forester|W1 Outback|S1 Legacy|R3 Impreza 22B|Y1 Solterra
Suzuki|C1 Swift|C1 Swift Sport|T0 Jimny|Y1 Vitara|C0 Ignis|C0 Alto|R1 Cappuccino
Toyota|C0 Aygo|C1 Yaris|C2 GR Yaris|Y1 Yaris Cross|C1 Corolla|C2 GR Corolla|S1 Prius|R2 GT86|R2 GR86|R2 Supra MK4|R3 GR Supra|R2 MR2|R2 Celica GT-Four|Y1 C-HR|Y1 RAV4|T1 Land Cruiser|T1 Hilux|S1 Camry|Y1 bZ4X|S1 Mirai|R4 GR010
Volkswagen|C0 up!|C1 Polo|C2 Polo GTI|C1 Golf|C2 Golf GTI|C3 Golf R|C2 Golf R32|C1 ID.3|Y1 ID.4|Y1 ID.5|S2 ID.7|W1 ID. Buzz|Y1 T-Roc|Y1 Tiguan|Y2 Touareg|W1 Passat|S2 Arteon|R2 Scirocco R|C0 Coccinelle|C2 Corrado VR6|W1 Multivan|W1 Touran
Volvo|C1 C30|S2 S60|W2 V60|W2 V90|Y1 XC40|Y2 XC60|Y2 XC90|Y2 EX30|Y2 EX40|Y2 EX90|W2 850 R
Xiaomi|S3 SU7|S3 SU7 Max|S4 SU7 Ultra|Y3 YU7|Y3 YU7 Max
XPeng|S2 P7|Y2 G6|Y2 G9|W2 X9|S2 P7+
Yangwang|T3 U8|R4 U9|R4 U9 Xtreme|S4 U7
`;
function seedFor(s){let k=17;for(const c of s)k=(Math.imul(k,31)+c.codePointAt(0))>>>0;return k}
const types={M:'Citadine',U:'Crossover',C:'Compacte',R:'Sportive',S:'Berline',W:'Familiale',Y:'SUV',T:'Tout-terrain',F:'Monoplace'};
const specs={M:[3.88,1.76,1.44],U:[4.35,1.84,1.61],C:[4.12,1.77,1.5],R:[4.54,1.95,1.18],S:[4.84,1.9,1.43],W:[4.87,1.91,1.6],Y:[4.74,1.92,1.68],T:[5.24,2.0,1.86],F:[5.4,2,.97]};
const tuning={
 'Model Y 2023':[217,6.9],'Model Y Performance':[250,3.7],'Model Y Performance Juniper':[250,3.5],'Model S Plaid':[322,2.1],'Model X Plaid':[262,2.6],'Model 3 Performance':[261,3.3],'Model 3 Performance Highland':[262,3.1],'Dolphin 2023':[160,7],'Dolphin Comfort':[160,7],'Seal AWD Performance':[180,3.8],'Cooper S':[242,6.6],'Cooper SE':[170,6.7],'Formula 01':[350,2.3],'Formula V10':[365,2.5],'Formula Électrique':[320,2.2],'Formula Junior':[263,3.1],'SU7 Ultra':[350,2.0],'Chiron Super Sport':[440,2.4],'Ami':[45,19],'Semi · tracteur':[135,8.5]};
const cars=FLEET.trim().split('\n').flatMap(row=>{
 const [brand,...models]=row.split('|');
 return models.map(str=>{
  const shape=str[0],rank=+str[1],name=str.slice(3),key=brand+' '+name,id=seedFor(key),f1=shape==='F';
  let ev=/^(Tesla|Lucid|Nio|Rimac|Xiaomi|XPeng|Yangwang|Polestar)/.test(brand)||/Electric|Électrique| E$| SE$|JCW E|Taycan|e-tron|EV\d|Ioniq|Zoé|ID\.|Dolphin|Born|E-Tech|SU7|EQ[A-Z]|Inster|Aceman|500e|600e|Leaf|e-\d|Ami|MG4|Cyberster|Spectre|A290|A390|Mach-E|Lightning|i[34578X]\b|Air Sapphire|Ariya|Solterra|bZ4X|Enyaq|Elroq|EX[349]0/.test(name);
  if(brand==='BYD')ev=!/DM|Shark|F[036]|G[356]|L3|S[678]|Sirui|Destroyer|Frigate|Xia|Sealion [568]|Song Max/.test(name);
  const [vmax,zero]=tuning[name]||[Math.round([155,200,248,298,362,350][rank]+(id%23-11)-(shape==='T'?24:0)),+([12,8.1,5.6,3.8,2.55,2.45][rank]*(.92+(id%17)/100)).toFixed(1)];
  let size=specs[shape].map((n,j)=>n*(1+(((id>>j*5)&15)-7)*.004));
  if(/Cybertruck/.test(name))size=[5.68,2.1,1.79];
  if(/Model 3/.test(name))size=[4.72,1.85,1.44];
  if(/Model Y/.test(name))size=[4.751,1.921,1.624];
  if(/Dolphin 2023/.test(name))size=[4.29,1.77,1.57];
  const grip=(f1?19:9+rank*1.25+(shape==='R'?1.1:/[YUT]/.test(shape)?-.75:.1))+(id%7)*.11;
  return {brand,name,key,shape,rank,id,f1,ev,vmax,zero,size,grip,brake:f1?20:grip*1.03};
 });
});
// Film-inspired, original reconstructions. Appended, so existing saved indices and records stay intact.
for(const data of [
 {brand:'Dodge',name:'Charger R/T 1970 · Dom',film:'charger',shape:'R',rank:3,size:[5.28,1.95,1.35],vmax:235,zero:5.0,grip:11.2,brake:10.1},
 {brand:'Nissan',name:'Skyline GT-R R34 · 2 Fast 2 Furious',film:'skyline',shape:'R',rank:3,size:[4.60,1.78,1.36],vmax:260,zero:4.9,grip:12.5,brake:12.5}
]){
 const key=data.brand+' '+data.name;cars.push({...data,key,id:seedFor(key),f1:false,ev:false});
}

// Verified artist-authored, model-specific exterior assets. Never reuse a
// different generation to claim it is the requested vehicle.
const exactMeshes11=[
 ['Nissan','Skyline GT-R R34','skyline'],['Toyota','Supra MK4','supra'],
 ['Mazda','RX-7','rx7'],['Nissan','350Z','z350']
];
for(const [brand,name,mesh11] of exactMeshes11){const c=cars.find(c=>c.brand===brand&&c.name===name);if(c)c.mesh11=mesh11}
cars[789].mesh11='charger';cars[789].cinema11=true;
cars[790].mesh11='skyline';cars[790].cinema11=true;
// Add playable movie-inspired variants, with an explicit graphics-quality
// badge distinguishing verified base mesh from provisional reconstruction.
// All estimates are game parameters; a model of the base vehicle is not a film scan.
const movies11=[
 ['Toyota','Supra MK4 1994 · Brian (F1)',3,[4.51,1.81,1.275],250,4.7,'supra','#f17d08'],
 ['Mazda','RX-7 FD 1993 · Dom (F1)',3,[4.28,1.76,1.23],250,5.1,'rx7','#b61b1a'],
 ['Mitsubishi','Eclipse GSX 1995 · Brian (F1)',2,[4.37,1.735,1.33],225,6.0,null,'#8bd129'],
 ['Honda','Civic EJ1 1993 · F1',2,[4.39,1.70,1.35],205,7.3,null,'#15171a'],
 ['Volkswagen','Jetta A3 1995 · Jesse (F1)',2,[4.38,1.70,1.42],210,7.2,null,'#eeeeee','S'],
 ['Honda','S2000 2000 · Johnny Tran (F1)',2,[4.13,1.75,1.29],240,6.0,null,'#11161b'],
 ['Mitsubishi','Lancer Evolution VII · Brian (F2)',3,[4.46,1.77,1.45],245,5.3,null,'#eae33d','S'],
 ['Mitsubishi','Eclipse Spyder 2003 · Roman (F2)',2,[4.49,1.75,1.33],220,6.4,null,'#a13db7'],
 ['Honda','S2000 2001 · Suki (F2)',2,[4.13,1.75,1.29],240,6.0,null,'#e33d9e'],
 ['Toyota','Supra MK4 1993 · Slap Jack (F2)',3,[4.51,1.81,1.275],250,4.9,'supra','#dcb62f'],
 ['Yenko Chevrolet','Camaro SYC 1969 · Brian (F2)',3,[4.69,1.88,1.31],227,5.5,null,'#1d5eaa'],
 ['Dodge','Challenger R/T 1970 · Roman (F2)',3,[4.86,1.93,1.28],220,5.9,null,'#d05a20'],
 ['Mazda','RX-7 FD · Han (livrée inspirée) (Tokyo Drift)',3,[4.28,1.92,1.23],250,5.3,'rx7','#e98313'],
 ['Nissan','350Z 2003 · DK (Tokyo Drift)',3,[4.31,1.82,1.32],250,5.4,'z350','#16191a'],
 ['Nissan','Silvia S15 · Mona Lisa (Tokyo Drift)',3,[4.45,1.695,1.28],240,5.7,null,'#24629d'],
 ['Ford','Mustang 1967 · Sean (Tokyo Drift)',3,[4.74,1.8,1.32],225,5.5,'mustang','#454b43'],
 ['Plymouth','Road Runner 1970 · Dom (Tokyo Drift)',3,[5.17,1.94,1.36],222,5.8,null,'#151619'],
 ['Buick','Grand National 1987 · Dom (F4)',3,[5.10,1.84,1.38],220,5.5,null,'#151619'],
 ['Subaru','Impreza WRX STI 2009 · Brian (F4)',3,[4.42,1.8,1.475],250,5.2,null,'#b9bdbe','C'],
 ['Dodge','Charger SRT8 2011 · Fast Five',3,[5.08,1.91,1.48],260,4.8,null,'#15171a','S'],
 ['Ford','GT40 1966 · Fast Five',4,[4.06,1.78,1.02],300,4.3,null,'#2865a1'],
 ['Honda','NSX 1990 · inspirée de la saga',3,[4.43,1.81,1.17],270,5.6,'nsx','#e22928'],
 ['Dodge','Charger Daytona 1969 · Dom (F6)',3,[5.77,1.95,1.35],260,5.3,null,'#a02231'],
 ['Ford','Escort RS1600 1970 · Brian (F6)',2,[3.98,1.57,1.38],195,7.2,null,'#3b75b6','C'],
 ['Jensen','Interceptor 1971 · Letty (F6)',3,[4.78,1.75,1.34],225,6.4,null,'#5b5c60'],
 ['W Motors','Lykan HyperSport · Furious 7',4,[4.48,1.94,1.17],380,2.9,'lykan','#ab2525'],
 ['Dodge','Challenger SRT Demon 2018 · F8',4,[5.02,1.99,1.46],270,2.5,'challenge','#b82224'],
 ['Lamborghini','Murciélago · Roman (F8)',4,[4.61,2.06,1.14],330,3.4,null,'#ee921b'],
 ['Toyota','Supra MK4 blanche · Brian (F7)',3,[4.51,1.81,1.275],250,4.9,'supra','#e8e8e7'],
 ['Dodge','Charger 1968 · Dom (F9)',3,[5.28,1.95,1.35],260,4.5,null,'#191a1d'],
 ['Toyota','GR Supra A90 · Han (F9)',3,[4.38,1.85,1.29],250,4.4,null,'#f28a11'],
 ['Nissan','Skyline GT-R R34 bleue · F4',3,[4.60,1.78,1.36],260,4.9,'skyline','#164aaa'],
 ['Dodge','Charger SRT Hellcat · Fast X',4,[5.1,1.99,1.48],315,3.8,null,'#1a1b1b','S'],
 ['Alfa Romeo','Giulia GTAm · Fast X',3,[4.64,1.92,1.43],300,3.6,null,'#bd2628','S'],
 ['Chevrolet','Impala 1966 · Dante (Fast X)',3,[5.42,1.99,1.44],220,6.5,null,'#b778aa','S'],
 ['Chevrolet','Corvette Grand Sport 1963 · Fast Five',3,[4.46,1.80,1.18],250,4.9,null,'#a5bacd'],
 ['Koenigsegg','CCXR Special Edition 2009 · Roman (F5)',4,[4.29,1.996,1.12],400,3.0,null,'#17171b'],
 ['Lexus','LFA 2012 · Han (F5)',4,[4.51,1.895,1.22],325,3.7,null,'#eeeeee'],
 ['Nissan','GT-R R35 2010 · Brian (F5)',4,[4.65,1.895,1.37],310,3.3,null,'#24538c'],
 ['Porsche','911 Carrera 996 · Fast Five',3,[4.43,1.77,1.30],285,5.3,null,'#b2b4b8'],
 ['De Tomaso','Pantera 1971 · Fast Five',3,[4.27,1.83,1.11],250,5.5,null,'#e1ba33'],
 ['Acura','NSX 2003 · Mia (F5)',3,[4.43,1.81,1.17],270,5.6,null,'#efefed'],
 ['McLaren','720S 2018 · Shaw (Hobbs & Shaw)',4,[4.54,1.93,1.20],341,2.9,null,'#27394f'],
 ['Jeep','Gladiator 2020 · Hobbs & Shaw',2,[5.54,1.88,1.89],185,8.0,null,'#393c35','T'],
 ['Jeep','Gladiator 2020 · F9',2,[5.54,1.88,1.89],185,8.0,null,'#2d3430','T']
];
for(const [brand,name,rank,size,vmax,zero,mesh11,filmPaint,shape='R'] of movies11){
 const key=brand+' '+name,id=seedFor(key),grip=rank===4?15:rank===3?12.4:11;
 const drive11=/GSX|Evolution|Impreza|GT-R R[35]|Gladiator|Murciélago/.test(name)?'AWD':/Civic|Jetta|Eclipse Spyder/.test(name)?'FWD':'RWD';
 cars.push({brand,name,rank,size,vmax,zero,key,id,shape,grip,brake:grip,f1:false,ev:false,mesh11,filmPaint,cinema11:true,drive11});
}

// Three model-specific Tesla artist assets. Only matching body generations
// are mapped. The refreshed Plaid uses its own body, independent of these meshes.
for(const c of cars){
 if(c.key==='BYD Dolphin 2023')c.dolphin15=true;
 if(c.brand!=='Tesla')continue;
 if(['Model Y 2023','Model Y Grande Autonomie','Model Y Performance'].includes(c.name)){
  c.mesh11='model-y-2021';c.sourceBase12='Model Y 2021 · même génération';c.sourceCabin12=true
 }else if(['Model 3','Model 3 Performance','Model 3 Grande Autonomie'].includes(c.name)){
  c.mesh11='model3';c.sourceBase12='Model 3 2018 · carrosserie première génération';c.sourceCabin12=true
 }else if(['Model S 85','Model S P85D'].includes(c.name)){
  c.mesh11='models';c.sourceBase12='Model S première génération';c.sourceCabin12=false
 }
}

// Append to keep the 836 existing saved indices and lap records intact.
{
 const brand='Tesla',name='Model S Plaid 2026',key=brand+' '+name;
 cars.push({brand,name,key,id:seedFor(key),shape:'S',rank:4,f1:false,ev:true,
  plaid16:true,size:[5.046,1.987,1.430],vmax:322,zero:2.1,grip:15.5,brake:13.6});
}

// Keep existing keys and saved indices; append missing Panda generations.
for(const [name,size,vmax,zero] of [
 ['Panda 30 1980',[3.380,1.460,1.445],115,36],
 ['Panda 2003',[3.538,1.578,1.540],155,14.8],
 ['Pandina Cross 2026',[3.705,1.662,1.605],153,14.9]
]){
 const key='Fiat '+name;
 cars.push({brand:'Fiat',name,key,id:seedFor(key),shape:'C',rank:0,f1:false,ev:false,size,vmax,zero,grip:8.6,brake:8.6,drive11:'FWD'});
}
for(const [key,size,vmax,zero,ev] of [
 ['Fiat Panda',[3.653,1.643,1.551],164,14.2,false],
 ['Fiat Grande Panda',[3.999,1.760,1.573],132,11,true]
]){
 const c=cars.find(c=>c.key===key);Object.assign(c,{size,vmax,zero,ev,drive11:'FWD'})
}

function pandaGeneration19(c){
 if(c.brand!=='Fiat')return null;
 return {'Panda 30 1980':'p80','Panda 2003':'p03','Panda':'p12','Pandina Cross 2026':'p26','Grande Panda':'pg'}[c.name]||null
}
