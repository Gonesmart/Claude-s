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
// Faces are built from parts (eyes, brows, mouth, extras) so every expression can blink and talk.
export const EXPR={
  happy:{eyes:'happy',brows:'raised',mouth:'grin',blush:1},
  smile:{eyes:'open',brows:'neutral',mouth:'smile',blush:1},
  excited:{eyes:'sparkle',brows:'raised',mouth:'grin',blush:1},
  scared:{eyes:'wide',brows:'worried',mouth:'scream',sweat:1},
  shocked:{eyes:'wide',brows:'raised',mouth:'o'},
  worried:{eyes:'open',brows:'worried',mouth:'wavy',sweat:1},
  sad:{eyes:'open',brows:'worried',mouth:'frown'},
  serious:{eyes:'open',brows:'angry',mouth:'flat',mustache:1},
  angry:{eyes:'angry',brows:'angry',mouth:'growl',mustache:1},
  shout:{eyes:'open',brows:'raised',mouth:'shout'},
  sleep:{eyes:'closed',brows:'neutral',mouth:'smallsmile',blush:1,zz:1},
  creepy:{eyes:'open',brows:'neutral',mouth:'creepy'},
  lilycreep:{eyes:'open',brows:'neutral',mouth:'widesmile',blush:1},
  lilycrack:{eyes:'open',brows:'neutral',mouth:'widesmile',snowpatch:1},
  lilycrackeyes:{eyes:'glow',brows:'none',mouth:'widesmile',snowpatch:1},
  snowblank:{eyes:'none',brows:'none',mouth:'none'},
  snoweyes:{eyes:'glow',brows:'none',mouth:'none'},
  snowtalk:{eyes:'glow',brows:'none',mouth:'talkA'},
};
export function faceTex(kind,skin,{blink=false,talk=0}={}){
  const E={...(EXPR[kind]||EXPR.smile)};
  if(blink&&!['happy','closed','none','glow'].includes(E.eyes))E.eyes='blinkline';
  if(talk)E.mouth=talk===1?'talkA':'talkB';
  return cv(512,512,(g)=>{
  g.fillStyle=hex(skin);g.fillRect(0,0,512,512);
  g.lineCap='round';g.lineJoin='round';const ink='#151518';
  const LX=190,RX=322,EY=236;
  const blush=(x,y)=>{const gr=g.createRadialGradient(x,y,4,x,y,46);gr.addColorStop(0,'rgba(255,105,120,.45)');gr.addColorStop(1,'rgba(255,105,120,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,46,0,7);g.fill();};
  if(E.blush){blush(132,312);blush(380,312);}
  const shine=(x,y,r)=>{g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,7);g.fill();};
  const eye=(x,s)=>{switch(E.eyes){
    case 'open':g.fillStyle=ink;g.beginPath();g.ellipse(x,EY,22,31,0,0,7);g.fill();shine(x-7,EY-11,8);shine(x+8,EY+10,3.5);break;
    case 'sparkle':g.fillStyle=ink;g.beginPath();g.ellipse(x,EY,24,33,0,0,7);g.fill();shine(x-7,EY-12,9);shine(x+9,EY+9,5);shine(x+2,EY-2,3);break;
    case 'wide':g.fillStyle='#fff';g.strokeStyle=ink;g.lineWidth=9;g.beginPath();g.ellipse(x,EY,34,40,0,0,7);g.fill();g.stroke();g.fillStyle=ink;g.beginPath();g.arc(x+s*3,EY+4,11,0,7);g.fill();shine(x+s*3-4,EY,3);break;
    case 'happy':g.strokeStyle=ink;g.lineWidth=15;g.beginPath();g.arc(x,EY+12,28,Math.PI*1.12,Math.PI*1.88);g.stroke();break;
    case 'closed':g.strokeStyle=ink;g.lineWidth=12;g.beginPath();g.arc(x,EY-6,26,Math.PI*0.15,Math.PI*0.85);g.stroke();break;
    case 'blinkline':g.strokeStyle=ink;g.lineWidth=12;g.beginPath();g.moveTo(x-24,EY+2);g.lineTo(x+24,EY+2);g.stroke();break;
    case 'angry':g.fillStyle=ink;g.beginPath();g.ellipse(x,EY+6,22,26,0,0,7);g.fill();g.fillStyle=hex(skin);g.beginPath();g.moveTo(x-40,EY-40);g.lineTo(x+40,EY-40);g.lineTo(x+40*(-s),EY-4+(s>0?0:0));g.closePath();
      g.beginPath();if(s<0){g.moveTo(x-40,EY-36);g.lineTo(x+40,EY-36);g.lineTo(x+40,EY+6);}else{g.moveTo(x-40,EY-36);g.lineTo(x+40,EY-36);g.lineTo(x-40,EY+6);}g.fill();shine(x-6,EY+4,6);break;
    case 'glow':{const gr=g.createRadialGradient(x,EY,3,x,EY,52);gr.addColorStop(0,'#f2fdff');gr.addColorStop(.3,'#62d8ff');gr.addColorStop(1,'rgba(98,216,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,EY,52,0,7);g.fill();g.fillStyle='#0d3550';g.beginPath();g.arc(x,EY+2,11,0,7);g.fill();break;}
  }};
  eye(LX,-1);eye(RX,1);
  const brow=(x,s)=>{g.strokeStyle=ink;g.lineWidth=13;g.beginPath();const y=EY-62;switch(E.brows){
    case 'neutral':g.moveTo(x-30,y+4);g.quadraticCurveTo(x,y-8,x+30,y+4);break;
    case 'raised':g.moveTo(x-30,y-4);g.quadraticCurveTo(x,y-22,x+30,y-4);break;
    case 'worried':g.moveTo(x-32*s*-1,y+10);g.lineTo(x+32*s*-1,y-10);if(s<0){}break;
    case 'angry':g.moveTo(x+32*s,y-12);g.lineTo(x-32*s,y+14);break;
    default:return;}g.stroke();};
  if(E.brows==='worried'){g.strokeStyle=ink;g.lineWidth=13;g.beginPath();g.moveTo(LX-32,EY-52);g.lineTo(LX+28,EY-72);g.stroke();g.beginPath();g.moveTo(RX+32,EY-52);g.lineTo(RX-28,EY-72);g.stroke();}
  else{brow(LX,-1);brow(RX,1);}
  const MY=352;const red='#5a1420',tongue='#ff7a8c';
  const openMouth=(w,h,teeth=true)=>{g.fillStyle=red;g.beginPath();g.ellipse(256,MY,w,h,0,0,7);g.fill();if(teeth){g.save();g.beginPath();g.ellipse(256,MY,w,h,0,0,7);g.clip();g.fillStyle='#fff';g.fillRect(256-w,MY-h,2*w,Math.min(16,h*0.4));g.fillStyle=tongue;g.beginPath();g.ellipse(256,MY+h*0.75,w*0.6,h*0.45,0,0,7);g.fill();g.restore();}};
  switch(E.mouth){
    case 'smile':g.strokeStyle=ink;g.lineWidth=12;g.beginPath();g.arc(256,MY-34,52,0.22*Math.PI,0.78*Math.PI);g.stroke();break;
    case 'smallsmile':g.strokeStyle=ink;g.lineWidth=10;g.beginPath();g.arc(256,MY-18,26,0.25*Math.PI,0.75*Math.PI);g.stroke();break;
    case 'grin':g.fillStyle=red;g.beginPath();g.moveTo(186,MY-18);g.quadraticCurveTo(256,MY+80,326,MY-18);g.closePath();g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(190,MY-16);g.lineTo(322,MY-16);g.lineTo(316,MY+2);g.lineTo(196,MY+2);g.fill();
      g.fillStyle=tongue;g.beginPath();g.ellipse(256,MY+30,34,14,0,0,7);g.fill();break;
    case 'widesmile':g.strokeStyle=ink;g.lineWidth=12;g.beginPath();g.moveTo(170,MY-24);g.quadraticCurveTo(256,MY+56,342,MY-24);g.stroke();break;
    case 'o':openMouth(20,26,false);break;
    case 'scream':openMouth(36,46);break;
    case 'shout':openMouth(44,38);break;
    case 'talkA':openMouth(30,26);break;
    case 'talkB':openMouth(24,14,false);break;
    case 'frown':g.strokeStyle=ink;g.lineWidth=12;g.beginPath();g.arc(256,MY+40,42,1.2*Math.PI,1.8*Math.PI);g.stroke();break;
    case 'flat':g.strokeStyle=ink;g.lineWidth=12;g.beginPath();g.moveTo(222,MY+8);g.lineTo(290,MY+8);g.stroke();break;
    case 'wavy':g.strokeStyle=ink;g.lineWidth=10;g.beginPath();g.moveTo(214,MY+8);for(let i=1;i<=6;i++)g.lineTo(214+i*14,MY+8+(i%2?-8:8));g.stroke();break;
    case 'growl':g.fillStyle=red;g.beginPath();g.moveTo(206,MY);g.lineTo(306,MY);g.lineTo(296,MY+30);g.lineTo(216,MY+30);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(208,MY,96,11);g.fillRect(216,MY+21,80,9);break;
    case 'creepy':g.fillStyle=ink;g.beginPath();g.moveTo(140,MY-40);g.quadraticCurveTo(256,MY+90,372,MY-40);g.quadraticCurveTo(256,MY+20,140,MY-40);g.fill();g.fillStyle='#fff';for(let i=0;i<8;i++)g.fillRect(168+i*23,MY-12+Math.abs(i-3.5)*-4+14,17,16);break;
  }
  if(E.mustache){g.fillStyle='#2a1a10';g.beginPath();g.moveTo(200,MY-26);g.quadraticCurveTo(256,MY-60,312,MY-26);g.quadraticCurveTo(256,MY-38,200,MY-26);g.fill();}
  if(E.sweat){g.fillStyle='#8fd3ff';g.beginPath();g.moveTo(410,150);g.quadraticCurveTo(436,196,420,212);g.quadraticCurveTo(396,214,398,190);g.closePath();g.fill();shine(408,190,5);}
  if(E.zz){g.fillStyle='#4a6fd8';g.font='bold 54px sans-serif';g.fillText('z',400,140);g.font='bold 38px sans-serif';g.fillText('z',440,96);}
  if(E.snowpatch){g.fillStyle='#f4f8ff';g.beginPath();g.moveTo(356,280);g.bezierCurveTo(428,264,472,320,452,392);g.bezierCurveTo(412,428,340,408,336,356);g.bezierCurveTo(320,320,332,292,356,280);g.fill();
    g.fillStyle='rgba(170,195,230,.7)';for(let i=0;i<40;i++){const a=i*2.4,r=(i*7)%50;g.beginPath();g.arc(396+Math.cos(a)*r,344+Math.sin(a)*r,3+(i%3),0,7);g.fill();}}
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
// Roblox R6 proportions. Arms hinge at the shoulder joint (inner edge, 0.5 below the top of the arm),
// so a raised or swinging arm stays attached to the torso with no gap.
export const HUMAN_HALF=[2.0,0.6];
export function makeChar(o){
  const {skin=0xd9a066,top='tee',shirt=0x3366cc,acc=null,sleeveStripe=null,pants=0x333344,pantStripe=null,shoe=0x222222,hair='short',hairCol=0x2a1a10,capCol=0xd8312b,face='smile',scale=1,glasses=false,glove=null,snow=false,pattern=null,scarf=null}=o;
  const g=new THREE.Group();const U={snow,skin:snow?0xf4f8ff:skin,face,blinkSeed:(o.seed??Math.floor(Math.random()*1000))};
  const SK=snow?0xf4f8ff:skin;
  const skinM=snow?snowMat:MC(skin);
  const clothM=(t)=>snow&&!pattern?snowMat:MT(t);
  const sideCloth=clothM(plainCloth(shirt,pattern));
  const torsoMats=snow&&!pattern?[snowMat,snowMat,snowMat,snowMat,snowMat,snowMat]:[sideCloth,sideCloth,MC(shirt),MC(shade(shirt,.8)),MT(shirtFront(top,shirt,acc)),MT(plainCloth(shirt,pattern))];
  const torso=rb(2,2,1,torsoMats,0.05);torso.position.y=3;g.add(torso);
  const sl=clothM(sleeveTex(shirt,SK,sleeveStripe,pattern,snow?null:glove));const armMats=[sl,sl,snow&&!pattern?snowMat:MC(shirt),skinM,sl,sl];
  const lg=clothM(legTex(pants,snow&&!pattern?0xf4f8ff:shoe,pantStripe,pattern));const legMats=[lg,lg,snow&&!pattern?snowMat:MC(pants),snow&&!pattern?snowMat:MC(shoe),lg,lg];
  const limb=(mats,px,py,mx,my)=>{const p=new THREE.Group();const m=rb(1,2,1,mats,0.05);m.position.set(mx,my,0);p.add(m);p.position.set(px,py,0);g.add(p);return p;};
  U.legL=limb(legMats,-0.5,2,0,-1);U.legR=limb(legMats,0.5,2,0,-1);
  U.armL=limb(armMats,-1.0,3.5,-0.5,-0.5);U.armR=limb(armMats,1.0,3.5,0.5,-0.5);
  const head=new THREE.Group();head.position.y=4.0;g.add(head);U.head=head;
  U.faces={};const fm=MT(faceTex(face,U.skin));if(snow)fm.roughness=.85;
  const headMats=[skinM,skinM,skinM,skinM,fm,skinM];
  const hm=rb(1.3,1.2,1.2,headMats,0.2);hm.position.y=0.62;head.add(hm);U.headMesh=hm;
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.36,0.2,12),skinM);neck.position.y=0.04;head.add(neck);
  const H=(m,x,y,z)=>{m.position.set(x,y,z);m.castShadow=true;head.add(m);return m;};
  const hc=snow?snowMat:MC(hairCol);
  const shortHair=(top=true)=>{if(top)H(rb(1.42,0.42,1.34,hc,0.16),0,1.2,-0.02);H(rb(1.42,0.8,0.32,hc,0.12),0,0.92,-0.52);H(rb(0.2,0.6,1.1,hc,0.08),-0.66,0.95,-0.05);H(rb(0.2,0.6,1.1,hc,0.08),0.66,0.95,-0.05);if(top)H(rb(1.2,0.22,0.3,hc,0.08),0.12,1.05,0.55).rotation.z=-0.12;};
  if(hair==='short'||hair==='pigtails'||hair==='spiky')shortHair();
  // thin hair just under a cap or beanie: reads as hair, never as a band across the eyes
  const underHair=()=>{H(rb(1.38,0.34,0.3,hc,0.1),0,1.02,-0.52);H(rb(0.18,0.3,0.95,hc,0.06),-0.66,1.04,-0.08);H(rb(0.18,0.3,0.95,hc,0.06),0.66,1.04,-0.08);};
  if(hair==='cap'){underHair();// hair shows at the sides and back under the cap
    const cm=snow?snowMat:MC(capCol);const dome=new THREE.Mesh(new THREE.SphereGeometry(0.76,28,14,0,Math.PI*2,0,Math.PI/2),cm);dome.scale.set(1,0.72,0.94);H(dome,0,1.18,-0.02);
    H(rb(1.46,0.2,1.36,cm,0.08),0,1.2,-0.02);const brim=rb(1.3,0.1,0.75,cm,0.05);H(brim,0,1.22,0.82);brim.rotation.x=0.12;
    const btn=new THREE.Mesh(new THREE.SphereGeometry(0.1,10,8),snow?snowMat:MC(shade(capCol,.7)));H(btn,0,1.72,-0.02);
    H(rb(0.9,0.14,0.26,hc,0.06),0,1.06,0.56);}
  if(hair==='spiky'){for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(0.22,0.6,6),hc);c.castShadow=true;const a=-0.55+i*0.22;c.position.set(a,1.55,-0.1+((i%2)?0.15:-0.1));c.rotation.set(-0.3,0,a*0.6);head.add(c);}}
  if(hair==='pigtails'){for(const s of [-1,1]){const b=new THREE.Mesh(new THREE.SphereGeometry(0.34,16,12),hc);b.castShadow=true;b.position.set(s*0.88,0.95,-0.2);head.add(b);
    const tie=new THREE.Mesh(new THREE.TorusGeometry(0.16,0.06,8,16),snow?snowMat:MC(0xff4fa0));tie.position.set(s*0.72,0.98,-0.2);tie.rotation.y=Math.PI/2;head.add(tie);}}
  if(hair==='bun'||hair==='graybun'){const bc=hair==='graybun'&&!snow?MC(0xd5d5d5):hc;H(rb(1.42,0.4,1.34,bc,0.16),0,1.2,-0.02);H(rb(1.42,0.9,0.32,bc,0.12),0,0.9,-0.52);H(rb(0.2,0.7,1.1,bc,0.08),-0.66,0.9,-0.05);H(rb(0.2,0.7,1.1,bc,0.08),0.66,0.9,-0.05);
    const b=new THREE.Mesh(new THREE.SphereGeometry(0.42,16,12),bc);b.position.set(0,1.55,-0.35);b.castShadow=true;head.add(b);}
  if(hair==='beanie'){underHair();const bm=snow?snowMat:MC(hairCol===0x2a1a10?0x22305a:o.beanieCol||0x22305a);const d=new THREE.Mesh(new THREE.SphereGeometry(0.76,24,12,0,Math.PI*2,0,Math.PI/2),bm);d.scale.set(1,0.78,0.95);d.position.set(0,1.0,0);d.castShadow=true;head.add(d);
    H(rb(1.46,0.32,1.36,snow?snowMat:MC(0xf3efe6),0.12),0,1.02,0);const pom=new THREE.Mesh(new THREE.SphereGeometry(0.22,12,10),snow?snowMat:MC(0xf3efe6));pom.position.set(0,1.62,0);head.add(pom);}
  if(hair==='tophat'){const tm=snow?snowMat:MC(0x1b1b1f);H(rb(1.9,0.12,1.7,tm,0.05),0,1.3,0);H(new THREE.Mesh(new THREE.CylinderGeometry(0.62,0.62,1.1,24),tm),0,1.9,0);const band=new THREE.Mesh(new THREE.CylinderGeometry(0.635,0.635,0.18,24),snow?snowMat:MC(0xb01e2a));band.position.set(0,1.48,0);head.add(band);
    H(rb(0.24,0.5,1.0,snow?snowMat:MC(0x9a9a9a),0.1),-0.68,0.85,-0.1);H(rb(0.24,0.5,1.0,snow?snowMat:MC(0x9a9a9a),0.1),0.68,0.85,-0.1);}
  if(hair==='gray'){const gc=snow?snowMat:MC(0xc9c9c9);H(rb(0.24,0.55,1.0,gc,0.1),-0.68,0.8,-0.1);H(rb(0.24,0.55,1.0,gc,0.1),0.68,0.8,-0.1);H(rb(1.4,0.55,0.26,gc,0.1),0,0.82,-0.6);}
  if(glasses&&!snow){const fr=MC(0x1b1b1b);for(const s of [-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.035,8,20),fr);r.position.set(s*0.26,0.72,0.62);head.add(r);}
    H(new THREE.Mesh(new THREE.BoxGeometry(0.18,0.04,0.04),fr),0,0.74,0.62);}
  if(scarf){const sm=snow?snowMat:MC(scarf);const s1=rb(1.6,0.4,1.25,sm,0.15);s1.position.y=4.05;g.add(s1);const s2=rb(0.42,1.0,0.2,sm,0.08);s2.position.set(0.45,3.6,0.62);g.add(s2);}
  g.scale.setScalar(scale);g.userData=U;U.scale=scale;return g;
}
// setFace(ch,kind,{t,talk}): picks the expression, blinks every few seconds, and moves the mouth while talking.
export function setFace(ch,kind,o={}){const U=ch.userData;U.face=kind;let blink=false,talk=0;
  if(o.t!==undefined){const per=3.1+(U.blinkSeed%7)*0.23;const ph=(o.t+U.blinkSeed*0.37)%per;blink=ph<0.13;if(o.talk)talk=((o.t*8.5)%1<0.5)?1:2;}
  const key=kind+(blink?'|b':'')+(talk?'|t'+talk:'');if(!U.faces[key])U.faces[key]=faceTex(kind,U.skin,{blink,talk});
  const m=U.headMesh.material[4];if(m.map!==U.faces[key]){m.map=U.faces[key];m.needsUpdate=true;}}
export function setShadow(ch,on){ch.traverse(o=>{if(o.isMesh)o.castShadow=on;});}
// pose: walk/run are gait phases that must come from distance travelled (see stride()); amp scales the swing with speed.
// arms never swing far sideways from the shoulder (that opens a gap at the joint) or into the torso
export function armLimits(ch){const u=ch.userData;if(!u.armL)return;u.armR.rotation.z=Math.min(0.22,Math.max(-0.02,u.armR.rotation.z));u.armL.rotation.z=Math.max(-0.22,Math.min(0.02,u.armL.rotation.z));}
export function pose(ch,{walk=0,run=0,amp=1,wave=0,point=0,reach=0,sit=0,carry=0,armsUp=0,hips=0,head=0,headX=0,headZ=0,armsOut=0}={}){
  const u=ch.userData;const A=(run?0.8:0.55)*amp;const ph=walk||run;const s=Math.sin(ph);const w=ph?1:0;
  u.legL.rotation.set(A*s*w,0,0);u.legR.rotation.set(-A*s*w,0,0);
  u.armL.rotation.set(-A*s*w*(run?1.1:0.9),0,-armsOut);u.armR.rotation.set(A*s*w*(run?1.1:0.9),0,armsOut);
  if(wave){u.armR.rotation.set(-2.75,0,0.1+0.1*Math.sin(wave));}// raised forward, hand waving: stays on the shoulder
  if(point){u.armR.rotation.set(-1.5*point,0,0);}
  if(reach){u.armL.rotation.set(-1.35*reach,0,0);u.armR.rotation.set(-1.35*reach,0,0);}
  if(carry){u.armL.rotation.set(-1.15*carry,0,0);u.armR.rotation.set(-1.15*carry,0,0);}
  if(armsUp){u.armL.rotation.set(-2.9*armsUp,0,-0.06);u.armR.rotation.set(-2.9*armsUp,0,0.06);}
  if(hips){u.armL.rotation.set(0.12*hips,0,-0.15*hips);u.armR.rotation.set(0.12*hips,0,0.15*hips);}
  if(sit){u.legL.rotation.set(-1.5*sit,0,0);u.legR.rotation.set(-1.5*sit,0,0);}
  u.head.rotation.set(headX,head,headZ);
}
// stride length per half gait cycle, used to turn distance travelled into a leg phase (no foot sliding, no running in place)
export const STRIDE={walk:1.9,run:3.0};
export function stride(dist,run=false){return dist/(run?STRIDE.run:STRIDE.walk)*Math.PI;}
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

// ---------------- framing ----------------
// Boxes of the visible parts of a character, in world space (axis aligned).
const _b=new THREE.Box3();
export function bodyBox(o){o.updateWorldMatrix(true,true);_b.makeEmpty();o.traverseVisible(m=>{if(m.isMesh&&!m.userData.noFrame){m.geometry.boundingBox||m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);_b.union(bb);}});return _b.clone();}
const _v=new THREE.Vector3();
function corners(b){const out=[];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])out.push(new THREE.Vector3(x,y,z));return out;}
// how a box sits on screen: 'in' fully inside the frame (with pad), 'out' fully outside, 'cut' partly in
export function boxOnScreen(cam,b,pad=0){cam.updateMatrixWorld(true);let inside=0,outside=0,behind=0;const cs=corners(b);
  for(const c of cs){_v.copy(c).applyMatrix4(cam.matrixWorldInverse);if(_v.z>-cam.near){behind++;continue;}_v.applyMatrix4(cam.projectionMatrix);
    if(Math.abs(_v.x)<=1-pad&&Math.abs(_v.y)<=1-pad)inside++;else outside++;}
  if(inside===8)return 'in';
  if(inside===0){// fully outside only if all corners are off the same side (otherwise the box straddles the frame)
    if(behind===8)return 'out';
    const ps=cs.map(c=>{const p=c.clone().applyMatrix4(cam.matrixWorldInverse);return p.z<0?p.applyMatrix4(cam.projectionMatrix):null;}).filter(Boolean);
    if(behind===0&&(ps.every(p=>p.x>1)||ps.every(p=>p.x<-1)||ps.every(p=>p.y>1)||ps.every(p=>p.y<-1)))return 'out';}
  return 'cut';}
// Place the camera so that every target is fully in frame.
// yaw/pitch: direction from the subject to the camera; zoom>=1 backs off from the tightest fit; aim shifts the look point (world units).
export function fitCam(cam,targets,{yaw=0,pitch=0.12,fov=50,zoom=1.2,pad=0.06,aim=[0,0,0],minDist=3,lookY=0,center=null}={}){
  cam.fov=fov;cam.updateProjectionMatrix();
  const boxes=targets.map(t=>t.isBox3?t:bodyBox(t)).filter(b=>!b.isEmpty());if(!boxes.length)return;const all=new THREE.Box3();boxes.forEach(b=>all.union(b));
  const c=center?center.clone():all.getCenter(new THREE.Vector3()).add(new THREE.Vector3(...aim));if(!center)c.y+=lookY;
  const d=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  const ok=(dist)=>{cam.position.copy(c).addScaledVector(d,dist);cam.lookAt(c);cam.updateMatrixWorld(true);return boxes.every(b=>boxOnScreen(cam,b,pad)==='in');};
  let lo=minDist,hi=600;if(ok(lo)){hi=lo;}else{for(let i=0;i<28;i++){const m=(lo+hi)/2;if(ok(m))hi=m;else lo=m;}}
  const dist=hi*Math.max(1,zoom);cam.position.copy(c).addScaledVector(d,dist);cam.lookAt(c);cam.updateMatrixWorld(true);return {center:c,dist};}

// ======================= occluders =======================
// Hide small scenery (lamps, fences, porch roofs, trees, bushes) that sits between the
// camera and a hero character, so characters are never blocked. Big pieces (walls,
// ground, whole houses) are left alone and reported in .blocked for the checker.
const _occHidden=[];const _ray=new THREE.Raycaster();const _bb=new THREE.Box3();const _sz=new THREE.Vector3();
export function restoreOccluders(){while(_occHidden.length)_occHidden.pop().visible=true;}
function _small(o,lim){_bb.setFromObject(o);_bb.getSize(_sz);return Math.max(_sz.x,_sz.y,_sz.z)<lim;}
export let lastHidden=[];
export function clearOccluders(cam,set,heroes,o={}){const _n0=_occHidden.length;const res=_clearOcc(cam,set,heroes,o);lastHidden=_occHidden.slice(_n0);if(o.dry){while(_occHidden.length>_n0)_occHidden.pop().visible=true;}return res;}
function _clearOcc(cam,set,heroes,o={}){
  const lim=o.limit??12;const blocked=[],hidden=[];if(!set)return {blocked,hidden};
  const heroSet=new Set();heroes.forEach(h=>h.traverse(m=>heroSet.add(m)));
  const cands=[];set.traverseVisible(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.visible&&!heroSet.has(m)&&m!==set.ground&&!m.userData.noOcc){
    _bb.setFromObject(m);_bb.getSize(_sz);if(_sz.y<0.5&&Math.max(_sz.x,_sz.z)>15)return;cands.push(m);}});
  const cp=cam.position;
  for(const h of heroes){const b=bodyBox(h);if(b.isEmpty()||boxOnScreen(cam,b,0)==='out')continue;
    const c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());
    const pts=[];for(let k=0;k<=8;k++){const y=b.min.y+s.y*(0.06+0.88*k/8);pts.push(new THREE.Vector3(c.x,y,c.z));}
    pts.push(new THREE.Vector3(b.min.x+s.x*0.2,c.y,c.z),new THREE.Vector3(b.max.x-s.x*0.2,c.y,c.z),new THREE.Vector3(c.x,c.y,b.min.z+s.z*0.2),new THREE.Vector3(c.x,c.y,b.max.z-s.z*0.2));
    for(let pass=0;pass<4;pass++){let any=false;
      for(const p of pts){const d=p.clone().sub(cp);const L=d.length();_ray.set(cp,d.normalize());_ray.far=L-0.15;
        const hits=_ray.intersectObjects(cands,false).filter(x=>x.object.visible&&shownIn(x.object));if(!hits.length)continue;
        const m=hits[0].object;let top=m;while(top.parent&&top.parent!==set)top=top.parent;
        let tgt=_small(top,lim)?top:(_small(m,lim)?m:null);
        if(!tgt&&o.walls){_bb.setFromObject(m);_bb.getSize(_sz);if(Math.min(_sz.x,_sz.y,_sz.z)<0.7)tgt=m;}
        if(tgt){tgt.visible=false;_occHidden.push(tgt);any=true;hidden.push(h.name+'>'+(tgt.name||tgt.type));}else{_bb.setFromObject(m);_bb.getSize(_sz);blocked.push(h.name+'<'+(m.name||top.name||'big')+'['+_sz.toArray().map(v=>v.toFixed(1))+' top '+(()=>{_bb.setFromObject(top);_bb.getSize(_sz);return _sz.toArray().map(v=>v.toFixed(1))})()+']');}}
      if(!any)break;}}
  // small scenery right in front of the lens (a lamp post filling a frame edge): hide it too
  const heroRects=heroes.map(h=>{const b=bodyBox(h);return b.isEmpty()?null:_scr(cam,b);}).filter(Boolean);
  if(o.near!==0){const near=o.near??14;const seen=new Set();for(const m of cands){if(!m.visible)continue;let top=m;while(top.parent&&top.parent!==set)top=top.parent;if(seen.has(top))continue;seen.add(top);
    if(!(o.nearNames??['lamp']).includes(top.name))continue;_bb.setFromObject(top);if(boxOnScreen(cam,_bb.clone(),0)==='out')continue;const lr=_scr(cam,_bb);
    if(!(_bb.distanceToPoint(cp)<near||lr.h>0.45||heroRects.some(r=>!(lr.x1<r.x0||lr.x0>r.x1||lr.y1<r.y0||lr.y0>r.y1))))continue;
    top.visible=false;_occHidden.push(top);hidden.push('near>'+(top.name||top.type));}}
  // another hero standing in front of a hero's body centre: report (the camera has to move)
  for(const h of heroes){const b=bodyBox(h);if(b.isEmpty()||boxOnScreen(cam,b,0)==='out')continue;const c=b.getCenter(new THREE.Vector3());
    const others=[];heroes.forEach(o2=>{if(o2!==h)o2.traverseVisible(m=>{if(m.isMesh&&!m.userData.noFrame)others.push(m);});});
    const d=c.clone().sub(cp);const L=d.length();_ray.set(cp,d.normalize());_ray.far=L-0.2;const hit=_ray.intersectObjects(others,false)[0];
    if(hit){let o2=hit.object;while(o2.parent&&!heroes.includes(o2))o2=o2.parent;blocked.push(h.name+' behind '+o2.name);}}
  return {blocked:[...new Set(blocked)],hidden};}
function _scr(cam,b){let x0=1,x1=-1,y0=1,y1=-1;for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){const v=new THREE.Vector3(x,y,z).project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);}
  x0=Math.max(x0,-1);x1=Math.min(x1,1);y0=Math.max(y0,-1);y1=Math.min(y1,1);return {x0,x1,y0,y1,h:Math.max(0,(y1-y0)/2)};}
function shownIn(o){while(o){if(!o.visible)return false;o=o.parent;}return true;}
