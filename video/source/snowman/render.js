const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const D=__dirname;const OUT=process.argv[2];const times=process.argv[3]?process.argv[3].split(',').map(Number):null;
const FPS=30,DUR=+(process.env.DUR||149.6);const SN=path.join(D,'../snow');
async function open(){
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 p.on('console',m=>{if(!/already non-indexed/.test(m.text()))console.log('PAGE',m.text())});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route('http://local/**',r=>{const u=new URL(r.request().url());let f=u.pathname.startsWith('/three/')?path.join(D,'node_modules',u.pathname):u.pathname.startsWith('/font/')?path.join(D,'node_modules/@fontsource/lilita-one/files',u.pathname.slice(6)):path.join(D,u.pathname);
   r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.woff2')?'font/woff2':'text/html'});});
 await p.addInitScript(`window.__WORDS__=${fs.readFileSync(SN+'/wordlist.json','utf8')};window.__SENT__=${fs.readFileSync(SN+'/sentences.json','utf8')};window.__AO__=${process.env.AO!=='0'};`);
 await p.goto('http://local/'+(process.env.SCENE||'scene4.html'));await p.waitForFunction('window.__ready===true',null,{timeout:120000});
 if(process.env.NOPLAN!=='1'){const t0=Date.now();const n=await p.evaluate(()=>window.__prepare());if(process.env.VERBOSE)console.log('plan ready',JSON.stringify(n),(Date.now()-t0)/1000+'s');}
 return [b,p];}
module.exports={open,FPS,DUR};
if(require.main===module)(async()=>{
 const [b,p]=await open();fs.mkdirSync(OUT,{recursive:true});
 let list=times||Array.from({length:Math.round(FPS*DUR)},(_,i)=>i/FPS);const R0=+(process.env.R0||0),R1=+(process.env.R1||1e9);
 const t0=Date.now();let n=0;
 for(let i=0;i<list.length;i++){if(!times&&(i<R0||i>R1))continue;const f=path.join(OUT,(times?('t'+list[i]):String(i).padStart(5,'0'))+'.jpg');
   if(!times&&fs.existsSync(f))continue;await p.evaluate(t=>window.renderAt(t),list[i]);
   await p.screenshot({path:f,type:'jpeg',quality:92});n++;
   if(n%30==0)console.log(i,((Date.now()-t0)/1000/n).toFixed(2)+'s/frame');}
 await b.close();
})();
