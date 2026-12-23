/* Fade-in for all content (owner, 2026-11-30): every content block fades in as it comes into view –
   on page load, while scrolling down, in horizontal card rows, in the listing popup ("More offers" etc.),
   in Map View, and for content added later by scripts. Blocks that come in together are staggered slightly.
   Fixed UI (header, bottom bar, menus, pickers, modals) is never touched.
   Add a block to the list with data-rv, or keep one out with data-rv="off". */
(function(){
if(!('IntersectionObserver' in window)||!document.documentElement.classList)return;
var SEL=[
  '[data-rv]:not([data-rv="off"])',
  /* start page */
  '.hero > h1','.ph-cats > li','.hero > .sbox','.ph-empty',
  '.block > .bh','.ph-cards .card',
  /* Map View */
  '.ph-mapv .mv-head','.ph-mapv .mv-box','.mv-card',
  /* listing popup: each section, the "More offers" cards and the category links one by one */
  '.pop-scroll > :not(.pop-more):not(.pop-cats)','.pop-more > *','.pop-cats > *',
  /* footer */
  '.yft-g > div','.yft-folrow','.yft-b',
  /* generic pages added later */
  'main > section:not(.hero):not(.block):not(.ph-mapv)','main article','main .wrap > p'
].join(',');
var SKIP='.hdr,.bnav,.drawer,.pk,.fm,[data-rv="off"],.rv-done';
var queue=[],qt=0;
var io=new IntersectionObserver(function(es){
  es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);queue.push(e.target);}});
  if(queue.length&&!qt)qt=requestAnimationFrame(flush);
},{rootMargin:'0px 0px -6% 0px',threshold:0.01});
function flush(){
  qt=0;
  /* top-to-bottom, left-to-right, then a small step between neighbours (max ~0.5s total) */
  queue.sort(function(a,b){var r=a.getBoundingClientRect(),s=b.getBoundingClientRect();return (r.top-s.top)||(r.left-s.left)});
  queue.forEach(function(el,i){
    el.style.transitionDelay=Math.min(i*60,480)+'ms';
    el.classList.add('rv-in');
    /* when done, give the element back its own styles/transitions (hover effects etc.) */
    setTimeout(function(){el.classList.remove('rv','rv-in');el.classList.add('rv-done');el.style.transitionDelay='';},700+Math.min(i*60,480));
  });
  queue=[];
}
/* owner, 2026-12-20 ("bevillan az egész oldal"): what is on screen when the page opens is NOT faded piece by piece – it
   comes in with the page itself in one smooth fade (page change cross-fade / whole-page fade), otherwise it showed twice:
   the page faded in empty, then its content blinked in. Content further down, and content added later, still fades in. */
var boot=true;
function arm(el){
  if(el.classList.contains('rv')||el.closest(SKIP))return;
  if(boot&&inView(el)){el.classList.add('rv-done');return;}
  el.classList.add('rv');io.observe(el);
}
function scan(root){
  if(root.nodeType!==1)return;
  if(root.matches&&root.matches(SEL))arm(root);
  [].forEach.call(root.querySelectorAll(SEL),arm);
}
scan(document.body);boot=false;
(function(d){if(!d.classList.contains('rv-wait'))return;d.classList.add('rv-show');d.classList.remove('rv-wait');
  setTimeout(function(){d.classList.remove('rv-show');},800);})(document.documentElement);
/* content that scripts add later (popup, Map View, listings) */
new MutationObserver(function(ms){
  ms.forEach(function(m){[].forEach.call(m.addedNodes,scan);});
}).observe(document.body,{childList:true,subtree:true});
/* category changes: the listings fade out and back in as a whole (start/index.html go(), css/reveal.css .cx-*) */
/* the popup is reused: its old content is replaced on every open, the new nodes are armed by the observer above */
/* Listings change – category, sub-filters, Filters box, search, Verified, Clear (owner, 2026-12-02: "minden"):
   PHSwap(fn) fades the shown listings out (drifting up a little), runs fn, then fades the new content in piece by piece –
   headings, every listing card, the result bar, the empty note – sliding up a little from below. What is on screen
   animates right away; cards further down or further along a row fade in when they come into view.
   Nothing is shown before its fade starts, so nothing flashes. Calls made during the fade-out are merged into one change;
   calls made while fn runs (or while the page is still loading) just run. */
var sw={id:0,st:0,fns:[],t:0,e:0},ready=false,rm=matchMedia('(prefers-reduced-motion:reduce)');
addEventListener('DOMContentLoaded',function(){setTimeout(function(){ready=true;},0);});
function vis(e){return !e.hidden&&e.offsetParent!==null;}
function mapOn(){return document.body.classList.contains('ph-mapmode');}
function swOut(){return [].filter.call(document.querySelectorAll(mapOn()?'.ph-mapv':'main section.block,#phEmpty,.sp-bar'),vis);}
function swIn(){return [].filter.call(document.querySelectorAll(mapOn()?'.ph-mapv':'.sp-bar,#phEmpty,main section.block > .bh,main section.block .ph-cards .card'),vis);}
function inView(e){var r=e.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight*.97||r.right<0||r.left>innerWidth)return false;
  var row=e.closest('.ph-cards');if(row){var q=row.getBoundingClientRect();if(r.left>=q.right-2||r.right<=q.left+2)return false;}
  return true;}
function run(){var f=sw.fns;sw.fns=[];sw.st=2;try{f.forEach(function(x){x();});}finally{sw.st=0;}}
window.PHSwap=function(fn){
  if(sw.st===2||!ready||rm.matches){fn();return;}
  sw.fns.push(fn);if(sw.st===1)return;
  var id=++sw.id;sw.st=1;clearTimeout(sw.e);
  var out=swOut();
  out.forEach(function(e){e.classList.remove('cx-pre','cx-in');e.style.transitionDelay='';e.classList.add('cx-out');});
  sw.t=setTimeout(function(){
    run();
    var now=[];
    swIn().forEach(function(e){
      e.classList.remove('cx-in','cx-out');e.style.transitionDelay='';
      if(inView(e)){if(!e.classList.contains('rv-in')){io.unobserve(e);e.classList.remove('rv');if(e.classList.contains('card'))e.classList.add('rv-done');}
        e.classList.add('cx-pre');now.push(e);}
      else if(e.classList.contains('card')&&!e.classList.contains('rv')){e.classList.remove('rv-done');e.classList.add('rv');io.observe(e);}
    });
    /* containers come back at once – their content is still hidden */
    [].forEach.call(document.querySelectorAll('.cx-out'),function(e){e.classList.add('cx-hold');e.classList.remove('cx-out');});
    void document.body.offsetHeight;
    [].forEach.call(document.querySelectorAll('.cx-hold'),function(e){e.classList.remove('cx-hold');});
    now.sort(function(a,b){var r=a.getBoundingClientRect(),q=b.getBoundingClientRect();return (r.top-q.top)||(r.left-q.left)});
    requestAnimationFrame(function(){if(id!==sw.id)return;
      now.forEach(function(e,i){e.style.transitionDelay=Math.min(i*50,450)+'ms';e.classList.add('cx-in');e.classList.remove('cx-pre');});});
    sw.e=setTimeout(function(){if(id!==sw.id)return;now.forEach(function(e){e.classList.remove('cx-in');e.style.transitionDelay='';});},1100);
  },out.length?200:0);
};
window.PHReveal={scan:scan};
})();

/* Card photos that fill their frame get .ph-fit: no dark blurred backdrop behind them, so no dark line at the card's
   edge (owner, 2026-12-23). Photos with free space beside them keep the backdrop. */
(function(){
var Q='.card .ph .sl > img,.sh-cv .sl > img,.jb-ph > img',t;
function fit(i){
  var w=i.clientWidth,h=i.clientHeight,a=i.naturalWidth,b=i.naturalHeight;if(!w||!h||!a||!b)return;
  var s=Math.min(w/a,h/b);
  i.parentNode.classList.toggle('ph-fit',w-a*s<2&&h-b*s<2);
}
function all(){Array.prototype.forEach.call(document.querySelectorAll(Q),fit);}
document.addEventListener('load',function(e){var i=e.target;if(i&&i.tagName==='IMG'&&i.matches(Q))fit(i);},true);
window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(all,150);});
window.addEventListener('load',all);
all();
})();
