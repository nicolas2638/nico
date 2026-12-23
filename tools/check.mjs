import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const js=fs.readFileSync('web/app.js','utf8');
const EMBED=JSON.parse(fs.readFileSync('catalogue.json','utf8'));
const env={assert,EMBED,window:{},navigator:{userAgent:'iPhone'},document:{},URL,console};
const test=js.split("$('refresh').innerHTML")[0];
vm.runInNewContext(test+String.raw`
const rows=checked(EMBED);
assert.equal(platform,'ios');
assert.ok(rows.length>0);
for(const x of rows)assert.ok(url(x).startsWith("https://github.com/nicolas2638/"));
const basepkg={id:'app',tag:'hub-v1',file:'app.ipa',os:'ios',title:'App',description:'App test',version:'1.0.0',bytes:100,sha256:'c'.repeat(64)};
for(const [os,ext] of Object.entries(files)){
 const p={...basepkg,os,file:'app.'+ext};
 assert.equal(checked({schema:1,items:[p]}).length,1);
 assert.equal(url(p),'https://github.com/nicolas2638/nico/releases/download/hub-v1/app.'+ext);
}
for (const part of [{file:'../app.ipa'},{tag:'x/y'},{tag:'..'},{file:'app.exe'},{bytes:-1},{bytes:1.5},{sha256:'x'.repeat(64)},{os:'toString'},{id:'bad id'},{tag:'auralis-ccab5b15'},{file:'x.ipa?new'},{file:'x".ipa'},{bytes:2147483648}]){
 assert.throws(()=>checked({schema:1,items:[{...basepkg,...part}]}))
}
assert.throws(()=>checked({schema:1,items:[basepkg,basepkg]}));
assert.equal(esc('<script>'), '&lt;script&gt;');
assert.equal(privateNative,false);

`,env);
const nativeEnv={...env,window:{HUB_OS:'ios'},document:{},navigator:{userAgent:'iPhone'}};
vm.runInNewContext(test+"\nassert.equal(privateNative,true);",nativeEnv);
assert.ok(js.includes("if('private' in d && privateNative){send('private');return;}"));
const html=fs.readFileSync('build/Hub.html','utf8');
assert.ok(!['/*APP*/','/*STYLE*/','/*EMBED*/','ICONURL','ARTURL'].some(x=>html.includes(x)));
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const p of ['android/Hub.java','apple/Hub.swift','windows/Hub.cs']){
 const native=fs.readFileSync(p,'utf8');
 for(const marker of ['https://raw.githubusercontent.com/nicolas2638/nico/main/catalogue.json','HUB_OS','hubEvent','https://github.com/nicolas2638/auralis-ios/raw/ccab5b15'])assert.ok(native.includes(marker),p+' '+marker);
}
assert.ok(fs.readFileSync("apple/Hub.swift","utf8").includes("UIHostingController(rootView:PrivateFilesView())"));
console.log("Catalogue, cinq plateformes, liens, échappement, scripts et contrôles négatifs vérifiés.");
