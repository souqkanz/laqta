// Loads Google AdSense only after a real publisher ID is set in index.html (<meta name="google-adsense-account">).
(function(){
  var m=document.querySelector('meta[name="google-adsense-account"]');
  var client=m&&m.content||"";
  if(!/^ca-pub-\d{10,}$/.test(client))return;           // placeholder still there -> no ads
  if(!document.querySelector('script[src*="adsbygoogle.js"]')){   // skip if the tag is already in <head>
    var s=document.createElement("script");
    s.async=true;s.crossOrigin="anonymous";
    s.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client="+client;
    document.head.appendChild(s);
  }
  var slotMeta=document.querySelector('meta[name="laqta-ad-slot"]');
  var slot=slotMeta&&slotMeta.content||"";
  if(!/^\d+$/.test(slot))return;                         // no manual unit -> Auto ads only
  ["ad1","ad2"].forEach(function(id){
    var box=document.getElementById(id);if(!box)return;
    var ins=document.createElement("ins");
    ins.className="adsbygoogle";ins.style.display="block";
    ins.setAttribute("data-ad-client",client);ins.setAttribute("data-ad-slot",slot);
    ins.setAttribute("data-ad-format","auto");ins.setAttribute("data-full-width-responsive","true");
    box.appendChild(ins);box.hidden=false;
    try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}
  });
})();
