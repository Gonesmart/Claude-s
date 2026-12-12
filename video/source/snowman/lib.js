import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// deterministic RNG so every render worker builds the identical world
let _seed=1234567;export function rnd(){_seed=(_seed*1664525+1013904223)>>>0;return _seed/4294967296;}
export function reseed(s){_seed=s>>>0;}

export function cv(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
export const hex=c=>'#'+new THREE.Color(c).getHexString();
export function shade(c,k){const col=new THREE.Color(c);col.multiplyScalar(k);return '#'+col.getHexString();}
export const MS=(o)=>new THREE.MeshStandardMaterial({roughness:.55,metalness:0,...o});
export const MC=c=>MS({color:c});
export const MT=t=>MS({map:t});
export function rb(w,h,d,mat,r=0.1){const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,r),mat);m.castShadow=true;m.receiveShadow=true;return m;}

export const snowTex=cv(256,256,(g)=>{g.fillStyle='#f4f8ff';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const v=rnd();g.fillStyle=v<.5?`rgba(190,205,230,${.10+rnd()*.15})`:`rgba(255,255,255,${.4+rnd()*.5})`;g.beginPath();g.arc(rnd()*256,rnd()*256,0.6+rnd()*2.2,0,7);g.fill();}});
snowTex.wrapS=snowTex.wrapT=THREE.RepeatWrapping;
export const snowMat=MS({map:snowTex,roughness:.85,color:0xffffff});

// ---------------- faces ----------------
export function faceTex(kind,skin){return cv(256,256,(g)=>{
  g.fillStyle=hex(skin);g.fillRect(0,0,256,256);
  if(kind==='snowblank'||kind==='blank')return;
  const blush=(x,y)=>{const gr=g.createRadialGradient(x,y,2,x,y,22);gr.addColorStop(0,'rgba(255,120,120,.35)');gr.addColorStop(1,'rgba(255,120,120,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,22,0,7);g.fill();};
  const dotEye=(x,y,rx=11,ry=15)=>{g.fillStyle='#1b1b1f';g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-3,y-5,4,0,7);g.fill();};
  const roundEye=(x,y)=>{g.fillStyle='#fff';g.strokeStyle='#1b1b1f';g.lineWidth=5;g.beginPath();g.arc(x,y,17,0,7);g.fill();g.stroke();g.fillStyle='#1b1b1f';g.beginPath();g.arc(x,y+1,6.5,0,7);g.fill();};
  g.lineCap='round';g.lineJoin='round';
  if(kind==='happy'){
    g.strokeStyle='#1b1b1f';g.lineWidth=8;g.beginPath();g.arc(92,122,15,Math.PI*1.1,Math.PI*1.9);g.stroke();g.beginPath();g.arc(164,122,15,Math.PI*1.1,Math.PI*1.9);g.stroke();
    g.fillStyle='#2a1015';g.beginPath();g.moveTo(104,158);g.quadraticCurveTo(128,200,152,158);g.closePath();g.fill();
    g.fillStyle='#ff7a8a';g.beginPath();g.ellipse(128,178,12,7,0,0,7);g.fill();blush(70,150);blush(186,150);
  }else if(kind==='smile'){
    dotEye(96,122);dotEye(160,122);g.strokeStyle='#1b1b1f';g.lineWidth=7;g.beginPath();g.arc(128,150,22,0.2*Math.PI,0.8*Math.PI);g.stroke();blush(72,150);blush(184,150);
  }else if(kind==='sleep'){
    g.strokeStyle='#1b1b1f';g.lineWidth=7;g.beginPath();g.arc(96,116,14,0.15*Math.PI,0.85*Math.PI);g.stroke();g.beginPath();g.arc(160,116,14,0.15*Math.PI,0.85*Math.PI);g.stroke();
    g.beginPath();g.arc(128,160,10,0.2*Math.PI,0.8*Math.PI);g.stroke();blush(72,150);blush(184,150);
  }else if(kind==='scared'){
    roundEye(96,120);roundEye(160,120);g.strokeStyle='#1b1b1f';g.lineWidth=6;
    g.beginPath();g.moveTo(80,88);g.quadraticCurveTo(96,80,110,90);g.stroke();g.beginPath();g.moveTo(146,90);g.quadraticCurveTo(160,80,176,88);g.stroke();
    g.fillStyle='#3a0f16';g.beginPath();g.ellipse(128,172,11,15,0,0,7);g.fill();
  }else if(kind==='worried'){
    dotEye(96,124,10,14);dotEye(160,124,10,14);g.strokeStyle='#1b1b1f';g.lineWidth=6;
    g.beginPath();g.moveTo(78,96);g.lineTo(110,88);g.stroke();g.beginPath();g.moveTo(146,88);g.lineTo(178,96);g.stroke();
    g.beginPath();g.arc(128,182,16,1.15*Math.PI,1.85*Math.PI);g.stroke();
  }else if(kind==='serious'||kind==='angry'){
    dotEye(96,126,10,13);dotEye(160,126,10,13);g.strokeStyle='#1b1b1f';g.lineWidth=8;
    g.beginPath();g.moveTo(76,98);g.lineTo(112,108);g.stroke();g.beginPath();g.moveTo(180,98);g.lineTo(144,108);g.stroke();
    if(kind==='serious'){g.fillStyle='#3b2416';g.beginPath();g.moveTo(98,160);g.quadraticCurveTo(128,146,158,160);g.quadraticCurveTo(128,170,98,160);g.fill();}
    g.lineWidth=6;g.beginPath();g.moveTo(112,178);g.lineTo(144,178);g.stroke();
  }else if(kind==='shout'){
    dotEye(96,118,10,13);dotEye(160,118,10,13);g.strokeStyle='#1b1b1f';g.lineWidth=7;
    g.beginPath();g.moveTo(76,92);g.lineTo(112,100);g.stroke();g.beginPath();g.moveTo(180,92);g.lineTo(144,100);g.stroke();
    g.fillStyle='#3a0f16';g.beginPath();g.ellipse(128,170,20,22,0,0,7);g.fill();
  }else if(kind==='creepy'){
    dotEye(98,118,9,12);dotEye(158,118,9,12);
    g.fillStyle='#1b1b1f';g.beginPath();g.moveTo(66,150);g.quadraticCurveTo(128,214,190,150);g.quadraticCurveTo(128,184,66,150);g.fill();
    g.fillStyle='#fff';for(let i=0;i<7;i++){const x=84+i*14.5;g.fillRect(x,158+(i==0||i==6?-4:0),11,10);}
  }else if(kind==='snoweyes'||kind==='snowtalk'){
    for(const x of [96,160]){const gr=g.createRadialGradient(x,120,2,x,120,26);gr.addColorStop(0,'#e9fbff');gr.addColorStop(.35,'#5fd6ff');gr.addColorStop(1,'rgba(95,214,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,120,26,0,7);g.fill();g.fillStyle='#103a55';g.beginPath();g.arc(x,121,6,0,7);g.fill();}
    if(kind==='snowtalk'){g.fillStyle='#6f8fb0';g.beginPath();g.ellipse(128,176,12,9,0,0,7);g.fill();}
  }else if(kind==='lilycreep'){
    dotEye(96,122,10,13);dotEye(160,122,10,13);g.strokeStyle='#1b1b1f';g.lineWidth=6;
    g.beginPath();g.moveTo(80,150);g.quadraticCurveTo(128,196,176,150);g.stroke();blush(72,148);blush(184,148);
  }
});}

// ---------------- clothing ----------------
function starField(g,w,h,col){g.fillStyle=col;g.font='bold 34px sans-serif';g.textAlign='center';for(let y=24;y<h;y+=58)for(let x=(y/58%2)*30+20;x<w;x+=60)g.fillText('★',x,y+12);}
export function shirtFront(type,col,acc){return cv(256,256,(g)=>{
  g.fillStyle=hex(col);g.fillRect(0,0,256,256);
  if(type==='jacket'||type==='parka'){g.fillStyle=shade(col,.75);g.fillRect(0,0,256,34);g.fillStyle='#e8e8e8';g.fillRect(124,30,8,226);
    for(let y=40;y<250;y+=10){g.fillStyle='#9a9a9a';g.fillRect(122,y,12,3);}
    if(type==='parka'){g.fillStyle='#f3efe6';g.fillRect(0,0,256,26);for(const y of [96,176]){g.fillStyle=shade(col,.82);g.fillRect(0,y,256,8);}}
    else{g.fillStyle=hex(acc);g.fillRect(0,0,22,256);g.fillRect(234,0,22,256);g.fillStyle='#fff';g.fillRect(168,70,40,14);}}
  else if(type==='hoodie'){g.fillStyle=shade(col,.8);g.beginPath();g.moveTo(70,0);g.quadraticCurveTo(128,70,186,0);g.fill();
    g.strokeStyle='#f4f4f4';g.lineWidth=6;g.beginPath();g.moveTo(108,30);g.lineTo(104,110);g.stroke();g.beginPath();g.moveTo(148,30);g.lineTo(152,110);g.stroke();
    g.fillStyle=shade(col,.85);g.fillRect(60,160,136,70);g.strokeStyle=shade(col,.65);g.lineWidth=4;g.strokeRect(60,160,136,70);
    if(acc){g.fillStyle=hex(acc);g.beginPath();const x=128,y=120;g.moveTo(x,y+18);g.bezierCurveTo(x-34,y-6,x-14,y-30,x,y-12);g.bezierCurveTo(x+14,y-30,x+34,y-6,x,y+18);g.fill();}}
  else if(type==='pajama'){starField(g,256,256,'rgba(255,255,255,.85)');g.fillStyle=shade(col,.8);g.beginPath();g.moveTo(80,0);g.lineTo(128,48);g.lineTo(176,0);g.fill();
    for(const y of [80,130,180]){g.fillStyle='#fff';g.beginPath();g.arc(128,y,6,0,7);g.fill();}}
  else if(type==='sweater'){for(let y=0;y<256;y+=8){g.fillStyle=y%16?shade(col,.92):hex(col);g.fillRect(0,y,256,8);}g.fillStyle='#fff';for(let x=10;x<256;x+=36){g.beginPath();g.moveTo(x,120);g.lineTo(x+14,100);g.lineTo(x+28,120);g.lineTo(x+14,140);g.fill();}}
  else if(type==='suit'){g.fillStyle='#fff';g.beginPath();g.moveTo(96,0);g.lineTo(128,120);g.lineTo(160,0);g.fill();g.fillStyle='#b01e2a';g.beginPath();g.moveTo(118,20);g.lineTo(138,20);g.lineTo(134,110);g.lineTo(128,124);g.lineTo(122,110);g.fill();
    g.fillStyle=hex(acc||0xc0392b);g.save();g.translate(128,128);g.rotate(-0.75);g.fillRect(-200,-18,400,36);g.restore();g.fillStyle='#f2c14e';g.beginPath();g.arc(70,150,14,0,7);g.fill();}
  else if(type==='coat'){g.fillStyle=shade(col,.8);g.fillRect(122,0,12,256);for(let y=60;y<250;y+=50){g.fillStyle='#e8d29a';g.beginPath();g.arc(100,y,7,0,7);g.fill();g.beginPath();g.arc(156,y,7,0,7);g.fill();}
    g.fillStyle='#f2efe9';g.fillRect(0,0,256,30);}
  else if(type==='polo'){g.fillStyle='#fff';g.beginPath();g.moveTo(80,0);g.lineTo(128,40);g.lineTo(176,0);g.fill();g.fillStyle=shade(col,.8);g.fillRect(120,30,16,60);}
  else{g.fillStyle=shade(col,.8);g.beginPath();g.arc(128,0,40,0,Math.PI);g.fill();if(acc){g.fillStyle=hex(acc);g.font='bold 90px sans-serif';g.textAlign='center';g.fillText('★',128,170);}}
  g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,236,256,20);
});}
export function plainCloth(col,pattern){return cv(128,128,(g)=>{g.fillStyle=hex(col);g.fillRect(0,0,128,128);if(pattern==='pajama')starField(g,128,128,'rgba(255,255,255,.85)');g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,116,128,12);});}
export function sleeveTex(col,skin,stripe,pattern,glove){return cv(128,256,(g)=>{g.fillStyle=hex(col);g.fillRect(0,0,128,200);if(pattern==='pajama')starField(g,128,200,'rgba(255,255,255,.85)');if(stripe){g.fillStyle=hex(stripe);g.fillRect(14,0,14,200);g.fillRect(40,0,14,200);}
  g.fillStyle=shade(col,.78);g.fillRect(0,186,128,16);g.fillStyle=hex(glove??skin);g.fillRect(0,202,128,54);});}
export function legTex(col,shoe,stripe,pattern){return cv(128,256,(g)=>{g.fillStyle=hex(col);g.fillRect(0,0,128,212);if(pattern==='pajama')starField(g,128,212,'rgba(255,255,255,.85)');if(stripe){g.fillStyle=hex(stripe);g.fillRect(54,0,20,212);}
  g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,0,128,10);g.fillStyle=hex(shoe);g.fillRect(0,212,128,44);g.fillStyle='#f5f5f5';g.fillRect(0,244,128,12);});}

// ---------------- characters ----------------
// footprint used by the collision validator: half extents (x across the arms, z front/back)
export const HUMAN_HALF=[2.05,0.6];
export function makeChar(o){
  const {skin=0xd9a066,top='tee',shirt=0x3366cc,acc=null,sleeveStripe=null,pants=0x333344,pantStripe=null,shoe=0x222222,hair='short',hairCol=0x2a1a10,face='smile',scale=1,glasses=false,mustache=false,glove=null,snow=false,pattern=null,scarf=null}=o;
  const g=new THREE.Group();const U={snow,skin:snow?0xf4f8ff:skin};
  const SK=snow?0xf4f8ff:skin;
  const skinM=snow?snowMat:MC(skin);
  const clothM=(t)=>snow&&!pattern?snowMat:MT(t);
  const sideCloth=clothM(plainCloth(shirt,pattern));
  const torsoMats=snow&&!pattern?[snowMat,snowMat,snowMat,snowMat,snowMat,snowMat]:[sideCloth,sideCloth,MC(shirt),MC(shade(shirt,.8)),MT(shirtFront(top,shirt,acc)),MT(plainCloth(shirt,pattern))];
  const torso=rb(2,2,1,torsoMats,0.12);torso.position.y=3;g.add(torso);
  const sl=clothM(sleeveTex(shirt,SK,sleeveStripe,pattern,snow?null:glove));const armMats=[sl,sl,snow&&!pattern?snowMat:MC(shirt),skinM,sl,sl];
  const lg=clothM(legTex(pants,snow&&!pattern?0xf4f8ff:shoe,pantStripe,pattern));const legMats=[lg,lg,snow&&!pattern?snowMat:MC(pants),snow&&!pattern?snowMat:MC(shoe),lg,lg];
  const mk=(mats,x,y)=>{const p=new THREE.Group();const m=rb(1,2,1,mats,0.1);m.position.y=-1;p.add(m);p.position.set(x,y,0);g.add(p);return p;};
  U.legL=mk(legMats,-0.5,2);U.legR=mk(legMats,0.5,2);U.armL=mk(armMats,-1.5,4);U.armR=mk(armMats,1.5,4);
  const head=new THREE.Group();head.position.y=4.02;g.add(head);U.head=head;
  U.faces={};const fm=MT(faceTex(face,U.skin));if(snow)fm.roughness=.85;
  const headMats=[skinM,skinM,skinM,skinM,fm,skinM];
  const hm=rb(1.3,1.2,1.2,headMats,0.22);hm.position.y=0.62;head.add(hm);U.headMesh=hm;
  const H=(m,x,y,z)=>{m.position.set(x,y,z);head.add(m);return m;};
  const hc=snow?snowMat:MC(hairCol);
  const shortHair=()=>{H(rb(1.42,0.42,1.34,hc,0.16),0,1.2,-0.02);H(rb(1.42,0.8,0.32,hc,0.12),0,0.92,-0.52);H(rb(0.2,0.6,1.1,hc,0.08),-0.66,0.95,-0.05);H(rb(0.2,0.6,1.1,hc,0.08),0.66,0.95,-0.05);H(rb(1.2,0.22,0.3,hc,0.08),0.12,1.05,0.55).rotation.z=-0.12;};
  if(hair==='short'||hair==='pigtails'||hair==='spiky')shortHair();
  if(hair==='spiky'){for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(0.22,0.6,6),hc);c.castShadow=true;const a=-0.55+i*0.22;c.position.set(a,1.55,-0.1+((i%2)?0.15:-0.1));c.rotation.set(-0.3,0,a*0.6);head.add(c);}}
  if(hair==='pigtails'){for(const s of [-1,1]){const b=new THREE.Mesh(new THREE.SphereGeometry(0.34,16,12),hc);b.castShadow=true;b.position.set(s*0.88,0.95,-0.2);head.add(b);
    const tie=new THREE.Mesh(new THREE.TorusGeometry(0.16,0.06,8,16),snow?snowMat:MC(0xff4fa0));tie.position.set(s*0.72,0.98,-0.2);tie.rotation.y=Math.PI/2;head.add(tie);}}
  if(hair==='bun'||hair==='graybun'){const bc=hair==='graybun'&&!snow?MC(0xd5d5d5):hc;H(rb(1.42,0.4,1.34,bc,0.16),0,1.2,-0.02);H(rb(1.42,0.9,0.32,bc,0.12),0,0.9,-0.52);H(rb(0.2,0.7,1.1,bc,0.08),-0.66,0.9,-0.05);H(rb(0.2,0.7,1.1,bc,0.08),0.66,0.9,-0.05);
    const b=new THREE.Mesh(new THREE.SphereGeometry(0.42,16,12),bc);b.position.set(0,1.55,-0.35);b.castShadow=true;head.add(b);}
  if(hair==='beanie'){const bm=snow?snowMat:MC(hairCol);const d=new THREE.Mesh(new THREE.SphereGeometry(0.76,24,12,0,Math.PI*2,0,Math.PI/2),bm);d.scale.set(1,0.78,0.95);d.position.set(0,1.0,0);d.castShadow=true;head.add(d);
    H(rb(1.46,0.32,1.36,snow?snowMat:MC(0xf3efe6),0.12),0,1.02,0);const pom=new THREE.Mesh(new THREE.SphereGeometry(0.22,12,10),snow?snowMat:MC(0xf3efe6));pom.position.set(0,1.62,0);head.add(pom);}
  if(hair==='tophat'){const tm=snow?snowMat:MC(0x1b1b1f);H(rb(1.9,0.12,1.7,tm,0.05),0,1.3,0);H(new THREE.Mesh(new THREE.CylinderGeometry(0.62,0.62,1.1,24),tm),0,1.9,0);const band=new THREE.Mesh(new THREE.CylinderGeometry(0.635,0.635,0.18,24),snow?snowMat:MC(0xb01e2a));band.position.set(0,1.48,0);head.add(band);
    H(rb(0.24,0.5,1.0,snow?snowMat:MC(0x9a9a9a),0.1),-0.68,0.85,-0.1);H(rb(0.24,0.5,1.0,snow?snowMat:MC(0x9a9a9a),0.1),0.68,0.85,-0.1);}
  if(hair==='gray'){const gc=snow?snowMat:MC(0xc9c9c9);H(rb(0.24,0.55,1.0,gc,0.1),-0.68,0.8,-0.1);H(rb(0.24,0.55,1.0,gc,0.1),0.68,0.8,-0.1);H(rb(1.4,0.55,0.26,gc,0.1),0,0.82,-0.6);}
  if(glasses&&!snow){const fr=MC(0x1b1b1b);for(const s of [-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.035,8,20),fr);r.position.set(s*0.26,0.72,0.62);head.add(r);}
    H(new THREE.Mesh(new THREE.BoxGeometry(0.18,0.04,0.04),fr),0,0.74,0.62);}
  if(scarf){const sm=snow?snowMat:MC(scarf);const s1=rb(1.6,0.4,1.25,sm,0.15);s1.position.y=4.05;g.add(s1);const s2=rb(0.42,1.0,0.2,sm,0.08);s2.position.set(0.45,3.6,0.62);g.add(s2);}
  g.scale.setScalar(scale);g.userData=U;U.scale=scale;return g;
}
export function setFace(ch,kind){const U=ch.userData;if(!U.faces[kind])U.faces[kind]=faceTex(kind,U.skin);const m=U.headMesh.material[4];if(m.map!==U.faces[kind]){m.map=U.faces[kind];m.needsUpdate=true;}}
export function setShadow(ch,on){ch.traverse(o=>{if(o.isMesh)o.castShadow=on;});}
export function pose(ch,{walk=0,run=0,wave=0,armsOut=0.12,point=0,reach=0,sit=0,carry=0,swing=-1,head=0,headX=0}={}){
  const u=ch.userData;const amp=run?0.95:0.55;const ph=walk||run;const s=Math.sin(ph),w=ph?1:0;
  u.legL.rotation.set(amp*s*w,0,0);u.legR.rotation.set(-amp*s*w,0,0);
  u.armL.rotation.set(-amp*s*w,0,-armsOut);u.armR.rotation.set(amp*s*w,0,armsOut);
  if(wave){u.armR.rotation.set(0,0,2.5+0.35*Math.sin(wave));}
  if(point){u.armR.rotation.set(-1.45*point,0,0.05);}
  if(reach){u.armL.rotation.set(-1.35*reach,0,-0.05);}
  if(carry){u.armL.rotation.set(-1.1*carry,0,0.12);u.armR.rotation.set(-1.1*carry,0,-0.12);}
  if(swing>=0){const a=swing<0.5?-2.6*(swing/0.5):-2.6+3.4*((swing-0.5)/0.5);u.armL.rotation.set(a,0,0.25);u.armR.rotation.set(a,0,-0.25);}
  if(sit){u.legL.rotation.set(-1.5*sit,0,0);u.legR.rotation.set(-1.5*sit,0,0);}
  u.head.rotation.set(headX,head,0);
}

// ---------------- snowmen ----------------
function lumpy(r,detail=4,amt=0.035){const g=new THREE.IcosahedronGeometry(r,detail);const p=g.attributes.position;const v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*5.1)*Math.sin(v.y*4.3+1)*Math.sin(v.z*4.7+2);v.multiplyScalar(1+amt*n);p.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;}
const coalM=MS({color:0x2a2a2e,roughness:.95});const carrotM=MS({color:0xff7a1a,roughness:.7});const stickM=MS({color:0x7a4e2d,roughness:.9});
const toothM=MS({color:0xfbfbf3,roughness:.35});
const G_BOT=lumpy(1.35),G_MID=lumpy(1.0),G_HEAD=lumpy(0.78);
function stickArm(){const a=new THREE.Group();const m=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.1,2.2,6),stickM);m.rotation.z=Math.PI/2;m.position.x=1.1;m.castShadow=true;a.add(m);
  for(const [x,ang] of [[1.7,0.7],[2.0,-0.6],[1.3,-0.8]]){const f=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.05,0.55,5),stickM);f.position.set(x,ang>0?0.2:-0.18,0);f.rotation.z=Math.PI/2+ang;a.add(f);}return a;}
export const SNOW_R=1.4; // footprint radius at scale 1
export function makeSnowman(o={}){
  const {scale=1,scarf=0x3b3b44,hat=null,teeth=false}=o;
  const g=new THREE.Group();const U={};
  const b=new THREE.Mesh(G_BOT,snowMat);b.position.y=1.25;const m=new THREE.Mesh(G_MID,snowMat);m.position.y=3.05;
  const head=new THREE.Group();head.position.y=4.45;const h=new THREE.Mesh(G_HEAD,snowMat);head.add(h);
  [b,m,h].forEach(x=>{x.castShadow=true;x.receiveShadow=true;});g.add(b,m,head);U.head=head;U.body=[b,m];
  for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(0.11,10,8),coalM);e.position.set(s*0.27,0.18,0.7);head.add(e);}
  const nose=new THREE.Mesh(new THREE.ConeGeometry(0.13,0.7,12),carrotM);nose.rotation.x=Math.PI/2;nose.position.set(0,0.0,1.05);head.add(nose);
  for(const y of [3.2,2.75,1.6]){const bt=new THREE.Mesh(new THREE.SphereGeometry(0.11,10,8),coalM);bt.position.set(0,y,y>2?0.98:1.3);g.add(bt);}
  if(scarf!==null){const sc=new THREE.Mesh(new THREE.TorusGeometry(0.72,0.17,10,24),MS({color:scarf,roughness:.9}));sc.rotation.x=Math.PI/2;sc.position.y=3.85;sc.castShadow=true;g.add(sc);
    const tail=rb(0.34,0.9,0.12,MS({color:scarf,roughness:.9}),0.05);tail.position.set(0.35,3.35,0.88);tail.rotation.z=0.15;g.add(tail);}
  if(hat){const hm=MS({color:hat,roughness:.6});const br=new THREE.Mesh(new THREE.CylinderGeometry(0.95,0.95,0.08,24),hm);br.position.y=0.62;head.add(br);const cy=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.6,0.75,24),hm);cy.position.y=1.0;head.add(cy);}
  const aL=stickArm(),aR=stickArm();aL.position.set(-0.85,3.15,0);aL.rotation.y=Math.PI;aR.position.set(0.85,3.15,0);g.add(aL,aR);U.armL=aL;U.armR=aR;
  // mouths: dent-smile (no real mouth) and teeth
  const smile=new THREE.Group();for(let i=0;i<7;i++){const a=-0.75+i*0.25;const d=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,6),MS({color:0x7f8aa3,roughness:1}));d.position.set(Math.sin(a)*0.5,-0.3-Math.cos(a)*0.12+0.12,0.66);smile.add(d);}
  smile.visible=false;head.add(smile);U.smile=smile;
  const tg=new THREE.Group();const red=new THREE.Mesh(new THREE.BoxGeometry(0.95,0.32,0.1),MS({color:0x8a1020,roughness:.6}));red.position.set(0,-0.34,0.66);tg.add(red);
  for(let i=0;i<9;i++){const a=-0.62+i*0.155;const t=rb(0.13,0.16,0.08,toothM,0.02);t.position.set(Math.sin(a)*0.62,-0.27-Math.abs(a)*0.08,0.72-Math.abs(a)*0.12);t.rotation.y=a;tg.add(t);
    const t2=rb(0.12,0.12,0.08,toothM,0.02);t2.position.set(Math.sin(a)*0.6,-0.43+Math.abs(a)*0.04,0.7-Math.abs(a)*0.12);t2.rotation.y=a;tg.add(t2);}
  tg.visible=teeth;head.add(tg);U.teeth=tg;
  g.scale.setScalar(scale);U.scale=scale;g.userData=U;return g;
}
export function snowPose(s,{arms=0,wave=0,hop=0,lean=0,head=0,carry=0,smile=0}={}){const U=s.userData;
  U.armL.rotation.set(0,Math.PI,-0.35-arms*0.9+(carry?-0.2:0));U.armR.rotation.set(0,0,-0.35-arms*0.9+(wave?Math.sin(wave)*0.5:0));
  if(carry){U.armL.rotation.set(0,Math.PI-1.2,-0.1);U.armR.rotation.set(0,1.2,-0.1);}
  U.head.rotation.set(0,head,0);s.rotation.x=lean;U.smile.visible=smile>0;U.smile.scale.setScalar(Math.max(0.01,smile));}
// instanced crowd geometry (single merged snowman, white)
export function crowdGeometry(){const parts=[];const add=(g,y)=>{const c=g.clone();c.translate(0,y,0);parts.push(c);};
  add(new THREE.IcosahedronGeometry(1.35,2),1.25);add(new THREE.IcosahedronGeometry(1.0,2),3.05);add(new THREE.IcosahedronGeometry(0.78,2),4.45);
  for(const g of parts){const n=g.attributes.position.count;g.setAttribute('color',new THREE.Float32BufferAttribute(new Array(n*3).fill(0.97),3));}
  const coal=[];for(const [x,y,z] of [[-0.27,4.63,0.7],[0.27,4.63,0.7],[0,3.2,0.98],[0,2.75,0.98]]){const c=new THREE.SphereGeometry(0.12,6,4);c.translate(x,y,z);const n=c.attributes.position.count;c.setAttribute('color',new THREE.Float32BufferAttribute(new Array(n*3).fill(0.12),3));coal.push(c);}
  const nose=new THREE.ConeGeometry(0.13,0.7,8);nose.rotateX(Math.PI/2);nose.translate(0,4.45,1.05);{const n=nose.attributes.position.count;const a=[];for(let i=0;i<n;i++)a.push(1,0.45,0.08);nose.setAttribute('color',new THREE.Float32BufferAttribute(a,3));}
  const all=[...parts,...coal,nose].map(g=>{const ng=g.toNonIndexed();ng.deleteAttribute('uv');return ng;});return mergeGeometries(all);}
