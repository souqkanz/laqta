/* مساعد لقطة — يحوّل الطلب المكتوب بالعربي إلى أوامر تحرير بصيغة ثابتة.
   هذا الملف يفهم النص فقط ولا يلمس الفيديو؛ التنفيذ في app.js عبر أدوات التحرير نفسها.
   LaqtaAssist.parse(text) يرجّع واحداً من:
     {kind:"plan", intents:[...]}   أوامر جاهزة للعرض ثم التطبيق
     {kind:"ask",  code, ...}       الطلب ناقص ويحتاج توضيحاً
     {kind:"unknown"}               الطلب خارج الأوامر المدعومة
   أنواع الأوامر (intents):
     trimStart{sec,clip?} trimEnd{sec,clip?} keepRange{from,to,clip?}
     volume{op:"set"|"mul"|"add",value} mute{on} musicVolume{op,value}
     filter{id} frame{id} fit{mode} text{value} removeText{}
   نفس الصيغة يمكن أن تُنتجها لاحقاً خدمة ذكاء اصطناعي للطلبات المفتوحة. */
(function(root){
"use strict";
const NUM={"واحد":1,"واحده":1,"اثنين":2,"ثنتين":2,"ثلاث":3,"ثلاثه":3,"اربع":4,"اربعه":4,"خمس":5,"خمسه":5,"ست":6,"سته":6,
  "سبع":7,"سبعه":7,"ثمان":8,"ثماني":8,"ثمانيه":8,"تسع":9,"تسعه":9,"عشر":10,"عشره":10,"عشرين":20,"ثلاثين":30,"اربعين":40,"خمسين":50,"ستين":60};
const ORD={"الاول":1,"الثاني":2,"الثالث":3,"الرابع":4,"الخامس":5,"الاخير":-1};

function strip(s){return String(s).replace(/[ً-ْٰـ]/g,"")}
function norm(s){
  s=strip(s).toLowerCase()
    .replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/٪/g,"%").replace(/٫/g,".")
    .replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي")
    .replace(/\.(?!\d)/g," ").replace(/[!؟?«»"“”'()]/g," ")
    .replace(/(\d)([^\d\s.:%])/g,"$1 $2").replace(/([^\d\s.:])(\d)/g,"$1 $2");
  return s.split(/\s+/).filter(Boolean).map(w=>NUM[w]!=null?String(NUM[w]):w).join(" ");
}
const V=list=>new RegExp("(?:^|\\s)(?:و|ف)?(?:"+list+")(?:ه|ها|هم|لي|و|وا|ي)?(?=\\s|$)");
const CUT=V("قص|اقص|قصقص|اقطع|قطع|احذف|حذف|شيل|شل|امسح|مسح|ازل|نقص|اشطب");
const KEEP=V("خل|ابق|احتفظ|اترك");
const LOWER=V("خفف|خفض|اخفض|وط|نزل|قلل|هد|قصر|انقص");
const RAISE=V("ارفع|رفع|زيد|زود|كبر|قو|عل|اعل");
const SETV=V("خل|حط|اضبط|سو|اجعل");
const ONLY=/(?:^|\s)(بس|فقط)(?=\s|$)/;
const SOUND=/(صوت|فوليوم)/, MUSIC=/(موسيق|اغني|اغاني|ميوزك)/;
const MUTE=/(اكتم|كتم|صامت|بدون (ال)?صوت|بلا صوت|اسكت|سكت|ميوت)/;
const UNMUTE=/(شغل|رجع|فك|افتح|الغ|الغي)\S*\s+(ال)?(صوت|كتم)/;
const HALF=/(?:^|\s)(?:لل|ل|ال)?(?:نص|نصف)(?=\s|$)/, QUARTER=/(?:^|\s)(?:لل|ل|ال)?ربع(?=\s|$)/, DOUBLE=/(?:^|\s)(?:لل|ل|ال)?(?:ضعف|مرتين)(?=\s|$)/;
const PCT=/(\d+(?:\.\d+)?)\s*(?:%|بالميه|بالمايه|بالميا|في الميه|في المايه)/;
const PCT_SET=/(?:^|\s)(?:ل|الي|علي|عند)\s+\d+(?:\.\d+)?\s*(?:%|بالميه|بالمايه|في الميه)/;
const SIDE=/(?:^|\s)(?:و)?(اول|بدايه|البدايه|مقدمه|المقدمه|اخر|نهايه|النهايه|اخير|الاخير|ختام)(?=\s|$)/g;
const isStart=w=>/^(اول|بدايه|البدايه|مقدمه|المقدمه)$/.test(w);
const TM="(\\d+:\\d{1,2}|\\d+(?:\\.\\d+)?)";
const RANGE=new RegExp("من\\s+(?:ال)?(?:ثانيه\\s+|دقيقه\\s+)?"+TM+"\\s*(?:ثانيه|ثواني|ث)?\\s+(?:الي|لين|لي|ل|حتي)\\s+(?:ال)?(?:ثانيه\\s+|دقيقه\\s+)?"+TM);
const CLIP=/(?:من\s+|في\s+)?(?:ال)?مقطع\s+(?:رقم\s+)?(\d+|الاول|الثاني|الثالث|الرابع|الخامس|الاخير)(?=\s|$)/;
const FILTERS=[["bw",/(ابيض\s+و\s?اسود|اسود\s+و\s?ابيض|رمادي)/],["vivid",/(زاهي|فاقع)/],["warm",/(دافي|دفا)/],["cool",/بارد/],
  ["cine",/(سينماي|سينما)/],["old",/(قديم|عتيق|كلاسيك)/],["none",/(اصلي|بدون فلتر|بلا فلتر)/]];
const FRAME_COL=[["gold",/(ذهبي|ذهب)/],["white",/ابيض/],["black",/اسود/],["rose",/(وردي|زهري)/]];
const WRITE=/(?:^|\s)و?(?:اكتب|أكتب|إكتب|اكتبلي|ضيف نص|أضف نص|اضف نص|حط نص|ضيف كتابة|أضف كتابة)\s*(?:لي\s+)?(?:على الفيديو|فوق الفيديو)?\s*[:：]?\s*(.*)$/;

const toSec=x=>{const m=/^(\d+):(\d{1,2})$/.exec(x);return m?(+m[1])*60+(+m[2]):parseFloat(x)};
function dur(s){
  if(!s)return null;let m;
  if(/(نص|نصف)\s+دقيقه/.test(s))return 30;
  if((m=/(\d+):(\d{1,2})/.exec(s)))return (+m[1])*60+(+m[2]);
  if((m=/(\d+(?:\.\d+)?)\s*(?:دقيقه|دقايق|دقيقتين|د)(?=\s|$)(\s+ونص)?/.exec(s)))return (+m[1])*60+(m[2]?30:0);
  if(/دقيقتين/.test(s))return 120;
  if((m=/(?:^|\s)دقيقه(\s+ونص)?(?=\s|$)/.exec(s)))return m[1]?90:60;
  if(/ثانيتين/.test(s))return 2;
  if(/(نص|نصف)\s+ثانيه/.test(s))return .5;
  if((m=/(\d+(?:\.\d+)?)(?!\s*(?:%|بالميه|بالمايه))/.exec(s)))return +m[1];
  if(/(?:^|\s)ثانيه(?=\s|$)/.test(s))return 1;
  return null;
}
function amount(n,dir){
  const p=PCT.exec(n);
  if(HALF.test(n))return {op:"mul",value:.5};
  if(QUARTER.test(n))return {op:"mul",value:.25};
  if(DOUBLE.test(n))return {op:"mul",value:2};
  if(p){const v=(+p[1])/100;
    if(PCT_SET.test(n)||!dir)return {op:"set",value:v};
    return {op:"add",value:dir==="down"?-v:v}}
  return null;
}

function parsePart(n){
  /* حذف الكتابة */
  if(CUT.test(n)&&/(?:^|\s)(النص|الكتابه|كتابه|العنوان)(?=\s|$)/.test(n)&&!SOUND.test(n))return {intents:[{type:"removeText"}]};
  /* المقاس */
  if(/مل[ءي]?\s*(ال)?(اطار|شاشه)|(عب|املا)\S*\s+(ال)?(اطار|شاشه)/.test(n))return {intents:[{type:"fit",mode:"cover"}]};
  if(/(اظهار|اظهر|بين|عرض)\S*\s.*(كامل|كله)|خلفيه ضبابيه/.test(n))return {intents:[{type:"fit",mode:"contain"}]};
  /* الإطار */
  if(/(اطار|برواز|فريم)/.test(n)){
    if(CUT.test(n)||/(بدون|بلا)/.test(n))return {intents:[{type:"frame",id:"none"}]};
    const f=FRAME_COL.find(x=>x[1].test(n));
    return f?{intents:[{type:"frame",id:f[0]}]}:{ask:{code:"frame"}};
  }
  /* الفلتر */
  const fl=FILTERS.find(x=>x[1].test(n));
  if(/(فلتر|فيلتر|الالوان)/.test(n)||(fl&&!SOUND.test(n)&&!MUSIC.test(n))){
    if(fl)return {intents:[{type:"filter",id:fl[0]}]};
    if(CUT.test(n)||/(بدون|بلا)/.test(n))return {intents:[{type:"filter",id:"none"}]};
    return {ask:{code:"filter"}};
  }
  /* الصوت والموسيقى */
  if(SOUND.test(n)||MUSIC.test(n)){
    const music=MUSIC.test(n), type=music?"musicVolume":"volume";
    if(!music&&UNMUTE.test(n))return {intents:[{type:"mute",on:false}]};
    const dir=LOWER.test(n)?"down":RAISE.test(n)?"up":null, a=amount(n,dir);
    if(a&&(dir||SETV.test(n)||a.op==="set"))return {intents:[{type,op:a.op,value:a.value}]};
    if(MUTE.test(n)||(CUT.test(n)&&!a))return music?{intents:[{type,op:"set",value:0}]}:{intents:[{type:"mute",on:true}]};
    if(dir)return {ask:{code:"vol",dir,music}};
    return {ask:{code:"vol",dir:"down",music}};
  }
  /* القص */
  let clip=null;const cm=CLIP.exec(n);
  if(cm){clip=ORD[cm[1]]!=null?ORD[cm[1]]:+cm[1];n=(n.slice(0,cm.index)+" "+n.slice(cm.index+cm[0].length)).replace(/\s+/g," ").trim()}
  const cut=CUT.test(n), keep=KEEP.test(n)||(!cut&&ONLY.test(n));
  const rg=RANGE.exec(n);
  if(rg&&(cut||keep)){
    const from=toSec(rg[1]),to=toSec(rg[2]);
    if(keep&&!cut)return {intents:[{type:"keepRange",from,to,clip}]};
    return {ask:{code:"midCut",from,to,clip}};
  }
  const sides=[];let m;SIDE.lastIndex=0;
  while((m=SIDE.exec(n)))sides.push({start:isStart(m[1]),at:m.index,end:m.index+m[0].length});
  if((cut||keep)&&sides.length){
    const out=[];
    for(let i=0;i<sides.length;i++){
      const s=sides[i],after=n.slice(s.end,i+1<sides.length?sides[i+1].at:n.length);
      let d=dur(after);if(d==null&&i===0)d=dur(n.slice(0,s.at));
      if(d==null||!(d>0))return {ask:{code:"trimHow",start:s.start,clip}};
      if(keep&&!cut)out.push(s.start?{type:"keepRange",from:0,to:d,clip}:{type:"keepRange",fromEnd:d,clip});
      else out.push({type:s.start?"trimStart":"trimEnd",sec:d,clip});
    }
    return {intents:out};
  }
  if(cut){const d=dur(n);return d>0?{ask:{code:"trimSide",sec:d,clip}}:{ask:{code:"trimWhat"}}}
  return null;
}

function parse(text){
  let raw=String(text||"").trim();
  if(!raw)return {kind:"unknown"};
  const intents=[];
  /* الكتابة تُؤخذ كما كتبها المستخدم حرفياً */
  const w=WRITE.exec(raw);
  let textIntent=null;
  if(w){
    const val=w[1].replace(/^[«"“'\s]+|[»"”'\s]+$/g,"").slice(0,120);
    if(!val)return {kind:"ask",code:"text"};
    textIntent={type:"text",value:val};raw=raw.slice(0,w.index).trim();
  }
  const parts=norm(raw).split(/\s*[،,;؛\n]\s*|\s+(?:ثم|وبعدين|وبعدها|بعدين)\s+|\s+و(?=(?:قص|اقص|اقطع|احذف|شيل|امسح|خفف|خفض|وط|نزل|قلل|ارفع|زيد|زود|اكتم|شغل|خل|حط|اضبط|فلتر|اطار)(?:ه|ها|ي|لي)?(?:\s|$))/).filter(Boolean);
  for(const p of parts){
    const r=parsePart(p);
    if(!r)return {kind:"unknown"};
    if(r.ask)return Object.assign({kind:"ask"},r.ask);
    intents.push.apply(intents,r.intents);
  }
  if(textIntent)intents.push(textIntent);
  return intents.length?{kind:"plan",intents}:{kind:"unknown"};
}
root.LaqtaAssist={parse,norm};
})(typeof window!=="undefined"?window:globalThis);
