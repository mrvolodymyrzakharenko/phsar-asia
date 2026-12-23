/* PHSAR.ASIA – 1 or 2 listing cards per row on phones (owner, 2026-12-23).
   A small button at the right end of the filter bar switches the listings between two cards side by side (default) and
   one big card per row with a few details and the advertiser's own Telegram / Call buttons. The icon shows the view it
   switches to. Remembered per browser (phCards; a line in <head> sets html.cv1 before the page is drawn, so nothing
   flashes). The card you were looking at stays where it was. Styles: css/cardview.css. */
(function(){
var root=document.documentElement;
var ICON='<svg class="i1" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/></svg>'+
  '<svg class="i2" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="8.5" height="14" rx="2.2"/><rect x="13" y="5" width="8.5" height="14" rx="2.2"/></svg>';
function one(){return root.classList.contains('cv1');}
function label(){var t=one()?'Show 2 listings per row':'Show 1 listing per row';
  document.querySelectorAll('.cv-btn').forEach(function(b){b.setAttribute('aria-label',t);});}
function btn(p){if(!p||p.querySelector(':scope > .cv-btn'))return;
  var b=document.createElement('button');b.type='button';b.className='cv-btn';b.innerHTML=ICON;p.appendChild(b);}
document.querySelectorAll('#sbox .hs-bot,.ps-cf .hs-bot').forEach(btn);
var nr=document.getElementById('newRow');if(nr&&nr.closest('.block'))btn(nr.closest('.block').querySelector('.bh'));
label();

/* extra lines of the big card */
var BY={},S=window.PH_SELLERS||{};(window.PH_LISTINGS||[]).forEach(function(l){BY[l.id]=l;});
function tgName(t){t=String(t||'').trim().replace(/^@/,'').replace(/^(https?:\/\/)?(t\.me|telegram\.me)\//i,'');return /^[A-Za-z]\w{3,31}$/.test(t)?t:'';}
function digits(p){p=String(p||'').replace(/[^\d+]/g,'');return !p?'':p.charAt(0)==='+'?p.slice(1):p.charAt(0)==='0'?'855'+p.slice(1):p;}
function el(tag,cls,txt){var e=document.createElement(tag);e.className=cls;if(txt!=null)e.textContent=txt;return e;}
document.querySelectorAll('#newRow .card,#lpGrid .card').forEach(function(c){
  var m=(c.getAttribute('href')||'').match(/id=([\w-]+)/),l=m&&BY[m[1]],cb=c.querySelector('.cb');if(!l||!cb)return;
  var sp=(l.specs||[]).filter(function(x){return x&&x[1]&&String(x[1]).length<=24;}).slice(0,4);
  if(sp.length){var d=el('div','cv-sp');sp.forEach(function(x){d.appendChild(el('span','',x[1]));});cb.insertBefore(d,cb.querySelector('.ph-seller'));}
  var s=S[l.seller]||{},t=tgName(s.tg),p=digits(s.phone);if(!s.live||!t&&!p)return;
  var r=el('div','cv-ct'),b;
  if(t){b=el('button','tg','Telegram');b.type='button';b.dataset.go='https://t.me/'+t;r.appendChild(b);}
  if(p){b=el('button','call','Call');b.type='button';b.dataset.go='tel:+'+p;r.appendChild(b);}
  cb.appendChild(r);});

function toggle(){
  /* the first card on screen keeps its place */
  var a=[].find.call(document.querySelectorAll('#newRow .card,#lpGrid .card'),function(c){var r=c.getBoundingClientRect();return r.height&&r.bottom>90&&r.top<innerHeight;}),
    y=a&&a.getBoundingClientRect().top;
  function go(){var on=root.classList.toggle('cv1');try{localStorage.setItem('phCards',on?'1':'2');}catch(e){}label();
    if(a)scrollBy({top:a.getBoundingClientRect().top-y,behavior:'instant'});
    document.querySelectorAll('.ph-cards .pg').forEach(function(g){g.scrollLeft=0;});
    dispatchEvent(new Event('resize'));}
  if(window.PHSwap)PHSwap(go);else go();}
/* window + capture: runs before the card's own click (the listing popup) */
addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.cv-btn,.cv-ct button');if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(t.classList.contains('cv-btn'))return toggle();
  if(t.classList.contains('tg'))window.open(t.dataset.go,'_blank','noopener');else location.href=t.dataset.go;},true);
})();
