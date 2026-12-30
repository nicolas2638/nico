// Actual studio renders from the packed game, with fixed angles and paint.
// The same entry point runs on Windows Chrome and the local Chrome test.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const cases=[
 ['model-y','Tesla Model Y 2023'],['highland','Tesla Model 3 Highland'],['seal','BYD Seal'],['mini','MINI Cooper SE'],
 ['mini-cabrio','MINI Cooper S Cabrio'],['911','Porsche 911 GT3 RS'],['jeep','Jeep Wrangler'],
 ['charger','Dodge Charger R/T 1970 · Dom'],['skyline','Nissan Skyline GT-R R34 · 2 Fast 2 Furious']
];
(async()=>{
 const dir=process.env.SHAPE_CAPTURE_DIR||'captures';fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1});
  let errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(pathToFileURL(path.resolve('build/index.html')).href,{timeout:100000});
  await page.waitForFunction(()=>typeof room!=='undefined'&&photo06.ready&&room?.car,{}, {timeout:100000});
  await page.evaluate(()=>{paused=true});
  for(const [key,model] of cases){
   const ok=await page.evaluate(name=>{
    const id=cars.findIndex(c=>c.key===name);if(id<0)return null;
    Object.assign(pref,{car:id,original17:true,paint:4,sound:false});displayHome();focusStudio15(true);
    room.zoom=1.03;room.pitch=.10;graphics08.enabled=false;graphics08.scale=.85;resize();
    return {name:room.car.name,coach:!!room.car.userData.coach17,hero:room.car.userData.hero17||null};
   },model);
   assert(ok&&ok.name===model,'missing '+model);
   if(key==='charger'||key==='skyline')assert(ok.hero===key+'17');else assert(ok.coach);
   for(const [angle,degrees] of [['side',90],['front3q',36]]){
    await page.evaluate(deg=>{galleryAngle=deg*Math.PI/180;spin=0;room.pitch=.10;setRoomCamera();room.car.rotation.y=galleryAngle+Math.PI;renderer.clear();renderer.render(room.scene,room.eye)},degrees);
    await page.waitForTimeout(100);
    await page.screenshot({path:path.join(dir,'18-'+key+'-'+angle+'.png'),timeout:60000});
   }
   console.log('Capture réelle 1.5.3',model)
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
