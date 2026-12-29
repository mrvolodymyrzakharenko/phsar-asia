/* PHSAR.ASIA search – one search for the whole page (owner, 2026-12-02).
   Three places, one search:
   1. Hero: one big input; under it Filters (count badge), the active filters as chips with ×, and Search.
   2. Filters box (#moreModal, centred card like every picker): I want to, City, Category, Budget, Min. price, Sort by,
      Seller, Listed within + the quick chips (New, Used, With photos, …). Its red button shows the live count.
      Filters apply on the page right away; typed words apply on Search / Enter.
   3. Round Search button in the bottom bar: card over a blurred page with the same input and a price slider
      ("Show N listings"). It opens with the hero's words and price, and writes them back when used.
   The page controls (hero input, the box's selects and chips) are the single source of truth – every place reads them,
   so they can never disagree. Matching cards stay, others get .ph-qhide; the category tiles keep their own .ph-chide.
   Data: window.PH_LISTINGS / PH_SELLERS (js/listings.js); later Supabase. */
(function(){
var L=window.PH_LISTINGS||[],SE=window.PH_SELLERS||{},BY={};L.forEach(function(l){BY[l.id]=l});
var form=document.getElementById('sbox'),hq=document.getElementById('hsQ'),hclr=form&&form.querySelector('.hs-clr'),
  chipsBox=form&&form.querySelector('.hs-chips'),fbtn=document.getElementById('moreBtn'),fn=fbtn&&fbtn.querySelector('.hs-n'),
  cityBtn=form&&form.querySelector('.hs-city'),modal=document.getElementById('moreModal'),panel=document.getElementById('morePanel'),
  done=modal&&modal.querySelector('.fm-done'),root=document.documentElement;
if(!form||!panel)return;
var STEPS=[0,10,25,50,100,250,500,1000,2500,5000,10000,25000,50000],TOP=STEPS.length-1;
var I={s:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>',
  x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'};
/* Phnom Penh districts used in the listings' area line */
var PP=/phnom penh|toul kork|tuol kork|bkk|boeung keng kang|daun penh|sen sok|toul tom poung|tuol tom poung|chroy changvar|chamkar mon|7 makara|russey keo|mean chey|chbar ampov|por sen chey|dangkor/;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(t){return String(t||'').toLowerCase()}
function num(p){return PHCity.usd(p)}
function fmt(n){return '$'+n.toLocaleString('en-US')}
function sel(n){return panel.querySelector('select[name="'+n+'"]')}
function chips(){return [].slice.call(panel.querySelectorAll('.ph-pchips .chip'))}
function chipName(c){return c.textContent.trim()}
function days(d){d=norm(d);if(d==='today')return 0;if(d==='yesterday')return 1;var m=d.match(/(\d+)\s*day/);if(m)return +m[1];m=d.match(/(\d+)\s*week/);if(m)return 7*m[1];return 999;}
function cityOf(l){if(l.city)return norm(PHCity.of(l));   /* real listings carry their city (owner, 2026-12-25: footer city links) */
  var a=norm(l.area);return PP.test(a)?'phnom penh':a;}
function cond(l){var c=(l.specs||[]).filter(function(s){return /condition/i.test(s[0])})[0],t=c?c[1]:l.title;
  return /\bnew\b/i.test(t)&&!/like new/i.test(t)?'new':'used';}

/* the whole search, read from the page controls (o = values the bottom card wants to try before writing them) */
function read(o){o=o||{};
  var on={};chips().forEach(function(c){if(c.classList.contains('on'))on[norm(chipName(c))]=1;});
  var lo=o.lo!=null?o.lo:(+sel('min').value||0),hi=o.hi!=null?o.hi:(+sel('max').value||Infinity);
  var cd=on['new']&&!on['used']?'new':(on['used']&&!on['new']?'used':'');
  return {q:o.q!=null?o.q:hq.value,words:norm(o.q!=null?o.q:hq.value).split(/\s+/).filter(Boolean),
    city:norm(o.city!=null?o.city:sel('city').value),cat:norm(sel('cat').value),lo:lo,hi:hi,cond:cd,by:norm(sel('by').value),dd:+sel('days').value||0,
    owner:!!on['from owner'],verified:!!on['verified sellers'],photos:!!on['with photos'],nego:!!on['negotiable'],deliv:!!on['delivery']};}
function match(l,s,withCat){var se=SE[l.seller]||{},h=norm(l.title+' '+l.desc+' '+l.cat+' '+l.area+' '+(se.name||'')),p=num(l.price);
  if(withCat&&s.cat&&norm(l.cat)!==s.cat)return false;
  if(s.city&&s.city!=='all'&&cityOf(l).split('|').indexOf(s.city)<0)return false;
  if(p<s.lo||p>s.hi||!p&&s.hi!==Infinity)return false;   /* no price = never inside a budget */
  if(s.cond&&cond(l)!==s.cond)return false;
  if(s.by&&norm(se.type)!==s.by)return false;
  if(s.owner&&norm(se.type)!=='owner')return false;
  if(s.verified&&!se.verified)return false;
  if(s.dd&&days(l.date)>=s.dd)return false;
  if(s.photos&&!(l.photos||[]).length)return false;
  if(s.nego&&!/negotiab/i.test(l.desc||''))return false;
  if(s.deliv&&!/deliver/i.test(l.desc||''))return false;
  return s.words.every(function(w){return h.indexOf(w)>=0});}
function count(s){return L.filter(function(l){return match(l,s,true)}).length;}
function nL(n){return n.toLocaleString('en-US')+' listing'+(n===1?'':'s');}

/* active filters as chips under the hero input (Category has its own tiles) */
function actives(){var a=[];
  chips().forEach(function(c){if(c.classList.contains('on'))a.push({t:chipName(c),off:function(){c.click();}});});
  ['city','max','min','by','days','sort'].forEach(function(n){var x=sel(n);if(x&&x.value)a.push({t:x.options[x.selectedIndex].textContent,off:function(){x.selectedIndex=0;x.dispatchEvent(new Event('change',{bubbles:true}));}});});
  if(sel('want').value==='sell')a.push({t:'Sell',off:function(){var x=sel('want');x.selectedIndex=0;x.dispatchEvent(new Event('change',{bubbles:true}));}});
  return a;}
var ACT=[];
function renderChips(){ACT=actives();
  chipsBox.innerHTML=ACT.map(function(a,i){return '<button type="button" class="hs-chip" data-i="'+i+'" aria-label="Remove '+esc(a.t)+'"><span>'+esc(a.t)+'</span>'+I.x+'</button>';}).join('');
  chipsBox.hidden=!ACT.length;form.classList.toggle('has-chips',!!ACT.length);
  fn.hidden=!ACT.length;fn.textContent=ACT.length;
}
chipsBox.addEventListener('click',function(e){var b=e.target.closest('.hs-chip');if(b&&ACT[+b.dataset.i])ACT[+b.dataset.i].off();});

/* the page: only matching cards stay; empty rows disappear; sort by price if asked */
var bar;
function anyOn(s){return !!(s.words.length||(s.city&&s.city!=='all')||s.lo||s.hi!==Infinity||s.cond||s.by||s.dd||s.owner||s.verified||s.photos||s.nego||s.deliv);}
function blocks(){var total=0;document.querySelectorAll('.ph-cards').forEach(function(row){var blk=row.closest('.block');
  var n=[].filter.call(row.querySelectorAll('.card'),function(c){return !c.classList.contains('ph-chide')&&!c.classList.contains('ph-hide')&&!c.classList.contains('ph-qhide')&&!c.classList.contains('ph-shide')}).length;
  if(blk)blk.hidden=n===0;total+=n;});return total;}
function applyPage(scroll){var s=read(),srt=sel('sort').value;
  document.querySelectorAll('.ph-cards .card').forEach(function(c){var m=(c.getAttribute('href')||'').match(/id=([\w-]+)/),l=m&&BY[m[1]];
    c.classList.toggle('ph-qhide',!!l&&!match(l,s,false));
    c.style.order=l&&srt?String(srt==='cheap'?(num(l.price)?Math.round(num(l.price)*100):2e9):-Math.round(num(l.price)*100)):'';});
  if(srt)document.querySelectorAll('.ph-cards').forEach(function(r){r.scrollLeft=0;});
  var shown=blocks(),on=anyOn(s);
  if(!bar){bar=document.createElement('div');bar.className='sp-bar';bar.hidden=true;
    bar.innerHTML='<button type="button" class="sp-bt"></button><button type="button" class="sp-bc">'+I.x+'<span>Clear</span></button>';
    bar.querySelector('.sp-bc').addEventListener('click',clearAll);
    bar.querySelector('.sp-bt').addEventListener('click',function(){hq.focus();scrollTo({top:0,behavior:'smooth'});});
    var first=document.querySelector('.ph-first')||document.querySelector('.block');if(first)first.before(bar);}
  var t=s.q.trim(),n=count(s);
  bar.querySelector('.sp-bt').innerHTML=I.s+'<span>'+(n?'<b>'+nL(n)+'</b>':'<b>No listings found</b>')+(t?' for “'+esc(t)+'”':'')+(ACT.length?' · '+esc(ACT.map(function(a){return a.t}).join(', ')):'')+'</span>';
  bar.hidden=!on;
  var em=document.getElementById('phEmpty');if(em){if(on){em.hidden=shown>0;em.textContent='No listings match this search.';em._q=1;}
    else if(em._q){em._q=0;em.hidden=shown>0||!sel('cat').value;em.textContent='No listings in this category yet.';}}   /* search cleared: its note goes too */
  if(scroll&&on&&bar){var y=bar.getBoundingClientRect().top+scrollY-80;scrollTo({top:Math.max(0,y),behavior:'smooth'});}
  writeUrl();}
/* every filter change fades the listings out and back in (js/reveal.js PHSwap) */
function update(scroll){renderChips();if(window.PHSwap)PHSwap(function(){applyPage(scroll)});else applyPage(scroll);if(done)done.innerHTML=boxBtn();}
function boxBtn(){var n=count(read());return n?I.s+'<span>Show '+nL(n)+'</span>':'<span>No listings found</span>';}
function clearAll(){hq.value='';hclr.hidden=true;chips().forEach(function(c){c.classList.remove('on')});
  ['want','city','max','min','by','days','sort'].forEach(function(n){sel(n).selectedIndex=0;});
  var vc=panel.querySelector('[data-vonly]');function unV(){if(vc)document.querySelectorAll('.card.ph-hide').forEach(function(c){c.classList.remove('ph-hide')});}if(window.PHSwap)PHSwap(unV);else unV();
  update(false);}

/* URL keeps the search, so a link or reload shows the same results */
var KEYS=['q','city','max','min','by','days','sort','want'];
function writeUrl(){var u=new URLSearchParams(location.search);
  KEYS.forEach(function(k){var v=k==='q'?hq.value.trim():sel(k).value;if(v&&!(k==='want'&&v==='buy'))u.set(k,v);else u.delete(k);});
  var f=chips().filter(function(c){return c.classList.contains('on')}).map(function(c){return norm(chipName(c)).replace(/\s+/g,'-')});
  if(f.length)u.set('f',f.join(','));else u.delete('f');
  var q=u.toString();history.replaceState(null,'',location.pathname+(q?'?'+q:'')+location.hash);}
function setSel(x,v,label){if(!v)return;if(![].some.call(x.options,function(o){return o.value===String(v)})){var o=document.createElement('option');o.value=v;o.textContent=label||v;
    var after=[].filter.call(x.options,function(o){return o.value&&+o.value<+v}).pop();if(after)after.after(o);else x.add(o,1);}x.value=String(v);}
(function readUrl(){var u=new URLSearchParams(location.search);
  if(u.get('q'))hq.value=u.get('q');
  ['city','by','days','sort','want'].forEach(function(k){var v=u.get(k);if(v&&[].some.call(sel(k).options,function(o){return o.value===v}))sel(k).value=v;});
  if(u.get('max'))setSel(sel('max'),u.get('max'),'≤ '+fmt(+u.get('max')));
  if(u.get('min'))setSel(sel('min'),u.get('min'),'≥ '+fmt(+u.get('min')));
  var f=(u.get('f')||'').split(',');chips().forEach(function(c){if(f.indexOf(norm(chipName(c)).replace(/\s+/g,'-'))>=0)c.classList.add('on');});
  hclr.hidden=!hq.value;})();

/* hero events */
form.addEventListener('submit',function(e){e.preventDefault();hq.blur();update(true);});
hq.addEventListener('input',function(){hclr.hidden=!hq.value;if(!hq.value)update(false);});
hclr.addEventListener('click',function(){hq.value='';hclr.hidden=true;update(false);hq.focus();});
panel.addEventListener('change',function(e){if(e.target.tagName==='SELECT')update(false);});
document.addEventListener('click',function(e){if(e.target.closest('.ph-pchips .chip,#resetBtn'))setTimeout(function(){
  if(e.target.closest('#resetBtn')){var c=sel('cat');c.dispatchEvent(new Event('change',{bubbles:true}));}update(false);},0);});
addEventListener('ph-cat',function(){setTimeout(function(){applyPage(false);if(done)done.innerHTML=boxBtn();},0);});

/* Filters box open / close (× / Show results / outside / Esc) */
window.phMore=function(on){if(!modal||on===!modal.hidden)return;
  if(on){if(modal.parentNode!==document.body)document.body.appendChild(modal);done.innerHTML=boxBtn();modal.hidden=false;root.classList.add('fm-open');requestAnimationFrame(function(){modal.classList.add('open');});}
  else{modal.classList.remove('open');root.classList.remove('fm-open');setTimeout(function(){if(!modal.classList.contains('open'))modal.hidden=true;},260);fbtn.focus({preventScroll:true});}
  fbtn.setAttribute('aria-expanded',on);fbtn.classList.toggle('on',on);};
if(modal)document.body.appendChild(modal);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&modal&&!modal.hidden&&!root.classList.contains('pk-open'))window.phMore(false);});

/* ---------- bottom-bar card (owner, 2026-12-03: "extra szuper", works on phones too) ----------
   Empty input: Recent searches (this browser) + Popular chips.  Typing: live results – category chips with counts and
   up to 3 listings (tap = opens the listing popup).  Under it: City chips, price slider with a small histogram and
   4 quick price chips.  The red button counts up live; with 0 results it turns into a Telegram button.
   Phone keyboard open: City + Price step aside, the card fills the space and the button sits right above the keyboard.
   Never scrolls: chips and rows that do not fit are left out. Drag the card up or down to close it. */
var btn=document.querySelector('.bnav-search');
var sp,q,clr,mic,box,sug,locBox,hist,preBox,r1,r2,fl,pl,go,city='',shownN=0,raf=0;
var POP=['iPhone','Honda','Condo','PlayStation','MacBook','Camera','Sofa','Headphones'];
var CITY4=['Phnom Penh','Siem Reap','Battambang'];
var PRE=[[0,4,'Up to $100'],[4,6,'$100–500'],[6,8,'$500–2.5k'],[8,TOP,'$2.5k+']];
var J={clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  up:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>',
  mic:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  tg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M20.7 4.1 3.1 10.9c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 1.7 5.3c.2.6.1.8.7.8.5 0 .7-.2.9-.5l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.3c.3-1.2-.5-1.8-1.4-1.5z"/></svg>',
  go:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'};
function recent(){try{return JSON.parse(localStorage.getItem('ph_recent')||'[]')}catch(e){return []}}
function setRecent(a){try{localStorage.setItem('ph_recent',JSON.stringify(a.slice(0,8)))}catch(e){}}
function remember(t){t=t.trim();if(!t)return;setRecent([t].concat(recent().filter(function(x){return norm(x)!==norm(t)})));}
function hl(t,words){t=esc(t);words.forEach(function(w){if(w.length<2)return;var e=esc(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');t=t.replace(new RegExp('('+e+')','ig'),'<mark>$1</mark>');});return t;}
function catKey(c){return norm(c).replace(/\s+/g,'-');}
function range(){var a=+r1.value,b=+r2.value;return {a:a,b:b,lo:STEPS[a],hi:b<TOP?STEPS[b]:Infinity};}
function cur(){var r=range();return read({q:q.value,lo:r.lo,hi:r.hi,city:city});}

function build(){
  sp=document.createElement('div');sp.className='sp';sp.hidden=true;
  sp.innerHTML='<div class="sp-back"></div>'+
  '<div class="sp-box" role="dialog" aria-modal="true" aria-label="Search">'+
   '<button type="button" class="sp-close">'+I.x+'<span>Close search</span></button>'+
   '<div class="sp-head"><label class="sp-in">'+I.s+'<input type="search" placeholder="Search…" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="search" enterkeyhint="search" aria-label="Search">'+
   '<button type="button" class="sp-clr" hidden aria-label="Clear">'+I.x+'</button>'+
   '<button type="button" class="sp-mic" hidden aria-label="Search by voice">'+J.mic+'</button></label></div>'+
   '<div class="sp-sug" aria-live="polite"></div>'+
   '<div class="sp-loc" role="group" aria-label="City"></div>'+
   '<div class="sp-price"><p class="sp-ph"><span>Price</span><b class="sp-pl">Any price</b></p>'+
    '<div class="sp-hist" aria-hidden="true"></div>'+
    '<div class="sp-rng"><span class="tr"></span><span class="fl"></span>'+
    '<input type="range" class="r1" min="0" max="'+TOP+'" step="1" value="0" aria-label="Minimum price">'+
    '<input type="range" class="r2" min="0" max="'+TOP+'" step="1" value="'+TOP+'" aria-label="Maximum price"></div>'+
    '<div class="sp-pre">'+PRE.map(function(p,i){return '<button type="button" data-p="'+i+'">'+p[2]+'</button>'}).join('')+'</div></div>'+
   '<button type="button" class="sp-go"></button>'+
  '</div>';
  document.body.appendChild(sp);
  box=sp.querySelector('.sp-box');q=sp.querySelector('input[type=search]');clr=sp.querySelector('.sp-clr');mic=sp.querySelector('.sp-mic');
  sug=sp.querySelector('.sp-sug');locBox=sp.querySelector('.sp-loc');hist=sp.querySelector('.sp-hist');preBox=sp.querySelector('.sp-pre');
  r1=sp.querySelector('.r1');r2=sp.querySelector('.r2');fl=sp.querySelector('.fl');pl=sp.querySelector('.sp-pl');go=sp.querySelector('.sp-go');
  sp.querySelector('.sp-back').addEventListener('click',close);
  sp.querySelector('.sp-close').addEventListener('click',close);
  q.addEventListener('input',run);
  q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();go.click();}});
  clr.addEventListener('click',function(){q.value='';run();q.focus();});
  function slide(e){var a=+r1.value,b=+r2.value;if(a>b){if(e.target===r1)r1.value=b;else r2.value=a;}run();}
  r1.addEventListener('input',slide);r2.addEventListener('input',slide);
  preBox.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var p=PRE[+b.dataset.p];
    if(b.classList.contains('on')){r1.value=0;r2.value=TOP;}else{r1.value=p[0];r2.value=p[1];}run();});
  locBox.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;city=b.dataset.c;run();});
  /* chips and live results */
  sug.addEventListener('click',function(e){
    var x=e.target.closest('[data-rx]');if(x){setRecent(recent().filter(function(t){return t!==x.dataset.rx}));run();q.focus({preventScroll:true});return;}
    var t=e.target.closest('[data-q]');if(t){q.value=t.dataset.q;run();q.focus({preventScroll:true});return;}
    var c=e.target.closest('[data-cat]');if(c){apply(c.dataset.cat);return;}
    var r=e.target.closest('[data-id]');if(r){remember(q.value);close();if(window.PHPopup)setTimeout(function(){PHPopup.open(r.dataset.id,true)},120);else location.href='/listing/?id='+r.dataset.id;}
  });
  go.addEventListener('click',function(){
    if(go.classList.contains('tg')){window.open('https://t.me/phsar_asia','_blank','noopener');return;}
    apply('');});
  sp.addEventListener('keydown',function(e){if(e.key==='Escape'&&!document.querySelector('.pop:not([hidden])')){e.preventDefault();close();}});
  /* voice search where the browser has it */
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){mic.hidden=false;var rec=null;
    mic.addEventListener('click',function(){if(rec){rec.stop();return;}
      try{rec=new SR();rec.lang='en-US';rec.interimResults=true;rec.maxAlternatives=1;}catch(err){rec=null;return;}
      mic.classList.add('on');
      rec.onresult=function(ev){var t='';for(var i=0;i<ev.results.length;i++)t+=ev.results[i][0].transcript;q.value=t.replace(/[.?!]$/,'');run();};
      rec.onend=rec.onerror=function(){mic.classList.remove('on');rec=null;};
      rec.start();});}
  /* drag the card up or down (from anywhere but the controls) to close it */
  var y0=null,dy=0;
  box.addEventListener('touchstart',function(e){if(e.target.closest('input,button,a,.sp-rng')&&!e.target.closest('.sp-close'))return;y0=e.touches[0].clientY;dy=0;box.style.transition='none';},{passive:true});
  box.addEventListener('touchmove',function(e){if(y0==null)return;dy=e.touches[0].clientY-y0;box.style.transform='translateY('+dy*.6+'px)';box.style.opacity=String(Math.max(.4,1-Math.abs(dy)/400));},{passive:true});
  box.addEventListener('touchend',function(){if(y0==null)return;y0=null;box.style.transition='';box.style.transform='';box.style.opacity='';if(Math.abs(dy)>70)close();});
  /* the card never reaches under the phone keyboard; with the keyboard open it fills the space above it */
  if(window.visualViewport){var vv=window.visualViewport;sp._fit=function(){if(!sp||sp.hidden)return;
    var kb=matchMedia('(pointer:coarse)').matches&&vv.height<innerHeight-140&&document.activeElement===q;
    sp.classList.toggle('kb',kb);
    var top=box.getBoundingClientRect().top,mh=Math.max(160,Math.min(vv.height+vv.offsetTop,kb?1e5:innerHeight-112)-top-10);
    box.style.maxHeight=mh+'px';box.style.height=kb?mh+'px':'';trim();};
    vv.addEventListener('resize',sp._fit);vv.addEventListener('scroll',sp._fit);
    q.addEventListener('focus',function(){setTimeout(sp._fit,60)});q.addEventListener('blur',function(){setTimeout(sp._fit,60)});}
}
/* write the card's search to the page and close (cat: also open that category) */
function apply(cat){var r=range();
  remember(q.value);hq.value=q.value;hclr.hidden=!hq.value;
  if(r.a>0)setSel(sel('min'),STEPS[r.a],'≥ '+fmt(STEPS[r.a]));else sel('min').value='';
  if(r.b<TOP)setSel(sel('max'),STEPS[r.b],'≤ '+fmt(STEPS[r.b]));else sel('max').value='';
  sel('city').value=city==='all'?'':city;
  if(cat){var t=document.querySelector('.ph-cats a[data-cat="'+cat+'"]');if(t&&!t.classList.contains('on'))t.click();}
  update(true);close();}
function near(v){var i=0;for(var k=0;k<STEPS.length;k++)if(STEPS[k]<=v)i=k;return i;}
/* chips that do not fit their single row are left out; result rows too if the card is full */
function trim(){if(!sp||sp.hidden)return;
  sp.querySelectorAll('.sp-chs').forEach(function(row){var k=[].slice.call(row.children);k.forEach(function(c){c.hidden=false;});
    var w=row.clientWidth;k.forEach(function(c){if(c.offsetLeft-row.offsetLeft+c.offsetWidth>w+1)c.hidden=true;});});
  var rows=[].slice.call(sug.querySelectorAll('.sp-r'));rows.forEach(function(r){r.hidden=false;});
  var cap=parseFloat(box.style.maxHeight)||box.clientHeight;
  while(rows.length>1&&box.scrollHeight>cap+1){rows.pop().hidden=true;}}
function renderSug(s){var v=q.value.trim(),h='';
  if(!v){var rc=recent();
    if(rc.length)h+='<div class="sp-row"><span class="sp-lb">Recent</span><div class="sp-chs">'+rc.map(function(t){
      return '<span class="sp-ch sp-rc"><button type="button" data-q="'+esc(t)+'">'+J.clock+'<span>'+esc(t)+'</span></button><button type="button" class="sp-rx" data-rx="'+esc(t)+'" aria-label="Remove '+esc(t)+'">'+I.x+'</button></span>';}).join('')+'</div></div>';
    h+='<div class="sp-row"><span class="sp-lb">Popular</span><div class="sp-chs">'+POP.map(function(t){
      return '<button type="button" class="sp-ch" data-q="'+esc(t)+'">'+J.up+'<span>'+esc(t)+'</span></button>';}).join('')+'</div></div>';
  }else{
    var all=L.filter(function(l){return match(l,s,false)}).sort(function(a,b){return (b.top?1:0)-(a.top?1:0)}),cats={},order=[];
    all.forEach(function(l){var k=catKey(l.cat);if(!cats[k]){cats[k]={n:0,t:l.cat};order.push(k);}cats[k].n++;});
    if(all.length){
      h+='<div class="sp-chs sp-cats">'+order.map(function(k){return '<button type="button" class="sp-ch sp-cat" data-cat="'+k+'"><span>'+esc(cats[k].t)+'</span><b>'+cats[k].n+'</b></button>';}).join('')+'</div>';
      h+='<div class="sp-res">'+all.slice(0,3).map(function(l,i){var ph=(l.photos||[])[0];
        return '<button type="button" class="sp-r" data-id="'+l.id+'" style="animation-delay:'+(i*45)+'ms">'+(ph?'<img src="'+esc(ph.replace(/w=\d+/,'w=200'))+'" alt="" loading="lazy">':'<i class="sp-ni"></i>')+
          '<span class="t"><b>'+hl(l.title,s.words)+'</b><span>'+esc(l.area)+' · '+esc(l.date)+'</span></span><em>'+esc(l.price)+(l.unit?'<small>'+esc(l.unit)+'</small>':'')+'</em>'+J.go+'</button>';}).join('')+'</div>';
    }else h+='<p class="sp-none">Nothing for “'+esc(v)+'” yet – new listings arrive every day.</p>';
  }
  if(sug._h!==h){sug._h=h;sug.innerHTML=h;}}
function renderLoc(){var c=city&&city!=='all'?city:'',list=CITY4.slice();
  if(c&&!list.some(function(x){return norm(x)===norm(c)}))list[2]=c;
  locBox.innerHTML='<button type="button" data-c=""'+(!c?' class="on"':'')+'>'+J.pin+'<span>All</span></button>'+
    list.map(function(x){return '<button type="button" data-c="'+esc(x)+'"'+(norm(x)===norm(c)?' class="on"':'')+'><span>'+esc(x)+'</span></button>';}).join('');}
function renderHist(a,b,s){var o={};for(var k in s)o[k]=s[k];o.lo=0;o.hi=Infinity;
  var n=[];for(var i=0;i<TOP;i++)n.push(0);
  L.forEach(function(l){if(!match(l,o,true))return;var p=num(l.price),i=Math.min(TOP-1,near(p));n[i]++;});
  var mx=Math.max.apply(null,n)||1;
  hist.innerHTML=n.map(function(v,i){return '<i class="'+(i>=a&&i<b?'in':'')+'" style="height:'+(v?Math.max(18,v/mx*100):6)+'%"></i>';}).join('');}
function countTo(n){cancelAnimationFrame(raf);var from=shownN,t0=performance.now(),el=go.querySelector('.sp-n');shownN=n;if(!el)return;
  if(from===n||matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=n.toLocaleString('en-US');return;}
  (function step(t){var k=Math.min(1,(t-t0)/380),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(n-from)*e).toLocaleString('en-US');if(k<1)raf=requestAnimationFrame(step);})(t0);}
function run(){
  var r=range(),v=q.value;
  fl.style.left=(r.a/TOP*100)+'%';fl.style.right=(100-r.b/TOP*100)+'%';
  pl.textContent=(r.lo<=0&&r.hi===Infinity)?'Any price':(r.lo<=0?'Up to '+fmt(r.hi):(r.hi===Infinity?'From '+fmt(r.lo):fmt(r.lo)+' – '+fmt(r.hi)));
  preBox.querySelectorAll('button').forEach(function(b){var p=PRE[+b.dataset.p];b.classList.toggle('on',r.a===p[0]&&r.b===p[1]);});
  clr.hidden=!v;mic.classList.toggle('gone',!!v);
  var s=cur();renderSug(s);renderLoc();renderHist(r.a,r.b,s);
  var n=count(s);go.classList.toggle('tg',!n);
  go.innerHTML=n?I.s+'<span>Show <b class="sp-n">'+shownN.toLocaleString('en-US')+'</b> listing'+(n===1?'':'s')+(v.trim()?' for “'+esc(v.trim())+'”':'')+'</span>'
    :J.tg+'<span>Get new listings on Telegram</span>';
  if(n)countTo(n);else shownN=0;
  trim();
}
function open(){if(!sp)build();
  q.value=hq.value;city=sel('city').value||'';var mn=+sel('min').value||0,mx=+sel('max').value||0;r1.value=near(mn);r2.value=mx?Math.max(near(mx),+r1.value):TOP;
  shownN=0;sp.hidden=false;root.classList.add('sp-open');btn.setAttribute('aria-expanded','true');run();
  requestAnimationFrame(function(){sp.classList.add('open');q.focus({preventScroll:true});if(sp._fit)sp._fit();trim();});}
function close(){if(!sp||sp.hidden)return;q.blur();sp.classList.remove('open','kb');root.classList.remove('sp-open');btn.setAttribute('aria-expanded','false');
  setTimeout(function(){if(!sp.classList.contains('open'))sp.hidden=true;},260);}
if(btn){btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
  btn.addEventListener('click',function(e){e.preventDefault();if(sp&&!sp.hidden)close();else open();});}
addEventListener('resize',function(){trim();});
window.PHSearch={open:open,close:close,update:update,clear:clearAll};

update(false);
})();
