/* PHSAR.ASIA – a listing's own page shows the listing popup itself (owner, 2026-12-25: "csináld meg fullra olyanra a
   hírdetési oldalakat mint a kártya … amikor a legvégére görgeti a jobb oldali sávot, akkor alatta megjelennek kártyák").
   Same box, same photo viewer, same share bar, price bar, reviews – only it sits in the page instead of floating, and when
   the right-hand panel is scrolled to its end the page goes on to the offer cards under it. The server-written HTML
   (#ls) is the fallback and stays for Google; it is hidden once the popup has opened. */
(function(){
var ls=document.getElementById('ls');if(!ls||!window.PHPopup)return;
var id=ls.dataset.id,html=document.documentElement;
html.classList.add('pop-page');
if(!PHPopup.open(id,false)){html.classList.remove('pop-page');return;}
var dlg=document.querySelector('body > .pop');if(!dlg){html.classList.remove('pop-page');return;}
ls.parentNode.insertBefore(dlg,ls);ls.hidden=true;
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var L=(window.PH_LISTINGS||[]).filter(function(x){return x.id===id})[0]||{};
var side=dlg.querySelector('.pop-side'),sc=dlg.querySelector('.pop-scroll');
/* share bar: not fixed – it is the first, square, light-red strip of the panel and scrolls away with it; X sits in it */
var tl=side&&side.querySelector(':scope>.pop-tools:not(.pop-tools2)'),x=side&&side.querySelector(':scope>.pop-close');
if(tl&&sc){tl.classList.add('lsp-tools');sc.insertBefore(tl,sc.firstChild);if(x){x.classList.add('lsp-x');tl.appendChild(x);}}
/* keywords / features of the listing in the tag row above the title (category, sub-category, brand, condition, year …) */
var tags=sc&&sc.querySelector('.pop-tags');
if(tags){var have={};[].forEach.call(tags.children,function(e){have[e.textContent.trim().toLowerCase()]=1});
  var kw=[L.subcat,L.brand].concat((L.specs||[]).map(function(p){if(!p||!p[1])return '';var v=String(p[1]);return /^[\d.,]+$/.test(v)&&!/^(19|20)\d\d$/.test(v)?p[0]+': '+v:v})).concat([L.city]);
  kw.forEach(function(k){k=String(k||'').trim();if(!k||k.length>28||have[k.toLowerCase()])return;have[k.toLowerCase()]=1;
    var e=document.createElement('span');e.className='lsp-kw';e.textContent=k;tags.appendChild(e);});}
/* the line under the title: place, city and category fill the gap before the date */
var loc=sc&&sc.querySelector('.pop-loc');
if(loc){var b=loc.querySelector('b'),more=[L.city&&L.city!==L.area?L.city:'',L.cat,L.subcat].filter(Boolean);
  if(b&&more.length){var e=document.createElement('span');e.className='lsp-more';e.textContent='· '+more.join(' · ');b.insertAdjacentElement('afterend',e);}}
/* phone/tablet (owner, 2026-12-25: "megragad lent az ár … mintha duplán megjelennének a gombok"): the price + contact row is not
   stuck to the bottom behind the Search tab – it stands under the title and moves with the page; the share strip fades out
   before it slides under the header, so two rows of icons never touch. PC keeps the fixed row at the panel's bottom. */
var bar=side&&side.querySelector(':scope>.pop-bar'),mq=matchMedia('(max-width:900px)');
function place(){if(!bar||!sc)return;if(mq.matches){if(loc)loc.insertAdjacentElement('afterend',bar);else sc.insertBefore(bar,tl?tl.nextSibling:sc.firstChild);}else side.insertBefore(bar,sc.nextSibling);}
place();if(mq.addEventListener)mq.addEventListener('change',place);
var hdr=document.querySelector('.hdr');
function fade(){if(!tl)return;tl.classList.toggle('lsp-gone',mq.matches&&tl.getBoundingClientRect().top<(hdr?hdr.getBoundingClientRect().bottom:0)+4);}
if(hdr)hdr.addEventListener('transitionend',fade);   /* the header slides out / in (js/hdrhide.js) */
addEventListener('scroll',fade,{passive:true});addEventListener('resize',fade);addEventListener('load',fade);requestAnimationFrame(fade);
if(window.ResizeObserver)new ResizeObserver(fade).observe(document.body);   /* the page is still growing while it loads */
/* here the page scrolls, not the panel: Contact seller and the reviews tile go to their part, Map brings the photo/map into view */
function to(el){if(el)scrollTo({top:Math.max(0,el.getBoundingClientRect().top+scrollY-(hdr?hdr.offsetHeight:0)-12),behavior:'smooth'});}
dlg.addEventListener('click',function(e){var b=e.target.closest('[data-pop=contact],[data-pop=rev],[data-pop=map]');if(!b||!mq.matches)return;
  if(b.dataset.pop==='map'){to(dlg.querySelector('.pop-gal'));return;}
  e.stopImmediatePropagation();e.preventDefault();to(dlg.querySelector(b.dataset.pop==='rev'?'#popRev':'#popContact'));},true);
/* the main page is fetched in advance, so the X takes you back at once */
var pf=document.createElement('link');pf.rel='prefetch';pf.href='/';document.head.appendChild(pf);
/* X = back to where the visitor came from on PHSAR.ASIA, else the main page */
dlg.addEventListener('click',function(e){
  var b=e.target.closest('[data-pop=close]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();
  html.classList.add('lsp-leave');   /* answers the tap at once */
  var r=document.referrer;if(r&&r.indexOf(location.origin)===0&&history.length>1)history.back();else location.href='/';
},true);
/* another listing (previous / next, a small card in the panel) opens its own page */
dlg.addEventListener('click',function(e){
  var b=e.target.closest('[data-pop=open][data-id],[data-pop=lprev],[data-pop=lnext]');if(!b)return;
  if(b.dataset.pop==='open'){e.stopImmediatePropagation();e.preventDefault();location.href='/listing/?id='+encodeURIComponent(b.dataset.id);}
},true);
})();
