const fs=require("node:fs"),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require("playwright-core");
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']});
 const dir='captures';fs.mkdirSync(dir,{recursive:true});
 try {
 for(const mobile of [true,false]){
  const errors=[];
  const tab=await browser.newPage({viewport:mobile?{width:874,height:402}:{width:1366,height:768},hasTouch:mobile,isMobile:mobile});
  tab.on('pageerror',err=>{errors.push(err.message);console.error(err)});
  tab.on('console',msg=>{if(msg.type()==='error'){errors.push(msg.text());console.error(msg.text())}});
  const snap=async key=>{
   await tab.waitForTimeout(330);
   await tab.screenshot({path:dir+'/'+(mobile?'mobile-':'desktop-')+key+'.png',timeout:45000})
  };
  tab.setDefaultTimeout(40000);
  await tab.goto(pathToFileURL(path.resolve('build/index.html')).href);
  await tab.waitForFunction(()=>typeof room!=='undefined'&&room?.car);
  await snap('garage');
  await tab.click('#garage');
  await tab.fill('input[type="search"]',mobile?'Dolphin 2023':'Formula 01');
  await tab.click('#list button:first-child');
  await tab.click('#chooseTrack');
  await tab.fill('input[type="search"]',mobile?'Monaco':'Monza');
  await tab.click('#list button:first-child');
  await tab.click('#launch');
  await tab.waitForFunction(()=>sim!==null&&!paused);
  await snap('grid');
  await tab.evaluate(()=>{sim.green=1;sim.s=68;sim.v=37;sim.time=4;sim.started=true});
  await tab.keyboard.down('ArrowUp');await snap('cockpit');
  assert(await tab.evaluate(()=>sim.s>68));
  await tab.keyboard.up('ArrowUp');await tab.click('#camera');await snap('chase');
  await tab.click('#pause');await tab.waitForFunction(()=>paused&&modalType==='pause');
  await tab.click('#close');await tab.click('#reset');
  await tab.waitForFunction(()=>sim.badLap);
  await tab.evaluate(()=>{sim.s=sim.track.length-1;sim.v=15});
  await tab.waitForFunction(()=>sim.done&&modalType==='finish');
  await tab.click('#list button:last-child');await tab.waitForFunction(()=>!sim&&!!room);
  if(mobile){
   await tab.evaluate(()=>{pref.car=0;pref.track=0;displayHome()});
   await tab.click('#launch');await tab.waitForFunction(()=>sim!==null&&!paused);
   await snap('tesla');await tab.evaluate(()=>{sim.green=1;sim.s=120;sim.v=38;sim.time=3;sim.started=true;keys.ArrowUp=true});
   await snap('spa');
   await tab.evaluate(()=>{
    let panel;interior.scene.traverse(o=>{if(o.material?.map?.image?.width===512)panel=o});
    if(!panel)throw Error('Écran Tesla absent');
    const pt=panel.position.clone().project(interior.eye);
    if(!interior.tap(pt.x,pt.y))throw Error('Test tactile manqué');
   });
   await snap('tesla-chrono');await tab.click('#camera');await snap('tesla-chase');
  }
  assert.deepEqual(errors,[]);
  console.log('Validation WebGL, garage, piste, conduite, pause et arrivée OK. Format',mobile?'paysage mobile':'PC');
  await tab.close()
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
