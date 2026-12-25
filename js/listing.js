/* PHSAR.ASIA – a listing's own page (api/listing.js; owner, 2026-12-23): photo change, Save, Share and the view count.
   Everything readable is already in the HTML; this only adds the buttons' work. Loaded before js/saves.js, which needs
   PH_LISTINGS to know this is a real listing (so ♥ also goes to the account). */
(function(){
var ls=document.getElementById('ls');if(!ls)return;
var id=ls.dataset.id,img=document.getElementById('lsImg'),bl=document.getElementById('lsBlur'),th=[].slice.call(ls.querySelectorAll('.ls-th a')),i=0;
window.PH_LISTINGS=[{id:id,live:true}];
function go(n){if(!th.length)return;i=(n+th.length)%th.length;img.src=th[i].href;img.alt=th[i].dataset.alt||'';if(bl)bl.style.backgroundImage='url("'+th[i].href+'")';img.classList.remove('fade');void img.offsetWidth;img.classList.add('fade');
  th.forEach(function(a,k){if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});}
var box=ls.querySelector('.lsc-gal')||ls.querySelector('.ls-ph'),x0=null;
box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
box.addEventListener('touchend',function(e){if(x0==null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>40)go(i+(d<0?1:-1))});
var sv=ls.querySelector('[data-a=save]');
function paint(){if(window.PH_SAVES)sv.setAttribute('aria-pressed',PH_SAVES.has(id))}
addEventListener('ph-saves',paint);addEventListener('load',paint);
ls.addEventListener('click',function(e){
  var t=e.target.closest('.ls-th a');if(t&&!e.ctrlKey&&!e.metaKey){e.preventDefault();go(+t.dataset.i);return;}
  var c=e.target.closest('[data-a=contact]');if(c){e.preventDefault();var sel=document.getElementById('lsSel');
    if(matchMedia('(min-width:901px)').matches){var sc=ls.querySelector('.lsc-scroll');sc.scrollTo({top:sel.offsetTop-sc.offsetTop-20,behavior:'smooth'});}else sel.scrollIntoView({behavior:'smooth',block:'center'});
    sel.classList.remove('lsc-hi');void sel.offsetWidth;sel.classList.add('lsc-hi');return;}
  var n=e.target.closest('[data-ls]');if(n){go(i+ +n.dataset.ls);return;}
  var b=e.target.closest('[data-a]');if(!b)return;
  if(b.dataset.a==='save'&&window.PH_SAVES)PH_SAVES.toggle(id).then(paint);
  if(b.dataset.a==='share'){var u=document.querySelector('link[rel=canonical]').href;
    if(navigator.share)navigator.share({title:document.title,url:u}).catch(function(){});
    else if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){b.textContent='Link copied';setTimeout(function(){b.textContent='Share'},2000)},function(){prompt('',u)});
    else prompt('',u);}
});
if(window.PH_DB&&!/bot|crawl|spider/i.test(navigator.userAgent))PH_DB.rpc('phsar_listing',{p_code:id}).catch(function(){});   /* counts one view, like the popup */
})();
