// Exerce uniquement l’exécutable construit sur cette machine de test.
const {chromium}=require('playwright-core');
const {spawn}=require('node:child_process');
const wait=t=>new Promise(r=>setTimeout(r,t));
(async()=>{
 const child=spawn('out/Nico-Circuit-0.1.0-Windows-x64.exe',[],{env:{...process.env,WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:'--remote-debugging-port=9387 --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist'}});
 let instance;
 try{
  for(let i=0;i<24&&!instance;i++){
   await wait(800);
   try{instance=await chromium.connectOverCDP('http://127.0.0.1:9387',{timeout:1400})}catch{}
  }
  if(!instance)throw Error('Lancement WebView2 non confirmé sur le runner');
  const app=instance.contexts()[0].pages()[0];
  await app.waitForFunction(()=>document.title==='Nico Circuit'&&typeof room!=='undefined'&&room?.car!=null,null,{timeout:20000});
  console.log('EXE WebView2 : garage chargé');
  await app.evaluate(()=>{pref.mode='free';pref.track=1;startGame()});
  await app.waitForFunction(()=>!!sim&&!paused,null,{timeout:20000});
  await app.keyboard.down('ArrowUp');
  await app.waitForFunction(()=>sim.v>1,null,{timeout:12000});
  console.log('EXE WebView2 : commandes et lancement confirmés')
 }finally{if(instance)await instance.close();child.kill()}
})().catch(err=>{console.error(err);process.exitCode=1});
