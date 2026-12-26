/* PHSAR.ASIA Map View (owner, 2026-11-30: "élesítsd a map view-t, legyen valami kamu phnom penhi megjelölés,
   de olyan kártya, hogy legyen rajta a kategória, ár, termék neve").
   Opens as a window over the listings (owner, 2026-12-03: "egy új lap rányílik X-el a jobb sarokban így visszamehet akármikor"):
   header "Map View", menu "Map" and bottom-bar "Map" call PHMap.open(); X / Esc / Back close it. /start/?view=map opens it straight away.
   It shows a map of Phnom Penh. Every listing gets a price pin;
   the card strip at the bottom of the map shows photo, category, product name and price.
   Pin positions are PREVIEW (fake) Phnom Penh points – later the real lat/lng comes from Supabase.
   Data: window.PH_LISTINGS (js/listings.js). Clicking a card opens the listing popup (js/popup.js). */
(function(){
var q=new URLSearchParams(location.search);
if(!window.L)return;
var LIST=window.PH_LISTINGS||[],SELL=window.PH_SELLERS||{};
var ov=null,api=null,pushed=false;

/* category colours = the icon colours of the category tiles */
var COL={Cars:'#1b3a9e',Property:'#f26a1b',Phones:'#7b3fe4',Electronics:'#0b7fc1',Motorbikes:'#e3201b',Jobs:'#0e8a5f',
         Services:'#d48a00',Fashion:'#d63384',Furniture:'#8a5a2b',Food:'#e07b00','Bus tickets':'#00857a',More:'#1b8fd6'};
/* fake Phnom Penh points per district; listings from other provinces are parked on other Phnom Penh districts for the preview */
var PT={'Toul Kork':[11.5772,104.8991],'BKK1':[11.5487,104.9236],'Daun Penh':[11.5702,104.9224],'Sen Sok':[11.6080,104.8700],
        'Toul Tom Poung':[11.5280,104.9150],'Chroy Changvar':[11.6050,104.9420],'Phnom Penh':[11.5550,104.8850]};
/* extra fake spots spread over greater Phnom Penh */
var SPARE=[[11.5150,104.9350],[11.6300,104.9050],[11.5420,104.8500],[11.5420,104.9550],[11.4980,104.8950],[11.5850,104.9650],
           [11.5100,104.8650],[11.6250,104.8550],[11.5650,104.9450],[11.5880,104.9200],[11.5250,104.8820],[11.5980,104.8930]],sp=0,taken={};
function pos(l){
  if(window.PH_POS&&window.PH_POS[l.id])return window.PH_POS[l.id];   /* shared with the listing popup map (js/listings.js) */
  var p=PT[l.area];
  if(!p||taken[p.join(',')])p=SPARE[sp++%SPARE.length];   /* every pin gets its own spot so they don't sit on top of each other */
  taken[p.join(',')]=1;return p;
}
/* category icons = the ones on the category tiles; shown inside every price pin so it's clear at a glance what it is */
var ICO={Cars:'<path d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11M4 11h16v5H4zM6 16v2M18 16v2"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>',
 Property:'<path d="M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-6h4v6"/>',
 Phones:'<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
 Electronics:'<rect x="4" y="5" width="16" height="10" rx="1.5"/><path d="M2 19h20M9 15l-1 4M15 15l1 4"/>',
 Motorbikes:'<circle cx="5.5" cy="16" r="3"/><circle cx="18.5" cy="16" r="3"/><path d="M8.5 16h5l3-6h-4l-2 3H7M14 6h3l1.5 4"/>',
 Jobs:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"/>',
 Services:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-.6-.6-2.6z"/>',
 Fashion:'<path d="M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
 Furniture:'<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM5 18v2M19 18v2"/>',
 Food:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2.5-3 6h3M17 3v18"/>',
 'Bus tickets':'<rect x="4" y="4" width="16" height="13" rx="2.5"/><path d="M4 11.5h16M12 4v7.5M7 17v2.5M17 17v2.5"/><circle cx="7.8" cy="14.3" r=".6"/><circle cx="16.2" cy="14.3" r=".6"/>',
 More:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><path d="M16.75 13.5v6.5M13.5 16.75h6.5"/>'};
/* the pin shows what the item itself is (phone, TV, laptop, car, bike…), read from the title; falls back to the category icon.
   Later this comes from the listing's sub-category in Supabase. */
var ITEM={
 tv:'<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M8 21h8M12 17v4"/>',
 laptop:'<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 19h19l-1.6-4H4.1z"/>',
 camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 game:'<path d="M7 8h10a4 4 0 0 1 3.9 4.8l-.8 3.7a2 2 0 0 1-3.5.8L14.5 15h-5l-2.1 2.3a2 2 0 0 1-3.5-.8l-.8-3.7A4 4 0 0 1 7 8z"/><path d="M8 11v3M6.5 12.5h3M15.5 12h.01M17.5 13.5h.01"/>',
 head:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
 watch:'<rect x="7" y="7" width="10" height="10" rx="2.5"/><path d="M9 7l1-4h4l1 4M9 17l1 4h4l1-4M12 10v2l1.5 1"/>',
 shoe:'<path d="M3 17v-6l3-1 2 2c2 1 4 1.2 6 1.2l5 1.4a2 2 0 0 1 1.5 2V18H3z"/><path d="M3 15.5h18"/>',
 bicycle:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l2 7H6M13.5 6H16l-1 3"/>'
};
var RULES=[[/\b(tv|television)\b/,'tv'],[/macbook|laptop|notebook|computer|\bpc\b|imac/,'laptop'],[/camera|lens/,'camera'],
 [/playstation|xbox|nintendo|console|\bps5\b/,'game'],[/headphone|earbud|airpods|speaker/,'head'],[/watch/,'watch'],
 [/shoe|sneaker|boots?\b/,'shoe'],[/motorbike|scooter|ducati|vespa|yamaha|honda\b/,'Motorbikes'],[/bicycle|\bbike\b|\bmtb\b/,'bicycle'],
 [/iphone|smartphone|\bphone\b|galaxy s/,'Phones'],[/sofa|couch|table|chair|bed\b|wardrobe/,'Furniture']];
function itemIco(l){var t=(l.title||'').toLowerCase(),k=null;
  if(l.cat!=='Cars'&&l.cat!=='Property'&&l.cat!=='Bus tickets')for(var i=0;i<RULES.length;i++)if(RULES[i][0].test(t)){k=RULES[i][1];break}
  var body=k?(ITEM[k]||ICO[k]):(ICO[l.cat]||ICO.More);return '<svg viewBox="0 0 24 24" aria-hidden="true">'+body+'</svg>'}
function ico(c){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(ICO[c]||ICO.More)+'</svg>'}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function unit(u){return u==='/month'?'/mo':(u||'')}
function thumb(l){return (l.photos&&l.photos[0]||'').replace('w=1600','w=500')}
var BADGE='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2z"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---- built the first time the map is opened ---- */
function build(){
var active=(q.get('cat')||'').toLowerCase();
var cats=[];LIST.forEach(function(l){if(cats.indexOf(l.cat)<0)cats.push(l.cat)});
var sec=document.createElement('section');sec.className='ph-mapv';sec.id='mapView';
sec.innerHTML=
 '<div class="mv-head"><h2>Map View <span class="mv-n" id="mvN"></span></h2>'+
 '<div class="mv-chips" role="group" aria-label="Category">'+
  '<button type="button" class="mv-chip" data-mvcat=""><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>All</button>'+
  cats.map(function(c){return '<button type="button" class="mv-chip" data-mvcat="'+esc(c.toLowerCase().replace(/\s+/g,'-'))+'" style="--c:'+COL[c]+'">'+ico(c)+esc(c)+'</button>'}).join('')+
 '</div></div>'+

 '<div class="mv-box"><div class="mv-map" id="mvMap" aria-label="Map of listings in Phnom Penh"></div>'+
 '<span class="mv-demo">Preview · sample locations</span><p class="mv-empty" id="mvEmpty" hidden>No listings in this category yet.</p>'+
 '<div class="mv-strip" id="mvStrip" aria-label="Listings on the map"></div>'+
 '<button type="button" class="mv-arr mv-aprev" data-mvarr="-1" aria-label="Previous listings"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>'+
 '<button type="button" class="mv-arr mv-anext" data-mvarr="1" aria-label="More listings"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>';
/* the window: almost full screen, square corners, X in the top right corner */
ov=document.createElement('div');ov.className='ph-mapov';ov.id='mapOv';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Map View');
ov.innerHTML='<div class="mov-panel"><button type="button" class="mov-x" aria-label="Close map"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><span>Close – Back to listings</span></button></div>';
ov.firstChild.appendChild(sec);document.body.appendChild(ov);
ov.querySelector('.mov-x').addEventListener('click',close);
ov.addEventListener('click',function(e){if(e.target===ov)close();});

/* ---- map ---- */
var map=L.map('mvMap',{zoomControl:false,scrollWheelZoom:false,tap:true,attributionControl:true}).setView([11.5640,104.9160],13);
L.control.zoom({position:'topright'}).addTo(map);
/* OpenStreetMap tiles: no API key needed (CARTO now shows "API KEY REQUIRED" – owner, 2026-11-30). */
var tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
  maxZoom:19,
  attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
}).addTo(map);
/* wheel zoom only after the user clicks into the map, so scrolling the page never gets stuck on it */
map.on('click focus',function(){map.scrollWheelZoom.enable()});
sec.querySelector('.mv-map').addEventListener('mouseleave',function(){map.scrollWheelZoom.disable()});

var strip=document.getElementById('mvStrip'),M={},sel=null;
/* card strip: no scrollbar, round arrows like the category row on phones (owner, 2026-12-03); hidden at the ends */
var mbox=sec.querySelector('.mv-box');
function aEdges(){mbox.style.setProperty('--sh',strip.offsetHeight+'px');
  mbox.classList.toggle('a-start',strip.scrollLeft<4);mbox.classList.toggle('a-end',strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-4);
  mbox.classList.toggle('a-none',strip.hidden);}
mbox.addEventListener('click',function(e){var b=e.target.closest('[data-mvarr]');if(!b)return;e.stopPropagation();
  strip.scrollBy({left:b.dataset.mvarr*strip.clientWidth*.7,behavior:'smooth'});});
strip.addEventListener('scroll',aEdges,{passive:true});addEventListener('resize',aEdges);addEventListener('load',function(){setTimeout(aEdges,0)});
LIST.forEach(function(l){
  var c=COL[l.cat]||'#1b3a9e',p=pos(l);
  var icon=L.divIcon({className:'mv-pinw',iconSize:null,
    html:'<span class="mv-pin" style="--c:'+c+'"><span class="mv-ic">'+itemIco(l)+'</span>'+esc(l.price)+'<small>'+esc(unit(l.unit))+'</small>'+
      '<span class="mv-lb"><em>'+ico(l.cat)+esc(l.cat)+'</em><b>'+esc(l.title)+'</b></span></span>'});
  var mk=L.marker(p,{icon:icon,title:l.title,riseOnHover:true,keyboard:true}).addTo(map);
  mk.on('click',function(){if(sel===l.id)openL(l.id);else pick(l.id,true,false)});
  var s=SELL[l.seller]||{};
  var card=document.createElement('button');card.type='button';card.className='mv-card';card.dataset.id=l.id;card.style.setProperty('--c',c);
  card.innerHTML='<span class="mv-im"><img src="'+esc(thumb(l))+'" alt="" loading="lazy" decoding="async">'+(l.top?'<em class="mv-top">TOP</em>':'')+'</span>'+
    '<span class="mv-tx"><span class="mv-cat">'+ico(l.cat)+esc(l.cat)+'</span>'+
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

/* ---- category: driven by the category tiles and the Category select above (no second filter row – owner, 2026-11-30) ---- */
/* Map shows exactly what the listing view shows (owner, 2026-12-02): every filter set on the page – search words, city,
   price, seller, listed within, the quick chips, More sub-category, Cars/Phones type and brand – already hides the
   listing's cards (ph-qhide / ph-chide / ph-shide / ph-hide). A pin is shown only if that listing has a card that is not
   hidden, so the map can never disagree with the list. */
var HIDE=['ph-qhide','ph-chide','ph-shide','ph-hide'];
function passes(id,hide){hide=hide||HIDE;var cs=document.querySelectorAll('main .ph-cards .card[href*="id='+id+'"]');if(!cs.length)return true;
  return [].some.call(cs,function(c){var m=(c.getAttribute('href')||'').match(/id=([\w-]+)/);
    return m&&m[1]===id&&!hide.some(function(h){return c.classList.contains(h)});});}
/* never an empty map only because the open category / brand has no listing yet (owner, 2026-12-23): then the whole category is
   shown, and if that is empty too, all listings (chip "All"). Search words and filters (ph-qhide / ph-hide) always stay in force. */
var SEARCH=['ph-qhide','ph-hide'];
function any(cat,hide){return Object.keys(M).some(function(id){return (!cat||M[id].l.cat.toLowerCase().replace(/\s+/g,'-')===cat)&&passes(id,hide);});}
function filter(cat){
  cat=(cat||'').toLowerCase();var shown=[],hide=HIDE;
  if(!any(cat,hide)){hide=SEARCH;if(!any(cat,hide)&&any('',hide))cat='';}
  active=cat;
  sec.querySelectorAll('.mv-chip').forEach(function(b){b.classList.toggle('on',b.dataset.mvcat===cat)});
  Object.keys(M).forEach(function(id){var m=M[id],ok=(!cat||m.l.cat.toLowerCase().replace(/\s+/g,'-')===cat)&&passes(id,hide);
    m.card.hidden=!ok;if(ok){if(!map.hasLayer(m.mk))m.mk.addTo(map);shown.push(m.mk.getLatLng())}else if(map.hasLayer(m.mk))map.removeLayer(m.mk);});
  document.getElementById('mvN').textContent=shown.length+(shown.length===1?' listing':' listings')+' in Phnom Penh';
  var em=document.getElementById('mvEmpty');em.hidden=shown.length>0;if(!shown.length&&LIST.length)em.textContent='No listings match this search.';strip.hidden=!shown.length;
  if(shown.length)map.fitBounds(L.latLngBounds(shown),{paddingTopLeft:[50,70],paddingBottomRight:[60,strip.offsetHeight+40],maxZoom:15,animate:false});
  if(sel&&M[sel]&&M[sel].card.hidden){M[sel].card.classList.remove('on');sel=null}
  strip.scrollLeft=0;aEdges();
}
var csel=document.getElementById('fCat');
function sync(){setTimeout(function(){filter(csel?csel.value:new URLSearchParams(location.search).get('cat'))},0)}
var tiles=document.querySelector('.ph-cats');if(tiles)tiles.addEventListener('click',function(e){if(e.target.closest('a'))sync()});
if(csel)csel.addEventListener('change',sync);
/* category chips above the map (owner, 2026-11-30: "tedd vissza – mégis jó ötlet"); they drive the same Category select,
   so the tiles, the select, the URL and the map always agree */
sec.addEventListener('click',function(e){var b=e.target.closest('[data-mvcat]');if(!b)return;
  if(csel){csel.value=b.dataset.mvcat;csel.dispatchEvent(new Event('change',{bubbles:true}))}else filter(b.dataset.mvcat)});
addEventListener('ph-cat',sync);
/* any filter change on the page (Filters box, chips, search, Cars/Phones type & brand tiles) refreshes the pins */
var rf;function later(){clearTimeout(rf);rf=setTimeout(sync,60)}
['click','change','submit'].forEach(function(t){document.addEventListener(t,function(e){if(!sec.contains(e.target))later()},true)});
filter(active);
api={map:map,filter:filter,cat:function(){return csel?csel.value:new URLSearchParams(location.search).get('cat')}};
}

/* ---- open / close ---- */
function addr(on){var u=new URLSearchParams(location.search);u.delete('l');if(on)u.set('view','map');else u.delete('view');
  var t=u.toString();return location.pathname+(t?'?'+t:'');}
function show(){
  if(!api)build();
  if(!ov.hidden&&ov.classList.contains('open'))return;
  ov.hidden=false;document.documentElement.classList.add('mapov-on');
  api.map.invalidateSize();api.filter(api.cat());
  requestAnimationFrame(function(){ov.classList.add('open');});
}
function shut(){
  if(!ov||ov.hidden)return;
  ov.classList.remove('open');document.documentElement.classList.remove('mapov-on');
  setTimeout(function(){if(!ov.classList.contains('open'))ov.hidden=true;},160);
}
function open(push){
  if(ov&&!ov.hidden&&ov.classList.contains('open'))return;
  if(push){history.pushState({phMap:1},'',addr(true));pushed=true;}
  show();
}
function close(){
  if(!ov||ov.hidden)return;
  if(pushed&&history.state&&history.state.phMap){history.back();return;}   /* popstate closes it */
  shut();pushed=false;history.replaceState(null,'',addr(false));
}
addEventListener('popstate',function(){
  if(new URLSearchParams(location.search).get('view')==='map'){show();pushed=!!(history.state&&history.state.phMap);}
  else if(new URLSearchParams(location.search).get('l'))return;   /* the listing popup on top of the map: map stays */
  else shut();
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&ov&&!ov.hidden&&!document.documentElement.classList.contains('pop-on'))close();});
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(api&&ov&&!ov.hidden)api.map.invalidateSize();},120)});
window.PHMap={open:open,close:close};
/* a link to /start/?view=map opens the map straight away */
if(q.get('view')==='map')show();
})();
