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
function num(p){return Number(String(p).replace(/[^\d.]/g,''))||0}
function fmt(n){return '$'+n.toLocaleString('en-US')}
function sel(n){return panel.querySelector('select[name="'+n+'"]')}
function chips(){return [].slice.call(panel.querySelectorAll('.ph-pchips .chip'))}
function chipName(c){return c.textContent.trim()}
function days(d){d=norm(d);if(d==='today')return 0;if(d==='yesterday')return 1;var m=d.match(/(\d+)\s*day/);if(m)return +m[1];m=d.match(/(\d+)\s*week/);if(m)return 7*m[1];return 999;}
function city(l){var a=norm(l.area);return PP.test(a)?'phnom penh':a;}
function cond(l){var c=(l.specs||[]).filter(function(s){return /condition/i.test(s[0])})[0],t=c?c[1]:l.title;
  return /\bnew\b/i.test(t)&&!/like new/i.test(t)?'new':'used';}

/* the whole search, read from the page controls (o = values the bottom card wants to try before writing them) */
function read(o){o=o||{};
  var on={};chips().forEach(function(c){if(c.classList.contains('on'))on[norm(chipName(c))]=1;});
  var lo=o.lo!=null?o.lo:(+sel('min').value||0),hi=o.hi!=null?o.hi:(+sel('max').value||Infinity);
  var cd=on['new']&&!on['used']?'new':(on['used']&&!on['new']?'used':'');
  return {q:o.q!=null?o.q:hq.value,words:norm(o.q!=null?o.q:hq.value).split(/\s+/).filter(Boolean),
    city:norm(sel('city').value),cat:norm(sel('cat').value),lo:lo,hi:hi,cond:cd,by:norm(sel('by').value),dd:+sel('days').value||0,
    owner:!!on['from owner'],verified:!!on['verified sellers'],photos:!!on['with photos'],nego:!!on['negotiable'],deliv:!!on['delivery']};}
function match(l,s,withCat){var se=SE[l.seller]||{},h=norm(l.title+' '+l.desc+' '+l.cat+' '+l.area+' '+(se.name||'')),p=num(l.price);
  if(withCat&&s.cat&&norm(l.cat)!==s.cat)return false;
  if(s.city&&s.city!=='all'&&city(l)!==s.city)return false;
  if(p<s.lo||p>s.hi)return false;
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
    c.style.order=l&&srt?String(srt==='cheap'?Math.round(num(l.price)):-Math.round(num(l.price))):'';});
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
  var em=document.getElementById('phEmpty');if(em&&on){em.hidden=shown>0;em.textContent='No listings match this search.';}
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

/* ---------- bottom-bar card: same input + price slider ---------- */
var btn=document.querySelector('.bnav-search');
var sp,q,clr,box,hint,r1,r2,fl,pl,go;
function build(){
  sp=document.createElement('div');sp.className='sp';sp.hidden=true;
  sp.innerHTML='<div class="sp-back"></div>'+
  '<div class="sp-box" role="dialog" aria-modal="true" aria-label="Search">'+
   '<button type="button" class="sp-close">'+I.x+'<span>Close search</span></button>'+
   '<div class="sp-head"><label class="sp-in">'+I.s+'<input type="search" placeholder="Search…" autocomplete="off" enterkeyhint="search" aria-label="Search">'+
   '<button type="button" class="sp-clr" hidden aria-label="Clear">'+I.x+'</button></label></div>'+
   '<p class="sp-hint">Type what you are looking for, e.g. <b>Samsung</b>, <b>phone</b>, <b>tablet</b>, <b>Honda Dream</b></p>'+
   '<div class="sp-price"><p class="sp-ph"><span>Price</span><b class="sp-pl">Any price</b></p>'+
    '<div class="sp-rng"><span class="tr"></span><span class="fl"></span>'+
    '<input type="range" class="r1" min="0" max="'+TOP+'" step="1" value="0" aria-label="Minimum price">'+
    '<input type="range" class="r2" min="0" max="'+TOP+'" step="1" value="'+TOP+'" aria-label="Maximum price"></div></div>'+
   '<button type="button" class="sp-go"></button>'+
  '</div>';
  document.body.appendChild(sp);
  box=sp.querySelector('.sp-box');q=sp.querySelector('input[type=search]');clr=sp.querySelector('.sp-clr');hint=sp.querySelector('.sp-hint');
  r1=sp.querySelector('.r1');r2=sp.querySelector('.r2');fl=sp.querySelector('.fl');pl=sp.querySelector('.sp-pl');go=sp.querySelector('.sp-go');
  sp.querySelector('.sp-back').addEventListener('click',close);
  sp.querySelector('.sp-close').addEventListener('click',close);
  q.addEventListener('input',run);
  q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();go.click();}});
  clr.addEventListener('click',function(){q.value='';run();q.focus();});
  function slide(e){var a=+r1.value,b=+r2.value;if(a>b){if(e.target===r1)r1.value=b;else r2.value=a;}run();}
  r1.addEventListener('input',slide);r2.addEventListener('input',slide);
  go.addEventListener('click',function(){if(go.disabled)return;var a=+r1.value,b=+r2.value;
    hq.value=q.value;hclr.hidden=!hq.value;
    if(a>0)setSel(sel('min'),STEPS[a],'≥ '+fmt(STEPS[a]));else sel('min').value='';
    if(b<TOP)setSel(sel('max'),STEPS[b],'≤ '+fmt(STEPS[b]));else sel('max').value='';
    update(true);close();});
  sp.addEventListener('keydown',function(e){if(e.key==='Escape'&&!document.querySelector('.pop:not([hidden])')){e.preventDefault();close();}});
  /* the card never reaches under the phone keyboard */
  if(window.visualViewport){var vv=window.visualViewport;sp._fit=function(){if(!sp||sp.hidden)return;var top=box.getBoundingClientRect().top;
    box.style.maxHeight=Math.max(160,Math.min(vv.height+vv.offsetTop,innerHeight-112)-top-10)+'px';};
    vv.addEventListener('resize',sp._fit);vv.addEventListener('scroll',sp._fit);}
}
function near(v){var i=0;for(var k=0;k<STEPS.length;k++)if(STEPS[k]<=v)i=k;return i;}
function run(){
  var v=q.value,a=+r1.value,b=+r2.value,lo=STEPS[a],hi=b<TOP?STEPS[b]:Infinity;
  fl.style.left=(a/TOP*100)+'%';fl.style.right=(100-b/TOP*100)+'%';
  pl.textContent=(lo<=0&&hi===Infinity)?'Any price':(lo<=0?'Up to '+fmt(hi):(hi===Infinity?'From '+fmt(lo):fmt(lo)+' – '+fmt(hi)));
  clr.hidden=!v;hint.hidden=!!v.trim();
  var n=count(read({q:v,lo:lo,hi:hi}));
  go.disabled=!n;
  go.innerHTML=n?I.s+'<span>Show '+nL(n)+(v.trim()?' for “'+esc(v.trim())+'”':'')+'</span>':'<span>No listings found</span>';
}
function open(){if(!sp)build();
  q.value=hq.value;var mn=+sel('min').value||0,mx=+sel('max').value||0;r1.value=near(mn);r2.value=mx?Math.max(near(mx),+r1.value):TOP;
  run();sp.hidden=false;root.classList.add('sp-open');btn.setAttribute('aria-expanded','true');
  requestAnimationFrame(function(){sp.classList.add('open');q.focus({preventScroll:true});if(sp._fit)sp._fit();});}
function close(){if(!sp||sp.hidden)return;q.blur();sp.classList.remove('open');root.classList.remove('sp-open');btn.setAttribute('aria-expanded','false');
  setTimeout(function(){if(!sp.classList.contains('open'))sp.hidden=true;},260);}
if(btn){btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
  btn.addEventListener('click',function(e){e.preventDefault();if(sp&&!sp.hidden)close();else open();});}
window.PHSearch={open:open,close:close,update:update,clear:clearAll};

update(false);
})();
