// Coupe, grand tourer and supercar studies. Positions run from nose (0)
// to tail (1). The cowl and rear deck sit below the outer fender crowns.
// The glass and roof tangencies are independent of bumper corner radii.
function sportShape18(car,p){
 const {brand,name}=car;
 if(!['coupe','roadster','super','gt','muscle'].includes(p.type))return null;
 if(brand==='MINI'||car.mesh11==='charger'||car.mesh11==='skyline')return null;

 // A 992 Carrera in Porsche's side view starts rising near 30% of its
 // length. The highest point is near 55%. The backlight flows into the
 // engine cover instead of stopping at a short, horizontal rear shelf.
 if(brand==='Porsche'){
  if(name.includes('911 GT1'))return {
   section:[.218,.420,.535,.848,.574,.628,.654,.278],
   noseDrop:.219,rearPillar:.184,frontRise:.33,rearRise:.24,taper:.137,corner:.317
  };
  if(/^911|^959/.test(name)){
   const earlier=name.includes('996')||name.startsWith('959');
   return {
    section:earlier?[.301,.478,.586,.891,.574,.556,.721,.381]:
                    [.298,.493,.607,.904,.591,.578,.732,.364],
    noseDrop:.213,rearPillar:.132,frontRise:.34,rearRise:.38,
    glassBow:.028,taper:.128,corner:.291,rearTaper:.061,rearCorner:.249,
    archTrim:.016
   }
  }
  if(/718|Boxster/.test(name))return {
   section:[.295,.472,.565,.843,.611,.617,.718,.361],
   noseDrop:.217,rearPillar:.121,frontRise:.38,rearRise:.30,taper:.121,corner:.263
  };
  if(/918|Carrera GT/.test(name))return {
   section:[.236,.432,.557,.753,.606,.658,.678,.336],
   noseDrop:.236,rearPillar:.123,frontRise:.32,rearRise:.24,taper:.126,corner:.331
  };
  if(/928|944/.test(name))return {
   section:[.321,.506,.635,.929,.588,.536,.766,.188],
   noseDrop:.173,rearPillar:.101,frontRise:.16,rearRise:.15,taper:.074,corner:.166
  }
 }

 // The modern Mustang has a long, almost level hood. Its fastback and
 // the higher belt of a sixth-generation Camaro need different glass cuts.
 if(brand==='Ford'&&/Mustang|Shelby/.test(name)){
  if(p.era<1980)return {
   section:[.341,.477,.615,.891,.592,.592,.741,.145],
   noseDrop:.059,rearPillar:.181,frontRise:.156,rearRise:.084,taper:.044,corner:.155
  };
  return {
   section:[.337,.505,.618,.903,.642,.644,.739,.166],
   noseDrop:.113,rearPillar:.139,frontRise:.172,rearRise:.114,
   taper:.074,corner:.179,rearTaper:.048,rearCorner:.139,glassBow:.013
  }
 }
 if(/Camaro/.test(name)){
  if(p.era<1980)return {
   section:[.333,.458,.679,.801,.592,.607,.768,.184],
   noseDrop:.047,rearPillar:.096,frontRise:.16,rearRise:.153,corner:.149,taper:.052
  };
  return {
   section:[.328,.497,.634,.85,.67,.693,.731,.193],
   noseDrop:.141,rearPillar:.137,frontRise:.205,rearRise:.139,
   taper:.072,corner:.184,rearTaper:.036,rearCorner:.122,glassBow:.012
  }
 }
 if(brand==='Dodge'&&name.startsWith('Challenger'))return {
  section:[.322,.443,.653,.806,.628,.651,.781,.134],
  noseDrop:.081,rearPillar:.107,frontRise:.129,rearRise:.133,
  taper:.043,corner:.125,rearTaper:.041,rearCorner:.131,glassBow:.011
 };
 if(brand==='Dodge'&&name.startsWith('Viper'))return {
  section:[.388,.551,.648,.847,.633,.701,.663,.312],
  noseDrop:.19,rearPillar:.134,taper:.121,corner:.312,frontRise:.331,rearRise:.219
 };
 if(brand==='Chevrolet'&&/^Corvette C[67]/.test(name))return {
  section:[.342,.526,.647,.897,.629,.643,.711,.241],
  noseDrop:.188,rearPillar:.187,frontRise:.18,rearRise:.086,taper:.083,corner:.277
 };
 if(brand==='Chevrolet'&&/^Corvette/.test(name)&&p.type==='super')return {
  section:[.233,.454,.587,.855,.649,.692,.685,.187],
  noseDrop:.253,rearPillar:.191,frontRise:.184,rearRise:.105,taper:.106,corner:.302
 };

 // The Vantage roof peaks behind the driver's door midpoint. The DB
 // four-seaters have a longer greenhouse and a lower, narrower tail.
 if(brand==='Aston Martin'){
  if(p.type==='super')return {
   section:[.197,.417,.541,.798,.591,.628,.578,.426],
   noseDrop:.264,rearPillar:.17,frontRise:.58,rearRise:.37,taper:.16,corner:.359
  };
  if(name.startsWith('Vantage'))return {
   section:[.335,.511,.611,.886,.627,.643,.709,.307],
   noseDrop:.183,rearPillar:.129,frontRise:.311,rearRise:.196,
   taper:.106,corner:.286,rearTaper:.063,rearCorner:.218
  };
  return {
   section:[.324,.508,.644,.893,.606,.61,.725,.31],
   noseDrop:.152,rearPillar:.107,frontRise:.342,rearRise:.288,taper:.109,corner:.296
  }
 }

 // Mid-engined wedges. The sharp transitions of the 1970s cars, the
 // Huracán's single arch and the Revuelto's longer tail differ in profile.
 if(brand==='Lamborghini'){
  if(name==='Miura')return {
   section:[.269,.429,.601,.847,.518,.574,.727,.388],
   noseDrop:.17,rearPillar:.169,frontRise:.32,rearRise:.218,taper:.138,corner:.314
  };
  if(/Countach|Diablo/.test(name))return {
   section:[.194,.419,.611,.824,.619,.704,.669,.122],
   noseDrop:.278,rearPillar:.205,frontRise:.067,rearRise:.093,taper:.089,corner:.182
  };
  if(/Huracán|Gallardo/.test(name))return {
   section:[.202,.441,.559,.862,.601,.688,.677,.186],
   noseDrop:.267,rearPillar:.199,frontRise:.144,rearRise:.137,
   taper:.104,corner:.319,rearTaper:.055,rearCorner:.167,glassBow:.012,archTrim:.014
  };
  return {
   section:[.217,.436,.543,.849,.618,.693,.651,.184],
   noseDrop:.271,rearPillar:.206,frontRise:.129,rearRise:.11,
   taper:.127,corner:.345,rearTaper:.042,rearCorner:.153,glassBow:.012
  }
 }
 if(brand==='Yangwang')return {
  section:[.211,.419,.558,.822,.619,.684,.644,.297],
  noseDrop:.208,rearPillar:.18,frontRise:.402,rearRise:.331,
  taper:.134,corner:.337,rearTaper:.087,rearCorner:.239,glassBow:.032
 };
 if(brand==='Ferrari'){
  if(p.type==='gt'||p.type==='roadster'){
   if(name.startsWith('250'))return {
    section:[.381,.514,.656,.847,.561,.576,.694,.329],
    noseDrop:.148,rearPillar:.132,frontRise:.314,rearRise:.214,corner:.253,taper:.138
   };
   return {
    section:[.351,.53,.626,.894,.611,.664,.687,.298],
    noseDrop:.196,rearPillar:.144,frontRise:.238,rearRise:.201,corner:.304,taper:.093
   }
  }
  if(p.era<2000)return {
   section:[.253,.436,.578,.86,.585,.663,.711,.166],
   noseDrop:.213,rearPillar:.186,frontRise:.128,rearRise:.08,corner:.159,taper:.058
  };
  if(/296|SF90/.test(name))return {
   section:[.222,.431,.556,.79,.617,.675,.667,.317],
   noseDrop:.252,rearPillar:.143,frontRise:.364,rearRise:.341,
   taper:.128,corner:.323,rearTaper:.068,rearCorner:.187,archTrim:.017
  };
  return {
   section:[.226,.429,.562,.829,.602,.672,.676,.292],
   noseDrop:.247,rearPillar:.153,frontRise:.28,rearRise:.247,corner:.319,taper:.124
  }
 }
 if(brand==='McLaren'){
  if(name==='Speedtail')return {
   section:[.157,.377,.472,.86,.588,.54,.595,.432],
   noseDrop:.254,rearPillar:.262,frontRise:.533,rearRise:.192,
   taper:.168,corner:.345,rearTaper:.245,rearCorner:.362
  };
  const highTail=/Senna|W1|P1/.test(name);
  return {
   section:highTail?[.217,.411,.528,.781,.585,.689,.626,.331]:
                    [.225,.418,.554,.821,.59,.65,.647,.342],
   noseDrop:.232,rearPillar:.146,frontRise:.409,rearRise:.288,
   taper:.137,corner:.334,rearTaper:.101,rearCorner:.268,glassBow:.032
  }
 }
 if(brand==='Bugatti'){
  if(name==='EB110')return {
   section:[.218,.401,.611,.818,.588,.643,.753,.153],
   noseDrop:.191,rearPillar:.148,frontRise:.19,rearRise:.131,taper:.063,corner:.187
  };
  return {
   section:[.238,.429,.559,.794,.628,.677,.692,.321],
   noseDrop:.203,rearPillar:.137,frontRise:.43,rearRise:.338,
   taper:.077,corner:.247,rearTaper:.051,rearCorner:.172,glassBow:.033
  }
 }
 if(brand==='Koenigsegg'||brand==='Pagani'){
  const longCabin=name==='Gemera';
  return {
   section:longCabin?[.229,.418,.662,.896,.603,.656,.693,.312]:
                      [.225,.417,.533,.796,.581,.63,.621,.398],
   noseDrop:.241,rearPillar:longCabin?.117:.177,frontRise:.477,rearRise:.352,
   taper:.142,corner:.351,rearTaper:.095,rearCorner:.249,glassBow:.037
  }
 }
 if(brand==='Ford'&&/^GT/.test(name))return {
  section:[.247,.424,.556,.806,.607,.65,.635,.252],
  noseDrop:.203,rearPillar:.141,frontRise:.201,rearRise:.141,taper:.104,corner:.233
 };
 if(brand==='Audi'&&/^TT/.test(name))return {
  section:[.279,.453,.577,.88,.606,.566,.76,.403],
  noseDrop:.108,rearPillar:.119,frontRise:.461,rearRise:.469,taper:.102,corner:.236
 };
 if(brand==='Audi'&&name.startsWith('R8'))return {
  section:[.244,.433,.571,.822,.645,.664,.696,.265],
  noseDrop:.191,rearPillar:.181,frontRise:.286,rearRise:.201,taper:.075,corner:.216
 };
 if(brand==='BMW'&&/M3 E30/.test(name))return {
  section:[.31,.445,.712,.83,.557,.582,.788,.105],
  noseDrop:.035,rearPillar:.088,frontRise:.067,rearRise:.067,taper:.04,corner:.148
 };
 if(brand==='BMW'&&p.type==='coupe')return {
  section:[.306,.473,.65,.862,.614,.646,.748,.224],
  noseDrop:.112,rearPillar:.102,frontRise:.228,rearRise:.198,
  taper:.058,corner:.19,rearTaper:.051,rearCorner:.162
 };
 if(brand==='Alpine'&&/^A110/.test(name))return {
  section:[.274,.447,.566,.872,.619,.599,.726,.363],
  noseDrop:.138,rearPillar:.149,frontRise:.421,rearRise:.28,taper:.113,corner:.295
 };
 if((brand==='Honda'||brand==='Acura')&&name.startsWith('NSX'))return {
  section:[.237,.404,.577,.819,.542,.627,.713,.2],
  noseDrop:.158,rearPillar:.152,frontRise:.211,rearRise:.124,taper:.078,corner:.218
 };
 if(brand==='Nissan'){
  if(/Skyline|Silvia|180SX/.test(name))return {
   section:[.291,.431,.67,.806,.577,.609,.764,.167],
   noseDrop:.093,rearPillar:.086,frontRise:.154,rearRise:.129,taper:.061,corner:.17
  };
  if(name.startsWith('GT-R'))return {
   section:[.302,.479,.637,.866,.629,.681,.724,.179],
   noseDrop:.127,rearPillar:.115,frontRise:.184,rearRise:.127,taper:.064,corner:.17
  };
  return {
   section:[.319,.497,.576,.912,.633,.606,.713,.292],
   noseDrop:.153,rearPillar:.143,frontRise:.323,rearRise:.189,taper:.108,corner:.256
  }
 }
 if(brand==='Toyota'&&/Supra/.test(name)){
  const a80=name.includes('MK4');
  return {
   section:a80?[.304,.473,.636,.866,.593,.609,.748,.342]:
               [.331,.508,.608,.848,.624,.679,.674,.32],
   noseDrop:.167,rearPillar:.127,frontRise:.312,rearRise:.23,taper:.097,corner:.274
  }
 }
 if(brand==='Mazda'&&/^RX-7/.test(name))return {
  section:[.318,.469,.595,.874,.566,.583,.706,.33],
  noseDrop:.139,rearPillar:.161,frontRise:.336,rearRise:.223,
  taper:.127,corner:.267,rearTaper:.091,rearCorner:.244
 };
 if(p.type==='gt'&&(brand==='Mercedes-Benz'||brand==='Jaguar'))return {
  section:[.385,.546,.673,.89,.616,.612,.713,.272],
  noseDrop:.15,rearPillar:.126,frontRise:.265,rearRise:.232,corner:.197,taper:.097
 };
 if(brand==='Lotus'||brand==='Tesla'&&name.startsWith('Roadster')||brand==='Opel'&&name.startsWith('Speedster'))return {
  section:[.277,.453,.576,.787,.604,.641,.7,.305],
  noseDrop:.224,rearPillar:.12,frontRise:.35,rearRise:.222,taper:.121,corner:.268
 };
 if(p.type==='roadster'){
  const shortHood=['smart','Renault','Honda'].includes(brand)&&!name.includes('S2000');
  return {
   section:shortHood?[.236,.412,.565,.771,.583,.622,.71,.265]:
                     [.358,.524,.644,.795,.586,.624,.709,.322],
   noseDrop:p.era<1980?.077:.134,rearPillar:.105,frontRise:.248,rearRise:.17,
   taper:.112,corner:.236,rearTaper:.079,rearCorner:.217
  }
 }
 // Short cabins and long rear clamshells on mid-engined coupés.
 if(brand==='Alfa Romeo'&&p.type==='super')return {
  section:[.254,.431,.566,.802,.627,.66,.688,.368],
  noseDrop:.179,rearPillar:.148,frontRise:.439,rearRise:.302,taper:.133,corner:.275
 };
 if(brand==='Maserati'&&p.type==='super')return {
  section:[.214,.427,.57,.855,.61,.654,.656,.283],
  noseDrop:.224,rearPillar:.176,frontRise:.282,rearRise:.202,taper:.129,corner:.311
 };
 if(brand==='Rimac'||brand==='Nio')return {
  section:[.227,.459,.55,.827,.59,.65,.661,.26],
  noseDrop:.205,rearPillar:.123,frontRise:.26,rearRise:.219,
  taper:.122,corner:.307,rearTaper:.051,rearCorner:.201
 };
 if(brand==='BMW'&&name==='i8')return {
  section:[.225,.431,.579,.853,.635,.675,.702,.28],
  noseDrop:.155,rearPillar:.14,frontRise:.331,rearRise:.211,taper:.093,corner:.218
 };
 if(brand==='Jaguar'&&name==='XJ220')return {
  section:[.215,.442,.565,.805,.569,.663,.715,.367],
  noseDrop:.223,rearPillar:.152,frontRise:.336,rearRise:.251,taper:.144,corner:.352
 };
 if(brand==='Lancia'&&name==='Stratos')return {
  section:[.283,.423,.577,.789,.556,.687,.702,.168],
  noseDrop:.22,rearPillar:.174,frontRise:.116,rearRise:.088,taper:.101,corner:.168
 };
 if(brand==='De Tomaso'||name==='MR2'||name==='M1')return {
  section:[.283,.449,.62,.856,.569,.652,.744,.142],
  noseDrop:.179,rearPillar:.185,frontRise:.092,rearRise:.079,taper:.065,corner:.154
 };
 if(name==='GR010'||name==='CLK GTR'||name==='AMG One')return {
  section:[.221,.436,.533,.854,.575,.605,.535,.31],
  noseDrop:.284,rearPillar:.225,frontRise:.326,rearRise:.148,taper:.066,corner:.224
 };
 if(brand==='W Motors')return {
  section:[.248,.433,.562,.832,.65,.718,.681,.138],
  noseDrop:.259,rearPillar:.196,frontRise:.16,rearRise:.09,taper:.105,corner:.236
 };

 // Coupés with a separate trunk and two-plus-two fastbacks.
 if(brand==='Tesla'&&name.includes('Cybercab'))return {
  section:[.211,.419,.51,.932,.541,.573,.789,.233],
  noseDrop:.079,rearPillar:.183,frontRise:.292,rearRise:.112,taper:.074,corner:.217
 };
 if(brand==='Rolls-Royce')return {
  section:[.336,.479,.637,.909,.605,.604,.785,.161],
  noseDrop:.032,rearPillar:.151,frontRise:.16,rearRise:.137,taper:.047,corner:.143
 };
 if(brand==='Polestar'||brand==='Audi'&&p.type==='coupe')return {
  section:[.282,.454,.632,.86,.611,.627,.758,.218],
  noseDrop:.094,rearPillar:.086,frontRise:.254,rearRise:.198,taper:.066,corner:.197
 };
 if(brand==='Cadillac'||name==='Charger Daytona')return {
  section:[.291,.462,.621,.866,.616,.68,.728,.136],
  noseDrop:.063,rearPillar:.12,frontRise:.101,rearRise:.081,taper:.061,corner:.154
 };
 if(brand==='Mazda'&&name.startsWith('MX-5'))return {
  section:[.354,.519,.61,.791,.595,.63,.716,.333],
  noseDrop:.16,rearPillar:.128,frontRise:.263,rearRise:.212,taper:.111,corner:.236
 };
 if(name==='BRZ'||/^(GR|GT)86/.test(name))return {
  section:[.309,.487,.616,.836,.614,.66,.721,.264],
  noseDrop:.149,rearPillar:.101,frontRise:.269,rearRise:.238,taper:.093,corner:.226
 };
 if(name==='CR-X'||name==='Brera'||name.includes('Corrado'))return {
  section:[.272,.437,.679,.948,.589,.619,.753,.191],
  noseDrop:.089,rearPillar:.112,frontRise:.209,rearRise:.187,taper:.077,corner:.189
 };
 if(brand==='Peugeot'&&name==='RCZ R')return {
  section:[.288,.461,.543,.842,.689,.674,.722,.345],
  noseDrop:.164,rearPillar:.118,frontRise:.403,rearRise:.397,taper:.099,corner:.267
 };
 if(brand==='Mitsubishi'||name.includes('Celica'))return {
  section:[.286,.447,.615,.902,.597,.625,.735,.288],
  noseDrop:.161,rearPillar:.131,frontRise:.266,rearRise:.201,taper:.105,corner:.246
 };
 if((brand==='Lexus'&&p.type==='gt')||name==='8C Competizione'||name==='GranTurismo')return {
  section:[.337,.506,.606,.876,.624,.647,.713,.286],
  noseDrop:.154,rearPillar:.137,frontRise:.279,rearRise:.215,taper:.097,corner:.249
 };
 if(brand==='Lexus'||name==='RX-8')return {
  section:[.31,.469,.611,.849,.618,.668,.744,.254],
  noseDrop:.153,rearPillar:.113,frontRise:.271,rearRise:.22,taper:.092,corner:.226
 };
 if(brand==='Honda'||brand==='Subaru'||name==='Coupé Turbo')return {
  section:[.284,.436,.651,.835,.565,.617,.764,.199],
  noseDrop:.099,rearPillar:.106,frontRise:.179,rearRise:.16,taper:.066,corner:.169
 };
 // Angular early coupés sit lower around the belt and use flatter glass
 // than modern front-engined GTs. The regular family profile handles the rest.
 if(p.era<1990&&['coupe','muscle','gt'].includes(p.type))return {
  section:[.319,.451,.668,.823,.563,.579,.759,.147],
  noseDrop:.074,rearPillar:.099,frontRise:.108,rearRise:.117,
  taper:.052,corner:.157,rearTaper:.042,rearCorner:.133,glassBow:.008
 };
 return null
}
