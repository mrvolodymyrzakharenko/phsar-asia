/* PHSAR.ASIA – swipeable tile rows on phones show that they continue without any arrow buttons (owner, 2026-12-20, "1+2"):
   1) the tiles are sized so the next tile always peeks in, cut off at the right edge (css/phsar.css --tw);
   2) a moment after a row appears it slides itself a little to the left and springs back – as if nudged –
      once (owner, 2026-12-20: once is enough). Not at all if the visitor touches the row first.
   Rows: the homepage category row, every category sub-row (start/index.html), Services and Jobs category rows. */
(function(){
var SEL='main#app .ph-hero .ph-cats,.ph-sub .ps-row,.sv-tsub,.jb-cats',mq=matchMedia('(max-width:820px)'),
    rm=matchMedia('(prefers-reduced-motion:reduce)'),L=[],raf=0;
function vis(r){return mq.matches&&r.isConnected&&!!r.offsetParent&&r.scrollWidth>r.clientWidth+4;}
function peek(o){var r=o.r;if(o.mv||rm.matches||!vis(r)||document.hidden)return;
  if(r.scrollLeft+r.clientWidth>=r.scrollWidth-4)return;                         /* already at the end */
  r.classList.remove('ph-peek');void r.offsetWidth;r.classList.add('ph-peek');o.n++;
  setTimeout(function(){r.classList.remove('ph-peek');},1300);}
function plan(o){clearTimeout(o.t);o.n=0;if(o.mv)return;
  (function next(d){o.t=setTimeout(function(){if(o.mv)return;if(vis(o.r))peek(o);},d);})(1200);}
/* owner, 2026-12-20: every row starts at its first tile, in line with the search box's left edge (the browser could
   otherwise land a row on its 2nd tile while the page was still being built) */
function home(o){if(!o.mv&&mq.matches)o.r.scrollLeft=0;}
addEventListener('load',function(){L.forEach(home);setTimeout(function(){L.forEach(home);},300);});
function add(r){if(r._rp)return;var o={r:r,mv:false,n:0,t:0};r._rp=o;L.push(o);home(o);
  function me(){if(o.mv)return;o.mv=true;clearTimeout(o.t);r.classList.remove('ph-peek');}
  ['touchstart','pointerdown','wheel'].forEach(function(t){r.addEventListener(t,me,{passive:true})});
  if(!r.matches('.ph-cats'))new MutationObserver(function(){o.mv=false;plan(o);}).observe(r,{childList:true});   /* another level = new row */
  plan(o);}
function upd(){raf=0;document.querySelectorAll(SEL).forEach(add);
  L.forEach(function(o){var v=vis(o.r);if(v&&!o.v&&!o.mv&&o.n>=1){/* row shown again (category reopened): one more round */plan(o);}o.v=v;});}
function q(){if(!raf)raf=requestAnimationFrame(upd);}
addEventListener('resize',q);addEventListener('load',q);
new MutationObserver(q).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
q();
})();
