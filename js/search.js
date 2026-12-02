/* PHSAR.ASIA search panel (owner, 2026-12-02 17:40: only one input field, no categories or other filters).
   The round Search button in the bottom bar opens a panel (10% free at the top, left and right). The input sits at the
   very top so the phone keyboard never covers it; as the visitor types, the list of matching listings narrows.
   Tapping a result opens the listing popup. Data: window.PH_LISTINGS / PH_SELLERS (js/listings.js); later Supabase. */
(function(){
var btn=document.querySelector('.bnav-search');if(!btn)return;
var L=window.PH_LISTINGS||[],S=window.PH_SELLERS||{};
var I={s:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg>',
  x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'};
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(t){return String(t||'').toLowerCase()}
var sp,q,clr,box,res,hint;

function build(){
  sp=document.createElement('div');sp.className='sp';sp.hidden=true;
  sp.innerHTML='<div class="sp-back"></div>'+
  '<div class="sp-box" role="dialog" aria-modal="true" aria-label="Search">'+
   '<button type="button" class="sp-close">'+I.x+'<span>Close search</span></button>'+
   '<div class="sp-head"><label class="sp-in">'+I.s+'<input type="search" placeholder="Search…" autocomplete="off" enterkeyhint="search" aria-label="Search">'+
   '<button type="button" class="sp-clr" hidden aria-label="Clear">'+I.x+'</button></label></div>'+
   '<p class="sp-hint">Type what you are looking for, e.g. <b>Samsung</b>, <b>phone</b>, <b>tablet</b>, <b>Honda Dream</b></p>'+
   '<ul class="sp-res"></ul>'+
  '</div>';
  document.body.appendChild(sp);
  box=sp.querySelector('.sp-box');q=sp.querySelector('input');clr=sp.querySelector('.sp-clr');res=sp.querySelector('.sp-res');hint=sp.querySelector('.sp-hint');
  sp.querySelector('.sp-back').addEventListener('click',close);
  sp.querySelector('.sp-close').addEventListener('click',close);
  q.addEventListener('input',run);
  q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();q.blur();}});
  clr.addEventListener('click',function(){q.value='';run();q.focus();});
  sp.addEventListener('keydown',function(e){if(e.key==='Escape'&&!document.querySelector('.pop:not([hidden])')){e.preventDefault();close();}});
  res.addEventListener('click',function(e){var r=e.target.closest('.sp-r');if(r&&window.PHPopup)window.PHPopup.open(r.dataset.id,true);});
  /* the results list never reaches under the phone keyboard */
  if(window.visualViewport){var vv=window.visualViewport;sp._fit=function(){if(!sp||sp.hidden)return;var top=box.getBoundingClientRect().top;
    box.style.maxHeight=Math.max(120,Math.min(vv.height+vv.offsetTop,innerHeight-112)-top-10)+'px';};
    vv.addEventListener('resize',sp._fit);vv.addEventListener('scroll',sp._fit);}
}

/* every word typed must appear in the title, description, category, area or seller name */
function run(){
  var v=q.value,words=norm(v).split(/\s+/).filter(Boolean);
  clr.hidden=!v;hint.hidden=!!words.length;
  if(!words.length){res.innerHTML='';return;}
  var out=L.filter(function(l){var s=S[l.seller]||{},h=norm(l.title+' '+l.desc+' '+l.cat+' '+l.area+' '+(s.name||''));
    return words.every(function(w){return h.indexOf(w)>=0});});
  var re=new RegExp('('+words.map(function(w){return esc(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')','gi');
  res.innerHTML=out.length?out.map(function(l,i){var s=S[l.seller]||{};
    return '<li><button type="button" class="sp-r" data-id="'+esc(l.id)+'" style="animation-delay:'+Math.min(i,8)*40+'ms">'+
      '<img src="'+esc(String(l.photos[0]||'').replace('w=1600','w=200'))+'" alt="" loading="lazy" decoding="async">'+
      '<span class="t"><b>'+esc(l.title).replace(re,'<mark>$1</mark>')+'</b><span>'+esc(l.cat)+' · '+esc(l.area)+(s.name?' · '+esc(s.name):'')+'</span>'+
      '<em>'+esc(l.price)+(l.unit?'<small>'+esc(l.unit)+'</small>':'')+'</em></span></button></li>'}).join('')
    :'<li class="sp-none">Nothing found. Try another word.</li>';
}

function open(){if(!sp)build();run();sp.hidden=false;document.documentElement.classList.add('sp-open');btn.setAttribute('aria-expanded','true');
  requestAnimationFrame(function(){sp.classList.add('open');q.focus({preventScroll:true});if(sp._fit)sp._fit();});}
function close(){if(!sp||sp.hidden)return;q.blur();sp.classList.remove('open');document.documentElement.classList.remove('sp-open');btn.setAttribute('aria-expanded','false');
  setTimeout(function(){if(!sp.classList.contains('open'))sp.hidden=true;},260);}
btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
btn.addEventListener('click',function(e){e.preventDefault();if(sp&&!sp.hidden)close();else open();});
window.PHSearch={open:open,close:close};
})();
