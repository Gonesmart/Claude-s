process.env.NOPLAN='1';const {open}=require('./render.js');(async()=>{const [b,p]=await open();console.log(JSON.stringify(await p.evaluate(()=>window.__crowdCheck())));await b.close();})();
