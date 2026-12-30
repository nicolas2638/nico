// Side elevations from the manufacturers' own product views. Positions run
// from the nose (0) to the tail (1), heights from the ground to the roof.
// The belt is the underlying panel, below the rolled lip and fender crest.
// Adjacent trims use the same roof stamping but keep their separate axles,
// section widths, ride heights and trim. No photos are shipped with the game.
const contours22=(()=>{
 const entries=new Map();
 function add(keys,src,top,belt){
  const pair=a=>Array.from({length:a.length/2},(_,i)=>[a[i*2],a[i*2+1]]);
  const line={src,top:pair(top),belt:pair(belt)};
  for(const key of keys)entries.set(key,line)
 }

 // Measured in the Porsche configurator's transparent 992 side elevation.
 // The backlight flows into the engine lid, without a notch at the C pillar.
 add(['Porsche 911 Carrera','Porsche 911 Turbo S','Porsche 911 GT3 RS','Porsche 911 Dakar'],
  'https://models.porsche.com/en-US/model-start/911',
  [0,.377,.05,.494,.1,.58,.15,.648,.2,.66,.25,.685,.3,.691,.35,.784,.4,.87,.45,.944,.5,.988,.55,1,.6,.988,.65,.969,.7,.932,.75,.877,.8,.827,.85,.79,.9,.735,.95,.667,1,.506],
  [0,.374,.043,.461,.089,.549,.162,.589,.242,.618,.31,.627,.443,.631,.561,.64,.681,.666,.771,.673,.861,.667,.909,.656,.967,.633,1,.599]);
 add(['Ford Mustang Dark Horse','Ford Mustang GT'],
  'https://www.ford.com/cars/mustang/',
  [0,.479,.05,.611,.15,.694,.25,.722,.3,.722,.35,.75,.4,.833,.45,.917,.5,.972,.55,1,.61,.997,.65,.978,.7,.931,.8,.833,.9,.736,.95,.708,1,.532],
  [0,.475,.038,.576,.124,.627,.24,.648,.338,.669,.478,.674,.576,.683,.676,.712,.762,.713,.865,.675,.952,.666,1,.624]);
 add(['Aston Martin Vantage'],
  'https://www.astonmartin.com/en/models/vantage-coupe',
  [0,.386,.05,.59,.1,.65,.2,.727,.3,.756,.35,.771,.4,.851,.45,.918,.5,.973,.563,1,.61,.997,.65,.985,.7,.958,.8,.881,.9,.772,.95,.747,1,.51],
  [0,.394,.033,.498,.102,.573,.181,.629,.273,.657,.353,.676,.478,.662,.557,.659,.661,.686,.739,.718,.807,.711,.913,.674,.96,.671,1,.629]);

 // Perspective views of the EVO. Ignore the STO's separate dorsal fin.
 add(['Lamborghini Huracán','Lamborghini Huracán STO'],
  'https://www.lamborghini.com/en-en/history/huracan-evo',
  [0,.327,.072,.46,.152,.594,.207,.641,.302,.77,.395,.909,.45,.969,.51,1,.565,.993,.643,.946,.732,.878,.844,.789,.906,.74,1,.587],
  [0,.325,.058,.391,.114,.493,.181,.56,.236,.591,.336,.621,.479,.635,.56,.652,.668,.691,.766,.717,.855,.711,.932,.697,1,.662]);
 add(['Lamborghini Urus'],
  'https://www.lamborghini.com/en-en/models/urus/urus-se',
  [0,.517,.05,.626,.15,.703,.23,.726,.3,.755,.35,.844,.4,.923,.45,.978,.5,.996,.55,1,.6,.996,.65,.987,.73,.969,.8,.937,.85,.891,.9,.829,.95,.77,1,.585],
  [0,.514,.036,.583,.105,.63,.183,.659,.267,.688,.422,.694,.594,.707,.719,.736,.814,.766,.886,.763,.955,.709,1,.589]);

 // Double-cab trucks have a very short rear glass, a step at the bulkhead
 // and a long bed rail. The bed stays horizontal independent of the window.
 add(['Chevrolet Silverado'],
  'https://www.chevrolet.com/trucks/silverado/1500',
  [0,.526,.026,.612,.07,.689,.152,.719,.227,.729,.293,.856,.35,.955,.4,.985,.49,1,.58,.994,.614,.982,.636,.937,.664,.711,.84,.71,.965,.696,1,.562],
  [0,.591,.025,.639,.066,.661,.135,.681,.182,.68,.233,.671,.324,.655,.428,.66,.555,.68,.637,.693,.68,.681,.851,.677,.972,.674,1,.651]);
 add(['Ford F-150 Raptor','Ford F-150 Lightning'],
  'https://www.ford.com/trucks/f150/',
  [0,.536,.05,.681,.15,.723,.214,.74,.25,.777,.3,.872,.35,.947,.4,.974,.485,1,.565,.998,.608,.992,.632,.959,.661,.709,.955,.702,1,.554],
  [0,.543,.039,.644,.095,.669,.148,.681,.228,.693,.303,.689,.388,.664,.478,.667,.608,.68,.654,.682,.69,.67,.794,.668,.967,.671,1,.651]);

 // The Jeep and G-Class have different scuttle positions, hood steps and
 // rear window angles. Keep the windshield nearly planar on each one.
 add(['Jeep Wrangler'],
  'https://www.jeep.com/wrangler.html',
  [0,.45,.047,.567,.079,.623,.191,.636,.277,.648,.307,.69,.384,.936,.408,.978,.466,.995,.62,1,.824,.992,.895,.981,.936,.95,.966,.673,1,.541],
  [0,.522,.038,.56,.069,.574,.117,.591,.229,.602,.273,.617,.319,.615,.39,.61,.555,.609,.715,.616,.858,.627,.931,.627,.981,.618,1,.58]);
 add(['Mercedes-Benz AMG G 63','Mercedes-Benz G 580 EQ'],
  'https://www.mercedes-benz.fr/passengercars/models/suv/g-class/overview.html',
  [0,.482,.043,.592,.109,.631,.249,.65,.29,.679,.38,.96,.413,.984,.52,.996,.71,1,.863,.997,.924,.984,.948,.914,.973,.654,1,.53],
  [0,.484,.033,.555,.08,.586,.182,.602,.269,.615,.302,.634,.358,.618,.47,.613,.68,.621,.87,.631,.961,.618,1,.592]);
 add(['Ford Bronco'],
  'https://www.ford.com/suvs/bronco/',
  [0,.475,.05,.66,.1,.681,.2,.691,.3,.713,.35,.809,.4,.947,.45,.989,.6,1,.85,.989,.902,.98,.938,.923,.975,.66,1,.563],
  [0,.487,.027,.577,.069,.623,.13,.636,.22,.644,.283,.652,.37,.617,.47,.613,.576,.631,.67,.641,.812,.643,.924,.64,.972,.621,1,.595]);

 // Hatch shoulders rise towards the quarter window, under a short spoiler.
 add(['Renault 5 E-Tech','Alpine A290'],
  'https://www.renault.fr/vehicules-electriques/r5-e-tech-electrique.html',
  [0,.46,.046,.591,.12,.646,.247,.689,.3,.765,.35,.847,.4,.918,.45,.964,.55,.994,.6,1,.707,.99,.8,.974,.844,.951,.892,.819,.936,.714,1,.536],
  [0,.469,.032,.539,.082,.588,.156,.618,.247,.643,.37,.651,.533,.663,.69,.686,.802,.708,.861,.715,.915,.681,.967,.624,1,.542]);
 add(['Peugeot e-208','Peugeot 208'],
  'https://www.peugeot.fr/',
  [0,.42,.05,.58,.1,.63,.2,.669,.25,.677,.3,.751,.35,.825,.4,.891,.45,.946,.5,.98,.593,1,.681,.992,.733,.978,.8,.949,.844,.92,.9,.809,.95,.72,1,.533],
  [0,.428,.039,.52,.106,.581,.202,.609,.25,.624,.353,.63,.51,.652,.685,.678,.812,.711,.893,.695,.965,.646,1,.53]);
 add(['Citroën Ami'],
  'https://www.citroen.fr/vehicules/ami.html',
  [0,.491,.05,.591,.132,.649,.234,.864,.292,.966,.436,.985,.624,1,.743,.984,.805,.958,.848,.836,.925,.629,1,.515],
  [0,.492,.04,.555,.118,.593,.256,.61,.412,.608,.648,.61,.823,.609,.908,.595,.967,.563,1,.505]);
 return entries
})();
function contour22(car,p){return contours22.get(car.key)||null}
