/* مساعد لقطة — «حوّل منتجك إلى إعلان».
   كل المعالجة داخل المتصفح: عزل المنتج بمقارنة لون الخلفية، ثم تركيبه فوق مشهد مرسوم بالكود.
   لا يتصل بأي خادم: توليد الخلفية بالذكاء الاصطناعي معطّل (AI_ON) وبطاقته مخفية.
   بكسلات المنتج نفسها لا يُعاد رسمها: تُنسخ من صورة المستخدم وتُصغَّر/تُكبَّر بنسبة ثابتة فقط.
   LaqtaAd.engine  دوال نقية قابلة للاختبار في Node
   LaqtaAd.mount   واجهة اللوحة، وتتصل بالمحرّر عبر bridge من app.js */
(function(root){
"use strict";

/* ================= engine ================= */
const MAX_FILE=25*1024*1024, MAX_PIXELS=50e6, MIN_SIDE=200, WORK_SIDE=2400;
const SIZES={sq:[1080,1080],post:[1080,1350],story:[1080,1920]};

/* نوع الملف من محتواه الفعلي لا من اسمه */
function sniff(b){
  const s=(o,n)=>String.fromCharCode.apply(null,Array.prototype.slice.call(b,o,o+n));
  if(b.length>=8&&b[0]===0x89&&s(1,3)==="PNG")return "png";
  if(b.length>=3&&b[0]===0xff&&b[1]===0xd8&&b[2]===0xff)return "jpeg";
  if(b.length>=12&&s(0,4)==="RIFF"&&s(8,4)==="WEBP")return "webp";
  return null;
}

function hasAlpha(d){
  let n=0;const step=16,total=Math.ceil(d.length/step);
  for(let i=3;i<d.length;i+=step)if(d[i]<20)n++;
  return n/total>.01;
}

const median=a=>{a.sort((x,y)=>x-y);return a[a.length>>1]};
/* لون الخلفية عند كل ركن، ومقدار تفاوت حواف الصورة عنه (الخلفية المزدحمة تعطي رقماً عالياً) */
function background(d,w,h){
  const p=Math.max(4,Math.round(Math.min(w,h)*.04));
  const corner=(x0,y0)=>{const c=[[],[],[]];
    for(let y=y0;y<y0+p;y++)for(let x=x0;x<x0+p;x++){const i=(y*w+x)*4;c[0].push(d[i]);c[1].push(d[i+1]);c[2].push(d[i+2])}
    return c.map(median)};
  const m={w,h,tl:corner(0,0),tr:corner(w-p,0),bl:corner(0,h-p),br:corner(w-p,h-p)};
  let far=0,n=0;const test=(x,y)=>{n++;if(distance(d,m,x,y)>40)far++};
  for(let x=0;x<w;x+=2){test(x,0);test(x,h-1)}
  for(let y=0;y<h;y+=2){test(0,y);test(w-1,y)}
  m.busy=far/n;
  return m;
}
function distance(d,m,x,y){
  const u=x/(m.w-1),v=y/(m.h-1),i=(y*m.w+x)*4;let s=0;
  for(let k=0;k<3;k++){
    const bg=(m.tl[k]*(1-u)+m.tr[k]*u)*(1-v)+(m.bl[k]*(1-u)+m.br[k]*u)*v, e=d[i+k]-bg;s+=e*e}
  return Math.sqrt(s);
}

/* يرجّع keep (1 = منتج). تُحذف فقط المساحة الشبيهة بالخلفية والمتصلة بحافة الصورة،
   فتبقى المناطق البيضاء داخل المنتج (الملصق والشعار) كما هي. */
function autoMask(d,w,h,tol){
  const m=background(d,w,h),N=w*h,like=new Uint8Array(N),core=new Uint8Array(N),out=new Uint8Array(N);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)if(distance(d,m,x,y)<tol)like[i]=1;
  /* نسخة منكمشة ببكسل واحد تمنع التسرب إلى داخل المنتج من الفتحات الرفيعة */
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
    if(!like[i])continue;
    if((x&&!like[i-1])||(x<w-1&&!like[i+1])||(y&&!like[i-w])||(y<h-1&&!like[i+w]))continue;
    core[i]=1;
  }
  const st=new Int32Array(N);let top=0;
  const push=i=>{if(core[i]&&!out[i]){out[i]=1;st[top++]=i}};
  for(let x=0;x<w;x++){push(x);push((h-1)*w+x)}
  for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
  while(top){const i=st[--top],x=i%w;if(x)push(i-1);if(x<w-1)push(i+1);if(i>=w)push(i-w);if(i<N-w)push(i+w)}
  const keep=new Uint8Array(N);let removed=0;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
    const bg=out[i]||(like[i]&&((x&&out[i-1])||(x<w-1&&out[i+1])||(y&&out[i-w])||(y<h-1&&out[i+w])));
    if(bg)removed++;else keep[i]=1;
  }
  return {keep,removed:removed/N,busy:m.busy};
}

/* edits: 1 = أبقِ، 2 = امسح (فرشاة المستخدم تغلب التحديد التلقائي) */
function applyEdits(keep,edits){
  const k=new Uint8Array(keep);
  for(let i=0;i<k.length;i++)if(edits[i])k[i]=edits[i]===1?1:0;
  return k;
}
/* شفافية ناعمة على الحافة فقط؛ داخل المنتج معتم 100% */
function alphaOf(keep,w,h){
  const a=new Uint8ClampedArray(w*h);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
    if(!keep[i])continue;let s=0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      const X=x+dx,Y=y+dy;s+=(X<0||Y<0||X>=w||Y>=h)?1:keep[Y*w+X]}
    a[i]=Math.round(s/9*255);
  }
  return a;
}
function boxOf(alpha,w,h){
  let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)if(alpha[i]>127){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return null;
  /* عرض قاعدة المنتج لرسم ظل التلامس تحتها */
  let f0=w,f1=-1;const from=Math.max(y0,Math.floor(y1-(y1-y0)*.04));
  for(let y=from;y<=y1;y++)for(let x=x0;x<=x1;x++)if(alpha[y*w+x]>127){if(x<f0)f0=x;if(x>f1)f1=x}
  return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,foot0:f0-x0,foot1:f1-x0+1};
}
/* نسبة واحدة للعرض والارتفاع: لا تمديد ولا قص */
function place(bw,bh,W,top,ground){
  const s=Math.min(W*.76/bw,(ground-top)/bh);
  return {s,w:bw*s,h:bh*s,x:(W-bw*s)/2,y:ground-bh*s};
}
/* خلفية المستخدم: تملأ الإطار بنسبة واحدة مع توسيط، فيُقص الزائد من الأطراف دون تمديد */
function cover(iw,ih,W,H){const s=Math.max(W/iw,H/ih);return {s,w:iw*s,h:ih*s,x:(W-iw*s)/2,y:(H-ih*s)/2}}
/* أبرز ألوان المنتج (رموز فقط) لتنسيق الخلفية معها؛ تُحسب محلياً */
function palette(d,keep){
  const m=new Map(),step=Math.max(1,Math.floor(keep.length/60000));
  for(let i=0;i<keep.length;i+=step){if(!keep[i])continue;const k=(d[i*4]>>5)<<6|(d[i*4+1]>>5)<<3|d[i*4+2]>>5,v=m.get(k)||[0,0,0,0];
    v[0]++;for(let q=0;q<3;q++)v[q+1]+=d[i*4+q];m.set(k,v)}
  const out=[];
  for(const v of [...m.values()].sort((a,b)=>b[0]-a[0])){const c=[1,2,3].map(q=>Math.round(v[q]/v[0]));
    if(out.every(o=>Math.hypot(o[0]-c[0],o[1]-c[1],o[2]-c[2])>60))out.push(c);if(out.length===3)break}
  return out.map(c=>"#"+c.map(x=>x.toString(16).padStart(2,"0")).join(""));
}
/* النص الكامل الذي سيُرسل للمزود، ويُعرض للمستخدم حرفياً قبل موافقته */
function aiPrompt(desc,colors){
  const s=String(desc).trim();if(!s)return "";
  return "Photorealistic advertising background, empty scene. No product, no bottle, no people, no text, no logos. Leave a clear flat surface across the lower quarter where a product will be placed, and calm space at the top. Scene: "+s+(colors.length?". Colors that complement a product in "+colors.join(", "):"")+".";
}
const engine={palette,aiPrompt,cover,sniff,hasAlpha,background,autoMask,applyEdits,alphaOf,boxOf,place,SIZES,MAX_FILE,MAX_PIXELS,MIN_SIDE,WORK_SIDE};

/* ================= scenes (drawn, not generated) ================= */
function rng(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function lin(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g}
function rad(c,x,y,r,stops){const g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g}
function fill(c,W,H,f){c.fillStyle=f;c.fillRect(0,0,W,H)}
const GROUND=.88;
const SCENES={
  studio:{ink:"#1b1b22",halo:"rgba(255,255,255,.9)",shadow:.34,draw(c,W,H){
    fill(c,W,H,lin(c,0,0,0,H,[[0,"#eef0f3"],[.6,"#fbfbfc"],[.74,"#e6e8ec"],[1,"#f7f7f9"]]));
    fill(c,W,H,rad(c,W*.5,H*.45,Math.max(W,H)*.6,[[0,"rgba(255,255,255,.95)"],[1,"rgba(255,255,255,0)"]]));
  }},
  marble:{ink:"#2a2118",halo:"rgba(255,255,255,.85)",shadow:.42,draw(c,W,H){
    fill(c,W,H,lin(c,0,0,W,H,[[0,"#f6f3ef"],[.5,"#e9e4de"],[1,"#f4f1ec"]]));
    const r=rng(11);c.lineCap="round";c.lineJoin="round";
    for(let i=0;i<16;i++){
      let x=r()*W*1.3-W*.3,y=r()*H*.8-H*.1;const gold=i%5===0,pts=[[x,y]];
      for(let k=0;k<16;k++){x+=W*(.03+r()*.07);y+=H*(r()*.07-.012);pts.push([x,y])}
      [[.016,.05],[.006,.12],[.0018,.4]].forEach(l=>{
        c.beginPath();pts.forEach((p,k)=>k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));
        c.lineWidth=Math.max(.6,W*l[0]*(gold?.7:1));c.strokeStyle=gold?"rgba(190,142,62,"+l[1]*1.5+")":"rgba(110,108,116,"+l[1]+")";c.stroke()});
    }
    const t=H*.76;
    c.fillStyle=lin(c,0,t,0,H,[[0,"#d9d1c7"],[.12,"#f3eee8"],[1,"#d5cbbf"]]);c.fillRect(0,t,W,H-t);
    c.fillStyle="rgba(190,142,62,.75)";c.fillRect(0,t,W,Math.max(1,H*.0025));
  }},
  desert:{ink:"#fff8ea",halo:"rgba(80,24,20,.6)",shadow:.5,draw(c,W,H){
    fill(c,W,H,lin(c,0,0,0,H*.7,[[0,"#4a2a5e"],[.35,"#b5486a"],[.7,"#f08a4b"],[1,"#ffd08a"]]));
    c.fillStyle=rad(c,W*.5,H*.56,W*.6,[[0,"rgba(255,236,180,.95)"],[.2,"rgba(255,214,140,.6)"],[1,"rgba(255,190,110,0)"]]);c.fillRect(0,0,W,H*.75);
    c.fillStyle="#fff1c9";c.beginPath();c.arc(W*.5,H*.56,W*.1,0,6.283);c.fill();
    const dune=(y,a,ph,top,bot)=>{c.fillStyle=lin(c,0,y-a,0,H,[[0,top],[1,bot]]);c.beginPath();c.moveTo(0,H);
      for(let i=0;i<=60;i++){const u=i/60;c.lineTo(u*W,y+Math.sin(u*4.2+ph)*a+Math.sin(u*9+ph*2)*a*.22)}c.lineTo(W,H);c.fill()};
    dune(H*.62,H*.03,.4,"#d9774a","#8a3f35");dune(H*.69,H*.035,2.6,"#cf7440","#7c3a2c");dune(H*.78,H*.022,4.6,"#e39a5c","#a4583a");
    c.lineWidth=Math.max(.5,W*.0016);
    for(let i=0;i<16;i++){const y=H*(.82+i*.0125);c.strokeStyle="rgba(120,58,34,"+(.1+i*.006)+")";c.beginPath();
      for(let k=0;k<=40;k++){const u=k/40;c.lineTo(u*W,y+Math.sin(u*14+i*.9)*H*.0028)}c.stroke()}
  }},
  ramadan:{ink:"#fbe7b0",halo:"rgba(6,8,30,.8)",shadow:.6,draw(c,W,H){
    fill(c,W,H,lin(c,0,0,0,H,[[0,"#0b1036"],[.6,"#23206b"],[1,"#120e38"]]));
    fill(c,W,H,rad(c,W*.5,H*.6,W*.75,[[0,"rgba(240,186,92,.42)"],[1,"rgba(240,186,92,0)"]]));
    const r=rng(5);for(let i=0;i<70;i++){c.fillStyle="rgba(255,240,200,"+(.25+r()*.6)+")";c.beginPath();c.arc(r()*W,r()*H*.6,W*(.0008+r()*.0022),0,6.283);c.fill()}
    /* قوس */
    c.strokeStyle="rgba(226,184,85,.5)";c.lineWidth=Math.max(1,W*.005);
    [0,.02].forEach(o=>{const a=W*(.1+o),b=W-a,t=H*(.24+o*.7),m=H*.5;c.beginPath();c.moveTo(a,H*.84);c.lineTo(a,m);
      c.bezierCurveTo(a,H*.36,W*.38,H*.33,W*.5,t);c.bezierCurveTo(W*.62,H*.33,b,H*.36,b,m);c.lineTo(b,H*.84);c.stroke()});
    /* هلال */
    const R=W*.05,mx=W*.82,my=W*.085;c.fillStyle="#f7df95";c.beginPath();c.arc(mx,my,R,.9,5.383);c.quadraticCurveTo(mx-R*.75,my,mx+R*Math.cos(.9),my+R*Math.sin(.9));c.fill();
    /* فوانيس */
    const lamp=(x,y,s)=>{c.strokeStyle="rgba(226,184,85,.8)";c.lineWidth=Math.max(.6,s*.05);c.beginPath();c.moveTo(x,0);c.lineTo(x,y-s*.75);c.stroke();
      c.fillStyle=rad(c,x,y,s*2.4,[[0,"rgba(255,196,92,.5)"],[1,"rgba(255,196,92,0)"]]);c.fillRect(x-s*2.4,y-s*2.4,s*4.8,s*4.8);
      c.fillStyle="#c8963c";c.beginPath();c.moveTo(x,y-s*.85);c.lineTo(x+s*.42,y-s*.45);c.lineTo(x-s*.42,y-s*.45);c.fill();
      c.fillStyle=lin(c,0,y-s*.45,0,y+s*.5,[[0,"#ffe9a8"],[1,"#f2a43c"]]);c.beginPath();c.moveTo(x-s*.36,y-s*.45);c.lineTo(x+s*.36,y-s*.45);c.lineTo(x+s*.5,y);c.lineTo(x+s*.3,y+s*.5);c.lineTo(x-s*.3,y+s*.5);c.lineTo(x-s*.5,y);c.fill();
      c.strokeStyle="#a9792a";c.lineWidth=Math.max(.6,s*.06);c.stroke();c.beginPath();c.moveTo(x,y-s*.45);c.lineTo(x,y+s*.5);c.stroke();
      c.fillStyle="#c8963c";c.fillRect(x-s*.34,y+s*.5,s*.68,s*.12)};
    lamp(W*.055,H*.27,W*.06);lamp(W*.945,H*.34,W*.055);
    c.fillStyle=lin(c,0,H*.84,0,H,[[0,"#4a3a86"],[.06,"#2c2466"],[1,"#120d36"]]);c.fillRect(0,H*.84,W,H*.16);
    c.fillStyle="rgba(247,223,149,.8)";c.fillRect(0,H*.84,W,Math.max(1,H*.0022));
  }}
};

/* ================= compositor ================= */
const isAr=s=>/[\u0600-\u06ff]/.test(s);
function fitText(c,str,maxW,size,weight){
  const words=str.trim().split(/\s+/);
  for(let px=size;;px-=2){
    c.font=weight+" "+px+'px Tajawal,"Segoe UI",Tahoma,sans-serif';
    const lines=[];let l="";words.forEach(w=>{const n=l?l+" "+w:w;if(l&&c.measureText(n).width>maxW){lines.push(l);l=w}else l=n});lines.push(l);
    if((lines.length<=2&&lines.every(x=>c.measureText(x).width<=maxW))||px<=22)return {px,lines,font:c.font};
  }
}
/* مشهد من صورة المستخدم: لون النص يتبع سطوع أعلى الصورة حيث يُكتب العنوان */
function photoScene(img){
  const at=(W,H)=>cover(img.width,img.height,W,H);
  return {shadow:.45,at,draw(c,W,H){const p=at(W,H);fill(c,W,H,"#fff");c.drawImage(img,p.x,p.y,p.w,p.h);
    const s=document.createElement("canvas");s.width=s.height=24;const x=s.getContext("2d");x.drawImage(c.canvas,0,0,W,H*.35,0,0,24,24);
    const d=x.getImageData(0,0,24,24).data;let l=0;for(let i=0;i<d.length;i+=4)l+=d[i]*.299+d[i+1]*.587+d[i+2]*.114;
    const dark=l/576<145;this.ink=dark?"#ffffff":"#15151c";this.halo=dark?"rgba(0,0,0,.85)":"rgba(255,255,255,.95)"}};
}
/* product: {canvas, box, whole}. scene: اسم مشهد جاهز أو ناتج photoScene. يرجّع مكان المنتج ونسبة التكبير */
function compose(cv,product,scene,sizeId,head,sub){
  const W=SIZES[sizeId][0],H=SIZES[sizeId][1],sc=typeof scene==="string"?SCENES[scene]:scene;cv.width=W;cv.height=H;
  const c=cv.getContext("2d");c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
  sc.draw(c,W,H);
  let y=H*(sizeId==="story"?.12:.06);
  const text=(s,size,weight)=>{if(!s.trim())return;const f=fitText(c,s,W*.74,size,weight);
    c.save();c.font=f.font;c.textAlign="center";c.textBaseline="top";try{c.direction=isAr(s)?"rtl":"ltr"}catch(e){}
    c.fillStyle=sc.ink;c.shadowColor=sc.halo;c.shadowBlur=f.px*.3;
    f.lines.forEach(l=>{c.fillText(l,W/2,y);y+=f.px*1.28});c.restore();y+=f.px*.12};
  text(head,W*.08,900);text(sub,W*.042,700);
  const top=y+H*.02,ground=H*GROUND,b=product.box,p=place(b.w,b.h,W,top,ground);
  if(product.whole){                       /* الصورة كاملة كبطاقة، بلا عزل */
    c.save();c.shadowColor="rgba(0,0,0,"+sc.shadow+")";c.shadowBlur=W*.035;c.shadowOffsetY=W*.014;c.fillStyle="#fff";c.fillRect(p.x,p.y,p.w,p.h);c.restore();
  }else{
    const x0=p.x+b.foot0*p.s,x1=p.x+b.foot1*p.s,cx=(x0+x1)/2;
    const blob=(rx,ry,a)=>{c.save();c.translate(cx,ground-ry*.12);c.scale(1,ry/rx);c.fillStyle=rad(c,0,0,rx,[[0,"rgba(0,0,0,"+a+")"],[.55,"rgba(0,0,0,"+a*.5+")"],[1,"rgba(0,0,0,0)"]]);c.fillRect(-rx,-rx,rx*2,rx*2);c.restore()};
    const fw=Math.max(x1-x0,p.w*.25);blob(fw*.85,W*.045,sc.shadow*.7);blob(fw*.58,W*.018,sc.shadow);
  }
  c.drawImage(product.canvas,b.x,b.y,b.w,b.h,p.x,p.y,p.w,p.h);
  return p;
}

root.LaqtaAd={engine,SCENES,compose,photoScene};
if(typeof document==="undefined")return;

/* ================= UI ================= */
const T={
ar:{title:"✨ مساعد لقطة",close:"إغلاق",back:"رجوع",hubLead:"ماذا تريد أن تفعل؟",
 c_ad:"حوّل منتجك إلى إعلان",d_ad:"اعزل منتجك وضعه في مشهد جاهز بمقاس إعلاني.",
 c_vid:"حوّل صورة إلى فيديو إعلاني",d_vid:"تحريك صورة المنتج.",c_enh:"تحسين جودة الصورة",d_enh:"وضوح أعلى وتشويش أقل.",
 c_bg:"إزالة الخلفية أو تغييرها",d_bg:"خلفية شفافة أو لون أو مشهد.",
 c_txt:"تعديل الفيديو بالكتابة",d_txt:"اكتب طلبك: قص، صوت، فلتر، إطار، كتابة.",off:"الخدمة غير مفعّلة حالياً",
 s1:"١. صورة المنتج",usePicked:"استخدم الصورة المحددة",upload:"ارفع صورة",noPicked:"لا توجد صورة محددة في المحرّر. حدّد صورة على الفيديو أولاً، أو ارفع صورة جديدة.",
 fileHint:"PNG أو JPG أو WebP حتى 25 ميغابايت. أفضل نتيجة: منتج كامل على خلفية سادة. الصورة لا تغادر جهازك.",
 s2:"٢. راجع المنتج",modeCut:"اعزل المنتج",modeWhole:"الصورة كاملة",tol:"قوة إزالة الخلفية",
 bNone:"معاينة",bKeep:"فرشاة الإرجاع",bErase:"فرشاة المسح",bUndo:"تراجع",
 cutHint:"تأكد أن الشعار والكتابة وحواف المنتج كاملة. إن اختفى جزء، قلّل القوة أو أرجعه بالفرشاة.",
 wholeHint:"تُوضع صورتك كاملة كبطاقة فوق المشهد دون عزل.",
 busy:"خلفية الصورة غير سادة، والعزل المحلي لا يناسبها غالباً، فاخترنا «الصورة كاملة». يمكنك تجربة «اعزل المنتج».",
 weak:"لم يظهر فرق واضح بين المنتج والخلفية. زِد القوة، أو استخدم الفرشاة أو «الصورة كاملة».",own:"صورتك شفافة الخلفية أصلاً، فاستخدمناها كما هي.",
 s3:"٣. المشهد",sc_studio:"استوديو أبيض",sc_marble:"رخام فاخر",sc_desert:"صحراء وقت الغروب",sc_ramadan:"أجواء رمضانية",sc_custom:"وصف مخصّص",
 sc_photo:"خلفية من جهازك",bgUp:"ارفع خلفية من جهازك",bgChange:"غيّر صورة الخلفية",bgReading:"جارٍ فتح صورة الخلفية…",
 bgHint:"تملأ الخلفية الإطار ويُقص الزائد من أطرافها دون تمديد، ولا تغادر جهازك. للرجوع اختر أي مشهد جاهز، وتبقى صورتك محفوظة في بطاقتها.",
 bgSoft:"صورة الخلفية أصغر من مقاس الإعلان، فكُبّرت {0}× وقد تبدو أقل حدة.",
 aiOpen:"اكتب وصفك",aiTitle:"خلفية بالذكاء الاصطناعي من وصفك",aiDesc:"صف الخلفية",aiPh:"مثال: طاولة خشبية قرب نافذة مطلّة على البحر وقت الشروق",
 aiColors:"نسّق الخلفية مع ألوان المنتج",aiSend:"النص الذي سيُرسل عند التفعيل",aiEmpty:"اكتب وصفاً ليظهر النص هنا.",
 aiOff:"التوليد غير مفعّل حالياً، ولن يُرسل أي شيء. يحتاج ربط مزود خدمة خارجي أولاً. يمكنك كتابة الوصف ومراجعة النص فقط.",
 aiOn:"سيُرسل النص أدناه والمقاس فقط إلى {0}. السعر المعلن نحو {1} دولار لكل صورة، يُخصم من رصيد صاحب الموقع. تسمح شروط المزود له باستخدام النص والنتيجة لتدريب نماذجه، فلا تكتب معلومات خاصة. لا تُرسل أي صورة.",
 aiConsent:"أوافق على إرسال هذا النص",aiGo:"ولّد الخلفية",aiStop:"إلغاء",aiBusy:"جارٍ انتظار الخلفية من المزود…",
 ai_disabled:"التوليد غير مفعّل حالياً.",ai_no_credit:"نفد رصيد خدمة التوليد.",ai_busy:"الخدمة مشغولة. حاول بعد قليل.",ai_limit:"وصلت إلى حد التوليد لهذه الجلسة.",ai_rejected:"لم يقبل المزود هذا الطلب.",ai_bad_key:"إعداد الخدمة غير صالح. راجع صاحب الموقع.",ai_moderated:"رفض المزود هذا الوصف. عدّله وحاول مجدداً.",
 ai_timeout:"تأخرت الخدمة. قد تكون التكلفة احتُسبت.",ai_cancelled:"أُلغي الانتظار. قد تكون التكلفة احتُسبت إن بدأ التوليد.",ai_fail:"تعذّر توليد الخلفية. لم يتغير إعلانك.",
 truthAi:"الخلفية مولّدة بالذكاء الاصطناعي من وصفك، والمنتج من صورتك نفسها ومركّب محلياً.",
 s4:"٤. المقاس والنص",z_sq:"مربع ١:١",z_post:"منشور ٤:٥",z_story:"قصة ٩:١٦",head:"العنوان (اختياري)",sub:"سطر إضافي (اختياري)",
 headPh:"مثال: عطر يليق بك",subPh:"مثال: خصم ٢٠٪ هذا الأسبوع",
 go:"ركّب الإعلان",working:"جارٍ التركيب على جهازك…",reading:"جارٍ فتح الصورة…",
 truth:"تركيب محلي وليس توليداً بالذكاء الاصطناعي: المنتج من صورتك نفسها، والخلفية مشهد مرسوم بالبرمجة أو صورة ترفعها أنت.",
 s5:"٥. الإعلان",add:"إضافة للمشروع",dl:"تنزيل PNG",retry:"تعديل وإعادة المحاولة",undoAdd:"تراجع عن الإضافة",
 added:"أُضيف الإعلان كصورة فوق الفيديو ✓",addedNo:"أُضيف الإعلان ✓ أضف مقطع فيديو قبل التصدير.",removed:"أُزيل الإعلان من المشروع.",
 up:"صورتك أصغر من المطلوب، فكُبّر المنتج {0}× وقد يبدو أقل حدة. استخدم صورة أكبر لنتيجة أوضح.",
 stale:"غيّرت الإعدادات. اضغط «ركّب الإعلان» لتحديث النتيجة.",
 e_type:"نوع الملف غير مدعوم. استخدم PNG أو JPG أو WebP.",e_big:"الملف أكبر من 25 ميغابايت.",e_small:"الصورة صغيرة جداً. أقل بُعد مقبول 200 بكسل.",
 e_dim:"أبعاد الصورة كبيرة جداً. الحد 50 ميغابكسل.",e_open:"تعذّر فتح الصورة. قد يكون الملف تالفاً.",e_empty:"لم يبقَ شيء من المنتج. قلّل قوة الإزالة أو أرجعه بالفرشاة.",e_make:"تعذّر تركيب الإعلان. أعد المحاولة.",
 altCut:"معاينة المنتج بعد العزل",altAd:"الإعلان الناتج"},
en:{title:"✨ Laqta Assistant",close:"Close",back:"Back",hubLead:"What would you like to do?",
 c_ad:"Turn your product into an ad",d_ad:"Cut out your product and place it in a ready scene at an ad size.",
 c_vid:"Turn a photo into a video ad",d_vid:"Animate the product photo.",c_enh:"Improve photo quality",d_enh:"Sharper, with less noise.",
 c_bg:"Remove or change background",d_bg:"Transparent, a color, or a scene.",
 c_txt:"Edit the video by typing",d_txt:"Write in Arabic: trim, volume, filter, frame, text.",off:"This service is not active yet",
 s1:"1. Product photo",usePicked:"Use selected image",upload:"Upload a photo",noPicked:"No image is selected in the editor. Select one on the video first, or upload a new photo.",
 fileHint:"PNG, JPG or WebP up to 25 MB. Works best with the whole product on a plain background. The photo stays on your device.",
 s2:"2. Check the product",modeCut:"Cut out product",modeWhole:"Whole photo",tol:"Background removal strength",
 bNone:"View",bKeep:"Restore brush",bErase:"Erase brush",bUndo:"Undo",
 cutHint:"Check that the logo, lettering and edges are complete. If a part is missing, lower the strength or paint it back.",
 wholeHint:"Your whole photo is placed on the scene as a card, with no cutout.",
 busy:"The photo's background is not plain, so the local cutout is unlikely to suit it and we chose Whole photo. You can still try Cut out product.",
 weak:"The product does not stand out from the background. Raise the strength, use the brush, or choose Whole photo.",own:"Your photo already has a transparent background, so it is used as is.",
 s3:"3. Scene",sc_studio:"White studio",sc_marble:"Luxury marble",sc_desert:"Desert at sunset",sc_ramadan:"Ramadan mood",sc_custom:"Custom description",
 sc_photo:"Your background",bgUp:"Upload your own background",bgChange:"Change background photo",bgReading:"Opening the background photo…",
 bgHint:"The background fills the frame; extra edges are cropped, never stretched, and the photo stays on your device. To go back, pick any ready scene. Your photo stays in its card.",
 bgSoft:"The background photo is smaller than the ad, so it was enlarged {0}× and may look softer.",
 aiOpen:"Write a description",aiTitle:"AI background from your description",aiDesc:"Describe the background",aiPh:"e.g. A wooden table by a window over the sea at sunrise",
 aiColors:"Match the background to the product's colors",aiSend:"Text that will be sent once active",aiEmpty:"Write a description to see the text here.",
 aiOff:"Generation is not active yet, and nothing will be sent. An outside provider has to be connected first. For now you can only write a description and review the text.",
 aiOn:"Only the text below and the size will be sent to {0}. The listed price is about ${1} per image, charged to the site owner's credit. The provider's terms let it use the text and result to train its models, so leave out private information. No image is sent.",
 aiConsent:"I agree to send this text",aiGo:"Generate background",aiStop:"Cancel",aiBusy:"Waiting for the provider's background…",
 ai_disabled:"Generation is not active yet.",ai_no_credit:"The generation service is out of credit.",ai_busy:"The service is busy. Try again shortly.",ai_limit:"You reached this session's generation limit.",ai_rejected:"The provider did not accept this request.",ai_bad_key:"The service is not set up correctly. Contact the site owner.",ai_moderated:"The provider declined this description. Edit it and try again.",
 ai_timeout:"The service took too long. The cost may still have been charged.",ai_cancelled:"Stopped waiting. The cost may be charged if generation had started.",ai_fail:"The background could not be generated. Your ad is unchanged.",
 truthAi:"The background is AI generated from your description. The product comes from your own photo and is composed locally.",
 s4:"4. Size and text",z_sq:"Square 1:1",z_post:"Post 4:5",z_story:"Story 9:16",head:"Headline (optional)",sub:"Extra line (optional)",
 headPh:"e.g. A scent made for you",subPh:"e.g. 20% off this week",
 go:"Compose the ad",working:"Composing on your device…",reading:"Opening the photo…",
 truth:"Composed locally, not AI generated: the product comes from your own photo, and the background is a scene drawn by code or a photo you upload.",
 s5:"5. Your ad",add:"Add to project",dl:"Download PNG",retry:"Edit and try again",undoAdd:"Undo adding",
 added:"The ad was added as an image over the video ✓",addedNo:"The ad was added ✓ Add a video clip before exporting.",removed:"The ad was removed from the project.",
 up:"Your photo is smaller than needed, so the product was enlarged {0}× and may look softer. Use a larger photo for a sharper result.",
 stale:"Settings changed. Tap Compose the ad to update the result.",
 e_type:"Unsupported file type. Use PNG, JPG or WebP.",e_big:"The file is larger than 25 MB.",e_small:"The photo is too small. The shortest side must be at least 200 pixels.",
 e_dim:"The photo's dimensions are too large. The limit is 50 megapixels.",e_open:"The photo could not be opened. The file may be damaged.",e_empty:"Nothing is left of the product. Lower the strength or paint it back.",e_make:"The ad could not be composed. Try again.",
 altCut:"Product preview after cutout",altAd:"The finished ad"}};

const HTML=`
<div class="adbox" role="dialog" aria-modal="true" aria-labelledby="adTitle" tabindex="-1">
  <div class="phead"><button class="plain" id="adBack" data-a="back" hidden></button><h2 id="adTitle" data-a="title"></h2><button class="gold pill sm" id="adClose" data-a="close"></button></div>
  <div id="adHub" class="pbody">
    <p class="hint" data-a="hubLead"></p>
    <div class="adcards">
      <button class="adcard on" id="goAd"><i>🛍️</i><b data-a="c_ad"></b><small data-a="d_ad"></small></button>
      <button class="adcard" disabled><i>🎬</i><b data-a="c_vid"></b><small data-a="d_vid"></small><em data-a="off"></em></button>
      <button class="adcard" disabled><i>🔍</i><b data-a="c_enh"></b><small data-a="d_enh"></small><em data-a="off"></em></button>
      <button class="adcard" disabled><i>✂️</i><b data-a="c_bg"></b><small data-a="d_bg"></small><em data-a="off"></em></button>
    </div>
    <button class="adcard wide" id="goTxt"><b data-a="c_txt"></b><small data-a="d_txt"></small></button>
  </div>
  <div id="adFlow" class="pbody" hidden>
    <p class="adtruth" id="adTruth"></p>
    <h3 data-a="s1"></h3>
    <div class="row"><button class="gold pill sm" id="adUp" data-a="upload"></button><button class="plain" id="adPicked" data-a="usePicked" aria-describedby="adPickedWhy"></button></div>
    <p class="hint" id="adPickedWhy" data-a="noPicked"></p><p class="hint" data-a="fileHint"></p>
    <input type="file" id="adFile" accept="image/png,image/jpeg,image/webp" hidden>
    <p class="aderr" id="adErr" role="alert" hidden></p>
    <div id="adEdit" class="pbody" hidden>
      <h3 data-a="s2"></h3>
      <div class="seg" id="adMode"><button data-v="cut" data-a="modeCut"></button><button data-v="whole" data-a="modeWhole"></button></div>
      <p class="hint" id="adNote"></p>
      <div class="adcut"><canvas id="adCut" role="img"></canvas></div>
      <div id="adTools" class="pbody">
        <div class="field"><label for="adTol" data-a="tol"></label><input type="range" id="adTol" dir="ltr" min="6" max="90" value="28"></div>
        <div class="row"><div class="seg" id="adBrush"><button data-v="none" data-a="bNone"></button><button data-v="keep" data-a="bKeep"></button><button data-v="erase" data-a="bErase"></button></div><button class="plain" id="adUndo" data-a="bUndo" disabled></button></div>
      </div>
      <h3 data-a="s3"></h3>
      <div class="adscenes" id="adScenes"></div>
      <div class="row"><button class="gold pill sm" id="adBgUp"></button></div>
      <input type="file" id="adBgFile" accept="image/png,image/jpeg,image/webp" hidden>
      <p class="aderr" id="adBgErr" role="alert" hidden></p>
      <p class="hint" data-a="bgHint"></p>
      <div id="adAi" class="adai" hidden>
        <b data-a="aiTitle"></b>
        <p class="hint" id="adAiState"></p>
        <div class="field"><label for="adAiDesc" data-a="aiDesc"></label><textarea id="adAiDesc" maxlength="400"></textarea></div>
        <label class="adchk"><input type="checkbox" id="adAiCol" checked> <span data-a="aiColors"></span></label>
        <div class="field"><span class="lbl" data-a="aiSend"></span><p class="adsend" id="adAiText"></p></div>
        <label class="adchk"><input type="checkbox" id="adAiOk" autocomplete="off"> <span data-a="aiConsent"></span></label>
        <div class="row"><button class="gold pill sm" id="adAiGo" data-a="aiGo" disabled></button><button class="plain" id="adAiStop" data-a="aiStop" hidden></button></div>
        <p class="aderr" id="adAiErr" role="alert" hidden></p>
      </div>
      <h3 data-a="s4"></h3>
      <div class="seg" id="adSize"><button data-v="sq" data-a="z_sq"></button><button data-v="post" data-a="z_post"></button><button data-v="story" data-a="z_story"></button></div>
      <div class="field"><label for="adHead" data-a="head"></label><input type="text" id="adHead" maxlength="60" autocomplete="off"></div>
      <div class="field"><label for="adSub" data-a="sub"></label><input type="text" id="adSub" maxlength="80" autocomplete="off"></div>
      <button class="pill adgo" id="adGo" data-a="go"></button>
    </div>
    <p class="hint" id="adStatus" role="status"></p>
    <div id="adOut" class="pbody" hidden>
      <h3 data-a="s5"></h3>
      <img id="adImg" class="adimg" alt="">
      <p class="hint" id="adUpWarn" hidden></p><p class="hint" id="adBgWarn" hidden></p>
      <div class="row"><button class="gold pill sm" id="adAdd" data-a="add"></button><button class="plain" id="adDl" data-a="dl"></button><button class="plain" id="adRetry" data-a="retry"></button><button class="plain" id="adUndoAdd" data-a="undoAdd" hidden></button></div>
    </div>
  </div>
</div>`;

/* لا تفعّله قبل وجود خادم يحفظ المفتاح، وموافقة وحد استهلاك، وتحديث privacy.html */
const AI_ON=false;
root.LaqtaAd.mount=function(bridge){
  const wrap=document.createElement("div");wrap.className="adsheet";wrap.id="asHub";wrap.hidden=true;wrap.innerHTML=HTML;document.body.append(wrap);
  const $=id=>document.getElementById(id), t=k=>T[bridge.lang()][k];
  const A={ai:null,aiReady:false,aiOkFor:null,aiName:"",aiPrice:"",aiJob:null,aiE:null,bg:null,bgUp:0,bgToken:0,late:false,src:null,data:null,keep:null,edits:null,undo:[],mode:"cut",brush:"none",scene:"studio",size:"sq",own:false,note:null,cut:null,blob:null,url:null,up:0,item:null,busy:false,token:0,stale:false,status:null};
  let opener=null;
  const behind=()=>[...document.body.children].filter(e=>e!==wrap&&!/^(SCRIPT|STYLE)$/.test(e.tagName)&&e.id!=="toast");

  /* ---- open / close ---- */
  function open(){opener=$("assistBtn");wrap.hidden=false;behind().forEach(e=>e.inert=true);paintAdd();view(A.src?"flow":"hub")}
  function close(){if(wrap.hidden)return;wrap.hidden=true;behind().forEach(e=>e.inert=false);if(opener&&opener.focus)opener.focus()}
  function view(v){
    $("adHub").hidden=v!=="hub";$("adFlow").hidden=v!=="flow";$("adBack").hidden=v==="hub";
    if(v==="flow")aiStatus();paintPicked();wrap.firstElementChild.scrollTop=0;(v==="hub"?$("goAd"):$("adUp")).focus();
  }
  wrap.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();close()}});
  wrap.addEventListener("pointerdown",e=>{if(e.target===wrap)close()});

  /* ---- painting ---- */
  function bgErr(k){$("adBgErr").hidden=!k;$("adBgErr").textContent=k?t(k):"";A.bgE=k}
  function err(k){$("adErr").hidden=!k;$("adErr").textContent=k?t(k):"";A.err=k}
  function status(k){A.status=k;$("adStatus").textContent=k?t(k):""}
  function seg(id,v){$(id).querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v))}
  function paintPicked(){const p=bridge.pickedImage();$("adPicked").disabled=!p;$("adPickedWhy").hidden=!!p}
  function paint(){
    seg("adMode",A.mode);seg("adBrush",A.brush);seg("adSize",A.size);
    $("adScenes").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===A.scene));
    $("adTools").hidden=A.mode!=="cut"||A.own;$("adUndo").disabled=!A.undo.length;
    $("adNote").textContent=t(A.note||(A.mode==="cut"?"cutHint":"wholeHint"));
    $("adCut").style.touchAction=A.brush==="none"?"auto":"none";$("adCut").style.cursor=A.brush==="none"?"default":"crosshair";
    $("adUpWarn").hidden=!(A.up>1.15);$("adUpWarn").textContent=t("up").replace("{0}",A.up.toFixed(1));
    $("adTruth").textContent=t(A.scene==="ai"?"truthAi":"truth");paintAi();
    $("adBgWarn").hidden=!(A.bgUp>1.15);$("adBgWarn").textContent=t("bgSoft").replace("{0}",A.bgUp.toFixed(1));
    $("adBgUp").textContent=t(A.bg?"bgChange":"bgUp");$("adGo").disabled=A.busy;
  }
  function drawCut(){
    const v=$("adCut"),w=A.src.width,h=A.src.height,s=Math.min(1,900/Math.max(w,h));v.width=Math.round(w*s);v.height=Math.round(h*s);
    const c=v.getContext("2d");c.imageSmoothingQuality="high";c.drawImage(A.mode==="cut"?A.cut:A.src,0,0,v.width,v.height);
  }
  function buildScenes(){
    const el=$("adScenes");
    Object.keys(SCENES).forEach(id=>{const b=document.createElement("button"),c=document.createElement("canvas"),n=document.createElement("span");
      b.type="button";b.className="adscene";b.dataset.v=id;c.width=160;c.height=200;SCENES[id].draw(c.getContext("2d"),160,200);n.dataset.a="sc_"+id;b.append(c,n);
      b.onclick=()=>{A.scene=id;changed()};el.append(b)});
    const u=document.createElement("button");u.type="button";u.className="adscene";u.id="adBgCard";u.dataset.v="photo";u.hidden=true;
    u.innerHTML='<canvas width="160" height="200"></canvas><span data-a="sc_photo"></span>';u.onclick=()=>{A.scene="photo";changed()};el.append(u);
    const x=document.createElement("button");x.type="button";x.className="adscene";x.id="adAiCard";x.hidden=!AI_ON;x.dataset.v="ai";x.setAttribute("aria-controls","adAi");
    x.onclick=()=>{$("adAi").hidden=false;if(A.ai){A.scene="ai";changed()}else paint();$("adAiDesc").focus()};
    x.innerHTML='<span class="ph">✏️</span><span data-a="sc_custom"></span><em id="adAiTag"></em>';el.append(x);
  }
  function applyLang(){
    wrap.querySelectorAll("[data-a]").forEach(e=>{e.textContent=t(e.dataset.a)});
    $("adHead").placeholder=t("headPh");$("adSub").placeholder=t("subPh");$("adAiDesc").placeholder=t("aiPh");$("adCut").setAttribute("aria-label",t("altCut"));$("adImg").alt=t("altAd");
    if(A.err)err(A.err);if(A.bgE)bgErr(A.bgE);status(A.status);paint();
  }
  function changed(){if(A.busy)A.late=true;if(A.blob&&!A.busy){A.stale=true;status("stale")}paint()}

  /* ---- source ---- */
  /* فحص مشترك لصورة المنتج وصورة الخلفية: الحجم والنوع الفعلي والأبعاد */
  async function openImage(f){
    if(f.size>MAX_FILE)throw "e_big";
    const head=new Uint8Array(await f.slice(0,16).arrayBuffer());if(!sniff(head))throw "e_type";
    const url=URL.createObjectURL(f),img=new Image();
    try{img.src=url;await img.decode()}catch(e){throw "e_open"}finally{URL.revokeObjectURL(url)}
    checkSize(img);return img;
  }
  function checkSize(img){const w=img.naturalWidth,h=img.naturalHeight;if(Math.min(w,h)<MIN_SIDE)throw "e_small";if(w*h>MAX_PIXELS)throw "e_dim"}
  function toCanvas(img){
    const s=Math.min(1,WORK_SIDE/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");
    c.width=Math.round(img.naturalWidth*s);c.height=Math.round(img.naturalHeight*s);
    const x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";x.drawImage(img,0,0,c.width,c.height);return c;
  }
  /* فشل رفع خلفية جديدة لا يمس الخلفية أو المشهد المختار سابقاً */
  async function loadBg(f){
    if(!f)return;const my=++A.bgToken;bgErr(null);status("bgReading");
    try{const img=await openImage(f);if(my!==A.bgToken)return;
      A.bg=photoScene(toCanvas(img));A.scene="photo";const c=$("adBgCard").querySelector("canvas");A.bg.draw(c.getContext("2d"),160,200);
      $("adBgCard").hidden=false;status(null);changed();
    }catch(e){if(my===A.bgToken){status(A.stale?"stale":null);bgErr(typeof e==="string"?e:"e_open")}}
  }
  /* ---- خلفية بالذكاء الاصطناعي: كل الأسرار والاتصال الخارجي في الخادم (ai/) ---- */
  async function aiStatus(){
    if(!AI_ON)return;
    let s=null;try{const r=await fetch("api/ai-status");if(r.ok)s=await r.json()}catch(e){}
    A.aiReady=!!s&&s.ready===true;A.aiName=s&&s.providerName||"";A.aiPrice=s&&s.listPriceUSD||"?";paintAi();
  }
  function aiText(){
    const colors=$("adAiCol").checked&&A.keep&&!A.own&&A.mode==="cut"?palette(A.data.data,applyEdits(A.keep,A.edits)):[];
    return aiPrompt($("adAiDesc").value,colors);
  }
  /* الموافقة تخص نصاً ومقاساً ومزوداً بعينهم: أي تغيير فيهم، أياً كان سببه، يلغيها */
  const aiKey=()=>JSON.stringify([aiText(),A.size,A.aiName,A.aiPrice]);
  function aiAgreed(){if(A.aiOkFor!==null&&A.aiOkFor!==aiKey())A.aiOkFor=null;return A.aiOkFor!==null}
  function paintAi(){
    $("adAiOk").checked=aiAgreed();
    $("adAiTag").textContent=A.ai?"":t(A.aiReady?"aiOpen":"off");$("adAiCard").setAttribute("aria-expanded",!$("adAi").hidden);
    if($("adAi").hidden)return;const x=aiText();
    $("adAiState").textContent=A.aiReady?t("aiOn").replace("{0}",A.aiName).replace("{1}",A.aiPrice):t("aiOff");
    $("adAiText").textContent=x||t("aiEmpty");$("adAiText").dir=x?"ltr":"auto";
    $("adAiOk").disabled=!A.aiReady||!!A.aiJob;$("adAiGo").disabled=!A.aiReady||!x||!$("adAiOk").checked||!!A.aiJob;$("adAiStop").hidden=!A.aiJob;
    $("adAiErr").hidden=!A.aiE;$("adAiErr").textContent=A.aiE?t(A.aiE):"";
  }
  async function aiMake(){
    if(!AI_ON||!A.aiReady||A.aiJob||!aiAgreed()){paintAi();return}const job=A.aiJob=new AbortController();A.aiE=null;status("aiBusy");paintAi();
    try{
      const r=await fetch("api/ai-background",{method:"POST",headers:{"content-type":"application/json"},signal:job.signal,body:JSON.stringify({prompt:aiText(),size:A.size,consent:true})});
      if(!r.ok){const e=(await r.json().catch(()=>({}))).error;throw T.ar["ai_"+e]?"ai_"+e:"ai_fail"}
      const img=await openImage(await r.blob());A.ai=photoScene(toCanvas(img));A.scene="ai";
      const c=document.createElement("canvas");c.width=160;c.height=200;A.ai.draw(c.getContext("2d"),160,200);$("adAiCard").firstElementChild.replaceWith(c);status(null);
    }catch(e){status(null);A.aiE=job.signal.aborted?"ai_cancelled":typeof e==="string"&&/^ai_/.test(e)?e:"ai_fail"}
    A.aiJob=null;A.aiOkFor=null;changed();
  }
  async function loadFile(f){
    if(!f)return;const my=++A.token;err(null);status("reading");
    try{const img=await openImage(f);if(my===A.token)setSource(img);
    }catch(e){if(my===A.token){status(null);err(typeof e==="string"?e:"e_open")}}
  }
  function setSource(img){
    checkSize(img);const c=toCanvas(img);
    A.src=c;A.data=c.getContext("2d").getImageData(0,0,c.width,c.height);A.edits=new Uint8Array(c.width*c.height);A.undo=[];A.brush="none";
    A.own=hasAlpha(A.data.data);A.mode="cut";A.note=A.own?"own":null;$("adTol").value=28;
    clearResult();status(null);err(null);
    const r=segment();
    if(r&&r.busy>.3){A.mode="whole";A.note="busy"}
    $("adEdit").hidden=false;drawCut();paint();
  }
  /* العزل التلقائي ثم دمجه مع فرشاة المستخدم */
  function segment(){
    if(A.own){A.cut=A.src;return null}
    const r=autoMask(A.data.data,A.src.width,A.src.height,+$("adTol").value);A.keep=r.keep;
    A.note=(r.removed<.03||r.removed>.985)?"weak":null;cutout();return r;
  }
  function cutout(){
    const w=A.src.width,h=A.src.height,al=alphaOf(applyEdits(A.keep,A.edits),w,h),d=new ImageData(new Uint8ClampedArray(A.data.data),w,h);
    for(let i=0;i<al.length;i++)d.data[i*4+3]=al[i];
    const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").putImageData(d,0,0);A.cut=c;
  }

  /* ---- brush ---- */
  let stroke=null;const cc=$("adCut");
  const at=e=>{const r=cc.getBoundingClientRect(),k=A.src.width/r.width;return {x:(e.clientX-r.left)*k,y:(e.clientY-r.top)*k,r:Math.max(4,14*k)}};
  function dab(p){
    const w=A.src.width,h=A.src.height,v=A.brush==="keep"?1:2,R=p.r*p.r;
    for(let y=Math.max(0,Math.ceil(p.y-p.r));y<=Math.min(h-1,p.y+p.r);y++)for(let x=Math.max(0,Math.ceil(p.x-p.r));x<=Math.min(w-1,p.x+p.r);x++)
      if((x-p.x)*(x-p.x)+(y-p.y)*(y-p.y)<=R)A.edits[y*w+x]=v;
    const s=cc.width/w,c=cc.getContext("2d");c.fillStyle=v===1?"rgba(52,199,89,.35)":"rgba(255,59,48,.35)";c.beginPath();c.arc(p.x*s,p.y*s,p.r*s,0,6.283);c.fill();
  }
  cc.addEventListener("pointerdown",e=>{if(A.brush==="none"||A.mode!=="cut"||A.own||A.busy)return;e.preventDefault();try{cc.setPointerCapture(e.pointerId)}catch(_){}
    A.undo.push(A.edits.slice());if(A.undo.length>8)A.undo.shift();stroke=at(e);dab(stroke)});
  cc.addEventListener("pointermove",e=>{if(!stroke)return;const p=at(e),n=Math.ceil(Math.hypot(p.x-stroke.x,p.y-stroke.y)/(p.r*.5));
    for(let i=1;i<=n;i++)dab({x:stroke.x+(p.x-stroke.x)*i/n,y:stroke.y+(p.y-stroke.y)*i/n,r:p.r});if(n)stroke=p});
  ["pointerup","pointercancel"].forEach(ev=>cc.addEventListener(ev,()=>{if(!stroke)return;stroke=null;cutout();drawCut();changed()}));
  $("adUndo").onclick=()=>{const u=A.undo.pop();if(!u)return;A.edits=u;cutout();drawCut();changed()};
  let tolT;$("adTol").addEventListener("input",()=>{clearTimeout(tolT);tolT=setTimeout(()=>{segment();drawCut();changed()},120)});

  /* ---- result ---- */
  function clearResult(){if(A.url)URL.revokeObjectURL(A.url);A.url=A.blob=A.item=null;A.up=A.bgUp=0;A.stale=false;$("adOut").hidden=true;paintAdd()}
  /* بعد الإضافة يُقفل الزر حتى لا تتكرر؛ وإن حُذف الإعلان من المحرّر يعود متاحاً */
  function paintAdd(){if(A.item&&bridge.hasImage&&!bridge.hasImage(A.item))A.item=null;$("adAdd").disabled=!!A.item;$("adUndoAdd").hidden=!A.item}
  async function make(){
    if(A.busy||!A.src)return;clearTimeout(tolT);if(A.mode==="cut"&&!A.own)segment();
    const whole=A.mode==="whole",w=A.src.width,h=A.src.height,my=A.token;let box;
    if(whole)box={x:0,y:0,w,h,foot0:0,foot1:w};
    else{const d=A.cut.getContext("2d").getImageData(0,0,w,h).data,al=new Uint8Array(w*h);for(let i=0;i<al.length;i++)al[i]=d[i*4+3];box=boxOf(al,w,h)}
    if(!box){err("e_empty");return}
    err(null);clearResult();A.busy=true;A.late=false;status("working");paint();
    await new Promise(r=>setTimeout(r,30));                 /* دع حالة التنفيذ تظهر قبل العمل */
    let blob=null,p=null;const size=A.size,scene=A.scene==="photo"?A.bg:A.scene==="ai"?A.ai:A.scene;
    try{
      try{await document.fonts.load("900 60px Tajawal",$("adHead").value||"لقطة")}catch(e){}
      const c=document.createElement("canvas");p=compose(c,{canvas:whole?A.src:A.cut,box,whole},scene,size,$("adHead").value,$("adSub").value);
      blob=await new Promise(r=>c.toBlob(r,"image/png"));
    }catch(e){}
    A.busy=false;
    if(my!==A.token){paint();return}                        /* اختيرت صورة أخرى أثناء التركيب */
    if(!blob){status(null);err("e_make");paint();return}
    A.blob=blob;A.up=p.s;A.url=URL.createObjectURL(blob);A.made=size;A.bgUp=typeof scene==="string"?0:scene.at(...SIZES[size]).s;A.stale=A.late;status(A.late?"stale":null);$("adImg").src=A.url;$("adOut").hidden=false;paint();
    try{await $("adImg").decode()}catch(e){}$("adOut").scrollIntoView({block:"start",behavior:"smooth"});
  }
  $("adAdd").onclick=async()=>{if(!A.blob||A.item)return;$("adAdd").disabled=true;
    try{A.item=await bridge.addImage(A.blob,A.made==="story"?1:.9);close();bridge.toast(t(bridge.hasClips()?"added":"addedNo"))}catch(e){err("e_make");bridge.toast(t("e_make"))}
    paintAdd()};
  $("adUndoAdd").onclick=()=>{if(A.item)bridge.removeImage(A.item);A.item=null;paintAdd();$("adAdd").focus();bridge.toast(t("removed"))};
  $("adDl").onclick=()=>{if(!A.blob)return;const a=document.createElement("a");a.href=A.url;a.download="laqta-ad-"+SIZES[A.made].join("x")+".png";document.body.append(a);a.click();a.remove()};
  $("adRetry").onclick=()=>{$("adMode").scrollIntoView({block:"center",behavior:"smooth"});$("adMode").querySelector("button").focus({preventScroll:true})};

  /* ---- wiring ---- */
  const on=(id,fn)=>$(id).querySelectorAll("button").forEach(b=>b.onclick=()=>fn(b.dataset.v));
  on("adMode",v=>{A.mode=v;if(!A.own&&v==="cut")segment();else if(v==="whole")A.note=null;drawCut();changed()});
  on("adBrush",v=>{A.brush=v;paint()});on("adSize",v=>{A.size=v;changed()});
  ["adHead","adSub"].forEach(id=>$(id).addEventListener("input",changed));
  $("adClose").onclick=close;$("adBack").onclick=()=>view("hub");$("goAd").onclick=()=>view("flow");
  $("goTxt").onclick=()=>{if(bridge.openText())close()};
  $("adUp").onclick=()=>$("adFile").click();$("adFile").onchange=e=>{const f=e.target.files[0];e.target.value="";loadFile(f)};
  $("adAiGo").onclick=aiMake;$("adAiStop").onclick=()=>{if(A.aiJob)A.aiJob.abort()};
  $("adAiDesc").addEventListener("input",paintAi);$("adAiCol").addEventListener("change",paintAi);
  $("adAiOk").addEventListener("change",()=>{A.aiOkFor=$("adAiOk").checked?aiKey():null;paintAi()});
  $("adBgUp").onclick=()=>$("adBgFile").click();$("adBgFile").onchange=e=>{const f=e.target.files[0];e.target.value="";loadBg(f)};
  $("adPicked").onclick=()=>{const p=bridge.pickedImage();if(!p)return;A.token++;try{setSource(p)}catch(e){err(typeof e==="string"?e:"e_open")}};
  $("adGo").onclick=make;
  buildScenes();applyLang();
  return {open,close,applyLang,loadFile,state:A};
};
})(typeof window!=="undefined"?window:globalThis);
