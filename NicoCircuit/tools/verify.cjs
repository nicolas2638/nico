const fs=require("node:fs"),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require("playwright-core");
(async()=>{
 const dir='captures';fs.mkdirSync(dir,{recursive:true});
 for(const mobile of [true,false]){
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:'chrome'}),headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']});
 try{
  const errors=[];
  const tab=await browser.newPage({viewport:mobile?{width:874,height:402}:{width:1366,height:768},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?3:1});
  tab.on('pageerror',err=>{errors.push(err.message);console.error(err)});
  tab.on('console',msg=>{if(msg.type()==='error'){errors.push(msg.text());console.error(msg.text())}});
  const snap=async key=>{
   await tab.waitForTimeout(330);
   // Freeze only the render loop during extraction, preserving simulation state.
   // SwiftShader otherwise queues multiple 1366x768 HDR frames before a screenshot.
   const wasPaused=await tab.evaluate(()=>{const old=paused;paused=true;return old});
   try{await tab.waitForTimeout(200);await tab.screenshot({path:dir+'/'+(mobile?'mobile-':'desktop-')+key+'.png',timeout:90000})}
   finally{await tab.evaluate(old=>{paused=old;lastFrame=performance.now()},wasPaused)}
   console.log('Capture réelle',mobile?'mobile':'PC',key);
  };
  tab.setDefaultTimeout(60000);
  await tab.goto(pathToFileURL(path.resolve('build/index.html')).href);
  await tab.waitForFunction(()=>typeof room!=='undefined'&&photo06.ready&&room?.car);
  assert(await tab.evaluate(()=>photo06.images.size===90&&room.scene.environment?.isDataTexture),'Matériaux photographiques non chargés');
  await tab.evaluate(()=>{graphics08.scale=.56;resize()});await snap('garage');
  await tab.click('#showroom');
  assert(await tab.evaluate(()=>room.inspect&&room.car.userData.exterior15&&document.querySelector('#home').classList.contains('inspect15')));
  await tab.click('#showroom');
  assert(await tab.evaluate(()=>!room.inspect));
  const tapDash=async(key)=>{
   const pt=await tab.evaluate(k=>{
    const mesh=k==='screen'?interior.displays[0].screen:interior.hits.find(o=>o.userData.key===k);
    if(!mesh)throw Error('Commande absente '+k);
    const v=mesh.getWorldPosition(new THREE.Vector3()).project(interior.eye);
    return {x:(v.x+1)*innerWidth/2,y:(1-v.y)*innerHeight/2}
   },key);
   if(mobile)await tab.touchscreen.tap(pt.x,pt.y);else await tab.mouse.click(pt.x,pt.y)
  };
  await tab.click('#visit');await tab.waitForFunction(()=>sim!==null&&!paused);
  assert(await tab.evaluate(()=>stage.geo?.hasPixels&&stage.scene.children.some(m=>m.material?.userData.spaOrtho10)),'Orthophoto géoréférencée non chargée');
  assert(await tab.evaluate(()=>stage.forest?.lods.length===3&&stage.scene.children.some(m=>m.isInstancedMesh&&m.userData.forest08)), 'Forêt 3D et LOD absents');
  assert(await tab.evaluate(()=>stage.scene.background?.isTexture&&stage.scene.children.some(m=>m.material?.userData.photo06==='asphalt'&&m.material.normalMap)&&stage.scene.children.some(m=>m.userData.forest08)), 'Le ciel photo, le bitume et les arbres de Spa doivent être chargés');
  await tapDash('screen');await tab.waitForFunction(()=>sim.control.tablet===1);
  // Sur un GPU logiciel le message peut disparaître entre deux rafraîchissements.
  await tab.evaluate(()=>{
   const el=document.querySelector('#notice');
   window.hornReceived=false;
   const observed=new MutationObserver(()=>{
    if(el.textContent==='Klaxon'){window.hornReceived=true;observed.disconnect()}
   });
   observed.observe(el,{childList:true})
  });
  await tapDash('horn');
  await tab.waitForFunction(()=>window.hornReceived&&interior.hits.some(o=>o.userData.key==='horn'&&o.userData.press>0));
  await tab.click('#controlsBtn');await tab.click('[data-command=reverse]');
  await tab.waitForFunction(()=>!paused&&sim.control.gear==='R');
  await tab.waitForFunction(()=>interior.custom.feed.visible);
  if(mobile)await snap('camera-recul');
  await tab.click('#controlsBtn');await tab.click('[data-command=drive]');
  await tab.waitForFunction(()=>!paused&&sim.control.gear==='D');if(!mobile)await snap('dashboard');
  await tab.click('#focusBtn');
  await tab.click('#viewDock button:nth-child(3)');
  await tab.evaluate(()=>useControl('climate'));
  await tab.waitForFunction(()=>sim.control.tablet===3&&interior.eye.fov<28);
  if(mobile)await snap('climatisation');
  await tab.click('#viewDock button:first-child');
  await tab.evaluate(()=>home());
  await tab.click('#garage');
  await tab.fill('input[type="search"]',mobile?'Dolphin 2023':'Formula 01');
  await tab.click('#list button:first-child');
  await tab.click('#chooseTrack');
  await tab.fill('input[type="search"]',mobile?'Monaco':'Monza');
  await tab.click('#list button:first-child');
  await tab.click('#launch');
  await tab.waitForFunction(()=>sim!==null&&!paused);
  if(!mobile)await snap('grid');
  if(mobile){
   await tapDash('rotate');await tab.waitForFunction(()=>sim.control.rotateAngle>.96);
   /* rotation validée */await tapDash('rotate');await tab.waitForFunction(()=>sim.control.rotateAngle<.05);
   await tab.click('#controlsBtn');await tab.click('#filters button:nth-child(2)');
   /* commandes validées */await tab.click('[data-command=weather]');await tab.keyboard.press('x');
   await tab.waitForFunction(()=>sim.control.rain&&sim.control.wiper===1);
   await snap('pluie');await tab.keyboard.press('n')
  }
  await tab.evaluate(()=>{sim.green=1;sim.s=68;sim.v=37;sim.time=4;sim.started=true});
  await tab.keyboard.down('ArrowUp');
  // A screenshot pauses the render loop. On a busy software renderer its
  // wall-clock delay can finish before even one physics frame has advanced.
  // Wait for observed real input and motion, not a fixed rendering delay.
  await tab.waitForFunction(()=>sim!==null&&sim.s>68&&sim.gas>0,{}, {timeout:90000});
  await snap('cockpit');
  assert(await tab.evaluate(()=>sim.s>68));
  await tab.keyboard.up('ArrowUp');await tab.click('#camera');if(!mobile)await snap('chase');
  await tab.click('#pause');await tab.waitForFunction(()=>paused&&modalType==='pause');
  await tab.click('#close');await tab.click('#reset');
  await tab.waitForFunction(()=>sim.badLap);
  await tab.evaluate(()=>{sim.s=sim.track.length-1;sim.v=15});
  await tab.waitForFunction(()=>sim.done&&modalType==='finish');
  await tab.click('#list button:last-child');await tab.waitForFunction(()=>!sim&&!!room);
  if(mobile){
   await tab.evaluate(()=>{pref.car=0;pref.track=0;pref.quality='ultra';displayHome()});
   await tab.click('#launch');await tab.waitForFunction(()=>sim!==null&&!paused);
   /* garage déjà capturé */await tab.evaluate(()=>{sim.green=1;sim.s=120;sim.v=38;sim.time=3;sim.started=true;keys.ArrowUp=true});
   /* déplacement validé */
   await tab.evaluate(()=>{sim.s=1000;sim.v=30;sim.time=6;paused=true;renderRace(0)});
   await snap('spa-raidillon');
   await tab.evaluate(()=>{pref.quality='ultra';graphics08.scale=1;graphics08.enabled=false;resize();stage.forest.update(camera,1,true);renderRace(0)});
   assert(await tab.evaluate(()=>renderer.domElement.width===2622&&renderer.domElement.height===1206&&stage.forest.quality==='ultra'&&stage.forest.counts.reduce((a,b)=>a+b,0)>0));await snap('10-ultra-native');
   await tab.evaluate(()=>{view='source';sim.control.elapsed+=1;renderRace(0)});
   assert(await tab.evaluate(()=>player.userData.asset11==='model-y-2021'&&player.visible&&player.userData.sourceScreen12.holder.visible));await snap('15-ultra-native-habitacle-source');
   await tab.evaluate(()=>{view='cockpit';renderRace(0)});

   await tab.evaluate(()=>{pref.quality='auto';graphics08.scale=.56;graphics08.enabled=true;resize()});
   await tab.evaluate(()=>{sim.s=120;sim.v=38;paused=false;renderRace(0)});
   await tab.evaluate(()=>{
    const panel=interior.displays[0].screen;
    const pt=panel.getWorldPosition(new THREE.Vector3()).project(interior.eye);
    if(!interior.tap(pt.x,pt.y)||sim.control.tablet!==1)throw Error('Test tactile manqué');
   });
   await tab.click('#camera');
  }
  if(!mobile){
   for(const [key,model,trackNo,paintNo] of [['tesla','Tesla Model Y 2023',0,0],['dolphin','BYD Dolphin 2023',2,4],['mini','MINI Cooper SE',1,2]]){
    const found=await tab.evaluate(([name,track,paint])=>{
     const id=cars.findIndex(c=>c.key.startsWith(name));if(id<0)return false;
     Object.assign(pref,{car:id,track,paint,mode:'free',sound:false,light:name.includes('Plaid')?'dusk':'day'});displayHome();return true
    },[model,trackNo,paintNo]);
    if(!found)continue;
    if(key==='tesla'||key==='dolphin'){
     await tab.evaluate(()=>{paused=true;graphics08.scale=1;resize();room.car.rotation.y=Math.PI+.64;renderer.clear();renderer.render(room.scene,room.eye)});
     await snap('garage-'+key);
     await tab.evaluate(()=>{paused=false;lastFrame=performance.now()})
    }
    await tab.click('#visit');await tab.waitForFunction(()=>sim!==null&&!paused);
    await tab.evaluate(()=>{
     sim.green=1;sim.s=42;sim.v=29.2;sim.time=10;sim.started=true;sim.control.elapsed=10;
     paused=true;renderRace(0)
    });
    if(key==='dolphin'){
     assert(await tab.evaluate(()=>player.userData.dolphin15&&!!interior.scene.getObjectByName('dash15-d-grain')));
     await snap('15-vue-'+key)
    }
    if(key==='tesla'){
     await tab.evaluate(()=>{sim.s=1055;sim.v=0;sim.control.focus=0;angleX=0;angleY=0;graphics08.enabled=false;graphics08.scale=1;resize();renderRace(0)});
     await snap('spa-photo-cockpit');
     await tab.evaluate(()=>{view='chase';renderRace(0)});
     await snap('spa-photo-exterieur');
     await tab.evaluate(()=>{sim.sport.rainfall=.92;sim.sport.water=.85;sim.control.rain=true;sim.control.lamp=2;sim.params.light='night';sim.sport.damage=.25;renderRace(0)});
     assert(await tab.evaluate(()=>stage.weatherMode==='night'&&stage.asphalt.roughness<.4&&stage.sun.intensity<.20&&player.userData.scrape07?.visible));await snap('07-night-rain');
     await tab.evaluate(()=>{sim.params.light='day';sim.sport.rainfall=0;sim.sport.water=0;sim.control.rain=false;sim.s=68;sim.d=-sim.track.width*.71;sim.v=0;sim.sport.pitRequested=true;sim.tick(1/120,{gas:0,brake:1,steer:0});view='chase';renderRace(0)});
     assert(await tab.evaluate(()=>sim.sport.pitPhase==='service'&&document.getElementById('raceStatus').textContent.includes('STANDS')));await snap('07-pit-service');
     await tab.evaluate(()=>{view='cockpit';angleX=-.65;angleY=-.1;renderRace(0)});
     /* passenger camera retains prior coverage in view test */
    }
    if(key==='dolphin'){
     await tab.evaluate(()=>{sim.control.rotated=true;sim.control.rotateAngle=1;sim.control.elapsed+=1;renderRace(0)});
     /* écran vertical validé */
     await tab.evaluate(()=>{view='chase';graphics08.scale=1;resize();renderRace(0)});await snap('09-dolphin-exterieur');
    }
    await tab.evaluate(()=>{graphics08.enabled=true;graphics08.scale=.56;resize();home()})
   }
  }
  if(!mobile){
   for(const [key,name] of [['charger','Dodge Charger R/T 1970 · Dom'],['skyline','Nissan Skyline GT-R R34 · 2 Fast 2 Furious']]){
    await tab.click('#garage');await tab.fill('input[type="search"]',name);
    await tab.click('#list button:first-child');
    assert(await tab.evaluate(k=>current().film===k&&room.car.userData.film10===k&&room.car.userData.asset11===k,key));
    await tab.evaluate(()=>{paused=true;graphics08.enabled=false;graphics08.scale=1;resize();room.car.rotation.y=Math.PI+.64;renderer.clear();renderer.render(room.scene,room.eye)});
    await snap('11-garage-'+key);
    await tab.evaluate(()=>{paused=false;pref.track=0;pref.quality='high';pref.mode='free';pref.light='day'});
    await tab.click('#visit');await tab.waitForFunction(()=>sim!==null&&!paused);
    assert(await tab.evaluate(k=>sim.car.film===k&&interior.hits.some(m=>m.userData.key==='horn')&&stage.geo.hasPixels,key));
    await tab.evaluate(()=>{paused=true;graphics08.scale=1;resize();sim.s=1055;sim.v=29.2;sim.time=10;sim.started=true;sim.control.elapsed=10;renderRace(0)});
    await snap('11-cockpit-'+key);
    await tab.evaluate(()=>{view='chase';renderRace(0)});await snap('11-exterieur-'+key);
    await tab.evaluate(()=>{graphics08.enabled=true;graphics08.scale=.56;resize();home()});
   }
  }

  if(!mobile){
   for(const [key,name] of [['supra','Supra MK4 1994 · Brian'],['rx7','RX-7 FD 1993 · Dom'],['z350','350Z 2003 · DK'],['mustang','Mustang 1967 · Sean'],['challenge','Challenger SRT Demon 2018'],['lykan','Lykan HyperSport'],['nsx','NSX 1990 · inspirée']]){
    await tab.click('#garage');await tab.fill('input[type="search"]',name);
    await tab.click('#list button:first-child');
    assert(await tab.evaluate(k=>room.car.userData.asset11===k&&room.car.userData.wheels11.length===4,key),'Maillage dédié '+key);
    await tab.evaluate(()=>{paused=true;graphics08.enabled=false;graphics08.scale=1;resize();room.car.rotation.y=Math.PI+.64;renderer.clear();renderer.render(room.scene,room.eye)});
    await snap('11-garage-'+key);
    await tab.evaluate(()=>{paused=false;graphics08.enabled=true;graphics08.scale=.56;resize();lastFrame=performance.now()});
    if(key==='mustang'){
     await tab.evaluate(()=>{pref.track=0;pref.mode='free';pref.light='day'});
     await tab.click('#visit');await tab.waitForFunction(()=>sim!==null&&!paused);
     await tab.evaluate(()=>{paused=true;graphics08.enabled=false;graphics08.scale=1;resize();sim.s=1055;sim.v=24;sim.time=10;view='source';renderRace(0)});
     assert(await tab.evaluate(()=>player.visible&&player.userData.asset11==='mustang'&&player.userData.sourceCabinLight11.visible));
     await snap('11-interieur-source-mustang');
     await tab.evaluate(()=>{graphics08.enabled=true;graphics08.scale=.56;resize();home()});
    }
   }
  }
  if(!mobile){
   // Select the refresh by name through the same list that the player uses.
   await tab.click('#garage');
   await tab.fill('input[type="search"]','Plaid');
   await tab.click('#list button:first-child');
   assert(await tab.evaluate(()=>current().plaid16&&room.car.userData.plaid16&&$('carName').textContent==='Model S Plaid 2026'));
   await tab.click('#showroom');
   await tab.evaluate(()=>{paused=true;room.car.rotation.y=Math.PI+.78;renderer.clear();renderer.render(room.scene,room.eye)});
   await snap('151-plaid');
   await tab.click('#showroom');
   await tab.evaluate(()=>{paused=false;pref.mode='free';pref.track=0;pref.light='day'});
   await tab.click('#visit');await tab.waitForFunction(()=>sim!==null&&!paused);
   assert(await tab.evaluate(()=>player.userData.plaid16&&interior.displays[1].format==='cluster'&&interior.displays[0].format==='tesla'));
   await tab.evaluate(()=>{sim.green=1;sim.s=610;sim.v=24;sim.time=10;sim.started=true;sim.control.elapsed=10;paused=true;renderRace(0)});
   await snap('151-plaid-habitacle');
   await tab.evaluate(()=>home());
   for(const [key,name] of [['model-y-2021','Tesla Model Y 2023'],['model3','Tesla Model 3'],['models','Tesla Model S 85']]){
    await tab.click('#garage');await tab.fill('input[type="search"]',name);
    await tab.click('#list button:first-child');
    assert(await tab.evaluate(k=>room.car.userData.asset11===k&&room.car.userData.wheels11.length===4,key),'Tesla '+key);
    await tab.evaluate(()=>{paused=true;graphics08.enabled=false;graphics08.scale=1;resize();room.car.rotation.y=Math.PI+.64;renderer.clear();renderer.render(room.scene,room.eye)});
    await snap('15-garage-'+key);
    await tab.evaluate(()=>{paused=false;pref.track=0;pref.mode='free';pref.quality='high';pref.light='day'});
    await tab.click('#visit');await tab.waitForFunction(()=>sim!==null&&!paused);
    await tab.evaluate(()=>{paused=true;sim.s=1055;sim.v=24;sim.time=10;sim.control.elapsed=10;view='chase';renderRace(0)});
    await snap('15-exterieur-'+key);
    if(key==='models'){
     await tab.evaluate(()=>{view='cockpit';sim.s=610;renderRace(0)});
     assert(await tab.evaluate(()=>interior.displays[0].format==='vertical'&&!!interior.scene.getObjectByName('dash15-s-grain')));
     await snap('15-habitacle-models')
    }
    if(key!=='models'){
     await tab.evaluate(()=>{sim.control.elapsed+=1;view='source';renderRace(0)});
     assert(await tab.evaluate(()=>player.visible&&player.userData.sourceScreen12.holder.visible&&player.userData.sourceSteer12&&player.userData.sourceScreen12.mirrors.length===3));
     await snap('15-habitacle-'+key);
     if(key==='model-y-2021'){
      await tab.evaluate(()=>{pref.immersive14=true;renderRace(0)});assert(await tab.evaluate(()=>document.querySelector('#hud').classList.contains('immersive14')));await snap('15-immersion-y');
      await tab.evaluate(()=>{pref.immersive14=false;sim.params.light='night';sim.control.night=true;sim.control.lamp=1;sim.control.elapsed+=1;renderRace(0)});assert(await tab.evaluate(()=>player.children.find(o=>o.material?.userData.gi14Amount)?.material.userData.gi14Amount.value<.1));await snap('15-nuit-y');
      await tab.evaluate(()=>{sim.params.light='day';sim.control.night=false;sim.control.lamp=0;sim.control.elapsed+=1;renderRace(0)});
     }
     await tab.evaluate(()=>{angleX=.055;angleY=-.02;renderRace(0)});
     const hit=await tab.evaluate(()=>{
      const d=player.userData.sourceScreen12,t=d.art.targets.find(t=>t.key==='climate');
      if(!t)return null;const p=d.screen.geometry.parameters;
      const uvx=(t.x+t.a/2)/1152,uvy=1-(t.y+t.b/2)/698;
      const pt=d.screen.localToWorld(new THREE.Vector3((uvx-.5)*p.width,(uvy-.5)*p.height,0)).project(camera);
      const h=sourceScreenHit12(pt.x,pt.y);if(!h)return null;
      const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(pt.x,pt.y),camera);
      const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
      const hit=ray.intersectObject(player,true).find(h=>visible(h.object)&&!h.object.material.transparent);
      if(hit?.object!==d.screen)throw Error('Écran 3D caché par '+hit?.object?.name);useControl(h.key);return {key:h.key,tablet:sim.control.tablet,x:pt.x,y:pt.y}
     });assert(hit?.key==='climate'&&hit.tablet===3&&Math.abs(hit.x)<1&&Math.abs(hit.y)<1);
     await tab.evaluate(()=>{angleX=angleY=0;sim.control.elapsed+=1;renderRace(0)});await snap('15-climatisation-'+key);
    }
    await tab.evaluate(()=>{graphics08.enabled=true;graphics08.scale=.56;resize();home()});
   }
  }
  assert.deepEqual(errors,[]);
  console.log('Validation WebGL, garage, piste, conduite, pause et arrivée OK. Format',mobile?'paysage mobile':'PC');
  await tab.close()
 }finally{await browser.close()}
 }
})().catch(err=>{console.error(err);process.exitCode=1});
