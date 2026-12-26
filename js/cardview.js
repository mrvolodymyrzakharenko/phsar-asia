/* PHSAR.ASIA – 1 or 2 listing cards per row on phones (owner, 2026-12-23).
   A small button at the right end of the filter bar switches the listings between two cards side by side (default) and
   one big card per row with a few details. The advertiser's own Telegram / Call (the owner: Telegram / WhatsApp) buttons are on the cards in every view. The icon shows the view it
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
  var b=document.createElement('button');b.type='button';b.className='cv-btn';
  b.innerHTML=ICON+'<span>'+(root.classList.contains('lg-km')?'របៀបមើល':'View')+'</span>';   /* label (owner, 2026-12-23); own Khmer word: "way of viewing" */
  p.appendChild(b);}
document.querySelectorAll('#sbox .hs-bot,.ps-cf .hs-bot').forEach(btn);
var nr=document.getElementById('newRow');if(nr&&nr.closest('.block'))btn(nr.closest('.block').querySelector('.bh'));
label();

/* extra lines of the big card */
var BY={},S=window.PH_SELLERS||{};(window.PH_LISTINGS||[]).forEach(function(l){BY[l.id]=l;});
function tgName(t){t=String(t||'').trim().replace(/^@/,'').replace(/^(https?:\/\/)?(t\.me|telegram\.me)\//i,'');return /^[A-Za-z]\w{3,31}$/.test(t)?t:'';}
function digits(p){p=String(p||'').replace(/[^\d+]/g,'');return !p?'':p.charAt(0)==='+'?p.slice(1):p.charAt(0)==='0'?'855'+p.slice(1):p;}
var TG='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.7 4.1 3.1 10.9c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 1.7 5.3c.2.6.1.8.7.8.5 0 .7-.2.9-.5l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.3c.3-1.2-.5-1.8-1.4-1.5z"/></svg>',
  CL='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
var WAI='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2A9.7 9.7 0 0 0 3.7 16.9L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z"/></svg>',OWN='855963068590';   /* owner, 2026-12-23: nobody calls him – his own number gets WhatsApp instead of Call */
function btnIc(cls,ic,txt){var b=el('button',cls);b.type='button';b.setAttribute('aria-label',txt);b.innerHTML=ic;b.appendChild(el('span','',txt));return b;}
/* short text for the card: no emoji or bullets, no unfilled "[ ]" lines, no phone numbers or links (the contact buttons are right below), not the title again */
function brief(d,t){var n=function(x){return x.toLowerCase().replace(/[\s\u200b.,!:–-]+/g,'');},T=n(String(t||''));
  return String(d||'').split(/\n+/).map(function(x){return x.replace(/[\u2190-\u2bff\ufe0f\u200d]|[\ud83c-\ud83e][\udc00-\udfff]/g,'').replace(/^[\s•*·–-]+/,'').replace(/\s+/g,' ').trim();})
    .filter(function(x){return x.length>2&&!/\[.*\]/.test(x)&&!/https?:|www\.|t\.me\//i.test(x)&&!/\d[\d\s().-]{7,}\d/.test(x)&&!/^(hotline|telegram|whatsapp|tel|phone|website)\s*:?$/i.test(x)&&n(x)!==T;})
    .join(' ').slice(0,220);}
function el(tag,cls,txt){var e=document.createElement(tag);e.className=cls;if(txt!=null)e.textContent=txt;return e;}
document.querySelectorAll('#newRow .card,#lpGrid .card,.ph-brow .card').forEach(function(c){
  var m=(c.getAttribute('href')||'').match(/id=([\w-]+)/),l=m&&BY[m[1]],cb=c.querySelector('.cb');if(!l||!cb)return;
  var sp=(l.specs||[]).filter(function(x){return x&&x[1]&&String(x[1]).length<=24;}).slice(0,4);
  if(sp.length){var d=el('div','cv-sp');sp.forEach(function(x){d.appendChild(el('span','',x[1]));});cb.insertBefore(d,cb.querySelector('.ph-seller'));}
  /* phone, one card per row (owner, 2026-12-25, "A"): the price, the condition etc. in the category line and two lines of the
     advertiser's own text – css/cardview.css shows them only there */
  var lo=cb.querySelector('.loc'),h=cb.querySelector('.ct');
  if(lo&&h){var pr=el('div','cv-pr'+(l.price==='Price on request'?' por':''));pr.appendChild(el('b','',l.price));if(l.unit)pr.appendChild(el('small','',l.unit));cb.insertBefore(pr,lo);
    sp.filter(function(x){return !/^[\d.,]+$/.test(x[1])||/^(19|20)\d\d$/.test(x[1]);}).slice(0,3).forEach(function(x){lo.appendChild(el('span','cv-in',x[1]));});
    var tx=brief(l.desc,l.title);if(tx){var de=el('div','cv-ds',tx);de.setAttribute('data-notr','');cb.insertBefore(de,cb.querySelector('.ph-seller'));}}
  /* owner 2026-12-26: title (one line) · category + city · shop name | divider | Owner / Shop + Verified · the advertiser's Facebook, Instagram, TikTok icons */
  var sr=cb.querySelector('.ph-seller'),nm=sr&&sr.querySelector('.nm');
  if(nm){cb.classList.add('cvn');var nr=el('div','cv-nm'+(sr.classList.contains('v')?' v':'')),av=sr.querySelector('.av');if(av)nr.appendChild(av);nr.appendChild(nm);cb.insertBefore(nr,sr);
    var so=el('div','cv-soc');if(window.PHSoc&&(S[l.seller]||{}).live)so.innerHTML=PHSoc(S[l.seller],true);sr.insertAdjacentElement('afterend',so);}
  /* owner 2026-12-23: every contact the advertiser gave gets its button – Telegram, WhatsApp, Call */
  var s=S[l.seller]||{},t=tgName(s.tg),p=digits(s.phone),w=digits(s.wa);if(p===OWN&&!w)w=p;if(!s.live||!t&&!w&&!p)return;
  var r=el('div','cv-ct'),b;
  if(t){b=btnIc('tg',TG,'Telegram');b.dataset.go='https://t.me/'+t;r.appendChild(b);}
  if(w){b=btnIc('wa',WAI,'WhatsApp');b.dataset.go='https://wa.me/'+w;r.appendChild(b);}
  if(p&&p!==OWN){b=btnIc('call',CL,'Call');b.dataset.go='tel:+'+p;r.appendChild(b);}   /* owner 2026-12-23: a phone number → Call too (never on his own number) */
  if(r.children.length>2)r.classList.add('n3');
  cb.appendChild(r);});

function toggle(){
  /* the first card on screen keeps its place */
  var a=[].find.call(document.querySelectorAll('#newRow .card,#lpGrid .card,.ph-brow .card'),function(c){var r=c.getBoundingClientRect();return r.height&&r.bottom>90&&r.top<innerHeight;}),
    y=a&&a.getBoundingClientRect().top;
  function go(){var on=root.classList.toggle('cv1');try{localStorage.setItem('phCards',on?'1':'2');}catch(e){}label();
    if(a)scrollBy({top:a.getBoundingClientRect().top-y,behavior:'instant'});
    document.querySelectorAll('.ph-cards .pg').forEach(function(g){g.scrollLeft=0;});
    dispatchEvent(new Event('resize'));}
  if(window.PHSwap)PHSwap(go);else go();}
/* PC (from 1101px): 6 (default), 5 or 4 cards per row – a small 6 | 5 | 4 switch next to the Search button (owner, 2026-12-25).
   Remembered per browser (phCardsPc); the line in <head> sets html.cp5 / html.cp4 before the page is drawn. */
var KM=root.classList.contains('lg-km'),lp=document.getElementById('lpGrid');
function cols(){return root.classList.contains('cp4')?4:root.classList.contains('cp5')?5:6;}
function mark(){document.querySelectorAll('.cv-pc button').forEach(function(b){b.setAttribute('aria-pressed',String(+b.dataset.n===cols()));});}
function pcSwitch(p,before){if(!p)return;
  var w=el('div','cv-pc');w.setAttribute('role','group');w.setAttribute('aria-label',KM?'ចំនួនការផ្សាយក្នុងមួយជួរ':'Listings per row');
  [6,5,4].forEach(function(n){var b=el('button','',String(n)),t=KM?n+' ក្នុងមួយជួរ':n+' per row';b.type='button';b.dataset.n=n;b.title=t;b.setAttribute('aria-label',t);w.appendChild(b);});
  p.insertBefore(w,before);}
/* next to the Search button (owner, 2026-12-25); categories without a search bar keep it in the listings heading */
document.querySelectorAll('#sbox .hs-bot,.ps-cf .hs-bot').forEach(function(p){pcSwitch(p,p.querySelector('.hs-go'));});
if(nr&&nr.closest('.block')){var bh=nr.closest('.block').querySelector('.bh');if(bh)pcSwitch(bh,bh.querySelector('.more'));}
mark();
function setCols(n){if(n===cols())return;
  function step(){var c=nr&&nr.querySelector('.card:not(.ph-chide)');return c?c.getBoundingClientRect().width+(parseFloat(getComputedStyle(nr).columnGap)||0):0;}
  function go(){var s=step(),i=s?Math.round(nr.scrollLeft/s):0;
    root.classList.toggle('cp5',n===5);root.classList.toggle('cp4',n===4);try{localStorage.setItem('phCardsPc',n);}catch(e){}mark();
    if(s)nr.scrollTo({left:i*step(),behavior:'instant'});   /* the first card on screen stays the first */
    document.querySelectorAll('.ph-cards .pg').forEach(function(g){g.scrollLeft=0;});
    dispatchEvent(new Event('resize'));}
  if(window.PHSwap)PHSwap(go);else go();}
/* window + capture: runs before the card's own click (the listing popup) */
addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.cv-btn,.cv-ct button,.cv-pc button,.ph-soc .soc');if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(t.classList.contains('cv-btn'))return toggle();
  if(t.dataset.n)return setCols(+t.dataset.n);
  if(!t.classList.contains('call'))window.open(t.dataset.go,'_blank','noopener');else location.href=t.dataset.go;},true);
})();
