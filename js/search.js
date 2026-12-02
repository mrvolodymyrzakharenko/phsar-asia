/* PHSAR.ASIA search panel (owner, 2026-12-02).
   Bottom-bar Search button -> card over a blurred page (the bottom bar and its Search button stay sharp and visible).
   Card, top to bottom: "Close search" bar (like the menu), big full-width input with a grey hint under it,
   price slider, a red button that shows the live count ("Show 115 listings"). No scrolling list inside the card
   (owner, 17:51): the button (or Enter) shows the matching listings on the page itself.
   The button keeps only the matching listings on the page (typed words + price) and closes the card; a small bar
   above the listings shows the active search with a Clear button.
   Data: window.PH_LISTINGS / PH_SELLERS (js/listings.js); later Supabase. */
(function(){
var btn=document.querySelector('.bnav-search');if(!btn)return;
var L=window.PH_LISTINGS||[],S=window.PH_SELLERS||{},BY={};L.forEach(function(l){BY[l.id]=l});
var STEPS=[0,10,25,50,100,250,500,1000,2500,5000,10000,25000,50000],TOP=STEPS.length-1;
var I={s:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>',
  x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'};
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(t){return String(t||'').toLowerCase()}
function num(p){return Number(String(p).replace(/[^\d.]/g,''))||0}
function fmt(n){return '$'+n.toLocaleString('en-US')}
var sp,q,clr,box,hint,r1,r2,fl,pl,go,out=[],words=[],lo=0,hi=Infinity;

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
  go.addEventListener('click',function(){if(!out.length)return;applyPage();close();});
  sp.addEventListener('keydown',function(e){if(e.key==='Escape'&&!document.querySelector('.pop:not([hidden])')){e.preventDefault();close();}});
  /* the card never reaches under the phone keyboard */
  if(window.visualViewport){var vv=window.visualViewport;sp._fit=function(){if(!sp||sp.hidden)return;var top=box.getBoundingClientRect().top;
    box.style.maxHeight=Math.max(160,Math.min(vv.height+vv.offsetTop,innerHeight-112)-top-10)+'px';};
    vv.addEventListener('resize',sp._fit);vv.addEventListener('scroll',sp._fit);}
}

/* every word typed must appear in the title, description, category, area or seller name; price inside the slider range */
function match(l){var s=S[l.seller]||{},h=norm(l.title+' '+l.desc+' '+l.cat+' '+l.area+' '+(s.name||'')),p=num(l.price);
  return p>=lo&&p<=hi&&words.every(function(w){return h.indexOf(w)>=0});}
function run(){
  var v=q.value;words=norm(v).split(/\s+/).filter(Boolean);
  var a=+r1.value,b=+r2.value;lo=STEPS[a];hi=b<TOP?STEPS[b]:Infinity;
  fl.style.left=(a/TOP*100)+'%';fl.style.right=(100-b/TOP*100)+'%';
  pl.textContent=(lo<=0&&hi===Infinity)?'Any price':(lo<=0?'Up to '+fmt(hi):(hi===Infinity?'From '+fmt(lo):fmt(lo)+' – '+fmt(hi)));
  clr.hidden=!v;hint.hidden=!!words.length;
  out=L.filter(match);
  go.disabled=!out.length;
  go.innerHTML=out.length?I.s+'<span>Show '+out.length.toLocaleString('en-US')+' listing'+(out.length===1?'':'s')+(v.trim()?' for “'+esc(v.trim())+'”':'')+'</span>':'<span>No listings found</span>';
}

/* "Show N listings": only the matching cards stay on the page */
var active=false,bar;
function cardOk(c){var m=(c.getAttribute('href')||'').match(/id=([\w-]+)/),l=m&&BY[m[1]];return !l||match(l);}
function blocks(){document.querySelectorAll('.ph-cards').forEach(function(row){var blk=row.closest('.block');if(!blk)return;
  var n=[].filter.call(row.querySelectorAll('.card'),function(c){return !c.classList.contains('ph-chide')&&!c.classList.contains('ph-hide')&&!c.classList.contains('ph-qhide')}).length;
  blk.hidden=n===0;});}
function applyPage(){active=true;
  document.querySelectorAll('.ph-cards .card').forEach(function(c){c.classList.toggle('ph-qhide',!cardOk(c))});
  blocks();
  if(!bar){bar=document.createElement('div');bar.className='sp-bar';
    bar.innerHTML='<button type="button" class="sp-bt"></button><button type="button" class="sp-bc">'+I.x+'<span>Clear</span></button>';
    bar.querySelector('.sp-bc').addEventListener('click',clearPage);
    bar.querySelector('.sp-bt').addEventListener('click',open);
    var first=document.querySelector('.ph-first')||document.querySelector('.block');if(first)first.before(bar);}
  var t=q.value.trim();
  bar.querySelector('.sp-bt').innerHTML=I.s+'<span><b>'+out.length+' listing'+(out.length===1?'':'s')+'</b>'+(t?' for “'+esc(t)+'”':'')+(pl.textContent!=='Any price'?' · '+esc(pl.textContent):'')+'</span>';
  bar.hidden=false;
  var y=bar.getBoundingClientRect().top+scrollY-80;scrollTo({top:Math.max(0,y),behavior:'smooth'});
}
function clearPage(){active=false;document.querySelectorAll('.card.ph-qhide').forEach(function(c){c.classList.remove('ph-qhide')});
  if(bar)bar.hidden=true;if(q){q.value='';r1.value=0;r2.value=TOP;run();}blocks();}
addEventListener('ph-cat',function(){if(active)blocks();});

function open(){if(!sp)build();run();sp.hidden=false;document.documentElement.classList.add('sp-open');btn.setAttribute('aria-expanded','true');
  requestAnimationFrame(function(){sp.classList.add('open');q.focus({preventScroll:true});if(sp._fit)sp._fit();});}
function close(){if(!sp||sp.hidden)return;q.blur();sp.classList.remove('open');document.documentElement.classList.remove('sp-open');btn.setAttribute('aria-expanded','false');
  setTimeout(function(){if(!sp.classList.contains('open'))sp.hidden=true;},260);}
btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
btn.addEventListener('click',function(e){e.preventDefault();if(sp&&!sp.hidden)close();else open();});
window.PHSearch={open:open,close:close};
})();
