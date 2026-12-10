const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const D=__dirname;const OUT=process.argv[2];const times=process.argv[3]?process.argv[3].split(',').map(Number):null;
const FPS=30,DUR=30.6;
(async()=>{
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 p.on('console',m=>console.log('PAGE',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route('http://local/**',r=>{const u=new URL(r.request().url());let f=u.pathname.startsWith('/three/')?path.join(D,'node_modules',u.pathname):path.join(D,u.pathname);
   r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.js')?'text/javascript':'text/html'});});
 const lines=fs.readFileSync(D+'/../vid/lines.json','utf8');
 await p.addInitScript(`window.__LINES__=${lines};`);
 await p.goto('http://local/scene.html');await p.waitForFunction('window.__ready===true',null,{timeout:60000});
 fs.mkdirSync(OUT,{recursive:true});
 const list=times||Array.from({length:Math.round(FPS*DUR)},(_,i)=>i/FPS);
 const t0=Date.now();
 for(let i=0;i<list.length;i++){await p.evaluate(t=>window.renderAt(t),list[i]);
   await p.screenshot({path:path.join(OUT,(times?('t'+list[i]):String(i).padStart(5,'0'))+'.jpg'),type:'jpeg',quality:92});
   if(i%60==0)console.log(i,((Date.now()-t0)/1000).toFixed(1)+'s');}
 await b.close();
})();
