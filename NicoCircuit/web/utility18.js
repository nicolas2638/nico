// Les positions longitudinales vont du pare-chocs avant (0) au hayon (1).
// Le bas du montant A est avancé par rapport au bord extérieur du vitrage,
// car le pare-brise enveloppe les deux côtés de la caisse. Les hauteurs
// excluent le bombé ajouté lors de la construction du capot et des ailes.
const utilityProfiles18=(()=>{
 const cars=new Map();

 // Les retours de pare-chocs et le bombé des vitres sont en mètres.
 // La courbure du montant A est indépendante de celle du hayon.
 const trail={
  noseDrop:.036,rearPillar:.033,taper:.036,rearTaper:.025,corner:.155,rearCorner:.145,
  frontRise:.095,rearRise:.08,glassBow:.005,archTrim:.061
 };
 const crew={
  noseDrop:.056,rearPillar:.023,taper:.043,rearTaper:.022,corner:.19,rearCorner:.14,
  frontRise:.185,rearRise:.09,glassBow:.011,archTrim:.048
 };
 const touring={
  noseDrop:.071,rearPillar:.059,taper:.067,rearTaper:.045,corner:.25,rearCorner:.218,
  frontRise:.275,rearRise:.204,glassBow:.014,archTrim:.039
 };
 const crossover={
  noseDrop:.107,rearPillar:.078,taper:.093,rearTaper:.063,corner:.287,rearCorner:.238,
  frontRise:.36,rearRise:.338,glassBow:.021,archTrim:.044
 };
 const coupe={
  noseDrop:.135,rearPillar:.11,taper:.106,rearTaper:.076,corner:.328,rearCorner:.261,
  frontRise:.402,rearRise:.519,glassBow:.026,archTrim:.03
 };
 function shape(keys,base,section,details={}){
  const profile=Object.freeze({...base,...details,section:Object.freeze(section)});
  for(const key of keys)cars.set(key,profile)
 }

 // Cabines hautes. Sur la Classe G le capot et le toit sont presque
 // horizontaux. Les custodes du Defender et du Bronco sont plus larges.
 shape(['Mercedes-Benz AMG G 63','Mercedes-Benz G 580 EQ'],trail,
  [.282,.416,.926,.973,.61,.618,.871,.082],
  {frontRise:.044,glassBow:.002,noseDrop:.043,archTrim:.054});
 shape(['Jeep Wrangler'],trail,[.294,.405,.891,.969,.585,.605,.83,.079],
  {taper:.072,corner:.144,glassBow:.002,archTrim:.079});
 shape(['Ford Bronco'],trail,[.284,.396,.898,.974,.629,.627,.864,.091],
  {archTrim:.072,noseDrop:.028,glassBow:.003});
 shape(['Suzuki Jimny'],trail,[.253,.363,.896,.965,.545,.562,.883,.104],
  {archTrim:.067,taper:.045,noseDrop:.044});
 shape(['Land Rover Defender'],trail,[.245,.382,.861,.972,.58,.609,.87,.135],
  {frontRise:.166,corner:.173,rearPillar:.066});
 shape(['Toyota Land Cruiser'],trail,[.266,.405,.876,.967,.601,.627,.854,.125],
  {frontRise:.144,corner:.192,rearCorner:.166,rearPillar:.061});
 shape(['Mitsubishi Pajero'],trail,[.248,.409,.858,.956,.561,.598,.84,.151],
  {frontRise:.235,noseDrop:.07});
 shape(['Denza B5','Fang Cheng Bao Bao 5','Fang Cheng Bao Tai 3'],trail,
  [.246,.369,.881,.964,.596,.625,.847,.111]);
 shape(['Denza B8','Fang Cheng Bao Bao 8','Yangwang U8'],trail,
  [.257,.392,.892,.975,.613,.639,.863,.138],{corner:.211,taper:.045});

 // Double cabine. La jonction cabine / benne a son propre repère,
 // notamment sur les Gladiator et F-150 qui ont des pare-brise différents.
 shape(['Jeep Gladiator','Jeep Gladiator 2020 · Hobbs & Shaw','Jeep Gladiator 2020 · F9'],
  trail,[.252,.35,.609,.644,.577,.608,.837,.081],
  {taper:.067,corner:.14,archTrim:.078,rearPillar:.019});
 shape(['Chevrolet Silverado'],crew,[.232,.373,.626,.661,.673,.662,.835,.147],
  {corner:.166,noseDrop:.042,archTrim:.039});
 shape(['Ford F-150 Raptor'],crew,[.209,.391,.63,.663,.682,.654,.801,.132],
  {taper:.055,archTrim:.082,frontRise:.138});
 shape(['Ford F-150 Lightning'],crew,[.212,.386,.626,.664,.672,.648,.834,.149],
  {corner:.22,noseDrop:.047});
 shape(['Ford Ranger Raptor'],crew,[.221,.393,.637,.681,.664,.639,.817,.152],
  {archTrim:.07,frontRise:.233});
 shape(['Nissan Navara'],crew,[.227,.401,.61,.666,.643,.622,.806,.219],
  {corner:.248,noseDrop:.086,frontRise:.254});
 shape(['Toyota Hilux'],crew,[.23,.41,.606,.659,.621,.619,.792,.205],
  {corner:.221,noseDrop:.097,frontRise:.29});

 // Toits longs, avec angles de lunette et longueurs de porte-à-faux distincts.
 shape(['Dacia Duster'],touring,[.241,.464,.816,.962,.602,.642,.815,.156],
  {archTrim:.066,frontRise:.184,rearRise:.157,corner:.214});
 shape(['Dacia Bigster'],touring,[.227,.421,.852,.973,.604,.626,.823,.151],
  {archTrim:.06,noseDrop:.06});
 shape(['Land Rover Range Rover'],touring,[.282,.43,.847,.968,.593,.659,.828,.203],
  {taper:.051,frontRise:.166,noseDrop:.051,archTrim:.023});
 shape(['Land Rover Discovery'],touring,[.247,.403,.835,.963,.588,.62,.813,.194]);
 shape(['Land Rover Range Rover Sport SV'],touring,[.267,.45,.764,.931,.602,.68,.809,.201],
  {rearPillar:.082,noseDrop:.086,archTrim:.025});
 shape(['Land Rover Range Rover Velar'],touring,[.276,.468,.729,.93,.613,.68,.793,.236],
  {rearPillar:.087,archTrim:.026});
 shape(['Land Rover Range Rover Evoque'],touring,[.251,.441,.78,.953,.627,.693,.795,.195],
  {rearPillar:.072,archTrim:.031});
 shape(['Hyundai Santa Fe'],touring,[.234,.398,.905,.978,.616,.633,.842,.128],
  {taper:.042,corner:.18,rearCorner:.14,rearRise:.071,archTrim:.058});
 shape(['Kia EV9'],touring,[.222,.423,.866,.96,.6,.654,.856,.142],
  {taper:.055,corner:.202,rearCorner:.158,frontRise:.177,archTrim:.062});
 shape(['Kia EV3','Kia EV5','smart #5'],touring,[.194,.393,.817,.953,.611,.665,.828,.164]);
 shape(['Cadillac Escalade'],touring,[.259,.403,.892,.976,.646,.649,.858,.154],
  {taper:.043,corner:.183,noseDrop:.039,rearRise:.102});
 shape(['Chevrolet Tahoe'],touring,[.251,.407,.871,.972,.645,.661,.839,.175],
  {taper:.048,noseDrop:.05,rearRise:.141});
 shape(['Rolls-Royce Cullinan'],touring,[.321,.458,.802,.947,.645,.664,.813,.128],
  {taper:.039,corner:.164,frontRise:.147,archTrim:.019});
 shape(['BMW X7','Mercedes-Benz GLS','Volvo XC90','Volvo EX90'],touring,
  [.263,.424,.827,.955,.606,.651,.802,.189]);
 shape(['Denza N9','Fang Cheng Bao Tai 7','Ford Explorer','Kia Sorento','Dodge Durango SRT'],touring,
  [.238,.404,.831,.955,.627,.658,.819,.168]);
 shape(['Jeep Grand Cherokee Trackhawk','BMW X5 M','Mercedes-Benz GLE 63'],touring,
  [.264,.446,.769,.953,.612,.641,.799,.212]);
 shape(['Jeep Renegade','Jeep Avenger'],touring,[.204,.378,.807,.973,.591,.641,.842,.17],
  {rearPillar:.071,archTrim:.06});
 shape(['Jeep Compass','Škoda Kodiaq','Volkswagen Tiguan','Toyota RAV4','Peugeot 5008'],touring,
  [.226,.414,.79,.949,.605,.651,.819,.189]);
 shape(['Volvo XC40','Volvo EX40','Volvo EX30','Mercedes-Benz EQB','Mercedes-Benz GLB'],touring,
  [.222,.393,.798,.964,.59,.664,.828,.197]);

 // SUV coupés et silhouettes à galerie de toit courte.
 shape(['Lamborghini Urus'],coupe,[.252,.464,.667,.932,.668,.711,.746,.219],
  {taper:.099,noseDrop:.152,frontRise:.229,rearRise:.32,rearPillar:.13,archTrim:.048});
 shape(['Ferrari Purosangue'],coupe,[.298,.499,.641,.887,.635,.688,.725,.34],
  {noseDrop:.182,rearPillar:.131,archTrim:.05});
 shape(['Aston Martin DBX707'],coupe,[.285,.482,.68,.914,.61,.664,.769,.286],
  {noseDrop:.106,rearPillar:.094});
 shape(['BMW X6 M','BMW X4 M'],coupe,[.278,.459,.601,.908,.617,.705,.762,.276],
  {noseDrop:.082,rearRise:.362});
 shape(['BMW X2','Audi RS Q8','Porsche Cayenne Turbo GT','Peugeot 3008'],coupe,
  [.243,.437,.679,.937,.625,.691,.786,.255],{noseDrop:.089,rearRise:.31});
 shape(['Porsche Macan','Alfa Romeo Stelvio Quadrifoglio','Maserati Levante','Jaguar F-Pace'],coupe,
  [.28,.467,.685,.938,.597,.648,.766,.321],{rearPillar:.09,noseDrop:.128});
 shape(['Xiaomi YU7','Xiaomi YU7 Max','Lotus Eletre'],coupe,
  [.29,.485,.627,.911,.63,.688,.739,.314],{noseDrop:.147});
 shape(['Alpine A390','Polestar 4','Denza N7','XPeng G6','CUPRA Tavascan','Volkswagen ID.5'],coupe,
  [.214,.428,.582,.915,.615,.69,.764,.322]);
 shape(['Ford Mustang Mach-E','Jaguar I-Pace','Volkswagen ID.4','Audi Q4 e-tron'],crossover,
  [.214,.419,.678,.93,.594,.67,.769,.297],{rearPillar:.096,rearRise:.411});
 shape(['Toyota C-HR','Nissan Juke','Mazda MX-30','Mazda CX-30','smart #3'],crossover,
  [.243,.453,.703,.913,.604,.695,.761,.285],{rearPillar:.111});
 shape(['Fiat 500X','Fiat 600','Abarth 600e','Ford Puma','smart #1 Brabus'],crossover,
  [.211,.414,.716,.947,.571,.639,.776,.307],{frontRise:.413,glassBow:.03});
 shape(['Renault Scénic E-Tech','Renault Espace','Renault Austral','Kia Sportage'],crossover,
  [.204,.43,.768,.939,.614,.664,.796,.224],{frontRise:.225,rearRise:.229});
 shape(['Mazda CX-60','Mazda CX-5','BMW X3 M','Mercedes-Benz GLC','Volvo XC60','Audi Q5'],touring,
  [.272,.451,.755,.942,.591,.649,.807,.232],{noseDrop:.09});
 shape(['Maserati Grecale','Alfa Romeo Tonale','CUPRA Formentor','CUPRA Formentor VZ5'],crossover,
  [.259,.462,.706,.926,.631,.674,.786,.245],{archTrim:.03,rearPillar:.089});
 shape(['Alfa Romeo Junior Elettrica','Opel Mokka','Lexus LBX','Peugeot 2008'],crossover,
  [.227,.406,.703,.941,.614,.691,.792,.205],{rearPillar:.102,rearTaper:.051});
 shape(['BMW X1','Audi Q3','CUPRA Terramar','MG HS','DS 7','Ford Kuga'],touring,
  [.241,.427,.768,.945,.605,.652,.803,.212],{noseDrop:.094,rearRise:.31});
 shape(['Volkswagen Touareg','Audi Q7','Mitsubishi Outlander','Subaru Forester'],touring,
  [.249,.419,.803,.947,.585,.639,.808,.194],{rearPillar:.047});
 shape(['Audi Q2','CUPRA Ateca','SEAT Ateca','Škoda Karoq','Volkswagen T-Roc','Kia Niro'],touring,
  [.226,.439,.764,.964,.611,.661,.815,.18],{noseDrop:.088,archTrim:.043});
 shape(['Citroën ë-C3','Suzuki Vitara','SEAT Arona','Škoda Kamiq','MG ZS'],touring,
  [.219,.399,.798,.961,.586,.645,.827,.174],{archTrim:.053});
 shape(['Citroën C5 Aircross','Opel Grandland','Nissan X-Trail','Honda CR-V','Denza N8'],touring,
  [.228,.427,.824,.958,.595,.64,.817,.198],{rearPillar:.086});
 shape(['Lexus RX','Lexus NX','Lexus UX'],crossover,
  [.249,.456,.681,.917,.599,.671,.752,.254],{rearRise:.26,rearPillar:.102});
 shape(['Hyundai Tucson','Hyundai Kona','Hyundai Kona N','Nissan Qashqai'],crossover,
  [.219,.425,.741,.947,.598,.669,.792,.219],{frontRise:.256,archTrim:.05});
 shape(['Renault Captur','Toyota Yaris Cross','Mercedes-Benz GLA','Mercedes-Benz EQA','Honda HR-V'],crossover,
  [.228,.423,.744,.941,.598,.662,.787,.263],{noseDrop:.111,rearRise:.398});
 shape(['BMW XM'],touring,[.268,.461,.721,.94,.642,.681,.764,.177],
  {noseDrop:.055,rearRise:.306,rearPillar:.093});
 shape(['BMW iX','Polestar 3','Cadillac Lyriq'],crossover,[.237,.457,.703,.941,.612,.681,.781,.253],
  {rearPillar:.084,archTrim:.032});
 shape(['Audi Q6 e-tron','Nio EL6','Nio ES8','XPeng G9','Škoda Enyaq','Škoda Elroq'],touring,
  [.215,.432,.792,.949,.611,.657,.787,.232],{noseDrop:.105,rearRise:.311,archTrim:.03});
 shape(['Toyota bZ4X','Subaru Solterra','Nissan Ariya'],crossover,
  [.209,.422,.702,.936,.604,.679,.785,.269],{rearPillar:.103,archTrim:.06});
 shape(['Lucid Gravity'],crossover,[.162,.395,.793,.942,.566,.607,.829,.305],
  {noseDrop:.114,rearPillar:.052,frontRise:.479,archTrim:.021});
 return cars
})();

function utility18(car,p){
 if(!['box','pickup','suv'].includes(p.type))return null;
 return utilityProfiles18.get(car.key)||null
}
