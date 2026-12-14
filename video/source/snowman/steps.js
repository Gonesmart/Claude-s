// Writes ../aud/steps.json: one entry per foot that lands (or snowman hop), taken from the animation itself,
// so footstep sounds start and stop exactly when the characters do.
process.env.NOPLAN='1';
const {open,FPS,DUR}=require('./render.js');const fs=require('fs');
(async()=>{const [b,p]=await open();
 const ev=await p.evaluate(([FPS,DUR])=>{const out=[];for(let i=0;i<Math.round(FPS*DUR);i++){window.renderAt(i/FPS,true);out.push(...window.__steps());}return out;},[FPS,DUR]);
 fs.writeFileSync(__dirname+'/../aud/steps.json',JSON.stringify(ev));console.log('steps',ev.length);await b.close();})();
