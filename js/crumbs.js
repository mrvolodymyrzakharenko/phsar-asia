/* PHSAR.ASIA – the red top button on every category page works the same way (owner base rule, 2026-12-19):
   it shows where you are as a path – Home / Cars / Toyota / SUV – with a back arrow on its right.
   - tapping a name in the path goes exactly to that level (Cars always opens the Cars page, never the main page)
   - tapping the arrow (or the button anywhere else) goes back exactly one level
   - Home is the main page
   Used by start/index.html (all categories), jobs, services and shops.
   PHCrumb(el, items): items = [{l:'Home', go:fn}, {l:'Cars', go:fn}, ...] – the last item is where you are.
   PHCrumb.clear(el): puts the button's original content back. */
(function(){
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var AR='<svg class="cc-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
function onClick(e){var el=this,its=el._ccItems;if(!its||its.length<2)return;
  e.preventDefault();e.stopImmediatePropagation();
  var c=e.target.closest('[data-ci]'),i=c?+c.dataset.ci:its.length-2;   /* a name → that level; the arrow / anywhere else → one level back */
  var it=its[Math.max(0,i)];if(it&&it.go)it.go();}
function PHCrumb(el,items){if(!el||!items||!items.length)return;
  if(el.tagName==='A'){var bt=document.createElement('button');bt.type='button';bt.className=el.className;bt.innerHTML=el.innerHTML;   /* links can't hold the path's links */
    bt.setAttribute('aria-label',el.getAttribute('aria-label')||'');el.replaceWith(bt);el=bt;}
  if(el._ccOrig==null)el._ccOrig=el.innerHTML;
  var n=items.length,h='<span class="cc-bc">'+items.map(function(it,i){return i<n-1?'<a data-ci="'+i+'">'+esc(it.l)+'</a>':'<b data-ci="'+i+'">'+esc(it.l)+'</b>';}).join('<i>/</i>')+'</span>'+AR;
  el._ccItems=items;
  if(el._ccH!==h){el.innerHTML=h;el._ccH=h;}
  el.classList.add('ph-ccb');el.setAttribute('aria-label',n>1?'Back to '+items[n-2].l:'Close');
  if(!el._ccBound){el._ccBound=true;el.addEventListener('click',onClick,true);}}
PHCrumb.clear=function(el){if(!el||el._ccOrig==null)return;el.innerHTML=el._ccOrig;el._ccH='';el._ccItems=null;el.classList.remove('ph-ccb');el.setAttribute('aria-label','Close – back to main page');};
window.PHCrumb=PHCrumb;
})();
