/* PHSAR.ASIA – visitor counter (owner, 2026-12-20, like yourhome.asia). One beacon per page shown to /api/track (api/track.js →
   public.phsar_track → phsar.pageviews), only on phsar.asia, only after a real touch/click/key/scroll or 8 s visible (preview bots
   never do that), never on /admin and never from the admin's own browser (localStorage phNoCount, set when /admin opens;
   ?nocount=1 / ?nocount=0 on any page). No cookie, no IP. Seen in /admin → Live now / Visitors. Include on every page. */
(function(){
if(!/(^|\.)phsar\.asia$/.test(location.hostname)||/^\/admin/.test(location.pathname))return;
var LS;try{LS=localStorage}catch(e){LS=null}
function get(k){try{return LS&&LS.getItem(k)}catch(e){return null}}
function put(k,v){try{LS&&(v==null?LS.removeItem(k):LS.setItem(k,v))}catch(e){}}
if(/[?&]nocount=0/.test(location.search))put('phNoCount',null);
if(/[?&]nocount=1/.test(location.search))put('phNoCount','1');
if(get('phNoCount'))return;
function vid(){var v=get('phVid');if(!v){v=Math.random().toString(36).slice(2,12);put('phVid',v)}return v}
function device(){var w=Math.min(screen.width,innerWidth);return w<700?'mobile':w<1050?'tablet':'desktop'}
function source(){var s=null;try{s=sessionStorage.getItem('phSrc')}catch(e){}if(s)return s;
  var p=new URLSearchParams(location.search),ref=(document.referrer||'').toLowerCase();
  s=p.get('utm_source')||(/facebook|fb\.|fbclid/.test(ref)||p.get('fbclid')?'facebook':/t\.me|telegram/.test(ref)?'telegram':/google/.test(ref)?'google':/instagram/.test(ref)?'instagram':/tiktok/.test(ref)?'tiktok'
    :ref&&ref.indexOf(location.host)<0?(function(){try{return new URL(document.referrer).hostname.replace('www.','')}catch(e){return 'other'}})():'direct');
  s=String(s).slice(0,60);try{sessionStorage.setItem('phSrc',s)}catch(e){}return s}
source();
var sent=false;
function send(){if(sent)return;sent=true;
  var q=location.search.replace(/[?&](nocount|utm_[a-z]+|fbclid|gclid|k)=[^&]*/g,'').replace(/^&/,'?');
  var p=new URLSearchParams(location.search),utm=[p.get('utm_source'),p.get('utm_medium'),p.get('utm_campaign')].filter(Boolean).join(' / ')||null;
  var body=JSON.stringify({path:location.pathname+q,v:vid(),ref:source(),utm:utm,lang:(function(){try{return sessionStorage.getItem('phLang')}catch(e){return null}})()||'km',device:device(),wd:!!navigator.webdriver});
  try{if(!navigator.sendBeacon('/api/track',new Blob([body],{type:'application/json'})))throw 0}
  catch(e){fetch('/api/track',{method:'POST',body:body,headers:{'Content-Type':'application/json'},keepalive:true}).catch(function(){})}}
var ev=['pointerdown','keydown','scroll','touchstart'];
function arm(){ev.forEach(function(e){removeEventListener(e,arm)});send()}
ev.forEach(function(e){addEventListener(e,arm,{passive:true})});
setTimeout(function(){if(document.visibilityState==='visible')arm()},8000);
})();
