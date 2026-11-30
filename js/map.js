/* PHSAR.ASIA Map View (owner, 2026-11-30: "élesítsd a map view-t, legyen valami kamu phnom penhi megjelölés,
   de olyan kártya, hogy legyen rajta a kategória, ár, termék neve").
   /start/?view=map hides the listing rows and shows a map of Phnom Penh. Every listing gets a price pin;
   the card strip at the bottom of the map shows photo, category, product name and price.
   Pin positions are PREVIEW (fake) Phnom Penh points – later the real lat/lng comes from Supabase.
   Data: window.PH_LISTINGS (js/listings.js). Clicking a card opens the listing popup (js/popup.js). */
(function(){
var q=new URLSearchParams(location.search);
if(q.get('view')!=='map'||!window.L)return;
var LIST=window.PH_LISTINGS||[],SELL=window.PH_SELLERS||{};
document.body.classList.add('ph-mapmode');

/* category colours = the icon colours of the category tiles */
var COL={Cars:'#1b3a9e',Property:'#f26a1b',Phones:'#7b3fe4',Electronics:'#0b7fc1',Motorbikes:'#e3201b',Jobs:'#0e8a5f',
         Services:'#d48a00',Fashion:'#d63384',Furniture:'#8a5a2b',More:'#1b8fd6'};
/* fake Phnom Penh points per district; listings from other provinces are parked on other Phnom Penh districts for the preview */
var PT={'Toul Kork':[11.5772,104.8991],'BKK1':[11.5487,104.9236],'Daun Penh':[11.5702,104.9224],'Sen Sok':[11.6080,104.8700],
        'Toul Tom Poung':[11.5280,104.9150],'Chroy Changvar':[11.6050,104.9420],'Phnom Penh':[11.5550,104.8850]};
/* extra fake spots spread over greater Phnom Penh */
var SPARE=[[11.5150,104.9350],[11.6300,104.9050],[11.5420,104.8500],[11.5420,104.9550],[11.4980,104.8950],[11.5850,104.9650],
           [11.5100,104.8650],[11.6250,104.8550],[11.5650,104.9450],[11.5880,104.9200],[11.5250,104.8820],[11.5980,104.8930]],sp=0,taken={};
function pos(l){
  var p=PT[l.area];
  if(!p||taken[p.join(',')])p=SPARE[sp++%SPARE.length];   /* every pin gets its own spot so they don't sit on top of each other */
  taken[p.join(',')]=1;return p;
}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function unit(u){return u==='/month'?'/mo':(u||'')}
function thumb(l){return (l.photos&&l.photos[0]||'').replace('w=1600','w=500')}
var BADGE='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2z"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---- markup: goes right after the search box ---- */
var cats=[];LIST.forEach(function(l){if(cats.indexOf(l.cat)<0)cats.push(l.cat)});
var want=(q.get('cat')||'').toLowerCase(),active=cats.filter(function(c){return c.toLowerCase()===want})[0]||'';
var sec=document.createElement('section');sec.className='ph-mapv';sec.id='mapView';
sec.innerHTML=
 '<div class="mv-head"><h2>Map View <span class="mv-n" id="mvN"></span></h2>'+
 '<div class="mv-chips" role="group" aria-label="Category">'+
  '<button type="button" class="mv-chip" data-mvcat="">All</button>'+
  cats.map(function(c){return '<button type="button" class="mv-chip" data-mvcat="'+esc(c)+'" style="--c:'+COL[c]+'"><i></i>'+esc(c)+'</button>'}).join('')+
 '</div></div>'+
 '<div class="mv-box"><div class="mv-map" id="mvMap" aria-label="Map of listings in Phnom Penh"></div>'+
 '<span class="mv-demo">Preview · sample locations</span>'+
 '<div class="mv-strip" id="mvStrip" aria-label="Listings on the map"></div></div>';
var hero=document.querySelector('.ph-hero');
(hero?hero.parentNode:document.getElementById('app')).insertBefore(sec,hero?hero.nextSibling:null);

/* ---- map ---- */
var map=L.map('mvMap',{zoomControl:false,scrollWheelZoom:false,tap:true,attributionControl:true}).setView([11.5640,104.9160],13);
L.control.zoom({position:'topright'}).addTo(map);
L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',{
  maxZoom:19,subdomains:'abcd',
  attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'
}).addTo(map);
/* wheel zoom only after the user clicks into the map, so scrolling the page never gets stuck on it */
map.on('click focus',function(){map.scrollWheelZoom.enable()});
sec.querySelector('.mv-map').addEventListener('mouseleave',function(){map.scrollWheelZoom.disable()});

var strip=document.getElementById('mvStrip'),M={},sel=null;
LIST.forEach(function(l){
  var c=COL[l.cat]||'#1b3a9e',p=pos(l);
  var icon=L.divIcon({className:'mv-pinw',iconSize:null,
    html:'<span class="mv-pin" style="--c:'+c+'"><i></i>'+esc(l.price)+'<small>'+esc(unit(l.unit))+'</small></span>'});
  var mk=L.marker(p,{icon:icon,title:l.title,riseOnHover:true,keyboard:true}).addTo(map);
  mk.on('click',function(){if(sel===l.id)openL(l.id);else pick(l.id,true,false)});
  var s=SELL[l.seller]||{};
  var card=document.createElement('button');card.type='button';card.className='mv-card';card.dataset.id=l.id;card.style.setProperty('--c',c);
  card.innerHTML='<span class="mv-im"><img src="'+esc(thumb(l))+'" alt="" loading="lazy" decoding="async">'+(l.top?'<em class="mv-top">TOP</em>':'')+'</span>'+
    '<span class="mv-tx"><span class="mv-cat"><i></i>'+esc(l.cat)+'</span>'+
    '<b class="mv-ti">'+esc(l.title)+'</b>'+
    '<span class="mv-pr">'+esc(l.price)+'<small>'+esc(l.unit||'')+'</small></span>'+
    (s.verified?'<span class="mv-vb">'+BADGE+'Verified</span>':'')+'</span>';
  card.addEventListener('click',function(){pick(l.id,false,true);openL(l.id)});
  card.addEventListener('mouseenter',function(){hl(l.id,true)});
  card.addEventListener('mouseleave',function(){hl(l.id,false)});
  strip.appendChild(card);
  M[l.id]={l:l,mk:mk,card:card};
});
function openL(id){if(window.PHPopup)window.PHPopup.open(id,true);else location.href='/listing/?id='+id}
function el(id){var m=M[id];return m&&m.mk.getElement()&&m.mk.getElement().querySelector('.mv-pin')}
function hl(id,on){var e=el(id);if(e)e.classList.toggle('hov',on);if(on&&M[id])M[id].mk.setZIndexOffset(900);else if(M[id]&&sel!==id)M[id].mk.setZIndexOffset(0)}
function pick(id,scroll,pan){
  if(sel&&M[sel]){var o=el(sel);if(o)o.classList.remove('on');M[sel].card.classList.remove('on');M[sel].mk.setZIndexOffset(0)}
  sel=id;var m=M[id];if(!m)return;var e=el(id);if(e)e.classList.add('on');m.card.classList.add('on');m.mk.setZIndexOffset(1000);
  if(scroll)strip.scrollTo({left:m.card.offsetLeft-(strip.clientWidth-m.card.offsetWidth)/2,behavior:'smooth'});
  if(pan&&!map.getBounds().pad(-.15).contains(m.mk.getLatLng()))map.panTo(m.mk.getLatLng());
}

/* ---- category chips ---- */
function filter(cat){
  active=cat;var shown=[];
  sec.querySelectorAll('.mv-chip').forEach(function(b){b.classList.toggle('on',b.dataset.mvcat===cat)});
  Object.keys(M).forEach(function(id){var m=M[id],ok=!cat||m.l.cat===cat;
    m.card.hidden=!ok;if(ok){if(!map.hasLayer(m.mk))m.mk.addTo(map);shown.push(m.mk.getLatLng())}else if(map.hasLayer(m.mk))map.removeLayer(m.mk);});
  document.getElementById('mvN').textContent=shown.length+(shown.length===1?' listing':' listings')+' in Phnom Penh';
  if(shown.length)map.fitBounds(L.latLngBounds(shown),{paddingTopLeft:[50,70],paddingBottomRight:[60,strip.offsetHeight+40],maxZoom:15,animate:false});
  if(sel&&M[sel]&&M[sel].card.hidden){M[sel].card.classList.remove('on');sel=null}
  strip.scrollLeft=0;
  var u=new URLSearchParams(location.search);if(cat)u.set('cat',cat.toLowerCase());else u.delete('cat');
  history.replaceState(history.state,'',location.pathname+'?'+u.toString());
}
sec.addEventListener('click',function(e){var b=e.target.closest('[data-mvcat]');if(b)filter(b.dataset.mvcat)});
filter(active);
/* the map is laid out after the CSS of the page settles */
addEventListener('load',function(){map.invalidateSize();filter(active)});
addEventListener('resize',function(){map.invalidateSize()});
})();
