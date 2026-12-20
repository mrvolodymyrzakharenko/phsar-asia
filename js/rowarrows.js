/* PHSAR.ASIA – arrows on every swipeable tile row inside the categories, on phones (owner, 2026-12-20): the same round
   arrows as the homepage category row; one tap moves the row by 2 tiles. The arrows sit beside the row (not inside it),
   so the page scripts that count a row's tiles are not affected. Used by start/index.html (Cars, Phones, …) and Services. */
(function(){
var SEL='.ph-sub .ps-row,.sv-tsub',mq=matchMedia('(max-width:820px)'),L=[],raf=0;
var SV={'-1':'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>','1':'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'};
function tiles(r){return [].filter.call(r.children,function(x){return x.offsetWidth>0;});}
function step(r){var t=tiles(r);if(t.length<2)return r.clientWidth*.7;
  var w=t[1].getBoundingClientRect().left-t[0].getBoundingClientRect().left;return Math.max(2*w,1);}   /* 2 tiles (tile + gap) */
function add(r){if(r._ra)return;var p=r.parentElement;if(!p)return;
  if(getComputedStyle(p).position==='static')p.style.position='relative';
  var o={r:r,b:{}};['-1','1'].forEach(function(d){var b=document.createElement('button');b.type='button';b.className='ph-carr ph-rarr '+(d<0?'ph-cprev':'ph-cnext');
    b.setAttribute('aria-label',d<0?'Previous':'More');b.innerHTML=SV[d];b.hidden=true;
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();r.scrollBy({left:+d*step(r),behavior:'smooth'});});
    p.appendChild(b);o.b[d]=b;});
  r._ra=o;L.push(o);r.addEventListener('scroll',q,{passive:true});}
function upd(){raf=0;document.querySelectorAll(SEL).forEach(add);
  L.forEach(function(o){var r=o.r,on=mq.matches&&r.isConnected&&!!r.offsetParent&&r.scrollWidth>r.clientWidth+4;
    var top=on?r.offsetTop+r.offsetHeight/2-16:0;
    ['-1','1'].forEach(function(d){var b=o.b[d];if(b.hidden!==!on)b.hidden=!on;if(!on)return;b.style.top=top+'px';
      var end=d<0?r.scrollLeft<4:r.scrollLeft+r.clientWidth>=r.scrollWidth-4;b.style.opacity=end?'0':'';b.style.pointerEvents=end?'none':'';});});}
function q(){if(!raf)raf=requestAnimationFrame(upd);}
addEventListener('resize',q);addEventListener('load',q);addEventListener('ph-cat',function(){setTimeout(q,50);setTimeout(q,400);});
new MutationObserver(q).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});
q();
})();
