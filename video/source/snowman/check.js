// dry-runs every frame of the timeline and reports overlaps between actors, props, set pieces and the camera
const {open,FPS,DUR}=require('./render.js');
(async()=>{const [b,p]=await open();
 const res=await p.evaluate(([FPS,DUR])=>{const agg={};const n=Math.round(FPS*DUR);
   for(let i=0;i<n;i++){const t=i/FPS;window.renderAt(t,true);const sh=window.__shot;for(const v of [...window.__collide(),...window.__cut()]){const k=sh+' | '+v;if(!agg[k])agg[k]=[t,t,0];agg[k][1]=t;agg[k][2]++;}}
   return agg;},[FPS,DUR]);
 const keys=Object.keys(res).sort((a,b)=>res[a][0]-res[b][0]);
 for(const k of keys){const [a,z,c]=res[k];console.log(`shot ${k}   t=${a.toFixed(2)}-${z.toFixed(2)} (${c} frames)`);}
 console.log('violations:',keys.length);await b.close();})();
