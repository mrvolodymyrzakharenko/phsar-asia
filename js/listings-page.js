/* PHSAR.ASIA – All listings page (/search). Owner, 2026-12-19.
   Every listing in one grid with the main page's search, Filters box and cards (js/search.js, popup.js).
   Category bar: All · Cars · Property … – kept in sync with the Category select in the Filters box and ?cat= in the URL.
   The red top button is the path (Home / All listings / Cars, js/crumbs.js). Later the cards come from Supabase. */
(function(){
var grid=document.getElementById('lpGrid'),bar=document.querySelector('.lp-cats'),sel=document.getElementById('fCat'),
  cnt=document.getElementById('lpCount'),em=document.getElementById('phEmpty'),blk=grid&&grid.closest('.block'),h2=document.getElementById('lpH');
if(!grid||!bar)return;
var NAMES={};[].forEach.call(bar.querySelectorAll('[data-c]'),function(b){NAMES[b.dataset.c]=b.textContent.trim();});
[].forEach.call(grid.querySelectorAll('.card'),function(c){var l=c.querySelector('.loc');
  c.dataset.cat=l?l.textContent.replace('●','').split('·')[0].trim().toLowerCase().replace(/\s+/g,'-'):'';});
var cur='';
function hidden(c){return /\bph-(chide|hide|qhide|shide)\b/.test(c.className);}
function count(){var n=[].filter.call(grid.querySelectorAll('.card'),function(c){return !hidden(c)}).length;
  if(cnt)cnt.textContent=n.toLocaleString('en-US')+' listing'+(n===1?'':'s');
  if(blk)blk.hidden=false;   /* the heading stays; an empty grid shows the note below it */
  if(em){em.hidden=n>0;if(!n)em.textContent=cur?'No '+NAMES[cur]+' listings match this search yet.':'No listings match this search.';}}
function crumb(){var el=document.querySelector('.ph-cclose');if(!el||!window.PHCrumb)return;
  var it=[{l:'Home',go:function(){location.href='/start/';}},{l:'All listings',go:function(){set('');}}];
  if(cur)it.push({l:NAMES[cur],go:function(){}});PHCrumb(el,it);}
function set(c,silent){cur=c||'';
  [].forEach.call(bar.querySelectorAll('[data-c]'),function(b){var on=b.dataset.c===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  if(sel&&sel.value!==cur)sel.value=cur;
  function go(){[].forEach.call(grid.querySelectorAll('.card'),function(c){c.classList.toggle('ph-chide',!!cur&&c.dataset.cat!==cur);});
    dispatchEvent(new Event('ph-cat'));count();}
  if(!silent&&window.PHSwap)PHSwap(go);else go();
  if(h2)h2.textContent=cur?NAMES[cur]:'All listings';
  var q=new URLSearchParams(location.search);if(cur)q.set('cat',cur);else q.delete('cat');
  if(q.get('sort')==='new')q.delete('sort');
  var s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash);
  crumb();
  /* keep the chosen button in view on phones (the bar swipes there) */
  var on=bar.querySelector('.on');if(on&&bar.scrollWidth>bar.clientWidth)bar.scrollTo({left:on.offsetLeft-(bar.clientWidth-on.offsetWidth)/2,behavior:silent?'auto':'smooth'});}
bar.addEventListener('click',function(e){var b=e.target.closest('[data-c]');if(!b)return;set(b.dataset.c===cur&&cur?'':b.dataset.c);});
if(sel)sel.addEventListener('change',function(){if(sel.value!==cur)set(sel.value);});
/* search.js shows / hides cards by class – the count follows every change */
new MutationObserver(count).observe(grid,{subtree:true,attributes:true,attributeFilter:['class']});
var u=new URLSearchParams(location.search),c0=u.get('cat')||'';if(!(c0 in NAMES))c0='';
set(c0,true);
})();
