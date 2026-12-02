/* PHSAR.ASIA search panel (owner, 2026-12-02).
   The round Search button in the bottom bar opens a panel (25% free at the top, left and right) where people can search
   by product name / title or by seller name, narrow by category (white chip -> red when tapped, several at once),
   price range, seller type, verified sellers and sort order. Results update live; tapping one opens the listing popup.
   Data: window.PH_LISTINGS / PH_SELLERS (js/listings.js); later this comes from Supabase. */
(function(){
var btn=document.querySelector('.bnav-search');if(!btn)return;
var L=window.PH_LISTINGS||[],S=window.PH_SELLERS||{};
var STEPS=[0,10,25,50,100,250,500,1000,2500,5000,10000,25000,50000],TOP=STEPS.length-1;
var I={s:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>',
  x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  v:'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="vb" d="M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2z"/><path class="vb" d="M8.5 12.2l2.4 2.4 4.6-4.8"/></svg>'};
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function num(p){return Number(String(p).replace(/[^\d.]/g,''))||0}
function fmt(n){return '$'+n.toLocaleString('en-US')}
function norm(t){return String(t||'').toLowerCase()}

/* categories: taken from the category tiles on the page (same icons, same order) */
var CATS=[].map.call(document.querySelectorAll('.ph-cats a'),function(a){
  var s=a.querySelector('svg'),b=a.querySelector('b');
  return {k:a.getAttribute('href').replace(/^\//,''),n:b?b.textContent:'',svg:s?s.outerHTML:''};});

var st={q:'',scope:'all',cats:{},min:0,max:TOP,by:{},ver:false,sort:''},sp,els={};

function build(){
  sp=document.createElement('div');sp.className='sp';sp.hidden=true;
  sp.innerHTML='<div class="sp-back"></div>'+
  '<div class="sp-box" role="dialog" aria-modal="true" aria-label="Search">'+
   '<div class="sp-head"><label class="sp-in">'+I.s+'<input type="search" id="spQ" placeholder="Search listings, products, sellers…" autocomplete="off" enterkeyhint="search" aria-label="Search">'+
   '<button type="button" class="sp-clr" hidden aria-label="Clear">'+I.x+'</button></label>'+
   '<button type="button" class="sp-x" aria-label="Close search">'+I.x+'</button></div>'+
   '<div class="sp-body">'+
    '<div class="sp-sec sp-recent" hidden><p class="sp-h">Recent searches</p><div class="sp-chips" data-g="recent"></div></div>'+
    '<div class="sp-sec"><p class="sp-h">Search in</p><div class="sp-chips" data-g="scope">'+
      '<button type="button" class="sp-c on" data-v="all">Everything</button><button type="button" class="sp-c" data-v="title">Product name</button>'+
      '<button type="button" class="sp-c" data-v="seller">Seller name</button></div></div>'+
    '<div class="sp-sec"><p class="sp-h">Categories</p><div class="sp-cats" data-g="cats">'+
      CATS.map(function(c){return '<button type="button" class="sp-c" data-v="'+esc(c.k)+'" aria-pressed="false">'+c.svg+'<span>'+esc(c.n)+'</span></button>'}).join('')+'</div></div>'+
    '<div class="sp-sec"><p class="sp-h">Price <b class="sp-pl">Any price</b></p><div class="sp-price">'+
      '<div class="sp-rng"><span class="tr"></span><span class="fl"></span>'+
      '<input type="range" class="r1" min="0" max="'+TOP+'" step="1" value="0" aria-label="Minimum price">'+
      '<input type="range" class="r2" min="0" max="'+TOP+'" step="1" value="'+TOP+'" aria-label="Maximum price"></div>'+
      '<div class="sp-pf"><label>$<input type="number" inputmode="numeric" class="p1" placeholder="Min" min="0"></label><i>–</i>'+
      '<label>$<input type="number" inputmode="numeric" class="p2" placeholder="Max" min="0"></label></div></div></div>'+
    '<div class="sp-sec"><p class="sp-h">Seller</p><div class="sp-chips" data-g="by">'+
      '<button type="button" class="sp-c" data-v="ver">'+I.v+'Verified only</button>'+
      '<button type="button" class="sp-c" data-v="Owner">Owner</button><button type="button" class="sp-c" data-v="Shop">Shop</button>'+
      '<button type="button" class="sp-c" data-v="Agent">Agent</button></div></div>'+
    '<div class="sp-sec"><p class="sp-h">Sort by</p><div class="sp-chips" data-g="sort">'+
      '<button type="button" class="sp-c on" data-v="">Newest</button><button type="button" class="sp-c" data-v="cheap">Cheapest</button>'+
      '<button type="button" class="sp-c" data-v="exp">Most expensive</button></div></div>'+
    '<div class="sp-sec sp-rsec"><p class="sp-h">Results <b class="sp-n"></b></p><ul class="sp-res"></ul></div>'+
   '</div>'+
   '<div class="sp-foot"><button type="button" class="sp-btn sp-reset">Reset</button><button type="button" class="sp-btn sp-go">Show results</button></div>'+
  '</div>';
  document.body.appendChild(sp);
  els.q=sp.querySelector('#spQ');els.clr=sp.querySelector('.sp-clr');els.body=sp.querySelector('.sp-body');els.res=sp.querySelector('.sp-res');
  els.n=sp.querySelector('.sp-n');els.pl=sp.querySelector('.sp-pl');els.go=sp.querySelector('.sp-go');els.rsec=sp.querySelector('.sp-rsec');
  els.r1=sp.querySelector('.r1');els.r2=sp.querySelector('.r2');els.p1=sp.querySelector('.p1');els.p2=sp.querySelector('.p2');els.fl=sp.querySelector('.fl');
  els.recent=sp.querySelector('.sp-recent');

  sp.querySelector('.sp-back').addEventListener('click',close);
  sp.querySelector('.sp-x').addEventListener('click',close);
  els.q.addEventListener('input',function(){st.q=els.q.value;run();});
  els.q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();remember(st.q);els.q.blur();toResults();}});
  els.clr.addEventListener('click',function(){els.q.value='';st.q='';run();els.q.focus();});
  sp.addEventListener('keydown',function(e){if(e.key==='Escape'&&!document.querySelector('.pop.open, .pop:not([hidden])')){e.preventDefault();close();}});
  sp.querySelector('.sp-reset').addEventListener('click',reset);
  els.go.addEventListener('click',function(){remember(st.q);toResults();});
  sp.addEventListener('click',function(e){
    var c=e.target.closest('.sp-c');if(c){chip(c);return;}
    var r=e.target.closest('.sp-r');if(r){remember(st.q);if(window.PHPopup)window.PHPopup.open(r.dataset.id,true);}
  });
  /* price slider: the two handles never cross */
  function slide(e){var a=+els.r1.value,b=+els.r2.value;if(a>b){if(e.target===els.r1)els.r1.value=a=b;else els.r2.value=b=a;}
    st.min=STEPS[a];st.max=b;els.p1.value=a?STEPS[a]:'';els.p2.value=b<TOP?STEPS[b]:'';st.pmin=null;st.pmax=null;run();}
  els.r1.addEventListener('input',slide);els.r2.addEventListener('input',slide);
  function typed(){var a=els.p1.value===''?null:+els.p1.value,b=els.p2.value===''?null:+els.p2.value;st.pmin=a;st.pmax=b;
    els.r1.value=a==null?0:near(a);els.r2.value=b==null?TOP:near(b);run();}
  els.p1.addEventListener('input',typed);els.p2.addEventListener('input',typed);
}
function near(v){var i=0;while(i<TOP&&STEPS[i+1]<=v)i++;return i}

function chip(c){
  var g=c.parentElement.dataset.g,v=c.dataset.v;
  if(g==='scope'||g==='sort'){c.parentElement.querySelectorAll('.sp-c').forEach(function(b){b.classList.toggle('on',b===c)});st[g]=v;}
  else if(g==='cats'){c.classList.toggle('on');c.setAttribute('aria-pressed',c.classList.contains('on'));if(c.classList.contains('on'))st.cats[v]=1;else delete st.cats[v];}
  else if(g==='by'){c.classList.toggle('on');if(v==='ver')st.ver=c.classList.contains('on');else if(c.classList.contains('on'))st.by[v]=1;else delete st.by[v];}
  else if(g==='recent'){els.q.value=v;st.q=v;}
  run();
}
function reset(){
  st={q:'',scope:'all',cats:{},min:0,max:TOP,by:{},ver:false,sort:''};els.q.value='';els.p1.value='';els.p2.value='';els.r1.value=0;els.r2.value=TOP;
  sp.querySelectorAll('.sp-c.on').forEach(function(b){b.classList.remove('on')});
  sp.querySelectorAll('.sp-cats .sp-c').forEach(function(b){b.setAttribute('aria-pressed','false')});
  sp.querySelector('[data-g="scope"] [data-v="all"]').classList.add('on');sp.querySelector('[data-g="sort"] [data-v=""]').classList.add('on');
  run();els.body.scrollTo({top:0,behavior:'smooth'});
}

/* matching: every word typed must appear (in the title, the description, the category, the area or the seller name – depending on "Search in") */
function hay(l){var s=S[l.seller]||{};
  if(st.scope==='title')return norm(l.title+' '+l.desc+' '+l.cat);
  if(st.scope==='seller')return norm(s.name);
  return norm(l.title+' '+l.desc+' '+l.cat+' '+l.area+' '+(s.name||''));}
function run(){
  var words=norm(st.q).split(/\s+/).filter(Boolean),cs=Object.keys(st.cats),bs=Object.keys(st.by);
  var lo=st.pmin!=null?st.pmin:STEPS[+els.r1.value],hi=st.pmax!=null?st.pmax:(+els.r2.value<TOP?STEPS[+els.r2.value]:Infinity);
  var out=L.filter(function(l){var s=S[l.seller]||{},p=num(l.price),h=hay(l);
    if(words.some(function(w){return h.indexOf(w)<0}))return false;
    if(cs.length&&cs.indexOf(norm(l.cat))<0)return false;
    if(p<lo||p>hi)return false;
    if(st.ver&&!s.verified)return false;
    if(bs.length&&bs.indexOf(s.type)<0)return false;
    return true;});
  if(st.sort==='cheap')out.sort(function(a,b){return num(a.price)-num(b.price)});
  else if(st.sort==='exp')out.sort(function(a,b){return num(b.price)-num(a.price)});
  /* UI */
  els.clr.hidden=!st.q;
  var a=+els.r1.value,b=+els.r2.value;els.fl.style.left=(a/TOP*100)+'%';els.fl.style.right=(100-b/TOP*100)+'%';
  els.pl.textContent=(lo<=0&&hi===Infinity)?'Any price':(lo<=0?'Up to '+fmt(hi):(hi===Infinity?'From '+fmt(lo):fmt(lo)+' – '+fmt(hi)));
  els.n.textContent=out.length+(out.length===1?' listing':' listings');
  els.go.textContent=out.length?'Show '+out.length+' result'+(out.length===1?'':'s'):'No results';
  var re=words.length?new RegExp('('+words.map(function(w){return w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')','gi'):null;
  els.res.innerHTML=out.length?out.map(function(l,i){var s=S[l.seller]||{},t=esc(l.title);if(re&&st.scope!=='seller')t=t.replace(re,'<mark>$1</mark>');
    return '<li><button type="button" class="sp-r" data-id="'+esc(l.id)+'" style="animation-delay:'+Math.min(i,8)*40+'ms">'+
      '<img src="'+esc(String(l.photos[0]||'').replace('w=1600','w=200'))+'" alt="" loading="lazy" decoding="async">'+
      '<span class="t"><b>'+t+'</b><span>'+esc(l.cat)+' · '+esc(l.area)+(s.name?' · '+esc(s.name)+(s.verified?' ✓':''):'')+'</span>'+
      '<em>'+esc(l.price)+(l.unit?'<small>'+esc(l.unit)+'</small>':'')+'</em></span></button></li>'}).join('')
    :'<li class="sp-none">No listings match. Try another word or fewer filters.</li>';
  recent();
}
/* recent searches, remembered in this browser */
function getR(){try{return JSON.parse(localStorage.getItem('phRecent')||'[]')}catch(e){return []}}
function remember(q){q=String(q||'').trim();if(q.length<2)return;var r=getR().filter(function(x){return x.toLowerCase()!==q.toLowerCase()});r.unshift(q);
  try{localStorage.setItem('phRecent',JSON.stringify(r.slice(0,6)))}catch(e){}}
function recent(){var r=getR();els.recent.hidden=!r.length||!!st.q;
  els.recent.querySelector('.sp-chips').innerHTML=r.map(function(x){return '<button type="button" class="sp-c" data-v="'+esc(x)+'">'+esc(x)+'</button>'}).join('');}
function toResults(){els.body.scrollTo({top:els.rsec.offsetTop-6,behavior:'smooth'});}

function open(){if(!sp)build();els.q.placeholder=innerWidth<600?'Search…':'Search listings, products, sellers…';run();sp.hidden=false;document.documentElement.classList.add('sp-open');btn.setAttribute('aria-expanded','true');
  requestAnimationFrame(function(){sp.classList.add('open');els.q.focus({preventScroll:true});});}
function close(){if(!sp||sp.hidden)return;sp.classList.remove('open');document.documentElement.classList.remove('sp-open');btn.setAttribute('aria-expanded','false');
  setTimeout(function(){if(!sp.classList.contains('open'))sp.hidden=true;},260);}
btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
btn.addEventListener('click',function(e){e.preventDefault();if(sp&&!sp.hidden)close();else open();});
window.PHSearch={open:open,close:close};
})();
