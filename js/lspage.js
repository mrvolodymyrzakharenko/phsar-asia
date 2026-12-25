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
/* X = back to where the visitor came from on PHSAR.ASIA, else the main page */
dlg.addEventListener('click',function(e){
  var b=e.target.closest('[data-pop=close]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();
  var r=document.referrer;if(r&&r.indexOf(location.origin)===0&&history.length>1)history.back();else location.href='/';
},true);
/* another listing (previous / next, a small card in the panel) opens its own page */
dlg.addEventListener('click',function(e){
  var b=e.target.closest('[data-pop=open][data-id],[data-pop=lprev],[data-pop=lnext]');if(!b)return;
  if(b.dataset.pop==='open'){e.stopImmediatePropagation();e.preventDefault();location.href='/listing/?id='+encodeURIComponent(b.dataset.id);}
},true);
})();
