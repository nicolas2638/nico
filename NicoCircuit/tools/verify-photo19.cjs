const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const cases=[['model-y','Tesla Model Y 2023'],['dolphin','BYD Dolphin 2023'],['mini','MINI Cooper SE'],['skyline','Nissan Skyline GT-R R34 · 2 Fast 2 Furious'],
 ['panda-1980','Fiat Panda 30 1980'],['panda-2003','Fiat Panda 2003'],['panda-2012','Fiat Panda'],['pandina-2026','Fiat Pandina Cross 2026'],['grande-panda','Fiat Grande Panda']];
(async()=>{
 const dir=process.env.PHOTO19_CAPTURE_DIR||'captures';fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(pathToFileURL(path.resolve('build/index.html')).href,{timeout:100000});
  await page.waitForFunction(()=>typeof room!=='undefined'&&photo06.ready&&room?.car,{}, {timeout:100000});
  for(const [key,model] of cases.filter(([key])=>!process.env.PHOTO19_ONLY||key.startsWith(process.env.PHOTO19_ONLY)||process.env.PHOTO19_ONLY==='fiat'&&(/panda/.test(key)||key==='pandina-2026'))){
   const ok=await page.evaluate(name=>{
    if(sim)home(); const id=cars.findIndex(c=>c.key===name);if(id<0)return null;
    Object.assign(pref,{car:id,original17:false,paint:name.startsWith('MINI')?3:name.includes('1980')||name.includes('Grande Panda')?5:1,sound:false,mode:'free',light:'day'});displayHome();focusStudio15(true);paused=true;
    room.zoom=1.03;room.pitch=.10;graphics08.enabled=false;graphics08.scale=.85;resize();
    return {name:room.car.name,ref:room.car.userData.photoRef19||null,hero:room.car.userData.hero17||null};
   },model);
   assert(ok&&ok.ref,'missing '+model+' photo-ref '+JSON.stringify(ok));
   for(const [angle,degrees] of (model.startsWith('Fiat')?[['side',90],['front3q',36]]:[['side',90],['front3q',36],['rear3q',144]])){
    await page.evaluate(deg=>{galleryAngle=deg*Math.PI/180;spin=0;room.pitch=.10;setRoomCamera();room.car.rotation.y=galleryAngle+Math.PI;renderer.clear();renderer.render(room.scene,room.eye)},degrees);
    await page.waitForTimeout(100);
    await page.screenshot({path:path.join(dir,'19-'+key+'-'+angle+'.png'),timeout:60000});
   }
   await page.evaluate(()=>{focusStudio15(false);paused=false;lastFrame=performance.now();startGame(true)});
   await page.waitForFunction(()=>sim!==null&&!paused,{}, {timeout:100000});
   await page.evaluate(()=>{sim.green=1;sim.s=42;sim.v=0;sim.time=10;sim.started=true;sim.control.elapsed=10;paused=true;graphics08.scale=.85;resize();renderRace(0)});
   assert(await page.evaluate(()=>!!player.userData.photoRef19),'missing actual race body');
   await page.screenshot({path:path.join(dir,'19-'+key+'-cockpit.png'),timeout:60000});
   console.log('Capture réelle version 1.5.4',model);
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
