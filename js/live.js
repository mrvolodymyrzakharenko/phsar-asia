/* PHSAR.ASIA – real listings on the site (owner, 2026-12-21: "a hirdetés az oldalon és a boltban is jelenjen meg").
   Loaded right after js/listings.js and /api/live (both blocking), before popup.js, search.js, map.js, shops.js and the
   page's own category scripts, so every one of them sees the real listings exactly like the preview ones:
   - PH_LISTINGS: real listings (posted on /post or with the Telegram bot) come first, newest first, then the preview ones
   - PH_SELLERS:  real advertisers (shops & agents always, private sellers once they have a live listing) → /shops
   - PH_POS:      their map pin (own pin from /post, else the district / city centre)
   - cards:       /start "Newest listings" row and the /search grid get a card for each real listing, same markup as the
                  preview cards (photos slider, TOP, Verified badge, seller row), so filters, categories, the listing
                  popup and Map View work on them as on every other card.
   Data: window.PH_LIVE from /api/live (public.phsar_listings + public.phsar_sellers, cached 15 s at the edge). */
/* cities and prices for every filter (2026-12-29): the 25 provinces of the Post page + Poipet and Bavet (towns kept in the listing's
   district); PHCity.of(l) = "Banteay Meanchey|Poipet"; PHCity.usd("៛8,000") = 2 – prices in riel are compared in dollars */
window.PHCity=(function(){
var list=['Phnom Penh','Siem Reap','Sihanoukville','Battambang','Kampot','Kep','Kampong Cham','Kandal','Takeo','Poipet','Bavet','Koh Kong','Banteay Meanchey',
  'Kampong Speu','Kampong Chhnang','Kampong Thom','Prey Veng','Svay Rieng','Pursat','Pailin','Oddar Meanchey','Preah Vihear','Kratie','Stung Treng','Ratanakiri','Mondulkiri','Tbong Khmum'];
var TOWN=[['Poipet',/poi ?pet|ប៉ោយប៉ែត/i],['Bavet',/bavet|បាវិត/i]];
/* the Telegram bot lets people type their city ("ក្រុងសិរីសោភ័ណ ខ.បន្ទាយមានជ័យ") – found by its Khmer or English name */
var PV=[['Phnom Penh','phnom ?penh|ភ្នំពេញ'],['Siem Reap','siem ?reap|សៀមរាប'],['Sihanoukville','sihanouk|kampong ?som|ព្រះសីហនុ|កំពង់សោម'],['Oddar Meanchey','oddar|ឧត្តរមានជ័យ|ឧត្ដរមានជ័យ'],
  ['Banteay Meanchey','banteay ?mean|poi ?pet|saophoan|sisophon|បន្ទាយមានជ័យ|ប៉ោយប៉ែត|សិរីសោភ័ណ'],['Battambang','bat+ambang|បាត់ដំបង'],['Kampot','kampot|កំពត'],['Kampong Cham','kampong ?cham|កំពង់ចាម'],
  ['Kampong Speu','kampong ?speu|កំពង់ស្ពឺ'],['Kampong Chhnang','kampong ?ch+nang|កំពង់ឆ្នាំង'],['Kampong Thom','kampong ?thom|កំពង់ធំ'],['Kandal','kandal|កណ្តាល|កណ្ដាល|តាខ្មៅ'],['Takeo','takeo|តាកែវ'],
  ['Prey Veng','prey ?veng|ព្រៃវែង'],['Svay Rieng','svay ?rieng|bavet|ស្វាយរៀង|បាវិត'],['Pursat','pursat|ពោធិ៍សាត់'],['Koh Kong','koh ?kong|កោះកុង'],['Pailin','pailin|ប៉ៃលិន'],['Preah Vihear','vihear|ព្រះវិហារ'],
  ['Kratie','kratie|ក្រចេះ'],['Stung Treng','stung ?treng|ស្ទឹងត្រែង'],['Ratanakiri','rat+anakiri|រតនគិរី'],['Mondulkiri','mondul|មណ្ឌលគិរី|មណ្ឌលគីរី'],['Tbong Khmum','khmum|ត្បូងឃ្មុំ'],['Kep','\\bkep\\b|កែប']]
  .map(function(p){return [p[0],new RegExp(p[1],'i')];});
function prov(c){if(!c||list.indexOf(c)>=0)return c;for(var i=0;i<PV.length;i++)if(PV[i][1].test(c))return PV[i][0];return c;}
function of(l){var c=l.city||'',a=l.area||'',p=prov(c),o=p?[p]:[];TOWN.forEach(function(t){if(c!==t[0]&&t[1].test(a+' '+c))o.push(t[0]);});return o.join('|');}
function usd(p){var s=String(p||''),n=parseFloat(s.replace(/[^\d.]/g,''))||0;return s.indexOf('៛')>=0?n/4050:n;}
['fCity','shCity','jbCity','svCity'].forEach(function(id){var s=document.getElementById(id);if(!s)return;
  list.forEach(function(c){if(![].some.call(s.options,function(o){return o.value===c}))s.add(new Option(c,c));});});
return {list:list,of:of,usd:usd};})();
(function(){
var D=window.PH_LIVE;if(!D||!D.listings)return;
var L=window.PH_LISTINGS=window.PH_LISTINGS||[],S=window.PH_SELLERS=window.PH_SELLERS||{},P=window.PH_POS=window.PH_POS||{};
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n,cur){if(n==null||n===''||isNaN(n))return 'Price on request';n=Number(n);
  return cur==='KHR'?'៛'+n.toLocaleString('en-US'):'$'+n.toLocaleString('en-US',{maximumFractionDigits:2});}
function unit(u){u=String(u||'').trim();if(!u)return '';return u.charAt(0)==='/'?u:'/'+u.replace(/^per\s+/i,'');}
function ago(iso){var d=new Date(iso);if(isNaN(d))return '';var t=new Date();t.setHours(0,0,0,0);var x=new Date(d);x.setHours(0,0,0,0);
  var n=Math.round((t-x)/864e5);if(n<=0)return 'Today';if(n===1)return 'Yesterday';if(n<7)return n+' days ago';
  return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});}
/* More box sub-categories on /start (keys of its SUBS list) */
var SUB={'Pets':'pets','Sports & fitness':'sports','Books & music':'hobbies','Baby & kids':'kids','Health & beauty':'beauty',
  'Tools & machines':'tools','Plants & flowers':'plants','Tickets & vouchers':'tickets','Collectibles':'hobbies','Home & garden':'home'};
var CENTRE={'Phnom Penh':[11.5564,104.9282],'Siem Reap':[13.3633,103.8564],'Sihanoukville':[10.6253,103.5234],'Battambang':[13.0957,103.2022],
  'Kampot':[10.6104,104.1815],'Kep':[10.4829,104.3167],'Kampong Cham':[11.9934,105.4635],'Kandal':[11.4550,104.9440],'Takeo':[10.9908,104.7850],
  'Kampong Speu':[11.4530,104.5200],'Kampong Chhnang':[12.2500,104.6667],'Kampong Thom':[12.7111,104.8887],'Prey Veng':[11.4868,105.3253],
  'Svay Rieng':[11.0878,105.7993],'Banteay Meanchey':[13.5859,102.9737],'Pursat':[12.5388,103.9192],'Koh Kong':[11.6153,102.9838],
  'Kratie':[12.4881,106.0188],'Mondulkiri':[12.4558,107.1881],'Ratanakiri':[13.7394,106.9873],'Stung Treng':[13.5259,105.9683],
  'Preah Vihear':[13.8077,104.9800],'Oddar Meanchey':[14.1818,103.5173],'Pailin':[12.8489,102.6093],'Tbong Khmum':[11.9100,105.6500]};
var DIST={'Toul Kork':[11.5772,104.8991],'BKK1':[11.5487,104.9236],'Daun Penh':[11.5702,104.9224],'Sen Sok':[11.6080,104.8700],
  'Toul Tom Poung':[11.5280,104.9150],'Chroy Changvar':[11.6050,104.9420]};

/* "Hotline:\n076…" → "Hotline: 076…" on one line, no empty lines (owner, 2026-12-25) */
function tidy(t){return String(t||'').replace(/\r/g,'').replace(/:[ \t]*\n\s*/g,': ').replace(/\n\s*\n+/g,'\n').trim();}
/* a listing without photos gets a plain light-grey picture */
var NOPH='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 4 3%22%3E%3Crect width=%224%22 height=%223%22 fill=%22%23eef1f6%22/%3E%3C/svg%3E';

/* advertisers */
var hasLive={};D.listings.forEach(function(l){if(l&&l.seller)hasLive[l.seller.id]=1;});
/* the advertiser's own Facebook page as a small icon (owner, 2026-12-26) – listing cards, opened listing and shop page */
window.PHSoc=function(s,card){var h=[['fb','Facebook','<path fill="#1877f2" d="M12 2a10 10 0 0 0-1.6 19.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.2c-1.3 0-1.6.8-1.6 1.6V12h2.8l-.5 2.9h-2.3v7A10 10 0 0 0 12 2z"/>']].map(function(n){var u=String(s&&s[n[0]]||'');
  return /^https:\/\/(www\.facebook\.com|m\.me)\//.test(u)?(card?'<button type="button" class="soc" data-go="'+esc(u)+'"':'<a href="'+esc(u)+'" target="_blank" rel="noopener nofollow ugc"')+' data-soc="'+n[1]+'" aria-label="'+n[1]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+n[2]+'</svg><span data-notr>'+n[1]+'</span></'+(card?'button':'a')+'>':'';}).join('');
  return h?'<span class="ph-soc">'+h+'</span>':'';};
/* mouse over an icon: "I'm on Facebook" (owner, 2026-12-26) – one floating label, so the card's edge never cuts it off */
(function(){var tip=null;
  function hide(){if(tip)tip.hidden=true;}
  function show(e){var i=e.target.closest&&e.target.closest('[data-soc]');if(!i)return hide();if(e.pointerType&&e.pointerType!=='mouse')return;
    if(!tip){tip=document.createElement('div');tip.className='ph-tip';tip.setAttribute('data-notr','');document.body.appendChild(tip);}
    tip.textContent=document.documentElement.classList.contains('lg-km')?'ខ្ញុំមានគណនី '+i.dataset.soc:"I'm on "+i.dataset.soc;tip.hidden=false;
    var r=i.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
    tip.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';tip.style.top=(r.top-h-7<4?r.bottom+7:r.top-h-7)+'px';}
  document.addEventListener('pointerover',show);addEventListener('scroll',hide,true);document.addEventListener('click',hide,true);})();
function addSeller(s,full){if(!s||!s.id)return;var o=S[s.id]||{};
  o.name=s.name||o.name||'Advertiser';o.type=s.type||o.type||'Owner';o.verified=!!s.verified;if(s.logo)o.logo=s.logo;o.live=true;
  if(s.phone)o.phone=s.phone;if(s.tg)o.tg=String(s.tg).replace(/^@/,'');if(s.wa)o.wa=s.wa;if(s.fb)o.fb=s.fb;   /* the advertiser's own contact (owner, 2026-12-21) */
  if(full){o.since=s.since?String(s.since):o.since||'';o.sold=s.sold||0;o.rating=s.reviews?(s.rating+' ('+s.reviews+')'):'New';
    o.city=s.city||'';o.area=s.area||'';o.about=s.about||'';o.hours=s.hours||'';o.tg=s.tg?String(s.tg).replace(/^@/,''):'';o.phone=s.phone||'';o.wa=s.wa||'';}
  S[s.id]=o;}
(D.sellers||[]).forEach(function(s){if(s&&(s.type==='Shop'||s.type==='Agent'||hasLive[s.id]||s.listings>0))addSeller(s,true);});

/* listings */
var have={};L.forEach(function(x){have[x.id]=1;});
var add=[];
D.listings.forEach(function(l,i){if(!l||!l.id||have[l.id])return;
  if(!S[l.seller.id])addSeller(l.seller,false);
  var photos=(l.photos||[]).filter(Boolean);if(!photos.length)photos=[NOPH];var area=l.area||l.city||'';
  var x={id:l.id,seller:l.seller.id,title:l.title||'Listing',price:money(l.price,l.currency),unit:l.price==null?'':unit(l.unit),
    old:l.old_price!=null&&l.price!=null&&Number(l.old_price)>Number(l.price)?money(l.old_price,l.currency):'',
    cat:l.cat||'More',subcat:l.subcat||'',brand:l.brand||'',city:l.city||'',area:area,date:ago(l.created_at),top:!!l.top,
    photos:photos,specs:Array.isArray(l.specs)?l.specs:[],desc:tidy(l.desc),views:l.views||0,live:true,
    n:l.price==null?null:Number(l.price),ccy:l.currency||'USD',rawUnit:l.unit||'',created:l.created_at||'',ownPhoto:!!(l.photos&&l.photos.length)};   /* raw values for /jobs and /services */
  add.push(x);have[x.id]=1;
  var p=l.lat!=null&&l.lng!=null?[+l.lat,+l.lng]:null;
  if(!p){var c=DIST[l.area]||CENTRE[l.city]||CENTRE['Phnom Penh'];   /* no own pin: near the district / city centre, each pin its own spot */
    var a=(i*137.5)*Math.PI/180,r=.004+.0016*(i%7);p=[c[0]+Math.sin(a)*r,c[1]+Math.cos(a)*r];}
  P[x.id]=p;});
/* launch (owner, 2026-12-21): once 50 real listings are live, the preview (example) listings, their advertisers,
   map pins and cards disappear everywhere – only real ones are left */
var REAL=true/* owner 2026-12-23: registration page off for now – only the real ads show; was: 50 real listings */||D.listings.filter(function(l){return l&&l.id;}).length>=50;
if(REAL){
  for(var j=L.length-1;j>=0;j--)if(!L[j].live)L.splice(j,1);
  Object.keys(S).forEach(function(k){if(!S[k].live)delete S[k];});
  var liveIds={};add.forEach(function(x){liveIds[x.id]=1;});
  Object.keys(P).forEach(function(k){if(!liveIds[k])delete P[k];});
  document.querySelectorAll('#newRow .card:not([data-live]),#lpGrid .card:not([data-live])').forEach(function(c){c.remove();});
  /* owner 2026-12-23: every other example card too (e.g. 'Recommended for you'); a block left with no card is hidden */
  document.querySelectorAll('a.card[href*="/listing/?id="]:not([data-live])').forEach(function(c){var box=c.parentNode;c.remove();
    if(box&&!box.querySelector('.card')&&box.id!=='newRow'&&box.id!=='lpGrid'){var sec=box.closest('section');if(sec&&!sec.querySelector('#newRow,#lpGrid'))sec.style.display='none';}});
  document.documentElement.classList.add('ph-real');
}
if(!add.length)return;
add.sort(function(a,b){return (b.top?1:0)-(a.top?1:0)});   /* boosted (TOP) first, then newest (owner, 2026-12-21) */
L.unshift.apply(L,add);

/* cards – same markup as the preview cards */
var BADGE='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="r" d="M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2z"/><path class="k" d="M8.5 12.2l2.4 2.4 4.6-4.8"/></svg>';
var HEART='<svg viewBox="0 0.3 24 24" aria-hidden="true"><path d="M12 20.6c-.3 0-.6-.1-.8-.3C7.4 17 3 13.3 3 8.9 3 6.1 5.1 4 7.7 4c1.7 0 3.3.9 4.3 2.3C13 4.9 14.6 4 16.3 4 18.9 4 21 6.1 21 8.9c0 4.4-4.4 8.1-8.2 11.4-.2.2-.5.3-.8.3z"/></svg>';
var CAM='<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';

function card(x){var s=S[x.seller]||{name:'Advertiser',type:'Owner'},ph=x.photos,n=ph.length,dots='';
  for(var k=0;k<Math.min(n,5);k++)dots+='<i class="'+(k?'':'on')+'"></i>';
  var a=document.createElement('a');a.className='card'+(s.verified?' is-verified':'');a.href='/listing/?id='+encodeURIComponent(x.id);
  a.dataset.seller=x.seller;a.dataset.live='1';a.dataset.cat=String(x.cat).toLowerCase().replace(/\s+/g,'-');   /* /start sets data-cat on its own cards before this script runs */
  if(x.cat==='More'&&SUB[x.subcat])a.dataset.sub=SUB[x.subcat];
  a.innerHTML='<div class="ph"><div class="pg">'+ph.map(function(u,k){return '<span class="sl"><img '+(k?'data-src':'src')+'="'+esc(u)+'" alt="'+esc(x.title)+(k?' – photo '+(k+1):'')+'" loading="lazy" decoding="async"></span>'}).join('')+'</div>'+
    (n>1?'<button type="button" class="pa pa-prev" data-pa="-1" aria-label="Previous photo"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="pa pa-next" data-pa="1" aria-label="Next photo"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><span class="pdots">'+dots+'</span>':'')+
    '<span class="pcnt">'+CAM+n+'</span>'+
    '<span class="date">'+esc(x.date)+'</span>'+
    '<span class="tags">'+(x.top?'<span class="tag top">TOP</span>':'')+(s.verified?'<span class="tag ph-vtag" title="Verified advertiser">'+BADGE+'<span>Verified</span></span>':'')+'</span>'+
    '<button type="button" class="heart" aria-label="Save">'+HEART+'</button>'+
    '<div class="pov'+(x.price==='Price on request'?' por':'')+'">'+esc(x.price)+'<small>'+esc(x.unit)+'</small></div></div>'+
    '<div class="cb"><h3 class="ct">'+esc(x.title)+'</h3><div class="loc"><b>●</b> '+esc(x.cat)+(x.area?' · '+esc(x.area):'')+'</div>'+
    '<div class="ph-seller'+(s.verified?' v':'')+'"><span class="av">'+esc(s.name.charAt(0))+'</span><span class="nm">'+esc(s.name)+'</span>'+
    '<span class="ty">'+esc(s.type||'Owner')+'</span>'+(s.verified?'<span class="vb" title="Verified advertiser – identity and phone checked by PHSAR.ASIA">'+BADGE+'<span>Verified</span></span>':'')+'</div></div>';
  return a;}
function put(row,list){if(!row)return;var f=document.createDocumentFragment();list.forEach(function(x){var c=card(x);if(seen)seen.observe(c);f.appendChild(c);});row.insertBefore(f,row.firstChild);}
/* card photos (owner, 2026-12-25: "az előnézeti képek nem mindig jelennek meg"): a card first loads only its cover photo – before,
   every photo of every ad was downloaded at once and the covers had to wait. The next photo loads when the card is in view and
   its cover is there, the others while swiping. The blurred backdrop reuses the loaded photo. A photo that fails is tried again. */
function isPh(i){return i&&i.tagName==='IMG'&&i.parentNode&&i.parentNode.className.indexOf('sl')===0&&i.closest('.card[data-live]');}
function want(sl){var i=sl&&sl.querySelector('img[data-src]');if(i){i.loading='eager';i.src=i.dataset.src;i.removeAttribute('data-src');}}
function near(g){var c=g.children,k=Math.round(g.scrollLeft/Math.max(1,g.clientWidth));want(c[k]);want(c[k+1]);want(c[k-1]);}
function ready(c){var g=c.querySelector('.pg'),i=g&&g.querySelector('img');if(g&&c._see&&i.complete&&i.naturalWidth)near(g);}
var seen='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){e.target._see=e.isIntersecting;if(e.isIntersecting)ready(e.target);});}):null;
document.addEventListener('load',function(e){var i=e.target;if(!isPh(i))return;
  i.parentNode.style.setProperty('--bg','url("'+(i.currentSrc||i.src).replace(/"/g,'%22')+'")');
  var c=i.closest('.card');if(!seen)c._see=true;ready(c);},true);
function again(i){clearTimeout(i._rt);if(!i.isConnected||(i.complete&&i.naturalWidth))return;
  var u=i._u||(i._u=i.getAttribute('src'));i.loading='eager';i.src=u+(u.indexOf('?')<0?'?':'&')+'r='+i._n;}
document.addEventListener('error',function(e){var i=e.target;if(!isPh(i)||i.src.indexOf('data:')===0)return;
  i._n=(i._n||0)+1;i._bad=true;if(i._n<=4)i._rt=setTimeout(function(){again(i);},[1000,3000,8000,20000][i._n-1]);},true);
addEventListener('online',function(){document.querySelectorAll('.card[data-live] .sl > img').forEach(function(i){if(i._bad&&!i.naturalWidth){i._n=1;again(i);}});});
document.addEventListener('scroll',function(e){var g=e.target;if(g.classList&&g.classList.contains('pg')&&g.closest('.card[data-live]'))near(g);},true);
/* /start "Newest listings": strictly newest first, a boosted ad too (owner, 2026-12-24: "aki utoljára feltölti, az van elöl").
   Boosted ads still come first in their category (css/cardview.css .ph-incat) and in search. */
put(document.getElementById('newRow'),add.slice().sort(function(a,b){return new Date(b.created)-new Date(a.created)}));
put(document.getElementById('lpGrid'),add);   /* /search: All listings */
/* homepage bands (owner, 2026-12-25): every category with a live listing gets its own row – newest first, at most 6, the empty places
   are "Post a listing" cards. The first two rows go above the services + Telegram bands, the rest below them. A new category's row appears by itself. */
var b1=document.getElementById('phBands1'),b2=document.getElementById('phBands2');
if(b1&&b2){var fresh=add.slice().sort(function(a,b){return new Date(b.created)-new Date(a.created)}),nb=0;
  ['Phones','Motorbikes','Cars','Property','Electronics','Jobs','Services','Fashion','Furniture','Food','Bus tickets','More'].forEach(function(cat){
    var list=fresh.filter(function(x){return x.cat===cat}).slice(0,6);if(!list.length)return;
    var href='/'+cat.toLowerCase().replace(/\s+/g,'-'),sec=document.createElement('section');sec.className='block ph-band';
    sec.innerHTML='<div class="bh"><h2>'+cat+'</h2><a class="more" href="'+href+'">See all →</a></div><div class="row4 ph-cards ph-row6 ph-brow" data-n="'+list.length+'"></div>';
    var row=sec.lastChild;put(row,list);
    for(var k=list.length;k<6;k++)row.insertAdjacentHTML('beforeend','<a class="ph-postc" href="/post?cat='+encodeURIComponent(cat)+'" data-rv><span class="pp"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></i></span><span class="pt"><b>Post a listing</b><span>Free, takes 2 minutes</span></span></a>');
    var at=nb++<2?b1:b2;at.parentNode.insertBefore(sec,at);});
  var nw=fresh.filter(function(x){return x.ownPhoto})[0],sn=document.querySelector('#phSvcNew .sa');
  if(nw&&sn)sn.innerHTML='<img src="'+esc(nw.photos[0])+'" alt="" loading="lazy"><span class="hb">'+HEART+'</span><span class="np"><small>'+esc(nw.cat)+(nw.area?' · '+esc(nw.area):'')+'</small><b>'+esc(nw.price)+esc(nw.unit)+'</b></span>';}
})();
