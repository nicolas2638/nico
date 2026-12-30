// Compact cars, including the very short quadricycles. These are drawing
// guides for the mesh. Trim levels can share their roof and glazing.
// Section coordinates are absolute fractions, in the order used by coach17.
// The two scalar columns control nose drop and rear pillar length.
const compactProfiles18 = (()=>{
 const profiles = new Map();
 function body(keys,section,noseDrop,rearPillar,details={}){
  const profile=Object.freeze({section:Object.freeze(section),noseDrop,rearPillar,...details});
  for(const key of keys)profiles.set(key,profile)
 }

 // Read the daylight opening from side elevations, with the panel roll
 // below the glass subtracted from the photographed belt height.
 // MINI J01 and F66, manufacturer drawings, "Technical data", MINI France.
 // J01 has a longer swept screen and a shorter bonnet than the petrol F66.
 body(['MINI Cooper E','MINI Cooper SE','MINI John Cooper Works E'],
  [.242,.468,.843,.947,.635,.654,.801,.257],.123,.059,
  {frontRise:.16,rearRise:.13,taper:.142,rearTaper:.068,corner:.343,rearCorner:.197,glassBow:.018,archTrim:.018});
 body(['MINI Cooper','MINI Cooper S','MINI Cooper S Cabrio','MINI JCW Cabrio','MINI John Cooper Works'],
  [.272,.437,.848,.951,.616,.642,.817,.218],.131,.061,
  {frontRise:.145,rearRise:.12,taper:.136,rearTaper:.059,corner:.332,rearCorner:.182,archTrim:.041});
 body(['MINI Cooper 5 portes'],[.257,.418,.841,.951,.617,.644,.824,.206],.127,.059,
  {taper:.133,corner:.334,frontRise:.17,rearRise:.118,archTrim:.038});
 body(['MINI One','MINI One D','MINI Cooper D','MINI Cooper SD','MINI John Cooper Works GP'],
  [.271,.423,.833,.953,.601,.631,.823,.21],.123,.062,
  {taper:.145,corner:.337,frontRise:.165,rearRise:.124,archTrim:.043});
 body(['MINI Classic Mini'],[.254,.344,.839,.935,.56,.58,.883,.104],.069,.059,
  {taper:.058,corner:.17,frontRise:.113,rearRise:.107,glassBow:.003,archTrim:.026});

 // The R5's lamps sit almost at the tail corners. Its screen starts
 // behind the axle and its C pillar slopes at a different angle.
 body(['Renault 5 E-Tech','Alpine A290'],[.258,.487,.782,.931,.652,.684,.768,.159],.079,.092,
  {frontRise:.216,rearRise:.085,taper:.052,rearTaper:.033,corner:.192,rearCorner:.143,glassBow:.015,archTrim:.033});
 body(['Renault 5 Turbo 3E'],[.241,.474,.761,.928,.646,.705,.681,.128],.063,.106,
  {taper:.039,corner:.179,rearTaper:.026,frontRise:.176,rearRise:.07});
 body(['Renault 5 Turbo'],[.246,.427,.814,.95,.592,.633,.701,.093],.13,.098,
  {taper:.04,corner:.151,rearCorner:.14,frontRise:.07,rearRise:.08,glassBow:.004});
 body(['Renault Supercinq GT Turbo'],[.255,.435,.832,.964,.565,.594,.818,.104],.128,.074,
  {taper:.056,frontRise:.09,rearRise:.076,glassBow:.006});
 body(['Renault 4L'],[.308,.415,.862,.956,.516,.54,.865,.144],.078,.057,
  {corner:.142,taper:.04,rearTaper:.029,rearCorner:.14,glassBow:.001,frontRise:.07,rearRise:.06});
 body(['Renault Clio'],[.247,.496,.727,.946,.617,.683,.739,.289],.156,.116,
  {taper:.102,corner:.317,frontRise:.235,rearRise:.353,glassBow:.026});
 body(['Renault Clio RS'],[.236,.486,.754,.952,.609,.672,.756,.284],.153,.111);
 body(['Renault Clio V6'],[.229,.488,.729,.953,.587,.624,.719,.319],.124,.124,{rearRise:.495});
 body(['Renault Twingo'],[.193,.419,.823,.958,.593,.625,.81,.244],.107,.097);
 body(['Renault Zoé'],[.202,.497,.718,.939,.586,.662,.743,.334],.141,.089,{frontRise:.234,rearRise:.45});
 body(['Renault Mégane','Renault Mégane RS Trophy'],[.263,.498,.736,.931,.622,.71,.745,.258],.143,.107);
 body(['Renault Mégane E-Tech'],[.234,.49,.762,.931,.667,.731,.747,.202],.111,.096,{rearTaper:.046,archTrim:.04});

 // Citroën's side photograph places the Ami wheels at 14 and 86 percent.
 // Match the near-symmetric ends and keep the wheel arches very short.
 body(['Citroën Ami'],[.122,.284,.734,.922,.607,.611,.855,.168],.052,.066,
  {frontRise:.098,rearRise:.092,taper:.063,rearTaper:.063,corner:.145,rearCorner:.145,glassBow:.005,archTrim:.026});
 body(['Citroën 2CV'],[.322,.443,.606,.946,.48,.416,.778,.372],.082,.139,
  {taper:.157,corner:.315,rearTaper:.12,frontRise:.061,rearRise:.611,glassBow:.002});
 body(['Citroën C1','Peugeot 108','Toyota Aygo'],[.19,.448,.769,.958,.583,.668,.741,.279],.113,.092);
 body(['Citroën Saxo','Citroën Saxo VTS'],[.223,.457,.802,.958,.562,.584,.82,.16],.131,.077);
 body(['Citroën C2'],[.222,.431,.809,.957,.594,.654,.787,.163],.101,.082);
 body(['Citroën C3'],[.245,.466,.77,.951,.602,.623,.793,.251],.092,.075,{archTrim:.041});
 body(['Citroën Xsara VTS'],[.233,.492,.663,.946,.564,.628,.748,.25],.151,.132);
 body(['DS 3'],[.228,.452,.792,.945,.618,.668,.781,.236],.113,.079);
 body(['DS 4'],[.266,.493,.709,.922,.641,.702,.737,.215],.116,.125);

 // Fiat 500e has an arched roof with a high tail, unlike the long
 // descending backlight on the early Beetle and 2CV.
 body(['Fiat 500e','Abarth 500e'],[.233,.479,.655,.934,.602,.637,.749,.408],.117,.114,
  {taper:.127,rearTaper:.1,corner:.316,rearCorner:.246,frontRise:.332,rearRise:.548,glassBow:.031});
 body(['Fiat 500','Fiat 500 C','Abarth 500','Abarth 595','Abarth 695 Biposto'],
  [.218,.47,.649,.944,.586,.615,.732,.416],.132,.122,
  {taper:.13,corner:.31,rearTaper:.106,rearCorner:.246,frontRise:.356,rearRise:.545,glassBow:.031});
 body(['Fiat Panda'],[.198,.414,.839,.958,.597,.624,.831,.174],.134,.064,{rearTaper:.045});
 body(['Fiat Grande Panda'],[.232,.443,.849,.95,.633,.691,.797,.117],.077,.086,{corner:.171,taper:.044,archTrim:.043});
 body(['Fiat Punto','Abarth Grande Punto'],[.206,.472,.774,.944,.585,.649,.768,.29],.17,.094);
 body(['Fiat Uno'],[.224,.416,.858,.967,.552,.594,.857,.102],.134,.073,{glassBow:.004,frontRise:.085,rearRise:.08});
 body(['Fiat Tipo'],[.249,.476,.743,.943,.619,.66,.774,.231],.124,.097);
 body(['Fiat Bravo'],[.231,.5,.707,.935,.596,.677,.746,.312],.157,.112);
 body(['Lancia Ypsilon'],[.231,.449,.683,.949,.588,.636,.758,.363],.121,.098);
 body(['Lancia Delta HF Integrale','Lancia Delta S4'],[.276,.432,.815,.946,.556,.611,.82,.094],.067,.084,
  {taper:.042,corner:.161,rearCorner:.14,frontRise:.091,rearRise:.074,glassBow:.004});
 body(['Alfa Romeo MiTo'],[.244,.469,.702,.929,.633,.678,.743,.306],.154,.121);
 body(['Alfa Romeo Giulietta QV'],[.251,.496,.705,.94,.624,.685,.753,.313],.16,.124);
 body(['Alfa Romeo 147 GTA'],[.252,.489,.72,.932,.598,.64,.768,.323],.14,.097);

 // BYD Dolphin Surf. The unbroken sloping bonnet and windscreen, short
 // backlight and rising shoulder line are distinctive on the Seagull.
 body(['BYD Dolphin Surf'],[.172,.475,.777,.946,.543,.687,.766,.181],.143,.079,
  {taper:.062,rearTaper:.043,corner:.213,rearCorner:.166,frontRise:.203,rearRise:.144,glassBow:.018,archTrim:.028});
 body(['BYD Dolphin Mini','BYD Seagull','BYD Atto 1'],[.164,.477,.787,.951,.544,.689,.769,.179],.141,.079,
  {taper:.059,corner:.194,rearCorner:.146,frontRise:.2,rearRise:.14,archTrim:.029});
 body(['BYD Seal 06 GT'],[.253,.498,.689,.931,.599,.69,.759,.294],.16,.122);
 body(['BYD F0','BYD e1'],[.186,.449,.76,.952,.571,.639,.765,.298],.152,.077);
 body(['BYD e2'],[.213,.482,.745,.952,.588,.664,.76,.231],.135,.111);
 body(['BYD F3R'],[.24,.473,.722,.939,.58,.618,.776,.245],.154,.102);
 body(['Tesla Model 2 · concept libre'],[.198,.522,.654,.928,.565,.632,.73,.385],.159,.115);

 // Peugeot 208. The rear side glass ends far ahead of the tailgate.
 body(['Peugeot 208','Peugeot e-208'],[.249,.493,.756,.932,.636,.681,.749,.252],.124,.126,
  {frontRise:.214,rearRise:.202,taper:.082,corner:.275,rearTaper:.051,rearCorner:.183,archTrim:.037});
 body(['Peugeot 208 GTi'],[.221,.482,.724,.943,.618,.673,.745,.285],.141,.112);
 body(['Peugeot 106'],[.238,.44,.786,.951,.558,.595,.816,.174],.116,.079);
 body(['Peugeot 205 GTI','Peugeot 205 Turbo 16'],[.243,.42,.811,.963,.543,.593,.811,.12],.11,.091,
  {taper:.057,rearCorner:.14,frontRise:.115,rearRise:.075,glassBow:.007,archTrim:.039});
 body(['Peugeot 206 RC'],[.214,.468,.723,.94,.561,.613,.778,.298],.139,.091);
 body(['Peugeot 207 RC'],[.219,.479,.744,.941,.584,.656,.757,.286],.163,.086);
 body(['Peugeot 306 S16'],[.247,.473,.756,.944,.559,.61,.794,.211],.123,.087);
 body(['Peugeot 308'],[.271,.51,.731,.937,.624,.692,.756,.213],.137,.108);
 body(['Peugeot 308 GTi'],[.242,.471,.747,.951,.594,.659,.777,.246],.135,.098);

 // Golf. C pillar is broad and the roof runs almost level to its turn.
 body(['Volkswagen Golf','Volkswagen Golf GTI','Volkswagen Golf R'],
  [.254,.493,.782,.947,.618,.656,.779,.204],.142,.111,
  {taper:.085,corner:.292,rearTaper:.051,rearCorner:.184,frontRise:.167,rearRise:.171,glassBow:.019});
 body(['Volkswagen Golf R32'],[.256,.458,.795,.956,.591,.633,.801,.216],.126,.108);
 body(['Volkswagen Polo','Volkswagen Polo GTI'],[.248,.474,.795,.953,.624,.659,.793,.186],.132,.089);
 body(['Volkswagen ID.3','CUPRA Born'],[.181,.493,.735,.951,.584,.668,.759,.303],.14,.097,{frontRise:.236,rearRise:.31});
 body(['Volkswagen up!'],[.184,.412,.843,.962,.608,.639,.811,.19],.118,.076);
 body(['Volkswagen Scirocco R'],[.269,.495,.736,.914,.637,.716,.726,.267],.152,.124);
 body(['Volkswagen Coccinelle'],[.283,.478,.549,.941,.496,.383,.739,.427],.173,.201,
  {corner:.304,taper:.15,rearTaper:.146,frontRise:.289,rearRise:.563,glassBow:.011});
 body(['Audi A1'],[.261,.471,.768,.947,.616,.671,.772,.21],.118,.103);
 body(['Audi A3','Audi S3','Audi RS 3'],[.267,.488,.774,.944,.615,.674,.765,.205],.121,.104);
 body(['BMW 118i','BMW M135i'],[.282,.502,.748,.938,.617,.672,.757,.239],.123,.105);
 body(['BMW i3'],[.182,.406,.811,.958,.586,.669,.806,.175],.113,.088,{corner:.219,frontRise:.169,rearRise:.147});
 body(['Mercedes-Benz Classe A','Mercedes-Benz AMG A 45 S'],[.264,.506,.742,.939,.609,.657,.742,.264],.145,.096);
 body(['SEAT León','SEAT León Cupra','CUPRA León'],[.261,.476,.743,.939,.614,.672,.761,.211],.138,.108);
 body(['SEAT Ibiza','SEAT Ibiza Cupra'],[.249,.477,.762,.939,.604,.664,.757,.227],.147,.104);
 body(['Škoda Fabia'],[.258,.474,.802,.953,.607,.649,.79,.186],.115,.098);
 body(['Opel Corsa','Opel Corsa Electric'],[.245,.49,.763,.939,.622,.682,.751,.235],.133,.118);
 body(['Opel Corsa OPC'],[.216,.48,.724,.947,.591,.669,.773,.292],.151,.119);
 body(['Opel Astra'],[.268,.486,.761,.946,.619,.68,.769,.183],.118,.112);
 body(['Opel Astra OPC'],[.25,.521,.675,.937,.605,.699,.729,.312],.142,.139);
 body(['Opel Kadett GSi'],[.245,.462,.719,.949,.562,.616,.795,.221],.118,.121,{frontRise:.121,rearRise:.216});
 body(['Volvo C30'],[.274,.493,.762,.946,.606,.655,.754,.242],.135,.087);
 body(['smart Fortwo'],[.187,.424,.839,.96,.607,.615,.839,.254],.093,.165,{taper:.092,corner:.165,rearCorner:.14});
 body(['smart Forfour'],[.196,.427,.826,.958,.606,.625,.821,.245],.103,.105);
 body(['Dacia Sandero'],[.242,.479,.778,.948,.605,.666,.782,.218],.119,.092);
 body(['Dacia Spring'],[.222,.449,.786,.953,.632,.685,.791,.187],.116,.096,{archTrim:.04});
 body(['Chevrolet Bolt EV'],[.166,.484,.752,.95,.563,.674,.751,.29],.134,.101);
 body(['Chevrolet Spark'],[.189,.468,.768,.951,.59,.664,.756,.269],.142,.092);
 body(['Ford Fiesta','Ford Fiesta ST'],[.222,.492,.721,.94,.591,.678,.75,.301],.158,.115);
 body(['Ford Focus','Ford Focus ST'],[.274,.512,.733,.944,.606,.669,.76,.272],.153,.103);
 body(['Ford Focus RS'],[.23,.478,.75,.951,.59,.673,.763,.27],.148,.086);
 body(['Ford Escort RS Cosworth'],[.248,.454,.753,.945,.571,.639,.791,.17],.104,.126);

 body(['Honda Jazz'],[.152,.481,.789,.958,.526,.605,.784,.295],.153,.075,{frontRise:.151});
 body(['Honda e'],[.222,.46,.751,.928,.613,.626,.78,.316],.096,.088,{taper:.11,corner:.307,glassBow:.032});
 body(['Nissan Micra'],[.233,.484,.737,.942,.596,.688,.74,.24],.146,.111);
 body(['Nissan Leaf'],[.207,.486,.731,.938,.555,.666,.746,.294],.128,.117);
 body(['Toyota Yaris'],[.223,.489,.72,.932,.591,.682,.729,.298],.129,.119);
 body(['Toyota GR Yaris'],[.232,.482,.693,.932,.625,.712,.686,.232],.14,.128,{rearTaper:.039});
 body(['Toyota Corolla','Toyota GR Corolla'],[.253,.494,.727,.937,.611,.702,.733,.251],.155,.123);
 body(['Mazda 2'],[.254,.488,.706,.942,.591,.687,.741,.297],.131,.112);
 body(['Mazda 3'],[.297,.539,.694,.927,.603,.699,.726,.335],.13,.144,{rearRise:.474,glassBow:.032});
 body(['Suzuki Swift','Suzuki Swift Sport'],[.235,.447,.772,.943,.619,.673,.778,.248],.114,.089);
 body(['Suzuki Ignis'],[.237,.412,.818,.958,.611,.641,.81,.157],.092,.098,{archTrim:.039});
 body(['Suzuki Alto'],[.189,.435,.813,.963,.584,.645,.801,.235],.153,.083);
 body(['Subaru Impreza WRX STI 2009 · Brian (F4)'],[.246,.476,.756,.938,.589,.664,.773,.243],.101,.106);
 body(['Mitsubishi Space Star'],[.21,.466,.76,.944,.585,.646,.782,.262],.15,.095);
 body(['Kia Picanto'],[.209,.439,.807,.957,.608,.661,.785,.219],.119,.097);
 body(['Kia Rio'],[.246,.478,.789,.949,.602,.65,.771,.214],.116,.108);
 body(['Kia Ceed'],[.248,.477,.746,.945,.594,.656,.76,.248],.133,.099);
 body(['Hyundai i10'],[.209,.455,.782,.954,.593,.643,.773,.245],.136,.09);
 body(['Hyundai i20','Hyundai i20 N'],[.242,.465,.758,.949,.621,.685,.769,.193],.152,.091);
 body(['Hyundai i30 N'],[.259,.483,.749,.944,.61,.657,.759,.236],.133,.095);
 body(['Hyundai Ioniq 5','Hyundai Ioniq 5 N'],[.244,.481,.742,.939,.596,.643,.771,.126],.113,.115,
  {taper:.058,corner:.189,rearTaper:.049,rearCorner:.148,frontRise:.09,rearRise:.097,archTrim:.041});
 body(['Hyundai Inster'],[.213,.398,.853,.961,.614,.661,.825,.148],.076,.071,{corner:.197,archTrim:.043});
 body(['Hyundai Veloster N'],[.249,.508,.667,.932,.625,.703,.712,.277],.154,.136);
 body(['MG MG3'],[.244,.485,.744,.95,.606,.668,.757,.256],.141,.098);
 body(['MG MG4','MG MG4 XPower'],[.218,.5,.715,.94,.57,.694,.735,.228],.146,.109,{rearRise:.217});
 return profiles
})();

function compact18(car,p){
 if(p.type!=='hatch'&&p.type!=='mini')return null;
 return compactProfiles18.get(car.key)||null
}
