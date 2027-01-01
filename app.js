(function(){
"use strict";
const $=id=>document.getElementById(id);
const cv=$("cv"), ctx=cv.getContext("2d"), vid=$("vid"), mus=$("mus");
const tiny=document.createElement("canvas"); tiny.width=36; tiny.height=64; const tctx=tiny.getContext("2d");
const pix=document.createElement("canvas"); const pctx=pix.getContext("2d");
const hasCtxFilter = typeof ctx.filter==="string";
const EMOJI_FONT='"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';

/* ---------- language ---------- */
const L={
ar:{brand:"لقطة",tag:"محرر فيديو",export:"تصدير",play:"تشغيل",pause:"إيقاف",close:"إغلاق",lang:"English",
 vol:"مستوى صوت الفيديو",muted:"مكتوم",
 k_add:"دمج فيديو",s_add:"أضف مقاطع",k_clips:"المقاطع",s_clips:"الترتيب",k_edit:"تعديل",s_edit:"قص ومقاس",
 k_sound:"الصوت",s_on:"شغال",s_off:"مكتوم",k_up:"زيادة الصوت",k_down:"خفض الصوت",k_del:"حذف",s_del:"المقطع المحدد",
 k_cover:"تغطية",s_cover:"شعار أو رسمة",k_image:"إضافة صورة",s_image:"شعار أو صورة",k_flags:"أعلام",s_flags:"دول العالم",
 k_colors:"الألوان",s_nofilter:"بدون فلتر",k_text:"كتابة",s_text:"نص",k_deco:"زخرفة",s_deco:"إطار وملصق",k_music:"موسيقى",s_none:"بدون",s_added:"مضافة",
 flagDel:"حذف العلم",flagDelAll:"حذف كل الأعلام",e_noFlag:"لا يوجد علم على الفيديو.",
 flagSize:"حجم العلم",flagHint:"اضغط علماً لإضافته، ثم حرّك الشريط لتكبيره أو تصغيره. اضغط أي علم على الفيديو لاختياره.",it_flag:"علم",
 size:"الحجم",height:"الارتفاع",removeItem:"حذف العنصر",dragHint:"اسحب العنصر على الفيديو لتحريكه، وكبّره أو صغّره بإصبعين أو بالدائرة الذهبية.",
 clipsHint:"المقاطع تُدمج بالترتيب من الأعلى إلى الأسفل. اضغط مقطعاً لاختياره، واستخدم الأسهم لتغيير ترتيبه.",
 noClips:"لا توجد مقاطع بعد. اضغط «دمج فيديو» لإضافة مقاطعك.",oneClip:"مقطع واحد",clipsN:"مقاطع",dur:"المدة",of:"من",
 start:"البداية",end:"النهاية",fitLbl:"المقاس داخل إطار تيك توك",fitCover:"ملء الإطار",fitContain:"إظهار كامل",
 guide:"إظهار مناطق أزرار تيك توك",guideOff:"إخفاء مناطق أزرار تيك توك",
 pickClip:"اختر مقطعاً من «المقاطع» لقصّه.",trimOf:"قص المقطع",trimLen:"المدة بعد القص",
 coverHint:"أضف تغطية ثم اسحبها فوق الشعار أو الرسمة التي تريد إخفاءها.",coverBlur:"تمويه",coverBlack:"أسود",coverWhite:"أبيض",
 pickImg:"اختر صورة أو شعاراً",imgHint:"الصورة تظهر فوق الفيديو. اسحبها لمكانها وغيّر حجمها.",
 txtLbl:"النص على الفيديو",txtPh:"اكتب عنواناً قصيراً",color:"اللون",txtHint:"اسحب النص على الفيديو لتحريكه. لتكبيره أو تصغيره: قرّب أو باعد بين إصبعين على الفيديو، أو اسحب الدائرة الذهبية عند زاويته.",
 frame:"الإطار",stickers:"الملصقات",f_none:"بدون",f_gold:"ذهبي",f_white:"أبيض",f_black:"أسود",f_rose:"وردي",
 pickMusic:"اختر ملف موسيقى",remove:"إزالة",musicVol:"صوت الموسيقى",noMusic:"لم تُضف موسيقى. اختر ملفاً صوتياً من جهازك.",musicIs:"الموسيقى:",
 musicHint:"استخدم موسيقى تملك حق نشرها، فتيك توك قد يكتم المقاطع المحمية.",
 exTitle:"تصدير لتيك توك",quality:"الجودة",q720:"720 × 1280 — أسرع وأخف",q1080:"1080 × 1920 — أعلى جودة",go:"ابدأ التصدير",back:"رجوع",
 running:"جارٍ التصدير",cancel:"إلغاء",done:"الفيديو جاهز",save:"حفظ الفيديو",backEdit:"رجوع للتعديل",
 exNote:"الناتج MP4 بمقاس 9:16 المعتمد في تيك توك. التصدير السريع يعمل تلقائياً إن دعمه متصفحك، وإلا يُسجَّل الفيديو بمدته الفعلية. المدة",
 fastLbl:"تصدير سريع. اترك الصفحة مفتوحة حتى ينتهي.",e_fast:"التصدير السريع غير متاح لهذا الفيديو، سيُكمل بالتسجيل العادي.",
 exNo:"متصفحك لا يدعم تسجيل الفيديو. افتح لقطة في Chrome أو Safari حديث.",
 runLbl:"اترك الصفحة مفتوحة والشاشة مضاءة حتى ينتهي.",sizeIs:"الحجم",mb:"ميغابايت",ready:"جاهز للرفع على تيك توك.",
 webm:"إن لم يقبل تيك توك هذه الصيغة على جوالك، صدّر من Safari أو Chrome حديث لتحصل على MP4.",
 codecWarn:"تنبيه: صُدّر هذا الملف بالتسجيل العادي وبترميز قد لا يقبله تيك توك. إن رُفض عند الرفع، أعد التصدير والإنترنت متصل ليعمل التصدير السريع، أو صدّر من Safari أو من Chrome حديث.",
 pageTitle:"لقطة — محرر فيديو مجاني لتيك توك",
 sample:"مثال توضيحي",sampleTitle:"اكتب عنوانك هنا",
 it_text:"النص",it_emoji:"ملصق",it_img:"صورة",it_cover:"تغطية",
 e_needClip:"أضف مقطعاً أولاً من «دمج فيديو».",e_selClip:"اختر مقطعاً من «المقاطع» أولاً.",e_open:"متصفحك لا يستطيع فتح هذا الملف. جرّب MP4 أو MOV.",
 e_some:"تعذّر فتح بعض الملفات. جرّب MP4 أو MOV.",e_play:"تعذّر التشغيل. اضغط تشغيل مرة أخرى.",e_audio:"متصفحك لا يستطيع تشغيل هذا الملف الصوتي.",
 e_img:"تعذّر فتح الصورة.",e_export:"تعذّر بدء التصدير في هذا المتصفح.",e_hidden:"توقف التصدير لأن الصفحة أُخفيت. أعد المحاولة واترك الصفحة مفتوحة.",
 e_max:"أعلى مستوى للصوت.",saved:"تم الحفظ.",waitSave:"انتظر لحظة ثم اضغط حفظ مرة أخرى.",noHost:"التطبيق هنا لا يحفظ الملفات. افتح لقطة في المتصفح أو على الكمبيوتر.",
 holdSave:"إن لم يبدأ الحفظ، اضغط مطولاً على الفيديو واختر حفظ.",igShare:"مشاركة على إنستغرام",igTip:"حُفظ الفيديو. افتح إنستغرام وارفعه كـ«ريلز».",
 fl_none:"أصلي",fl_vivid:"زاهي",fl_warm:"دافئ",fl_cool:"بارد",fl_cine:"سينمائي",fl_old:"قديم",fl_bw:"أبيض وأسود",
 colorPick:"لون آخر",
 fontLbl:"شكل الخط",styleLbl:"النمط",tsizeLbl:"حجم الكتابة",tsizeFine:"حجم مخصّص",
 presetLbl:"مقترحات جاهزة",ts_bar:"شريط",ts_rainbow:"قوس قزح",
 ts_outline:"حدود",ts_box:"خلفية",ts_shadow:"ظل",ts_glow:"توهّج",ts_plain:"بدون",sz_s:"صغير",sz_m:"وسط",sz_l:"كبير",sz_xl:"كبير جداً",
 assistBtn:"✨ مساعد لقطة",assistTitle:"✨ مساعد لقطة",assistBack:"رجوع للمحرّر",assistAsk:"ماذا تريد أن تعدّل في الفيديو؟",assistSend:"إرسال",assistPh:"مثال: قص أول ٥ ثواني",
 assistNote:"المساعد ينفّذ طلبك على المعاينة أولاً، ولا يُعتمد أي تعديل إلا بعد موافقتك. يفهم حالياً أوامر القص من البداية والنهاية، صوت الفيديو والموسيقى، الفلتر، الإطار، المقاس، والكتابة. كل شيء يتم على جهازك.",
 as_hello:"اكتب كيف تريد تحرير الفيديو. سأنفّذ طلبك كاملاً على المعاينة، ثم تختار: «موافق» أو «غير موافق».",
 as_state:"{0} · المدة {1} · صوت الفيديو {2}",as_sec:"ث",
 assistAsk2:"ما التغييرات المطلوبة؟",rv_title:"معاينة التعديلات — هل توافق؟",rv_ok:"موافق",rv_no:"غير موافق",rv_replay:"إعادة المعاينة",as_done:"نفّذت طلبك على المعاينة. شاهد الفيديو ثم اختر «موافق» أو «غير موافق».",as_approved:"تم اعتماد التعديلات ✓ يمكنك طلب تعديل آخر، أو الضغط على «رجوع للمحرّر» للمتابعة أو التصدير.",as_rejected:"لم تُعتمد التعديلات، وعاد الفيديو كما كان. عدّل طلبك بالتغييرات المطلوبة ثم اضغط «إرسال» لمعاينة جديدة.",as_left:"لم تُعتمد تعديلات المعاينة، فعاد الفيديو كما كان.",
 p_trimStart:"قص أول {0} من المقطع {1}: المدة {2} ← {3}",p_trimEnd:"قص آخر {0} من المقطع {1}: المدة {2} ← {3}",
 p_keep:"إبقاء الجزء من {0} إلى {1} فقط في المقطع {2}: المدة {3} ← {4}",
 p_vol:"صوت الفيديو: {0} ← {1}",p_mute:"كتم صوت الفيديو",p_unmute:"تشغيل صوت الفيديو",p_mvol:"صوت الموسيقى: {0} ← {1}",
 p_filter:"الفلتر: {0} ← {1}",p_frame:"الإطار: {0} ← {1}",p_fit:"المقاس داخل الإطار: {0}",p_text:"الكتابة على الفيديو: «{0}»",p_notext:"حذف الكتابة من الفيديو",
 x_short:"طول المقطع {0} هو {1} فقط، ولا يمكن قص {2} منه.",x_noclip:"لا يوجد مقطع رقم {0}. عدد المقاطع {1}.",x_range:"الجزء من {0} إلى {1} خارج طول المقطع ({2}).",
 x_same:"هذا مطبّق مسبقاً: {0}",x_nomusic:"لا توجد موسيقى مضافة. أضفها أولاً من زر «موسيقى» في المحرّر.",x_notext:"لا توجد كتابة على الفيديو.",
 x_whichclip:"لديك {0} مقاطع. حدّد المقطع في طلبك، مثل: «خلّ من ٣ إلى ١٠ من المقطع ٢».",
 q_trimHowS:"كم ثانية تريد أن أقص من البداية؟",q_trimHowE:"كم ثانية تريد أن أقص من النهاية؟",q_trimSide:"هل تريد قص {0} من البداية أم من النهاية؟",
 q_trimWhat:"ماذا تريد أن أقص بالضبط؟ اكتب المدة والمكان.",q_midCut:"أدوات القص الحالية تقص من البداية والنهاية فقط، ولا تحذف جزءاً من الوسط. هل تريد إبقاء الجزء من {0} إلى {1} فقط؟",
 q_volDown:"إلى أي مستوى تريد خفض الصوت؟",q_volUp:"إلى أي مستوى تريد رفع الصوت؟",q_filter:"أي فلتر تريد؟",q_frame:"أي لون تريد للإطار؟",q_text:"ماذا تريد أن أكتب على الفيديو؟ اكتبه بعد كلمة «اكتب:».",
 q_unknown:"لم أفهم هذا الطلب. جرّب أحد هذه الأوامر:"},
en:{brand:"Laqta",tag:"Video editor",export:"Export",play:"Play",pause:"Pause",close:"Close",lang:"العربية",
 vol:"Video volume",muted:"muted",
 k_add:"Merge video",s_add:"Add clips",k_clips:"Clips",s_clips:"Order",k_edit:"Edit",s_edit:"Trim & fit",
 k_sound:"Sound",s_on:"On",s_off:"Muted",k_up:"Volume up",k_down:"Volume down",k_del:"Delete",s_del:"Selected clip",
 k_cover:"Cover",s_cover:"Logo or mark",k_image:"Add image",s_image:"Logo or photo",k_flags:"Flags",s_flags:"World",
 k_colors:"Colors",s_nofilter:"No filter",k_text:"Text",s_text:"Caption",k_deco:"Decor",s_deco:"Frame & sticker",k_music:"Music",s_none:"None",s_added:"Added",
 flagDel:"Delete flag",flagDelAll:"Delete all flags",e_noFlag:"There is no flag on the video.",
 flagSize:"Flag size",flagHint:"Tap a flag to add it, then move the slider to resize it. Tap any flag on the video to select it.",it_flag:"Flag",
 size:"Size",height:"Height",removeItem:"Remove item",dragHint:"Drag the item on the video to move it. Pinch or drag the gold dot to resize it.",
 clipsHint:"Clips are merged top to bottom. Tap a clip to select it and use the arrows to reorder.",
 noClips:"No clips yet. Tap Merge video to add yours.",oneClip:"1 clip",clipsN:"clips",dur:"Length",of:"of",
 start:"Start",end:"End",fitLbl:"Fit inside the TikTok frame",fitCover:"Fill frame",fitContain:"Show all",
 guide:"Show TikTok button zones",guideOff:"Hide TikTok button zones",
 pickClip:"Select a clip in Clips to trim it.",trimOf:"Trim clip",trimLen:"Length after trim",
 coverHint:"Add a cover, then drag it over the logo or mark you want to hide.",coverBlur:"Blur",coverBlack:"Black",coverWhite:"White",
 pickImg:"Choose an image or logo",imgHint:"The image sits on top of the video. Drag it into place and resize it.",
 txtLbl:"Text on the video",txtPh:"Write a short title",color:"Color",txtHint:"Drag the text on the video to move it. To resize it, pinch with two fingers on the video or drag the gold dot at its corner.",
 frame:"Frame",stickers:"Stickers",f_none:"None",f_gold:"Gold",f_white:"White",f_black:"Black",f_rose:"Pink",
 pickMusic:"Choose a music file",remove:"Remove",musicVol:"Music volume",noMusic:"No music added. Choose an audio file from your device.",musicIs:"Music:",
 musicHint:"Use music you have the right to publish. TikTok may mute protected tracks.",
 exTitle:"Export for TikTok",quality:"Quality",q720:"720 × 1280 — faster, lighter",q1080:"1080 × 1920 — best quality",go:"Start export",back:"Back",
 running:"Exporting",cancel:"Cancel",done:"Your video is ready",save:"Save video",backEdit:"Back to editing",
 exNote:"Output is MP4 in 9:16, the size TikTok uses. Fast export runs automatically when your browser supports it; otherwise the video is recorded in real time. Length",
 fastLbl:"Fast export. Keep this page open until it finishes.",e_fast:"Fast export is not available for this video. Continuing with normal recording.",
 exNo:"Your browser cannot record video. Open Laqta in a recent Chrome or Safari.",
 runLbl:"Keep this page open and the screen on until it finishes.",sizeIs:"Size",mb:"MB",ready:"Ready to upload to TikTok.",
 webm:"If TikTok rejects this format on your phone, export from Safari or a recent Chrome to get MP4.",
 codecWarn:"Note: this file was made by normal recording, in a codec TikTok may not accept. If the upload is rejected, export again while online so fast export can run, or export from Safari or a recent Chrome.",
 pageTitle:"Laqta — free video editor for TikTok",
 sample:"Sample preview",sampleTitle:"Your title here",
 it_text:"Text",it_emoji:"Sticker",it_img:"Image",it_cover:"Cover",
 e_needClip:"Add a clip first with Merge video.",e_selClip:"Select a clip in Clips first.",e_open:"Your browser cannot open this file. Try MP4 or MOV.",
 e_some:"Some files could not be opened. Try MP4 or MOV.",e_play:"Playback failed. Tap Play again.",e_audio:"Your browser cannot play this audio file.",
 e_img:"The image could not be opened.",e_export:"Export could not start in this browser.",e_hidden:"Export stopped because the page was hidden. Try again and keep the page open.",
 e_max:"Volume is at maximum.",saved:"Saved.",waitSave:"Wait a moment, then tap Save again.",noHost:"This app cannot save files. Open Laqta in a browser or on a computer.",
 holdSave:"If saving did not start, press and hold the video and choose Save.",igShare:"Share to Instagram",igTip:"Video saved. Open Instagram and upload it as a Reel.",
 fl_none:"Original",fl_vivid:"Vivid",fl_warm:"Warm",fl_cool:"Cool",fl_cine:"Cinematic",fl_old:"Vintage",fl_bw:"Black & white",
 colorPick:"Other color",
 fontLbl:"Font",styleLbl:"Style",tsizeLbl:"Text size",tsizeFine:"Custom size",
 presetLbl:"Ready-made looks",ts_bar:"Bar",ts_rainbow:"Rainbow",
 ts_outline:"Outline",ts_box:"Box",ts_shadow:"Shadow",ts_glow:"Glow",ts_plain:"Plain",sz_s:"Small",sz_m:"Medium",sz_l:"Large",sz_xl:"Extra large",
 assistBtn:"✨ Assistant",assistTitle:"✨ Laqta Assistant",assistBack:"Back to editor",assistAsk:"What do you want to change in the video?",assistSend:"Send",assistPh:"e.g. قص أول ٥ ثواني",
 assistNote:"The assistant applies your request to the preview first, and nothing is kept until you approve. For now it understands requests written in Arabic: trimming the start or end, video and music volume, filter, frame, fit, and text. Everything stays on your device.",
 as_hello:"Write in Arabic how you want the video edited. I will apply it to the preview, then you choose Approve or Reject.",
 as_state:"{0} · Length {1} · Video volume {2}",as_sec:"s",
 assistAsk2:"What needs to change?",rv_title:"Preview of the changes — do you approve?",rv_ok:"Approve",rv_no:"Reject",rv_replay:"Replay preview",as_done:"Your request is applied to the preview. Watch the video, then choose Approve or Reject.",as_approved:"Changes approved ✓ Ask for another change, or tap Back to editor to continue or export.",as_rejected:"Not approved, so the video is back as it was. Edit your request with the changes you need and tap Send for a new preview.",as_left:"The previewed changes were not approved, so the video is back as it was.",
 p_trimStart:"Trim the first {0} of clip {1}: length {2} → {3}",p_trimEnd:"Trim the last {0} of clip {1}: length {2} → {3}",
 p_keep:"Keep only {0} to {1} of clip {2}: length {3} → {4}",
 p_vol:"Video volume: {0} → {1}",p_mute:"Mute the video sound",p_unmute:"Unmute the video sound",p_mvol:"Music volume: {0} → {1}",
 p_filter:"Filter: {0} → {1}",p_frame:"Frame: {0} → {1}",p_fit:"Fit inside the frame: {0}",p_text:"Text on the video: “{0}”",p_notext:"Remove the text from the video",
 x_short:"Clip {0} is only {1} long, so {2} cannot be trimmed from it.",x_noclip:"There is no clip {0}. You have {1}.",x_range:"{0} to {1} is outside the clip ({2}).",
 x_same:"Already set: {0}",x_nomusic:"No music added. Add it with Music in the editor first.",x_notext:"There is no text on the video.",
 x_whichclip:"You have {0} clips. Name the clip in your request, e.g. «خلّ من ٣ إلى ١٠ من المقطع ٢».",
 q_trimHowS:"How many seconds should I trim from the start?",q_trimHowE:"How many seconds should I trim from the end?",q_trimSide:"Trim {0} from the start or from the end?",
 q_trimWhat:"What should I trim? Give the length and where.",q_midCut:"The trim tools cut from the start and end only, not from the middle. Keep only {0} to {1}?",
 q_volDown:"Lower the volume to what level?",q_volUp:"Raise the volume to what level?",q_filter:"Which filter?",q_frame:"Which frame color?",q_text:"What should I write on the video? Put it after «اكتب:».",
 q_unknown:"I did not understand that. Try one of these:"}
};
let lang="ar"; const t=k=>L[lang][k]!=null?L[lang][k]:k;

const FILTERS=[
  {id:"none", css:"none"},{id:"vivid",css:"saturate(1.45) contrast(1.12)"},{id:"warm",css:"sepia(.28) saturate(1.3) brightness(1.04)"},
  {id:"cool",css:"saturate(1.1) hue-rotate(-12deg) brightness(1.03) contrast(1.05)"},{id:"cine",css:"contrast(1.22) saturate(.82) brightness(.94)"},
  {id:"old",css:"sepia(.65) contrast(.95) brightness(1.05)"},{id:"bw",css:"grayscale(1) contrast(1.15)"}];
const COLORS=["#ffffff","#111111","#9aa0a6","#f7df95","#ffe100","#ff9500","#ff3b30","#ea5a92","#ff8fb8","#af52de","#5e5ce6","#0a84ff","#32ade6","#7fe3d4","#34c759","#0b6e3a","#a2734c","#7a1f2b"];
const isDark=h=>{const n=parseInt(h.slice(1),16);return ((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)<95};
const FONTS=[{id:"Tajawal",w:800,ar:"تجوال"},{id:"Cairo",w:800,ar:"القاهرة"},{id:"Amiri",w:700,ar:"أميري"},{id:"Reem Kufi",w:700,ar:"ريم كوفي"},
  {id:"Lalezar",w:400,ar:"لاليزار"},{id:"Aref Ruqaa",w:700,ar:"رقعة"},{id:"Rakkas",w:400,ar:"ركّاس"},{id:"Lemonada",w:700,ar:"ليمونادة"},
  {id:"Changa",w:700,ar:"تشانغا"},{id:"El Messiri",w:700,ar:"المسيري"}];
const TSTYLES=["outline","box","bar","shadow","glow","rainbow","plain"];
const RAINBOW=["#ff3b30","#ff9500","#ffe100","#34c759","#32ade6","#af52de"];
/* One-tap looks: each sets font + style + color (and size when it matters). */
const PRESETS=[
 {ar:"كلاسيك",en:"Classic",font:"Tajawal",st:"bar",color:"#ffffff"},
 {ar:"عريض",en:"Bold",font:"Lalezar",st:"outline",color:"#ffffff",size:.105},
 {ar:"ملصق",en:"Label",font:"Cairo",st:"box",color:"#ffe100"},
 {ar:"نيون",en:"Neon",font:"Changa",st:"glow",color:"#ea5a92"},
 {ar:"قوس قزح",en:"Rainbow",font:"Lalezar",st:"rainbow",color:"#ffffff",size:.105},
 {ar:"أنيق",en:"Elegant",font:"Amiri",st:"shadow",color:"#f7df95"},
 {ar:"خط يد",en:"Script",font:"Aref Ruqaa",st:"shadow",color:"#ffffff"},
 {ar:"مرح",en:"Playful",font:"Lemonada",st:"box",color:"#ea5a92"},
 {ar:"كوفي",en:"Kufi",font:"Reem Kufi",st:"outline",color:"#7fe3d4"},
 {ar:"ركّاس",en:"Poster",font:"Rakkas",st:"outline",color:"#ff9500",size:.105},
 {ar:"هادئ",en:"Soft",font:"El Messiri",st:"plain",color:"#ffffff"},
 {ar:"ليلي",en:"Night",font:"Cairo",st:"box",color:"#111111"}];
const TSIZES=[["s",.05],["m",.074],["l",.105],["xl",.14]];
const fontOf=()=>FONTS.find(f=>f.id===S.font)||FONTS[0];
const fontSpec=(f,px)=>f.w+" "+px+'px "'+f.id+'",Tajawal,Tahoma,sans-serif';
function loadFont(){try{document.fonts.load(fontSpec(fontOf(),40),S.text||"لقطة Aa").then(()=>{lastDraw=0}).catch(()=>{})}catch(e){}}
const FRAMES={none:null,gold:"#e2b855",white:"#ffffff",black:"#0b0b0b",rose:"#ea5a92"};
const FLAGS="AE SA KW QA BH OM YE IQ JO SY LB PS EG SD LY TN DZ MA MR SO DJ KM TR IR PK IN BD ID MY CN JP KR PH TH VN US CA MX BR AR GB FR DE IT ES PT NL BE CH AT SE NO DK FI IE PL GR RU UA NG ZA KE ET GH SN AU NZ".split(" ");
const STICKERS=["⭐","❤️","🔥","😂","😍","👍","👏","🎉","✨","💯","👑","🌙","☕","🐪","🌴","📍","🎵","✅","🎬","📸"];
const flagChar=c=>String.fromCodePoint(...[...c].map(x=>0x1F1E6+x.charCodeAt(0)-65));

const S={clips:[],sel:-1,cur:-1,playing:false,switching:false,exporting:false,cancelled:false,
  filter:"none",fit:"cover",frame:"none",text:"",tx:.5,ty:.68,tsize:.074,color:"#ffffff",font:"Tajawal",tstyle:"outline",
  fast:false,items:[],pick:null,flagSize:.2,music:null,musicVol:.6,origVol:1,muted:false,token:0,panel:"clips"};
let audio=null, rec=null, chunks=[], outBlob=null, outExt="mp4", outOdd=false, outUrl=null, dl=null, textBox=null;

/* ---------- helpers ---------- */
const fmt=s=>{s=Math.max(0,s||0);const m=Math.floor(s/60),x=Math.floor(s%60);return m+":"+String(x).padStart(2,"0")};
const fmt1=s=>{s=Math.max(0,s||0);const m=Math.floor(s/60),x=(s%60).toFixed(1);return m+":"+(x<10?"0":"")+x};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const once=(el,ev,ms)=>new Promise((res,rej)=>{let tm;const ok=()=>{clean();res()},bad=()=>{clean();rej(new Error(ev))};
  const clean=()=>{el.removeEventListener(ev,ok);el.removeEventListener("error",bad);clearTimeout(tm)};
  el.addEventListener(ev,ok);el.addEventListener("error",bad);if(ms)tm=setTimeout(bad,ms)});
let toastT; function toast(msg){const e=$("toast");e.textContent=msg;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,4200)}
function mk(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
const len=c=>c.out-c.in;
const total=()=>S.clips.reduce((a,c)=>a+len(c),0);
function offsetOf(i){let o=0;for(let k=0;k<i;k++)o+=len(S.clips[k]);return o}
function locate(tt){let o=0;for(let i=0;i<S.clips.length;i++){const l=len(S.clips[i]);if(tt<o+l||i===S.clips.length-1)return{i,local:S.clips[i].in+clamp(tt-o,0,l)};o+=l}return null}
function gT(){if(S.cur<0||!S.clips[S.cur])return 0;const c=S.clips[S.cur];return offsetOf(S.cur)+clamp(vid.currentTime-c.in,0,len(c))}

/* ---------- audio ---------- */
function ensureAudio(){
  if(audio){if(audio.ac.state==="suspended")audio.ac.resume().catch(()=>{});return}
  try{
    const AC=window.AudioContext||window.webkitAudioContext; const ac=new AC();
    const vG=ac.createGain(), mG=ac.createGain(), master=ac.createGain(), dest=ac.createMediaStreamDestination();
    ac.createMediaElementSource(vid).connect(vG); ac.createMediaElementSource(mus).connect(mG);
    vG.connect(master); mG.connect(master); master.connect(ac.destination); master.connect(dest);
    audio={ac,vG,mG,dest}; ac.resume().catch(()=>{});
  }catch(e){audio=null}
  setVolumes();
}
function setVolumes(){
  const v=S.muted?0:S.origVol;
  if(audio){audio.vG.gain.value=v;audio.mG.gain.value=S.musicVol;vid.volume=1;mus.volume=1}
  else{vid.volume=Math.min(1,v);mus.volume=S.musicVol}
  $("volLbl").textContent=t("vol")+": "+Math.round(S.origVol*100)+"%"+(S.muted?" ("+t("muted")+")":"");
}

/* ---------- playback ---------- */
async function loadClip(i,local){
  const my=++S.token, c=S.clips[i];
  if(S.cur!==i||vid.dataset.u!==c.url){vid.src=c.url;vid.dataset.u=c.url;S.cur=i;try{await once(vid,"loadedmetadata",8000)}catch(e){}}
  if(my!==S.token)return false;
  try{vid.currentTime=local}catch(e){}
  return true;
}
function syncMusic(tt){if(!S.music)return;const d=mus.duration;try{mus.currentTime=isFinite(d)&&d>0?tt%d:0}catch(e){}}
async function play(){
  if(!S.clips.length){toast(t("e_needClip"));return}
  if(S.playing)return;
  ensureAudio();
  let tt=gT(); if(S.cur<0||tt>=total()-0.05){tt=0;await loadClip(0,S.clips[0].in)}
  S.playing=true;paintPlay();
  try{await vid.play()}catch(e){S.playing=false;paintPlay();toast(t("e_play"));return}
  if(S.music){syncMusic(tt);mus.play().catch(()=>{})}
}
function pause(){S.playing=false;vid.pause();mus.pause();paintPlay()}
async function seek(tt){const p=locate(tt);if(!p)return;await loadClip(p.i,p.local);syncMusic(tt);if(S.playing)vid.play().catch(()=>{})}
async function advance(){
  if(S.switching)return; S.switching=true;
  if(S.cur<S.clips.length-1){
    const n=S.cur+1;
    if(S.exporting&&rec&&rec.state==="recording"){try{rec.pause()}catch(e){}}
    mus.pause();
    const ok=await loadClip(n,S.clips[n].in);
    if(ok&&S.playing){try{await vid.play()}catch(e){} if(S.music)mus.play().catch(()=>{})}
    if(S.exporting&&rec&&rec.state==="paused"){try{rec.resume()}catch(e){}}
  }else{const was=S.exporting;pause();if(was)finishExport()}
  S.switching=false;
}
function paintPlay(){$("playBtn").textContent=S.playing?t("pause"):t("play")}

/* ---------- drawing ---------- */
function drawFit(c2,src,sw,sh,W,H,mode){const s=mode==="cover"?Math.max(W/sw,H/sh):Math.min(W/sw,H/sh),w=sw*s,h=sh*s;c2.drawImage(src,(W-w)/2,(H-h)/2,w,h)}
function blendFilter(id,W,H){
  ctx.save();
  if(id==="vivid"){ctx.globalCompositeOperation="overlay";ctx.globalAlpha=.4;ctx.drawImage(cv,0,0)}
  else if(id==="warm"){ctx.globalCompositeOperation="soft-light";ctx.fillStyle="rgba(255,150,50,.45)";ctx.fillRect(0,0,W,H)}
  else if(id==="cool"){ctx.globalCompositeOperation="soft-light";ctx.fillStyle="rgba(50,140,255,.45)";ctx.fillRect(0,0,W,H)}
  else if(id==="cine"){ctx.globalCompositeOperation="overlay";ctx.fillStyle="rgba(20,50,70,.38)";ctx.fillRect(0,0,W,H)}
  else if(id==="old"){ctx.globalCompositeOperation="saturation";ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation="soft-light";ctx.fillStyle="rgba(190,130,50,.7)";ctx.fillRect(0,0,W,H)}
  else if(id==="bw"){ctx.globalCompositeOperation="saturation";ctx.fillStyle="#000";ctx.fillRect(0,0,W,H)}
  ctx.restore();
}
function wrap(text,maxW){
  const out=[];text.split("\n").forEach(par=>{let line="";par.split(/\s+/).forEach(w=>{const tt=line?line+" "+w:w;
    if(ctx.measureText(tt).width>maxW&&line){out.push(line);line=w}else line=tt});out.push(line)});
  return out.filter((l,i,a)=>l||i<a.length-1).slice(0,5);
}
function rrect(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fill()}
function drawText(W,H,str,x,y){
  const s=str.trim(); if(!s){return null}
  const size=Math.round(W*S.tsize),st=S.tstyle,dark=isDark(S.color);
  ctx.save(); ctx.font=fontSpec(fontOf(),size); ctx.textAlign="center"; ctx.textBaseline="middle";
  try{ctx.direction=lang==="ar"?"rtl":"ltr"}catch(e){}
  const lines=wrap(s,W*0.8), lh=size*1.35, y0=y*H-(lines.length-1)*lh/2, ws=lines.map(l=>ctx.measureText(l).width), mw=Math.max(0,...ws);
  const each=fn=>lines.forEach((l,i)=>{if(l)fn(l,x*W,y0+i*lh,ws[i])});
  ctx.lineJoin="round"; ctx.fillStyle=S.color;
  if(st==="box"){
    each((l,cx,cy,w)=>rrect(cx-w/2-size*.28,cy-lh/2,w+size*.56,lh,size*.24));
    ctx.fillStyle=dark?"#ffffff":"#111111";
  }else if(st==="bar"){
    ctx.fillStyle=dark?"rgba(255,255,255,.72)":"rgba(0,0,0,.55)"; ctx.fillRect(0,y0-lh/2-size*.12,W,lines.length*lh+size*.24); ctx.fillStyle=S.color;
  }else if(st==="rainbow"){
    ctx.lineWidth=size*0.16; ctx.strokeStyle="rgba(0,0,0,.85)"; each((l,cx,cy)=>ctx.strokeText(l,cx,cy));
    const g=ctx.createLinearGradient(x*W-mw/2,0,x*W+mw/2,0); RAINBOW.forEach((c,i)=>g.addColorStop(i/(RAINBOW.length-1),c)); ctx.fillStyle=g;
  }else if(st==="outline"){
    ctx.lineWidth=size*0.2; ctx.strokeStyle=dark?"rgba(255,255,255,.9)":"rgba(0,0,0,.8)"; each((l,cx,cy)=>ctx.strokeText(l,cx,cy));
  }else if(st==="shadow"){
    ctx.shadowColor=dark?"rgba(255,255,255,.85)":"rgba(0,0,0,.85)"; ctx.shadowBlur=size*.16; ctx.shadowOffsetY=size*.09;
  }else if(st==="glow"){
    ctx.shadowColor=dark?"#ffffff":S.color; ctx.shadowBlur=size*.45; ctx.fillStyle=dark?"#111111":"#ffffff"; each((l,cx,cy)=>ctx.fillText(l,cx,cy));
  }
  each((l,cx,cy)=>ctx.fillText(l,cx,cy));
  ctx.restore();
  return {x:x*W-mw/2-size*.3,y:y0-lh/2,w:mw+size*.6,h:lines.length*lh};
}
function bounds(it,W){
  let w,h; if(it.kind==="emoji"){w=h=it.size*W*1.15}else if(it.kind==="img"){w=it.size*W;h=w*it.ar}else{w=it.size*W;h=it.h*W}
  return {x:it.x*W-w/2,y:it.y*cv.height-h/2,w,h};
}
function drawItem(it,W,H){
  const b=bounds(it,W);
  if(it.kind==="cover"){
    const x=clamp(Math.round(b.x),0,W-2),y=clamp(Math.round(b.y),0,H-2),w=Math.max(2,Math.min(Math.round(b.w),W-x)),h=Math.max(2,Math.min(Math.round(b.h),H-y));
    if(it.style==="blur"){
      pix.width=Math.max(2,Math.round(w/W*14));pix.height=Math.max(2,Math.round(h/W*14));
      pctx.imageSmoothingEnabled=true;pctx.drawImage(cv,x,y,w,h,0,0,pix.width,pix.height);
      ctx.imageSmoothingEnabled=true;ctx.drawImage(pix,0,0,pix.width,pix.height,x,y,w,h);
    }else{ctx.fillStyle=it.style==="white"?"#fff":"#000";ctx.fillRect(x,y,w,h)}
  }else if(it.kind==="img"){ctx.drawImage(it.img,b.x,b.y,b.w,b.h)}
  else{
    const px=Math.max(8,Math.round(it.size*W));
    if(!it._c||it._px!==px){const c=document.createElement("canvas"),d=Math.ceil(px*1.4);c.width=c.height=d;const g=c.getContext("2d");
      g.font=px+"px "+EMOJI_FONT;g.textAlign="center";g.textBaseline="middle";g.fillText(it.ch,d/2,d/2+px*.06);it._c=c;it._px=px}
    ctx.drawImage(it._c,it.x*W-it._c.width/2,it.y*H-it._c.height/2);
  }
}
function drawFrame(W,H){
  const c=FRAMES[S.frame]; if(!c)return; const lw=W*0.035;
  ctx.save();ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.strokeRect(lw/2,lw/2,W-lw,H-lw);
  if(S.frame==="gold"){ctx.strokeStyle="#fff1b8";ctx.lineWidth=lw*.12;ctx.strokeRect(lw*1.35,lw*1.35,W-lw*2.7,H-lw*2.7)}
  ctx.restore();
}
function drawPlaceholder(W,H){
  const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,"#7b4fa8");g.addColorStop(.3,"#c75b5f");g.addColorStop(.52,"#e8703a");g.addColorStop(.75,"#6f6b78");g.addColorStop(1,"#2f86bd");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.strokeStyle="rgba(255,255,255,.14)";ctx.lineWidth=2;for(let r=1;r<=5;r++){ctx.beginPath();ctx.arc(W/2,H*.42,W*.14*r,0,6.283);ctx.stroke()}
  ctx.fillStyle="rgba(255,255,255,.8)";ctx.font="500 "+Math.round(W*.045)+"px Tajawal,Tahoma,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(t("sample"),W/2,H*.42);ctx.restore();
}
function draw(src,vw,vh){
  const W=cv.width,H=cv.height;
  if(!S.clips.length){drawPlaceholder(W,H)}
  else{
    ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);
    if(src&&vw&&vh){
      const f=FILTERS.find(x=>x.id===S.filter)||FILTERS[0];
      if(hasCtxFilter&&f.id!=="none")ctx.filter=f.css;
      if(S.fit==="contain"){
        drawFit(tctx,src,vw,vh,tiny.width,tiny.height,"cover");ctx.imageSmoothingEnabled=true;ctx.drawImage(tiny,0,0,W,H);
        const keep=hasCtxFilter?ctx.filter:"none";if(hasCtxFilter)ctx.filter="none";
        ctx.fillStyle="rgba(0,0,0,.45)";ctx.fillRect(0,0,W,H);if(hasCtxFilter)ctx.filter=keep;
      }
      drawFit(ctx,src,vw,vh,W,H,S.fit);
      if(hasCtxFilter)ctx.filter="none";else blendFilter(f.id,W,H);
      if(f.id==="cine"||f.id==="old"){const r=ctx.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.72);r.addColorStop(0,"rgba(0,0,0,0)");r.addColorStop(1,"rgba(0,0,0,.5)");ctx.fillStyle=r;ctx.fillRect(0,0,W,H)}
    }
  }
  S.items.forEach(it=>{if(it.kind==="cover")drawItem(it,W,H)});
  drawFrame(W,H);
  S.items.forEach(it=>{if(it.kind!=="cover")drawItem(it,W,H)});
  textBox=S.text.trim()?drawText(W,H,S.text,S.tx,S.ty):(!S.clips.length?(drawText(W,H,t("sampleTitle"),.5,.68),null):null);
}
function paintSel(){
  const box=$("selBox"),W=cv.width,H=cv.height;
  const b=S.pick==="text"?textBox:(S.pick?bounds(S.pick,W):null);
  if(!b||S.exporting){box.hidden=true;$("selHandle").hidden=true;return}
  const hd=$("selHandle");hd.hidden=false;hd.style.left=((b.x+b.w)/W*100)+"%";hd.style.top=((b.y+b.h)/H*100)+"%";
  box.hidden=false;box.style.left=(b.x/W*100)+"%";box.style.top=(b.y/H*100)+"%";box.style.width=(b.w/W*100)+"%";box.style.height=(b.h/H*100)+"%";
}
let lastDraw=0,lastTime="";
function tick(now){
  if(S.fast){requestAnimationFrame(tick);return}
  const gap=S.exporting||drag||sizing?0:S.playing?30:120;
  if(now-lastDraw<gap){requestAnimationFrame(tick);return}
  lastDraw=now;
  try{draw(vid.readyState>=2?vid:null,vid.videoWidth,vid.videoHeight);paintSel()}catch(e){}
  if(S.clips.length){
    if(S.playing&&!S.switching&&S.cur>=0){const c=S.clips[S.cur];if(vid.currentTime>=c.out-0.04||vid.ended)advance()}
    const tt=gT(),T=total();
    if(!scrubbing)$("scrub").value=T?Math.round(tt/T*1000):0;
    const lbl=fmt(tt)+" / "+fmt(T);if(lbl!==lastTime){lastTime=lbl;$("timeLbl").textContent=lbl}
    if(S.exporting){$("prog").value=T?Math.min(tt/T,1):0;$("runLbl").textContent=fmt(tt)+" / "+fmt(T)+" — "+t("runLbl")}
  }
  requestAnimationFrame(tick);
}

/* ---------- items on the stage ---------- */
function addItem(it){it.x=.5;it.y=.45;S.items.push(it);select(it)}
const panelOf=p=>p==="text"?"text":p.kind==="cover"?"cover":p.kind==="img"?"image":p.flag?"flags":"deco";
function select(p){S.pick=p;if(p&&S.panel!==panelOf(p)&&!(p==="text"&&!S.text.trim()))openPanel(panelOf(p));renderItemBar();if(p&&p.flag)syncFlag(p.size)}
function syncFlag(v){S.flagSize=v;const r=range("emoji");$("flagSize").value=Math.round((v-r[0])/(r[1]-r[0])*100);$("flagSizeV").textContent=Math.round(v*100)+"%"}
function renderItemBar(){
  const bar=$("itemBar"),p=S.pick; if(!p||(p==="text"&&!S.text.trim())){bar.hidden=true;if(p==="text")S.pick=null;return}
  bar.hidden=false; const kind=p==="text"?"text":p.kind; $("itemName").textContent=t(p.flag?"it_flag":"it_"+kind);
  const r=range(kind),v=p==="text"?S.tsize:p.size; $("itSize").value=Math.round((v-r[0])/(r[1]-r[0])*100);
  $("itHBox").hidden=kind!=="cover"; if(kind==="cover")$("itH").value=Math.round(p.h*100);
}
const range=k=>k==="text"?[.04,.2]:k==="emoji"?[.08,.6]:k==="img"?[.1,1]:[.08,1];
function hit(px,py){
  const W=cv.width; const inb=b=>b&&px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h;
  if(inb(textBox))return "text";
  for(let i=S.items.length-1;i>=0;i--){if(S.items[i].kind!=="cover"&&inb(bounds(S.items[i],W)))return S.items[i]}
  for(let i=S.items.length-1;i>=0;i--){if(S.items[i].kind==="cover"&&inb(bounds(S.items[i],W)))return S.items[i]}
  return null;
}
let drag=null, sizing=false, pinch=null, grip=null;
const pts=new Map();
const sizeOf=p=>p==="text"?S.tsize:p.size;
function setSize(p,v){
  const r=range(p==="text"?"text":p.kind); v=clamp(v,r[0],r[1]);
  if(p==="text"){S.tsize=v;paintTextUI()}else{p.size=v;if(p.flag)syncFlag(v)}
  renderItemBar();
}
const spread=()=>{const a=[...pts.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};
cv.addEventListener("pointerdown",e=>{
  if(S.exporting)return;
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY}); try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(pts.size===2){                       /* two fingers: resize the selected item (or the text) */
    if(!S.pick&&S.text.trim())select("text");
    if(S.pick){drag=null;sizing=true;pinch={p:S.pick,d0:Math.max(10,spread()),s0:sizeOf(S.pick)};e.preventDefault()}
    return;
  }
  const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*cv.width,py=(e.clientY-r.top)/r.height*cv.height,h=hit(px,py);
  if(!h){select(null);if(!S.clips.length)$("fileIn").click();return}
  select(h); const ox=h==="text"?S.tx:h.x, oy=h==="text"?S.ty:h.y;
  drag={h,dx:px/cv.width-ox,dy:py/cv.height-oy};
  e.preventDefault();
});
cv.addEventListener("pointermove",e=>{
  if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&pts.size>=2){setSize(pinch.p,pinch.s0*spread()/pinch.d0);return}
  if(!drag)return; const r=cv.getBoundingClientRect();
  const x=clamp((e.clientX-r.left)/r.width-drag.dx,0,1),y=clamp((e.clientY-r.top)/r.height-drag.dy,0,1);
  if(drag.h==="text"){S.tx=x;S.ty=y}else{drag.h.x=x;drag.h.y=y}
});
["pointerup","pointercancel"].forEach(ev=>cv.addEventListener(ev,e=>{pts.delete(e.pointerId);if(pts.size<2){pinch=null;sizing=!!grip}drag=null}));
cv.addEventListener("wheel",e=>{if(!S.pick||S.exporting)return;e.preventDefault();setSize(S.pick,sizeOf(S.pick)*(e.deltaY<0?1.07:1/1.07))},{passive:false});
/* gold dot at the corner of the selection: drag away from the center to enlarge, toward it to shrink */
(function(){const hd=$("selHandle");
  hd.addEventListener("pointerdown",e=>{const p=S.pick;if(!p||S.exporting)return;const b=$("selBox").getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;
    grip={p,cx,cy,d0:Math.max(8,Math.hypot(e.clientX-cx,e.clientY-cy)),s0:sizeOf(p)};sizing=true;try{hd.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
  hd.addEventListener("pointermove",e=>{if(grip)setSize(grip.p,grip.s0*Math.hypot(e.clientX-grip.cx,e.clientY-grip.cy)/grip.d0)});
  ["pointerup","pointercancel"].forEach(ev=>hd.addEventListener(ev,()=>{grip=null;sizing=!!pinch}));
})();
$("itSize").addEventListener("input",e=>{const p=S.pick;if(!p)return;const k=p==="text"?"text":p.kind,r=range(k),v=r[0]+(r[1]-r[0])*e.target.value/100;if(p==="text"){S.tsize=v;paintTextUI()}else p.size=v;if(p.flag)syncFlag(v)});
$("flagSize").addEventListener("input",e=>{const r=range("emoji"),v=r[0]+(r[1]-r[0])*e.target.value/100;syncFlag(v);
  let p=S.pick&&S.pick.flag?S.pick:null;if(!p){for(let i=S.items.length-1;i>=0;i--){if(S.items[i].flag){p=S.items[i];break}}if(p)select(p)}
  if(p){p.size=v;renderItemBar()}});
$("flagDel").onclick=()=>{let p=S.pick&&S.pick.flag?S.pick:null;if(!p){for(let i=S.items.length-1;i>=0;i--){if(S.items[i].flag){p=S.items[i];break}}}
  if(!p){toast(t("e_noFlag"));return}S.items=S.items.filter(x=>x!==p);
  let n=null;for(let i=S.items.length-1;i>=0;i--){if(S.items[i].flag){n=S.items[i];break}}select(n)};
$("flagDelAll").onclick=()=>{if(!S.items.some(x=>x.flag)){toast(t("e_noFlag"));return}S.items=S.items.filter(x=>!x.flag);if(S.pick&&S.pick.flag)select(null)};
$("itH").addEventListener("input",e=>{if(S.pick&&S.pick.kind==="cover")S.pick.h=e.target.value/100});
$("itDel").onclick=()=>{const p=S.pick;if(!p)return;if(p==="text"){S.text="";$("txt").value=""}else{S.items=S.items.filter(x=>x!==p);if(p.url)URL.revokeObjectURL(p.url)}select(null);renderRails()};

/* ---------- clips ---------- */
async function probe(file){
  const url=URL.createObjectURL(file),v=document.createElement("video");
  v.muted=true;v.playsInline=true;v.preload="auto";v.src=url;
  try{await once(v,"loadedmetadata",10000)}catch(e){URL.revokeObjectURL(url);throw e}
  if(!isFinite(v.duration)){try{v.currentTime=1e7;await once(v,"durationchange",3000)}catch(e){}}
  const d=isFinite(v.duration)?v.duration:0;
  if(!d||!v.videoWidth){URL.revokeObjectURL(url);throw new Error("novideo")}
  let thumb="";
  try{v.currentTime=Math.min(0.3,d/2);await once(v,"seeked",1800);
    const c=document.createElement("canvas");c.width=76;c.height=116;drawFit(c.getContext("2d"),v,v.videoWidth,v.videoHeight,76,116,"cover");thumb=c.toDataURL("image/jpeg",.7)}catch(e){}
  v.removeAttribute("src");v.load();
  return {name:file.name,file,url,dur:d,in:0,out:d,thumb};
}
async function addFiles(files){
  const list=[...files];if(!list.length)return;let bad=0;
  for(const f of list){try{S.clips.push(await probe(f))}catch(e){bad++}}
  if(bad)toast(bad===list.length?t("e_open"):t("e_some"));
  if(S.sel<0&&S.clips.length)S.sel=0;
  await reset(); openPanel("clips");
}
async function reset(){
  pause();S.cur=-1;
  if(S.sel>=S.clips.length)S.sel=S.clips.length-1;
  const has=S.clips.length>0; $("scrub").disabled=!has;
  if(has)await loadClip(0,S.clips[0].in);else{vid.removeAttribute("src");vid.load();$("timeLbl").textContent="0:00 / 0:00"}
  renderClips();renderTrim();
}
function renderClips(){
  const ul=$("clipList");ul.textContent="";
  S.clips.forEach((c,i)=>{
    const li=mk("li","clip"+(i===S.sel?" sel":""));
    const pick=mk("button","pick");pick.type="button";
    const th=mk("span","th",c.thumb?"":String(i+1));if(c.thumb)th.style.backgroundImage='url("'+c.thumb+'")';
    const meta=mk("span","meta");meta.append(mk("span","nm",(i+1)+". "+c.name),mk("span","du",fmt1(len(c))+(len(c)<c.dur-0.05?" "+t("of")+" "+fmt1(c.dur):"")));
    pick.append(th,meta);pick.onclick=()=>{S.sel=i;renderClips();renderTrim();if(!S.playing)seek(offsetOf(i))};
    const up=mk("button","ico","↑"),dn=mk("button","ico","↓");up.type=dn.type="button";
    up.setAttribute("aria-label","up");dn.setAttribute("aria-label","down");
    up.disabled=i===0;dn.disabled=i===S.clips.length-1;up.onclick=()=>move(i,-1);dn.onclick=()=>move(i,1);
    li.append(pick,up,dn);ul.append(li);
  });
  const n=S.clips.length;
  $("totalLbl").textContent=n?(n===1?t("oneClip"):n+" "+t("clipsN"))+" · "+t("dur")+" "+fmt(total()):t("noClips");
}
function move(i,d){const j=i+d;if(j<0||j>=S.clips.length)return;const a=S.clips;[a[i],a[j]]=[a[j],a[i]];if(S.sel===i)S.sel=j;else if(S.sel===j)S.sel=i;reset()}
function delClip(){
  if(!S.clips.length){toast(t("e_needClip"));return}
  if(S.sel<0){toast(t("e_selClip"));return}
  URL.revokeObjectURL(S.clips[S.sel].url);S.clips.splice(S.sel,1);
  if(S.sel>=S.clips.length)S.sel=S.clips.length-1;reset();
}
function renderTrim(){
  const c=S.clips[S.sel],box=$("trimBox");
  if(!c){box.hidden=true;$("trimTitle").textContent=t("pickClip");return}
  box.hidden=false;$("trimTitle").textContent=t("trimOf")+" "+(S.sel+1);
  const a=$("trimIn"),b=$("trimOut");a.max=b.max=c.dur.toFixed(2);a.value=c.in;b.value=c.out;
  $("trimInV").textContent=fmt1(c.in);$("trimOutV").textContent=fmt1(c.out);
  $("trimLen").textContent=t("trimLen")+": "+fmt1(len(c))+" / "+fmt1(c.dur);
}
function onTrim(which){
  const c=S.clips[S.sel];if(!c)return;pause();
  const gap=Math.min(0.3,c.dur);let a=parseFloat($("trimIn").value),b=parseFloat($("trimOut").value);
  if(which==="in"){a=Math.min(a,c.dur-gap);if(b<a+gap)b=a+gap}else{b=Math.max(b,gap);if(a>b-gap)a=b-gap}
  c.in=Math.max(0,a);c.out=Math.min(c.dur,b);
  loadClip(S.sel,which==="in"?c.in:Math.max(c.in,c.out-0.05));renderTrim();renderClips();
}

/* ---------- rails ---------- */
const IC={
 add:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
 clips:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M9 6v12M15 6v12"/>',
 edit:'<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5 20 17M8 15.5 20 7"/>',
 sound:'<path d="M4 10v4h3l5 4V6l-5 4z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
 up:'<path d="M3 10v4h3l5 4V6l-5 4z"/><path d="M15 12h6M18 9v6"/>',
 down:'<path d="M3 10v4h3l5 4V6l-5 4z"/><path d="M15 12h6"/>',
 del:'<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
 cover:'<path d="M4 15 13 5l7 6-7 8H8z"/><path d="M8 19h12"/>',
 image:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 4 3 3-2 4 3"/>',
 flags:'<path d="M6 21V4M6 5h11l-3 4 3 4H6"/>',
 colors:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/>',
 text:'<path d="M6 5h12M12 5v14M9 19h6"/>',
 deco:'<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',
 music:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'};
const PANELS=["clips","edit","cover","image","flags","colors","text","deco","music"];
const RAIL_A=[
 {id:"add",sub:()=>t("s_add"),act:()=>$("fileIn").click()},
 {id:"clips",sub:()=>t("s_clips")},{id:"edit",sub:()=>t("s_edit")},
 {id:"sound",sub:()=>S.muted?t("s_off"):t("s_on"),act:()=>{S.muted=!S.muted;setVolumes();renderRails()}},
 {id:"up",sub:()=>"+10%",act:()=>vol(.1)},{id:"down",sub:()=>"-10%",act:()=>vol(-.1)},
 {id:"del",sub:()=>t("s_del"),act:delClip}];
const RAIL_B=[
 {id:"cover",sub:()=>t("s_cover")},{id:"image",sub:()=>t("s_image")},{id:"flags",sub:()=>t("s_flags")},
 {id:"colors",sub:()=>S.filter==="none"?t("s_nofilter"):t("fl_"+S.filter)},{id:"text",sub:()=>t("s_text")},
 {id:"deco",sub:()=>t("s_deco")},{id:"music",sub:()=>S.music?t("s_added"):t("s_none")}];
function vol(d){
  ensureAudio(); const max=audio?2:1, v=Math.round((S.origVol+d)*10)/10;
  if(v>max){toast(t("e_max"));return}
  S.origVol=clamp(v,0,max); if(d>0)S.muted=false; setVolumes(); renderRails();
}
function renderRails(){
  [[$("railA"),RAIL_A],[$("railB"),RAIL_B]].forEach(([el,defs])=>{
    el.textContent="";
    defs.forEach(d=>{
      const b=mk("button","key gold");b.type="button";b.dataset.k=d.id;
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");svg.innerHTML=IC[d.id];
      b.append(svg,mk("b",null,t("k_"+d.id)),mk("small",null,d.sub()));
      if(PANELS.indexOf(d.id)>=0){b.setAttribute("aria-pressed",S.panel===d.id);b.onclick=()=>railOpen(d.id)}
      else b.onclick=d.act;
      el.append(b);
    });
  });
}
/* A rail key was pressed. The panel sits under the video, so on a short screen it can open out of sight:
   bring it into view, and for "add image" go straight to the file picker when there is no image yet. */
function railOpen(id){
  if(S.panel===id){openPanel(null);return}
  openPanel(id);
  if(id==="image"&&!S.items.some(i=>i.kind==="img")){$("imgIn").click();return}
  const r=$("panel").getBoundingClientRect();
  if(r.bottom>innerHeight||r.top<0)$("panel").scrollIntoView({block:r.height>innerHeight?"start":"end",behavior:"smooth"});
}
function openPanel(id){
  S.panel=id; $("panel").hidden=!id;
  if(id){$("pTitle").textContent=t("k_"+id);document.querySelectorAll("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==id)}
  renderRails();
}

/* ---------- export ---------- */
function pickMime(){
  if(!window.MediaRecorder||!cv.captureStream)return null;
  /* H.264 + AAC first (what TikTok expects), then H.264 with Opus audio, then whatever MP4 the browser makes, then WebM. */
  const c=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4;codecs=avc1.4D401E,mp4a.40.2","video/mp4;codecs=avc1.640028,mp4a.40.2","video/mp4;codecs=avc1,mp4a.40.2","video/mp4;codecs=avc1,mp4a",
    "video/mp4;codecs=avc1,opus","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];
  for(const m of c){try{if(MediaRecorder.isTypeSupported(m))return m}catch(e){}}
  return "";
}
/* true when a recorded MP4 is not the H.264 + AAC file TikTok expects */
function oddMp4(m){
  m=(m||"").toLowerCase(); if(m.indexOf("mp4")<0)return false;
  if(/avc1|h264/.test(m))return !/mp4a|aac/.test(m);
  if(/vp0?9|vp8|av01|opus/.test(m))return true;
  try{return MediaRecorder.isTypeSupported("video/mp4;codecs=vp9")}catch(e){return false}   /* plain MP4: Chrome records VP9, Safari H.264 */
}
function showCard(id){["setCard","runCard","doneCard"].forEach(k=>$(k).hidden=k!==id);$("sheet").hidden=false}
function openExport(){
  if(!S.clips.length){toast(t("e_needClip"));return}
  pause();select(null);const m=pickMime(),no=m===null&&!window.VideoEncoder;$("goBtn").disabled=no;
  $("setNote").textContent=no?t("exNo"):t("exNote")+" "+fmt(total())+".";
  showCard("setCard");
}
async function startExport(){
  const mime=pickMime();if(mime===null&&!window.VideoEncoder)return;
  ensureAudio();
  const h=$("res").value==="1080";cv.width=h?1080:720;cv.height=h?1920:1280;
  try{await document.fonts.load("800 40px Tajawal");if(S.text.trim())await document.fonts.load(fontSpec(fontOf(),40),S.text)}catch(e){}
  S.cancelled=false;
  if(window.VideoEncoder){
    showCard("runCard");$("prog").value=0;$("runLbl").textContent=t("fastLbl");
    S.fast=true;S.exporting=true;$("selBox").hidden=true;
    try{const blob=await fastExport(h);S.fast=false;S.exporting=false;if(S.cancelled){previewSize();return}outExt="mp4";outOdd=false;finishBlob(blob);return}
    catch(e){S.fast=false;S.exporting=false;if(S.cancelled){previewSize();return}try{console.warn("[laqta] fast export failed",e)}catch(_){}
      if(mime===null){toast(t("e_export"));$("sheet").hidden=true;previewSize();return}
      toast(t("e_fast"))}
  }
  let stream;
  try{
    stream=cv.captureStream(30);
    if(audio){const tr=audio.dest.stream.getAudioTracks()[0];if(tr)stream.addTrack(tr)}
    const opt={videoBitsPerSecond:h?9000000:5000000,audioBitsPerSecond:160000};if(mime)opt.mimeType=mime;
    rec=new MediaRecorder(stream,opt);
  }catch(e){toast(t("e_export"));$("sheet").hidden=true;previewSize();return}
  outExt=(rec.mimeType||mime||"").indexOf("mp4")>=0?"mp4":"webm";
  outOdd=outExt==="mp4"&&oddMp4(/codecs/.test(rec.mimeType||"")?rec.mimeType:mime);
  chunks=[];S.cancelled=false;
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  rec.onstop=()=>{
    stream.getVideoTracks().forEach(x=>x.stop());
    if(S.cancelled)return;
    finishBlob(new Blob(chunks,{type:outExt==="mp4"?"video/mp4":"video/webm"}));
  };
  showCard("runCard");$("prog").value=0;
  await loadClip(0,S.clips[0].in);
  await new Promise(r=>setTimeout(r,250));
  S.exporting=true;S.playing=true;paintPlay();
  try{rec.start(1000);await vid.play();if(S.music){syncMusic(0);mus.play().catch(()=>{})}}
  catch(e){cancelExport();toast(t("e_play"))}
}
function previewSize(){cv.width=405;cv.height=720;lastDraw=0}
function finishBlob(blob){
  previewSize();
  outBlob=blob;if(outUrl)URL.revokeObjectURL(outUrl);outUrl=URL.createObjectURL(outBlob);$("result").src=outUrl;
  $("doneNote").textContent=t("sizeIs")+" "+(outBlob.size/1048576).toFixed(1)+" "+t("mb")+" · "+outExt.toUpperCase()+". "+(outExt==="webm"?t("webm"):outOdd?t("codecWarn"):t("ready"));
  showCard("doneCard");
}
/* Fast path: decode the source files directly, draw each frame, encode H.264 + AAC into MP4.
   Not tied to playback speed. Any failure falls back to the real-time recorder above. */
const MB_URL="https://cdn.jsdelivr.net/npm/mediabunny@1.61.3/dist/bundles/mediabunny.min.mjs";
async function mixAudio(MB){
  const vg=S.muted?0:S.origVol,T=total(),SR=48000;
  const clipAudio=vg>0&&S.clips.some(c=>c._at),music=S.music&&S.music.file&&S.musicVol>0;
  if(!clipAudio&&!music)return null;
  const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  const oc=new OAC(2,Math.max(1,Math.ceil(T*SR)),SR);
  if(clipAudio)for(let i=0;i<S.clips.length;i++){
    const c=S.clips[i],at=c._at;if(!at)continue;
    if(!(await at.canDecode()))throw new Error("audio track cannot be decoded");
    const ref=c._first+c.in;let buf=null,chans=null,sr=0,L=0;
    for await(const wb of new MB.AudioBufferSink(at).buffers(ref,c._first+c.out)){
      if(S.cancelled)throw new Error("cancelled");
      const ab=wb.buffer;
      if(!buf){sr=ab.sampleRate;L=Math.max(1,Math.ceil(len(c)*sr));buf=oc.createBuffer(Math.min(2,ab.numberOfChannels),L,sr);chans=[];for(let k=0;k<buf.numberOfChannels;k++)chans.push(new Float32Array(L))}
      let pos=Math.round((wb.timestamp-ref)*sr),from=0;if(pos<0){from=-pos;pos=0}
      const cnt=Math.min(ab.length-from,L-pos);if(cnt<=0)continue;
      for(let k=0;k<chans.length;k++)chans[k].set(ab.getChannelData(Math.min(k,ab.numberOfChannels-1)).subarray(from,from+cnt),pos);
    }
    if(!buf)continue;
    chans.forEach((d,k)=>buf.copyToChannel(d,k));
    const n=oc.createBufferSource(),g=oc.createGain();n.buffer=buf;g.gain.value=vg;n.connect(g);g.connect(oc.destination);n.start(offsetOf(i));
  }
  if(music){
    const mb=await oc.decodeAudioData(await S.music.file.arrayBuffer());
    const n=oc.createBufferSource(),g=oc.createGain();n.buffer=mb;n.loop=true;g.gain.value=S.musicVol;n.connect(g);g.connect(oc.destination);n.start(0);
  }
  return await oc.startRendering();
}
async function fastExport(hi){
  const MB=await import(MB_URL);
  const W=cv.width,H=cv.height,fps=30,br=hi?9e6:5e6,T=total();
  if(!(await MB.canEncodeVideo("avc",{width:W,height:H,bitrate:br})))throw new Error("H.264 encoding unavailable");
  const inputs=[];let output=null,ok=false;
  try{
    for(const c of S.clips){
      const input=new MB.Input({formats:MB.ALL_FORMATS,source:new MB.BlobSource(c.file)});inputs.push(input);
      const vt=await input.getPrimaryVideoTrack();
      if(!vt||!(await vt.canDecode()))throw new Error("video track cannot be decoded");
      c._vt=vt;c._at=await input.getPrimaryAudioTrack();c._first=await vt.getFirstTimestamp();
    }
    const mix=await mixAudio(MB);
    if(mix&&!(await MB.canEncodeAudio("aac")))throw new Error("AAC encoding unavailable");
    output=new MB.Output({format:new MB.Mp4OutputFormat(),target:new MB.BufferTarget()});
    const vs=new MB.CanvasSource(cv,{codec:"avc",bitrate:br});
    output.addVideoTrack(vs,{frameRate:fps});
    let as=null;if(mix){as=new MB.AudioBufferSource({codec:"aac",bitrate:160000});output.addAudioTrack(as)}
    await output.start();
    let n=0,aPos=0;
    const pushAudio=async upTo=>{
      if(!as)return;const sr=mix.sampleRate,end=Math.min(mix.length,Math.round(upTo*sr));if(end<=aPos)return;
      const b=new AudioBuffer({length:end-aPos,numberOfChannels:mix.numberOfChannels,sampleRate:sr});
      for(let k=0;k<mix.numberOfChannels;k++)b.copyToChannel(mix.getChannelData(k).subarray(aPos,end),k);
      aPos=end;await as.add(b);
    };
    const emit=async(canvas,until)=>{
      while(n/fps<until-1e-6){
        if(S.cancelled)throw new Error("cancelled");
        draw(canvas,canvas.width,canvas.height);await vs.add(n/fps,1/fps);n++;
        if(n%fps===0){await pushAudio(n/fps);const done=Math.min(n/fps/T,1);$("prog").value=done;
          $("runLbl").textContent=Math.round(done*100)+"% — "+t("fastLbl");await new Promise(r=>setTimeout(r,0))}
      }
    };
    for(let i=0;i<S.clips.length;i++){
      const c=S.clips[i],off=offsetOf(i),cend=off+len(c),opt={poolSize:2};
      const dw=c._vt.displayWidth,dh=c._vt.displayHeight;
      if(dw&&dh){const k=Math.max(W/dw,H/dh);if(k<1){opt.width=Math.max(2,Math.round(dw*k));opt.height=Math.max(2,Math.round(dh*k));opt.fit="fill"}}
      const sink=new MB.CanvasSink(c._vt,opt);let last=null;
      for await(const wc of sink.canvases(c._first+c.in,c._first+c.out)){
        last=wc.canvas;await emit(wc.canvas,Math.min(off+(wc.timestamp+wc.duration-c._first-c.in),cend));
      }
      if(!last)throw new Error("no frames decoded");
      await emit(last,cend);
    }
    await pushAudio(T+1);
    try{vs.close();if(as)as.close()}catch(e){}
    await output.finalize();ok=true;
    return new Blob([output.target.buffer],{type:"video/mp4"});
  }finally{
    if(!ok&&output){try{await output.cancel()}catch(e){}}
    S.clips.forEach(c=>{delete c._vt;delete c._at;delete c._first});
    inputs.forEach(x=>{try{if(x.dispose)x.dispose()}catch(e){}});
  }
}
function finishExport(){S.exporting=false;setTimeout(()=>{try{if(rec&&rec.state!=="inactive")rec.stop()}catch(e){}},200)}
function cancelExport(){S.cancelled=true;S.exporting=false;pause();try{if(rec&&rec.state!=="inactive")rec.stop()}catch(e){} $("sheet").hidden=true;if(!S.fast)previewSize()}
async function save(ig){
  ig=ig===true;if(!outBlob)return;const name=(ig?"laqta-reel.":"laqta-tiktok.")+outExt;
  if(navigator.canShare&&/iPhone|iPad|Android/i.test(navigator.userAgent)){
    try{const f=new File([outBlob],name,{type:outBlob.type});if(navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==="AbortError")return}
  }
  try{const a=document.createElement("a");a.href=outUrl;a.download=name;document.body.append(a);a.click();a.remove()}catch(e){}
  toast(t(ig?"igTip":"holdSave"));
}

/* ---------- assistant (مساعد لقطة) ----------
   Text request -> LaqtaAssist.parse() -> intents -> shown as a proposal -> applied with the same
   state and helpers the editor buttons use (clip in/out, origVol, filter, frame, fit, text). */
const tf=(k,...a)=>t(k).replace(/\{(\d)\}/g,(m,i)=>a[i]);
const asSec=s=>s>=60?fmt1(s):(Math.round(s*10)/10)+" "+t("as_sec");
const pct=v=>Math.round(v*100)+"%";
const AS_EX=["قص أول ٥ ثواني","خفّف صوت الفيديو للنصف","قص آخر ٣ ثواني","فلتر أبيض وأسود","اكتب: عنوان الفيديو"];
let asDraft=null;
function asClip(it,def){
  const n=S.clips.length; let i=it.clip==null?def:it.clip===-1?n-1:it.clip-1;
  if(i<0||i>=n)return {err:tf("x_noclip",it.clip,n)};
  return {i,c:S.clips[i]};
}
function asLevel(cur,it,max){
  const v=it.op==="set"?it.value:it.op==="mul"?cur*it.value:cur+it.value;
  return clamp(Math.round(v*100)/100,0,max);
}
/* Checks one intent against the current state. Returns {ok,line,run} or {ok:false,msg}. */
function asPlan(it){
  const no=msg=>({ok:false,msg});
  if(it.type==="trimStart"||it.type==="trimEnd"){
    const r=asClip(it,it.type==="trimStart"?0:S.clips.length-1); if(r.err)return no(r.err);
    const c=r.c,gap=Math.min(.3,c.dur),L=len(c);
    if(L-it.sec<gap)return no(tf("x_short",r.i+1,fmt1(L),asSec(it.sec)));
    const start=it.type==="trimStart";
    return {ok:true,trim:true,line:tf(start?"p_trimStart":"p_trimEnd",asSec(it.sec),r.i+1,fmt1(L),fmt1(L-it.sec)),
      run:()=>{if(start)c.in=Math.min(c.dur,c.in+it.sec);else c.out=Math.max(0,c.out-it.sec);S.sel=r.i}};
  }
  if(it.type==="keepRange"){
    if(it.clip==null&&S.clips.length>1)return no(tf("x_whichclip",S.clips.length));
    const r=asClip(it,0); if(r.err)return no(r.err);
    const c=r.c,gap=Math.min(.3,c.dur),L=len(c);
    const from=it.fromEnd!=null?L-it.fromEnd:it.from, to=it.fromEnd!=null?L:it.to;
    if(from<0||to>L+.05||to-from<gap)return no(tf("x_range",fmt1(Math.max(0,from)),fmt1(to),fmt1(L)));
    const a=c.in+from,b=Math.min(c.out,c.in+to);
    if(a===c.in&&b===c.out)return no(tf("x_same",fmt1(L)));
    return {ok:true,trim:true,line:tf("p_keep",fmt1(from),fmt1(Math.min(to,L)),r.i+1,fmt1(L),fmt1(b-a)),run:()=>{c.in=a;c.out=b;S.sel=r.i}};
  }
  if(it.type==="volume"){
    const v=asLevel(S.origVol,it,audio?2:1),line=tf("p_vol",pct(S.origVol),pct(v));
    if(v===S.origVol&&!S.muted)return no(tf("x_same",pct(v)));
    return {ok:true,line,run:()=>{S.origVol=v;if(v>0)S.muted=false;setVolumes();renderRails()}};
  }
  if(it.type==="mute"){
    if(S.muted===it.on)return no(tf("x_same",t(it.on?"s_off":"s_on")));
    return {ok:true,line:t(it.on?"p_mute":"p_unmute"),run:()=>{S.muted=it.on;setVolumes();renderRails()}};
  }
  if(it.type==="musicVolume"){
    if(!S.music)return no(t("x_nomusic"));
    const v=asLevel(S.musicVol,it,1); if(v===S.musicVol)return no(tf("x_same",pct(v)));
    return {ok:true,line:tf("p_mvol",pct(S.musicVol),pct(v)),run:()=>{S.musicVol=v;asSyncMusicVol();setVolumes()}};
  }
  if(it.type==="filter"){
    if(!FILTERS.some(f=>f.id===it.id))return no(t("q_unknown"));
    if(S.filter===it.id)return no(tf("x_same",t("fl_"+it.id)));
    return {ok:true,line:tf("p_filter",t("fl_"+S.filter),t("fl_"+it.id)),run:()=>{S.filter=it.id;buildFilters();renderRails()}};
  }
  if(it.type==="frame"){
    if(!(it.id in FRAMES))return no(t("q_unknown"));
    if(S.frame===it.id)return no(tf("x_same",t("f_"+it.id)));
    return {ok:true,line:tf("p_frame",t("f_"+S.frame),t("f_"+it.id)),run:()=>{S.frame=it.id;buildFrames()}};
  }
  if(it.type==="fit"){
    const name=t(it.mode==="cover"?"fitCover":"fitContain");
    if(S.fit===it.mode)return no(tf("x_same",name));
    return {ok:true,line:tf("p_fit",name),run:()=>setFit(it.mode)};
  }
  if(it.type==="text"){
    const v=String(it.value||"").slice(0,120); if(!v.trim())return no(t("q_text"));
    return {ok:true,line:tf("p_text",v),run:()=>{S.text=v;$("txt").value=v;loadFont()}};
  }
  if(it.type==="removeText"){
    if(!S.text.trim())return no(t("x_notext"));
    return {ok:true,line:t("p_notext"),run:()=>{S.text="";$("txt").value="";if(S.pick==="text")S.pick=null;renderItemBar()}};
  }
  return no(t("q_unknown"));
}
function asSyncMusicVol(){const v=Math.round(S.musicVol*100);$("musicVol").value=v;$("musicVolV").textContent=v+"%"}
function asSnap(){return {clips:S.clips.map(c=>[c,c.in,c.out]),sel:S.sel,origVol:S.origVol,muted:S.muted,musicVol:S.musicVol,filter:S.filter,fit:S.fit,frame:S.frame,text:S.text}}
async function asRestore(s){
  s.clips.forEach(x=>{x[0].in=x[1];x[0].out=x[2]});
  S.sel=s.sel;S.origVol=s.origVol;S.muted=s.muted;S.musicVol=s.musicVol;S.filter=s.filter;S.frame=s.frame;S.text=s.text;$("txt").value=s.text;
  setFit(s.fit);asSyncMusicVol();setVolumes();buildFilters();buildFrames();renderRails();await reset();asState();
}
function asQuestion(r){
  const c=r.clip!=null&&r.clip>0?" من المقطع "+r.clip:"";
  if(r.code==="trimHow")return {msg:t(r.start?"q_trimHowS":"q_trimHowE"),sug:r.start?["قص أول ٣ ثواني"+c,"قص أول ٥ ثواني"+c,"قص أول ١٠ ثواني"+c]:["قص آخر ٣ ثواني"+c,"قص آخر ٥ ثواني"+c,"قص آخر ١٠ ثواني"+c]};
  if(r.code==="trimSide")return {msg:tf("q_trimSide",asSec(r.sec)),sug:["قص أول "+r.sec+" ثواني"+c,"قص آخر "+r.sec+" ثواني"+c]};
  if(r.code==="trimWhat")return {msg:t("q_trimWhat"),sug:["قص أول ٥ ثواني","قص آخر ٥ ثواني"]};
  if(r.code==="midCut")return {msg:tf("q_midCut",fmt1(r.from),fmt1(r.to)),sug:["خلّ من "+r.from+" إلى "+r.to+c]};
  if(r.code==="vol"){const w=r.music?"صوت الموسيقى":"صوت الفيديو";
    return r.dir==="up"?{msg:t("q_volUp"),sug:["ارفع "+w+" إلى 150%","ارفع "+w+" للضعف"]}:{msg:t("q_volDown"),sug:["خفّف "+w+" للنصف","خفّف "+w+" للربع","اكتم "+w]}}
  if(r.code==="filter")return {msg:t("q_filter"),sug:["فلتر زاهي","فلتر دافئ","فلتر بارد","فلتر سينمائي","فلتر قديم","فلتر أبيض وأسود"]};
  if(r.code==="frame")return {msg:t("q_frame"),sug:["إطار ذهبي","إطار أبيض","إطار أسود","إطار وردي"]};
  if(r.code==="text")return {msg:t("q_text"),sug:[]};
  return {msg:t("q_unknown"),sug:AS_EX};
}
function asChips(el,list,send){(list||[]).forEach(x=>{const b=mk("button","aschip",x);b.type="button";
  b.onclick=()=>{if(send)asSubmit(x);else{$("asIn").value=x;$("asIn").focus()}};el.append(b)})}
function asMsg(who,text,sug){
  const e=mk("div","asmsg "+who,text);
  if(sug&&sug.length){const r=mk("div","row");r.style.marginTop="8px";asChips(r,sug,true);e.append(r)}
  const log=$("asLog");log.append(e);asView();return e;
}
function asView(){const log=$("asLog");log.scrollTop=log.scrollHeight}
function asAskLabel(again){$("asAskLbl").textContent=t(again?"assistAsk2":"assistAsk")}
/* Plays the edited video from the start so the user can judge the result. */
async function asPreview(){
  if(!S.clips.length)return; pause(); await seek(0); ensureAudio();
  S.playing=true;paintPlay();
  try{await vid.play();if(S.music){syncMusic(0);mus.play().catch(()=>{})}}catch(e){S.playing=false;paintPlay()}
}
/* Flow: request -> every step is applied to the preview (a draft) -> the user approves or rejects.
   Approve keeps the draft. Reject restores the state from before the request and asks for the changes. */
async function asSubmit(text){
  text=String(text||"").trim(); if(!text||S.exporting)return;
  if(!S.clips.length){toast(t("e_needClip"));return}
  if(asDraft)await asEndDraft(false);
  asMsg("me",text); $("asIn").value="";
  const r=window.LaqtaAssist?window.LaqtaAssist.parse(text):{kind:"unknown"};
  if(r.kind!=="plan"){const q=asQuestion(r);asMsg("bot",q.msg,q.sug);return}
  if(r.intents.some(i=>/olume|mute/.test(i.type)))ensureAudio();
  const base=asSnap(),lines=[]; let trim=false;
  pause();
  for(const it of r.intents){
    const p=asPlan(it);
    if(!p.ok){if(lines.length)await asRestore(base);asMsg("bot",p.msg);return}
    lines.push(p.line);p.run();trim=trim||!!p.trim;
  }
  if(trim)await reset();
  asState();asAskLabel(false);
  const ul=$("asRevList");ul.textContent="";lines.forEach(l=>ul.append(mk("li",null,l)));
  asDraft={base,text};$("asReview").hidden=false;
  asMsg("bot",t("as_done"));window.scrollTo(0,0);
  asPreview();
}
async function asEndDraft(approved){
  const d=asDraft; if(!d)return false; asDraft=null;$("asReview").hidden=true;pause();
  if(!approved)await asRestore(d.base);
  return true;
}
async function asApprove(){if(await asEndDraft(true)){await seek(0);asState();asAskLabel(false);asMsg("bot",t("as_approved"));asView()}}
async function asReject(){
  const d=asDraft; if(!(await asEndDraft(false)))return;
  asAskLabel(true);asMsg("bot",t("as_rejected"));
  const inp=$("asIn");inp.value=d.text;try{$("asForm").scrollIntoView({block:"center"})}catch(e){}inp.focus();
}
function asState(){
  const n=S.clips.length;
  $("asState").textContent=tf("as_state",n===1?t("oneClip"):n+" "+t("clipsN"),fmt1(total()),S.muted?t("muted"):pct(S.origVol));
}
function setAssist(on){
  document.body.classList.toggle("assist",on);$("assist").hidden=!on;
  if(on){pause();select(null);asState();asAskLabel(false);if(!$("asLog").childElementCount)asMsg("bot",t("as_hello"));window.scrollTo(0,0)}
  else{
    const done=()=>{renderClips();renderTrim();renderRails();setVolumes()};
    if(asDraft){toast(t("as_left"));asEndDraft(false).then(done)}else{pause();done()}
  }
}
function syncAssist(){
  let on=location.hash==="#assistant";
  if(on&&!S.clips.length){on=false;try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}
  if(on!==document.body.classList.contains("assist"))setAssist(on);
}
function openAssist(){if(!S.clips.length){toast(t("e_needClip"));return}if(S.exporting)return;location.hash="assistant"}
function closeAssist(){if(location.hash==="#assistant")history.back();else setAssist(false)}

/* ---------- static builders ---------- */
function buildFilters(){const el=$("filterChips");el.textContent="";
  FILTERS.forEach(f=>{const b=mk("button","chip");b.type="button";b.setAttribute("aria-pressed",f.id===S.filter);
    const sw=mk("span","sw");sw.style.filter=f.css;b.append(sw,mk("span",null,t("fl_"+f.id)));
    b.onclick=()=>{S.filter=f.id;buildFilters();renderRails()};el.append(b)})}
function buildFrames(){const el=$("frameSeg");el.textContent="";
  Object.keys(FRAMES).forEach(k=>{const b=mk("button",null,t("f_"+k));b.type="button";b.setAttribute("aria-pressed",k===S.frame);b.onclick=()=>{S.frame=k;buildFrames()};el.append(b)})}
function presetCss(p){
  const dark=isDark(p.color),f=FONTS.find(z=>z.id===p.font)||FONTS[0];
  let c="font-family:'"+p.font+"',Tajawal,sans-serif;font-weight:"+f.w+";color:"+p.color+";";
  if(p.st==="outline")c+="text-shadow:-1.5px -1.5px 0 #000,1.5px -1.5px 0 #000,-1.5px 1.5px 0 #000,1.5px 1.5px 0 #000,0 2px 0 #000;";
  else if(p.st==="box")c+="background:"+p.color+";color:"+(dark?"#fff":"#111")+";border-radius:7px;padding:0 8px;";
  else if(p.st==="bar")c+="background:rgba(0,0,0,.55);display:block;width:100%;";
  else if(p.st==="shadow")c+="text-shadow:0 3px 4px rgba(0,0,0,.9);";
  else if(p.st==="glow")c+="color:#fff;text-shadow:0 0 6px "+p.color+",0 0 12px "+p.color+";";
  else if(p.st==="rainbow")c+="background:linear-gradient(90deg,"+RAINBOW.slice().reverse().join(",")+");-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:.6px rgba(0,0,0,.6);";
  return c;
}
function applyPreset(p){
  S.font=p.font;S.tstyle=p.st;S.color=p.color;if(p.size)S.tsize=p.size;
  $("colorPick").value=p.color;$("dots").querySelectorAll(".dot").forEach(x=>x.setAttribute("aria-pressed",x.getAttribute("aria-label")===p.color));
  loadFont();paintTextUI();renderItemBar();
  if(S.text.trim())select("text");else $("txt").focus();
}
function buildTextUI(){
  const pc=$("presetChips");pc.textContent="";
  PRESETS.forEach(p=>{const b=mk("button","pchip");b.type="button";const sp=mk("span",null,lang==="ar"?p.ar:p.en);sp.style.cssText=presetCss(p);b.append(sp);b.onclick=()=>applyPreset(p);pc.append(b)});
  const fc=$("fontChips");fc.textContent="";
  FONTS.forEach(f=>{const b=mk("button","fchip",lang==="ar"?f.ar:f.id);b.type="button";b.dataset.f=f.id;b.style.fontFamily='"'+f.id+'",Tajawal,sans-serif';b.style.fontWeight=f.w;
    b.onclick=()=>{S.font=f.id;loadFont();paintTextUI()};fc.append(b)});
  const ss=$("styleSeg");ss.textContent="";
  TSTYLES.forEach(k=>{const b=mk("button",null,t("ts_"+k));b.type="button";b.dataset.s=k;b.onclick=()=>{S.tstyle=k;paintTextUI()};ss.append(b)});
  const zs=$("sizeSeg");zs.textContent="";
  TSIZES.forEach(z=>{const b=mk("button",null,t("sz_"+z[0]));b.type="button";b.dataset.z=z[1];b.onclick=()=>{S.tsize=z[1];paintTextUI();renderItemBar()};zs.append(b)});
  paintTextUI();
}
function paintTextUI(){
  const r=range("text"),v=Math.round((S.tsize-r[0])/(r[1]-r[0])*100);
  $("txtSize").value=v;$("txtSizeV").textContent=v+"%";
  $("fontChips").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.f===S.font));
  $("styleSeg").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===S.tstyle));
  $("sizeSeg").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",Math.abs(b.dataset.z-S.tsize)<.004));
}
function buildEmoji(el,list,flag){list.forEach(ch=>{const b=mk("button",null,ch);b.type="button";b.onclick=()=>addItem({kind:"emoji",ch,flag,size:flag?S.flagSize:.2});el.append(b)})}
function applyLang(){
  document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  document.title=t("pageTitle");
  document.querySelectorAll("[data-t]").forEach(e=>{e.textContent=t(e.dataset.t)});
  $("langBtn").textContent=t("lang");$("txt").placeholder=t("txtPh");
  $("asIn").placeholder=t("assistPh");$("asEx").textContent="";asChips($("asEx"),AS_EX,false);if(!$("assist").hidden)asState();asAskLabel(false);
  $("guideBtn").textContent=$("guide").hidden?t("guide"):t("guideOff");
  $("musicName").textContent=S.music?t("musicIs")+" "+S.music.name:t("noMusic");
  paintPlay();setVolumes();buildFilters();buildFrames();buildTextUI();renderClips();renderTrim();renderItemBar();openPanel(S.panel);
}

/* ---------- wiring ---------- */
let scrubbing=false;
$("fileIn").onchange=e=>{addFiles(e.target.files);e.target.value=""};
$("playBtn").onclick=()=>S.playing?pause():play();
$("scrub").addEventListener("input",e=>{scrubbing=true;seek(e.target.value/1000*total())});
$("scrub").addEventListener("change",()=>{scrubbing=false});
$("pClose").onclick=()=>openPanel(null);
$("langBtn").onclick=()=>{lang=lang==="ar"?"en":"ar";applyLang();hub.applyLang()};
function setFit(m){S.fit=m;$("fitCover").setAttribute("aria-pressed",m==="cover");$("fitContain").setAttribute("aria-pressed",m==="contain")}
$("fitCover").onclick=()=>setFit("cover");$("fitContain").onclick=()=>setFit("contain");
$("guideBtn").onclick=e=>{const on=$("guide").hidden;$("guide").hidden=!on;e.currentTarget.setAttribute("aria-pressed",on);e.currentTarget.textContent=on?t("guideOff"):t("guide")};
$("trimIn").addEventListener("input",()=>onTrim("in"));$("trimOut").addEventListener("input",()=>onTrim("out"));
document.querySelectorAll("[data-cover]").forEach(b=>b.onclick=()=>addItem({kind:"cover",style:b.dataset.cover,size:.3,h:.12}));
$("imgBtn").onclick=()=>$("imgIn").click();
$("imgIn").onchange=e=>{const f=e.target.files[0];e.target.value="";if(!f)return;const url=URL.createObjectURL(f),img=new Image();
  img.onload=()=>addItem({kind:"img",img,url,ar:img.naturalHeight/img.naturalWidth||1,size:.35});
  img.onerror=()=>{URL.revokeObjectURL(url);toast(t("e_img"))};img.src=url};
buildEmoji($("flagGrid"),FLAGS.map(flagChar),true);buildEmoji($("stickGrid"),STICKERS,false);
$("txt").addEventListener("input",e=>{S.text=e.target.value;loadFont();if(S.text.trim())select("text");else renderItemBar()});
$("txtSize").addEventListener("input",e=>{const r=range("text");S.tsize=r[0]+(r[1]-r[0])*e.target.value/100;paintTextUI();renderItemBar()});
COLORS.forEach(c=>{const b=mk("button","dot");b.type="button";b.style.background=c;b.setAttribute("aria-label",c);b.setAttribute("aria-pressed",c===S.color);
  b.onclick=()=>{S.color=c;$("colorPick").value=c;$("dots").querySelectorAll(".dot").forEach(x=>x.setAttribute("aria-pressed",x===b))};$("dots").append(b)});
$("colorPick").addEventListener("input",e=>{S.color=e.target.value;$("dots").querySelectorAll(".dot").forEach(x=>x.setAttribute("aria-pressed",x.getAttribute("aria-label")===S.color))});
$("musicBtn").onclick=()=>$("musicIn").click();
$("musicIn").onchange=e=>{const f=e.target.files[0];e.target.value="";if(!f)return;
  if(S.music)URL.revokeObjectURL(S.music.url);
  S.music={file:f,url:URL.createObjectURL(f),name:f.name};mus.src=S.music.url;
  mus.onerror=()=>{toast(t("e_audio"));removeMusic()};
  $("musicName").textContent=t("musicIs")+" "+f.name;$("musicDel").hidden=false;renderRails();
  if(S.playing){ensureAudio();syncMusic(gT());mus.play().catch(()=>{})}};
function removeMusic(){mus.pause();mus.onerror=null;mus.removeAttribute("src");mus.load();if(S.music)URL.revokeObjectURL(S.music.url);S.music=null;$("musicName").textContent=t("noMusic");$("musicDel").hidden=true;renderRails()}
$("musicDel").onclick=removeMusic;
$("musicVol").addEventListener("input",e=>{S.musicVol=e.target.value/100;$("musicVolV").textContent=e.target.value+"%";setVolumes()});
$("exportBtn").onclick=openExport;$("goBtn").onclick=startExport;
$("setCancel").onclick=()=>{$("sheet").hidden=true};$("runCancel").onclick=cancelExport;
$("doneBack").onclick=()=>{$("result").pause();$("sheet").hidden=true};$("saveBtn").onclick=()=>save();$("igBtn").onclick=()=>save(true);
document.addEventListener("visibilitychange",()=>{if(document.hidden&&S.exporting&&!S.fast){cancelExport();toast(t("e_hidden"))}});

/* لوحة خدمات المساعد (product-ad.js): لا ترى من المحرّر إلا هذه الدوال. إن لم يُحمَّل الملف يبقى المساعد النصي كما كان. */
const hub=!window.LaqtaAd?{open:openAssist,applyLang(){}}:window.LaqtaAd.mount({
  lang:()=>lang, toast, hasClips:()=>S.clips.length>0,
  pickedImage:()=>S.pick&&S.pick.kind==="img"?S.pick.img:null,
  openText:()=>{openAssist();return S.clips.length>0},
  addImage:async(blob,size)=>{const url=URL.createObjectURL(blob),img=new Image();img.src=url;
    try{await img.decode()}catch(e){URL.revokeObjectURL(url);throw e}
    const it={kind:"img",img,url,ar:img.naturalHeight/img.naturalWidth,size};addItem(it);it.y=.5;return it},
  hasImage:it=>S.items.indexOf(it)>=0,
  removeImage:it=>{if(S.items.indexOf(it)<0)return;S.items=S.items.filter(x=>x!==it);URL.revokeObjectURL(it.url);if(S.pick===it)select(null)}
});
$("assistBtn").onclick=()=>{if(S.exporting)return;pause();hub.open()};$("assistBack").onclick=closeAssist;
$("asForm").addEventListener("submit",e=>{e.preventDefault();asSubmit($("asIn").value)});
$("rvOk").onclick=asApprove;$("rvNo").onclick=asReject;$("rvReplay").onclick=asPreview;
window.addEventListener("hashchange",syncAssist);

applyLang();syncAssist();
try{document.fonts.load("800 40px Tajawal")}catch(e){}
requestAnimationFrame(tick);
})();
