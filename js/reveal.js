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
function arm(el){
  if(el.classList.contains('rv')||el.closest(SKIP))return;
  el.classList.add('rv');io.observe(el);
}
function scan(root){
  if(root.nodeType!==1)return;
  if(root.matches&&root.matches(SEL))arm(root);
  [].forEach.call(root.querySelectorAll(SEL),arm);
}
scan(document.body);
/* content that scripts add later (popup, Map View, listings) */
new MutationObserver(function(ms){
  ms.forEach(function(m){[].forEach.call(m.addedNodes,scan);});
}).observe(document.body,{childList:true,subtree:true});
/* category filter: the listings that are now shown fade in again */
addEventListener('ph-cat',function(){
  [].forEach.call(document.querySelectorAll('.ph-cards .card.rv-done'),function(c){
    if(c.offsetParent===null)return;
    c.classList.remove('rv-done');arm(c);
  });
});
/* the popup is reused: its old content is replaced on every open, the new nodes are armed by the observer above */
window.PHReveal={scan:scan};
})();
