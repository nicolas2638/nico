// Body sections in fractions of overall length, height and half width.
// The glass follows the belt at the two ends. Crown and bend are the
// tangent points of the windscreen and the backlight on the roof.
function saloon18(car,p){
 const {brand,name}=car;
 if(brand==='Tesla'){
  const glass={taper:.088,rearTaper:.067,corner:.32,rearCorner:.218,frontRise:.53,rearRise:.74,glassBow:.018};
  if(name.startsWith('Model Y')){
   const juniper=name.includes('Juniper');
   return {...glass,section:[.238,.495,.565,.932,.563,.641,.759,.318],
    noseDrop:juniper?.142:.163,rearPillar:.143,archTrim:.03,corner:juniper?.277:.336}
  }
  if(name.startsWith('Model 3'))return {...glass,section:[.251,.488,.594,.923,.618,.701,.764,.304],noseDrop:.173,rearPillar:.088};
  if(name.startsWith('Model S'))return {...glass,section:[.267,.484,.565,.919,.614,.668,.741,.303],noseDrop:.182,rearPillar:.126};
  if(name.startsWith('Model X'))return {...glass,section:[.228,.479,.568,.946,.56,.655,.765,.293],noseDrop:.137,rearPillar:.098};
  if(name.includes('Roadster')&&p.type==='roadster')return {
   section:[.285,.49,.59,.739,.647,.679,.716,.338],noseDrop:.22,frontRise:.21,corner:.346,taper:.137};
 }
 if(brand==='BYD'){
  if(/^Dolphin(?! Surf| Mini)/.test(name))return {
   section:[.189,.407,.74,.951,.558,.636,.788,.243],frontRise:.44,rearRise:.37,rearPillar:.101,
   noseDrop:.123,taper:.081,corner:.248,rearCorner:.185,archTrim:.029};
  if(name.startsWith('Sealion 7')||name.startsWith('Sea Lion'))return {
   section:[.224,.47,.585,.928,.575,.652,.751,.314],frontRise:.489,rearRise:.646,rearPillar:.131,
   noseDrop:.156,taper:.091,corner:.308,archTrim:.03};
  if(/^Seal(?: |$)/.test(name)&&p.type==='fastback')return {
   section:[.256,.492,.589,.879,.585,.662,.758,.289],frontRise:.462,rearRise:.684,rearPillar:.112,
   noseDrop:.172,taper:.094,corner:.331,rearCorner:.228};
  if(name.startsWith('Han'))return {
   section:[.254,.463,.623,.904,.6,.654,.747,.29],frontRise:.54,rearRise:.61,rearPillar:.121,noseDrop:.155};
  if(/^Atto 3|^Yuan Plus/.test(name))return {
   section:[.239,.423,.744,.948,.572,.648,.795,.239],frontRise:.396,rearRise:.413,rearPillar:.076,noseDrop:.106};
  if(/^Seal U|^Song/.test(name)&&p.type==='suv')return {
   section:[.234,.43,.728,.947,.582,.661,.775,.246],frontRise:.456,rearRise:.375,rearPillar:.089,noseDrop:.115};
 }
 if(brand==='Audi'){
  if(p.type==='wagon')return {
   section:[.266,.461,.762,.945,.59,.641,.778,.182],noseDrop:.139,frontRise:.322,rearRise:.303,rearPillar:.047,taper:.057};
  if(p.type==='sedan')return {
   section:[.274,.46,.639,.827,.608,.667,.765,.215],noseDrop:.152,frontRise:.378,rearRise:.394,rearPillar:.082};
  if(p.type==='fastback')return {
   section:[.266,.475,.598,.92,.6,.649,.737,.296],noseDrop:.167,frontRise:.452,rearRise:.567,rearPillar:.116};
 }
 if(brand==='BMW'){
  if(p.type==='wagon')return {
   section:[.285,.48,.757,.938,.597,.654,.776,.191],noseDrop:.123,frontRise:.346,rearRise:.292,rearPillar:.052};
  if(p.type==='sedan'&&p.era>=2010)return {
   section:[.287,.477,.645,.828,.602,.682,.761,.217],noseDrop:.139,frontRise:.336,rearRise:.384,
   rearPillar:.094,taper:.062,corner:.267,rearCorner:.181};
 }
 if(brand==='Mercedes-Benz'&&p.type==='sedan'&&p.era>=2000)return {
  section:[.28,.473,.631,.851,.603,.665,.754,.243],frontRise:.407,rearRise:.447,rearPillar:.094,noseDrop:.143};
 if(brand==='Volvo'&&p.type==='wagon')return {
  section:[.271,.434,.791,.965,.6,.671,.782,.177],frontRise:.33,rearRise:.21,rearPillar:.052,noseDrop:.113};
 if(p.type==='van'){
  const upright=/Transit|Multivan|Classe V|ID. Buzz|D9|Xia|X9/.test(name);
  return upright?{section:[.129,.287,.868,.977,.535,.569,.855,.148],frontRise:.331,rearRise:.195,
   noseDrop:.124,rearPillar:.037,taper:.056,rearTaper:.029,corner:.196,rearCorner:.12}:
   {section:[.181,.374,.789,.968,.548,.624,.817,.234],frontRise:.382,rearRise:.283,
    noseDrop:.117,rearPillar:.067,taper:.077,rearTaper:.044}
 }
 return null
}

function shape18(car,p){
 const photo=photoReference19(car);
 if(photo)return {section:photo.rail,photo};
 const profile=saloon18(car,p)||compact18(car,p)||sportShape18(car,p)||utility18(car,p)||family18(car,p);
 if(profile)return profile;
 return {section:sections17[p.type]}
}

// Length of the tangent transition is independent of the window's angle.
// A short transition gives a flat pane with a tight radius at the roof.
function paneRise21(t,curvature){
 const radius=.068+.48*curvature;
 const distance=Math.max(0,t-(1-radius));
 return (t-distance*distance/(2*radius))/(1-.5*radius)
}

// Additional families where the axle positions alone cannot distinguish
// the passenger cell, particularly long-wheelbase models and shooting brakes.
function family18(car,p){
 const {name,brand}=car;
 if(brand==='MINI'){
  if(name.startsWith('Club'))return {section:[.25,.408,.827,.966,.605,.621,.824,.167],frontRise:.241,rearRise:.125,rearPillar:.048,noseDrop:.106};
  if(name.startsWith('Aceman'))return {section:[.234,.44,.786,.951,.619,.66,.799,.189],frontRise:.326,rearRise:.205,rearPillar:.06,noseDrop:.096};
  if(p.type==='suv')return {section:[.255,.421,.805,.95,.601,.644,.807,.183],frontRise:.237,rearRise:.188,rearPillar:.063,noseDrop:.09};
  return {section:[.275,.454,.654,.853,.636,.689,.769,.22],frontRise:.238,rearRise:.312,rearPillar:.082,noseDrop:.127}
 }
 if(brand==='BYD'){
  if(p.type==='pickup')return {section:[.239,.361,.626,.655,.593,.609,.836,.125],frontRise:.195,rearRise:.115,rearPillar:.023,taper:.04,noseDrop:.062};
  if(p.type==='suv'){
   if(/Atto 2|Yuan/.test(name))return {section:[.22,.411,.766,.954,.592,.657,.814,.247],frontRise:.382,rearRise:.267,rearPillar:.068,noseDrop:.101};
   if(/Sealion|Frigate/.test(name))return {section:[.22,.43,.704,.932,.579,.647,.786,.251],frontRise:.435,rearRise:.434,rearPillar:.081,noseDrop:.125};
   return {section:[.242,.427,.778,.949,.562,.64,.797,.204],frontRise:.359,rearRise:.305,rearPillar:.075,noseDrop:.093}
  }
 }
 if(p.type==='wagon'){
  if(/FF|Z9 GT/.test(name))return {section:[.32,.499,.694,.918,.629,.679,.744,.286],frontRise:.485,rearRise:.45,rearPillar:.086,noseDrop:.181};
  if(name==='Jogger')return {section:[.229,.385,.814,.976,.556,.636,.818,.171],frontRise:.216,rearRise:.133,rearPillar:.04,noseDrop:.103};
  return {section:[.255,.441,.772,.952,.59,.65,.787,.211],frontRise:.42,rearRise:.295,rearPillar:.061,noseDrop:.119}
 }
 if(p.type==='fastback'){
  if(/Taycan|Panamera|SU7|Stinger|Rapide|Emeya|XJ|U7/.test(name))return {
   section:[.285,.493,.597,.896,.609,.641,.745,.31],noseDrop:.182,rearPillar:.124,frontRise:.53,rearRise:.702};
  if(/Ioniq 6|EQE|EQS|Prius|Air|P7|ET5|ET7|ID.7/.test(name))return {
   section:[.209,.482,.552,.921,.567,.642,.751,.339],noseDrop:.136,rearPillar:.117,frontRise:.629,rearRise:.722};
  if(/Arkana|EV6|408|C4|N°8/.test(name))return {
   section:[.229,.463,.643,.942,.591,.666,.766,.248],noseDrop:.116,rearPillar:.12,frontRise:.411,rearRise:.554};
  if(p.era<1995)return {section:[.268,.416,.667,.954,.579,.625,.752,.163],frontRise:.158,rearRise:.254,rearPillar:.076,noseDrop:.131};
  return {section:[.253,.474,.627,.891,.605,.655,.773,.245],frontRise:.393,rearRise:.525,rearPillar:.092,noseDrop:.139}
 }
 if(p.type==='sedan'){
  if(brand==='Rolls-Royce')return {section:[.339,.452,.723,.843,.634,.659,.788,.099],frontRise:.153,rearRise:.15,noseDrop:.049,rearPillar:.098,taper:.033};
  if(/Lancer|Impreza|WRX|Jetta|Thema|406/.test(name))return {section:[.264,.421,.684,.813,.582,.641,.794,.158],frontRise:.222,rearRise:.245,rearPillar:.063,noseDrop:.114};
  if(/Charger|CT4|CT5|Impala/.test(name))return {section:[.295,.476,.659,.836,.645,.702,.759,.191],frontRise:.314,rearRise:.314,rearPillar:.108,noseDrop:.121};
  if(/Giulia|Ghibli|Quattroporte|XE|XF|Lexus|S60/.test(car.key))return {section:[.296,.48,.634,.856,.607,.681,.759,.273],frontRise:.406,rearRise:.467,rearPillar:.094,noseDrop:.161};
  if(p.era>=2018)return {section:[.237,.452,.638,.864,.589,.679,.764,.26],frontRise:.476,rearRise:.452,rearPillar:.102,noseDrop:.145};
  return {section:[.268,.439,.657,.814,.59,.641,.787,.221],frontRise:.316,rearRise:.311,rearPillar:.071,noseDrop:.143}
 }
 if(car.mesh11==='skyline')return {section:[.314,.46,.684,.804,.598,.681,.775,.135],frontRise:.195,rearRise:.209,rearPillar:.092,noseDrop:.126};
 if(car.mesh11==='charger')return {section:[.343,.451,.667,.836,.636,.682,.748,.149],frontRise:.119,rearRise:.16,rearPillar:.143,noseDrop:.083};
 return null
}
