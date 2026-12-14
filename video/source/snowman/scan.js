const {open,FPS,DUR}=require('./render.js');(async()=>{const [b,p]=await open();
const r=await p.evaluate(([FPS,DUR])=>{const N=Math.round(FPS*DUR);const pop=[],hit={};let prev=null,prevShot=-1;
 for(let i=0;i<N;i++){window.renderAt(i/FPS,true);const sh=window.__shot;const s=window.__scan();
  if(prev&&sh===prevShot){const a=s.vis.filter(x=>!prev.includes(x)),d=prev.filter(x=>!s.vis.includes(x));if(a.length||d.length)pop.push(`${(i/FPS).toFixed(2)} shot ${sh} +[${a}] -[${d}]`);}
  prev=s.vis;prevShot=sh;for(const h of s.hits){const k=sh+' | '+h;if(!hit[k])hit[k]=[i/FPS,i/FPS,0];hit[k][1]=i/FPS;hit[k][2]++;}}
 return {pop,hit};},[FPS,DUR]);
console.log('POP-IN/OUT within a shot:',r.pop.length);r.pop.forEach(x=>console.log('  '+x));
const ks=Object.keys(r.hit);console.log('MESH OVERLAPS:',ks.length);ks.forEach(k=>console.log('  '+k+'  t='+r.hit[k][0].toFixed(2)+'-'+r.hit[k][1].toFixed(2)+' ('+r.hit[k][2]+')'));await b.close();})();
