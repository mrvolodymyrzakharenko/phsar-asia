/* PHSAR.ASIA – instant page changes + soft touch feedback (owner, 2026-12-26 "NEW TREND": "Igen, mehet"). Include on every page.
   1. Instant pages: the browser fetches the page behind a link when the pointer rests on it / the finger touches it (Speculation
      Rules, Chrome / Edge / Android). Only the HTML is fetched, no script of that page runs – so nothing is counted twice (views, visitors).
      Browsers without it (iPhone) just open the page as before. Left out: admin, api, bot and sign-in links, links that open the popup,
      and on the homepage the links that switch the category in place.
   2. Buttons, tiles and menu items sink a little under the finger and spring back. Uses `scale`, so it never fights a
      `transform` of their own. Nothing moves with "reduce motion" switched on. The ♥ beat is in js/saves.js + css/reveal.css. */
(function(d){
try{if(window.HTMLScriptElement&&HTMLScriptElement.supports&&HTMLScriptElement.supports('speculationrules')){
  var no=['/admin','/admin/*','/admin\\?*','/api/*','/auth/*','/tg','/tg\\?*','/listing/\\?*','/listing\\?*'];
  if(/^\/(km|en|start)?\/?$/.test(location.pathname))no.push('/','/\\?*','/start/','/start/\\?*');
  var s=d.createElement('script');s.type='speculationrules';
  s.textContent=JSON.stringify({prefetch:[{source:'document',eagerness:'moderate',where:{and:[{href_matches:'/*'},{not:{href_matches:no}},
    {not:{selector_matches:'[target=_blank],[download],[rel~=nofollow],.ph-cats a'}}]}}]});
  d.head.appendChild(s);
}}catch(e){}
var rm=matchMedia('(prefers-reduced-motion:reduce)'),on=null;
if(!Element.prototype.animate||!window.CSS||!CSS.supports||!CSS.supports('scale','1'))return;
var SEL='button,[role=button],.btn,.ph-cats a,.ps-l,.mc-t,.bnav a,.cv-ct a,.pop-cbtn a,.pop-tgo,.hdr a,.ph-cclose';
function up(){if(!on)return;var o=on;on=null;
  try{var a=o.el.animate([{scale:.95},{scale:1.015,offset:.6},{scale:1}],{duration:240,easing:'ease-out'});o.a.cancel();a.id='ph-up';}catch(e){}}
d.addEventListener('pointerdown',function(e){
  up();if(rm.matches||e.button)return;
  var el=e.target.closest&&e.target.closest(SEL);
  if(!el||el.disabled||el.offsetWidth>460||el.offsetHeight>240||el.matches('.pa,.pop-nav,.heart'))return;   /* photo arrows stay still, the ♥ has its own beat */
  try{on={el:el,a:el.animate([{scale:1},{scale:.95}],{duration:90,easing:'ease-out',fill:'forwards'})};}catch(x){on=null}
},{passive:true,capture:true});
['pointerup','pointercancel','dragend','blur'].forEach(function(t){addEventListener(t,up,{passive:true,capture:true})});
addEventListener('pagehide',function(){if(on){on.a.cancel();on=null}});   /* Back must not show a pressed button */
})(document);
