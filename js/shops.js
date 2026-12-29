/* PHSAR.ASIA – Shops & sellers page (/shops). Owner, 2026-12-03: "SHOPS oldal – építsd fel".
   Lists every advertiser (shops, agents, owners) from js/listings.js (PH_SELLERS + PH_LISTINGS) with the extra shop
   details below. Search box + type chips + City / Sort pickers filter the grid; a click on a seller opens their shop
   as a centred window over the page (like the listing popup): profile, contact and all their listings. The listing
   cards inside open the listing popup (js/popup.js) on top. ?s=<seller id> in the address opens the same shop window,
   so a shop link can be shared. X, Esc, the dark backdrop or Back closes it. Later all of this comes from Supabase. */
(function(){
var L=window.PH_LISTINGS||[],S=window.PH_SELLERS||{};
/* extra shop details (preview data) */
var META={
 's-autopp':  {city:'Phnom Penh',area:'Toul Kork',about:'Imported and local used cars with complete tax papers. Every car checked by our own mechanics. Test drive by appointment.',hours:'Mon–Sat · 8:00–18:00',tg:'phsar_asia'},
 's-mobile':  {city:'Phnom Penh',area:'Daun Penh',about:'New and used phones, tablets and smartwatches. Warranty on every phone, trade-in welcome.',hours:'Daily · 9:00–20:00',tg:'phsar_asia'},
 's-techzone':{city:'Phnom Penh',area:'Sen Sok',about:'Laptops, TVs and home electronics – new and refurbished, tested before sale. Delivery in Phnom Penh.',hours:'Daily · 9:00–21:00',tg:'phsar_asia'},
 's-camera':  {city:'Phnom Penh',area:'Toul Tom Poung',about:'Cameras, lenses and accessories. Come and test any camera at our shop before you buy.',hours:'Mon–Sat · 9:00–19:00',tg:'phsar_asia'},
 's-kicks':   {city:'Phnom Penh',area:'Daun Penh',about:'Sneakers, sportswear and smart watches – original brands only.',hours:'Daily · 10:00–21:00',tg:'phsar_asia'},
 'a-sreap':   {city:'Siem Reap',area:'Siem Reap',about:'Villas, houses and condos for rent and sale in Siem Reap. English and Khmer speaking agents.',hours:'Mon–Sat · 8:00–17:30',tg:'phsar_asia'},
 'u-dara':    {city:'Phnom Penh',area:'BKK1'},
 'u-vannak':  {city:'Siem Reap',area:'Siem Reap'},
 'u-sreymom': {city:'Sihanoukville',area:'Sihanoukville'},
 'u-rithy':   {city:'Phnom Penh',area:'BKK1'},
 'u-bopha':   {city:'Kampot',area:'Kampot'},
 'u-piseth':  {city:'Battambang',area:'Battambang'}
};
var BADGE='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="r" d="M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2z"/><path class="k" d="M8.5 12.2l2.4 2.4 4.6-4.8"/></svg>';
var IC={
 pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
 clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
 tg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M20.7 4.1 3.1 10.9c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 1.7 5.3c.2.6.1.8.7.8.5 0 .7-.2.9-.5l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.3c.3-1.2-.5-1.8-1.4-1.5z"/></svg>',
 call:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
 share:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/></svg>',
 close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 bag:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
 heart:'<svg viewBox="0 0 26 22" aria-hidden="true"><path d="M13 20.5S2 14.2 2 7.3A5.3 5.3 0 0 1 13 4.6a5.3 5.3 0 0 1 11 2.7C24 14.2 13 20.5 13 20.5z"/></svg>'
};
var PHONE='+855963068590';
/* real advertisers (js/live.js): their own phone and Telegram (owner, 2026-12-21: "old meg"); preview shops keep PHSAR.ASIA support */
function tel(x){var p=String(x.phone||'').replace(/[^\d+]/g,'');if(!p)return PHONE;if(p.charAt(0)==='+')return p;if(p.charAt(0)==='0'&&p.charAt(1)!=='0')return '+855'+p.slice(1);return p.length<=9?'+855'+p:'+'+p.replace(/^00/,'')}
function tgn(x){var t=String(x.tg||'').trim().replace(/^@/,'').replace(/^(https?:\/\/)?(t\.me|telegram\.me)\//i,'');return /^[A-Za-z][\w]{3,31}$/.test(t)?t:'phsar_asia'}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function rate(s){var m=String(s.rating||'').match(/([\d.]+)\s*\((\d+)\)/);return m?{avg:+m[1],n:+m[2]}:{avg:0,n:0}}
function stars(v){var h='';for(var i=1;i<=5;i++){var f=Math.max(0,Math.min(1,v-i+1));h+='<i style="--f:'+Math.round(f*100)+'%"></i>'}return '<span class="sh-st" role="img" aria-label="'+v.toFixed(1)+' out of 5 stars">'+h+'</span>'}
function img(u,w){return String(u).replace(/w=\d+/,'w='+w)}

/* one record per seller */
var ALL=Object.keys(S).map(function(id,i){
 var s=S[id],m=META[id]||s||{},ls=L.filter(function(x){return x.seller===id}),cats=[];
 ls.forEach(function(x){if(cats.indexOf(x.cat)<0)cats.push(x.cat)});
 return {id:id,i:i,name:s.name,type:s.type,verified:!!s.verified,since:s.since||'',sold:s.sold||0,r:rate(s),
   city:m.city||'',area:m.area||'',about:m.about||'',hours:m.hours||'',tg:m.tg||'',phone:s.live?(s.phone||''):'',logo:s.logo||'',soc:s.live&&window.PHSoc?PHSoc(s):'',list:ls,cats:cats};
});
var byId={};ALL.forEach(function(x){byId[x.id]=x});

/* ---------- grid ---------- */
var grid=document.getElementById('shGrid'),cnt=document.getElementById('shCount'),empty=document.getElementById('shEmpty');
var st={q:'',type:'all',city:'',sort:''};
function cover(x){
 var ph=x.list.map(function(l){return l.photos&&l.photos[0]}).filter(Boolean).slice(0,3);
 if(!ph.length)return '<span class="sh-cv sh-cv0"><b>'+esc(x.name.charAt(0))+'</b></span>';
 return '<span class="sh-cv n'+ph.length+'">'+ph.map(function(u){return '<span class="sl" style="--bg:url(\''+esc(img(u,60))+'\')"><img src="'+esc(img(u,500))+'" alt="" loading="lazy" decoding="async"></span>'}).join('')+'</span>';
}
function typeLabel(x){return x.type==='Owner'?'Private seller':x.type}
function card(x){
 var r=x.r,n=x.list.length;
 return '<a class="sh-card'+(x.verified?' v':'')+'" href="/shops?s='+esc(x.id)+'" data-shop="'+esc(x.id)+'" data-rv>'+
  '<span class="sh-top">'+cover(x)+'<span class="sh-type t-'+esc(x.type.toLowerCase())+'">'+esc(typeLabel(x))+'</span></span>'+
  '<span class="sh-body">'+
   '<span class="sh-av'+(x.logo?' img':'')+'">'+(x.logo?'<img src="'+esc(x.logo)+'" alt="">':esc(x.name.charAt(0)))+'</span>'+
   '<span class="sh-nm"><b>'+esc(x.name)+'</b>'+(x.verified?'<span class="sh-vb" title="Verified advertiser – identity and phone checked by PHSAR.ASIA">'+BADGE+'<span>Verified</span></span>':'')+'</span>'+
   '<span class="sh-loc">'+IC.pin+esc(x.area&&x.area!==x.city?x.area+', '+x.city:x.city)+'</span>'+
   '<span class="sh-rt">'+(r.n?stars(r.avg)+'<b>'+r.avg.toFixed(1)+'</b><em>('+r.n+')</em>':'<em class="sh-new">New seller</em>')+'</span>'+
   '<span class="sh-nums"><span><b>'+n+'</b> active</span><span><b>'+x.sold+'</b> sold</span><span>since <b>'+esc(x.since)+'</b></span></span>'+
   '<span class="sh-cats">'+x.cats.slice(0,3).map(function(c){return '<i>'+esc(c)+'</i>'}).join('')+'</span>'+
   '<span class="sh-go">View '+(x.type==='Owner'?'seller':x.type.toLowerCase())+' →</span>'+
  '</span></a>';
}
function match(x){
 if(st.type==='verified'&&!x.verified)return false;
 if(st.type!=='all'&&st.type!=='verified'&&x.type.toLowerCase()!==st.type)return false;
 if(st.city&&x.city!==st.city)return false;
 if(st.q){var h=(x.name+' '+x.type+' '+x.city+' '+x.area+' '+x.cats.join(' ')+' '+x.list.map(function(l){return l.title}).join(' ')).toLowerCase();
  if(st.q.toLowerCase().split(/\s+/).some(function(w){return w&&h.indexOf(w)<0}))return false;}
 return true;
}
var SORT={
 '':function(a,b){return (b.verified-a.verified)||((a.type==='Owner')-(b.type==='Owner'))||(b.r.avg*Math.log(b.r.n+2)-a.r.avg*Math.log(a.r.n+2))||a.i-b.i},
 rating:function(a,b){return (b.r.avg-a.r.avg)||(b.r.n-a.r.n)},
 sold:function(a,b){return b.sold-a.sold},
 listings:function(a,b){return (b.list.length-a.list.length)||(b.sold-a.sold)},
 name:function(a,b){return a.name.localeCompare(b.name)}
};
/* the red top button is the path – Home / Shops – like every category (owner base rule, 2026-12-19; js/crumbs.js) */
function crumb(){var el=document.querySelector('.ph-cclose');if(!el||!window.PHCrumb)return;
 PHCrumb(el,[{l:'Home',go:function(){location.href='/start/';}},{l:'Shops',go:function(){var a=document.querySelector('.sh-types [data-t="all"]');if(a&&!a.classList.contains('on'))a.click();}}]);}
function render(){
 crumb();
 var r=ALL.filter(match).sort(SORT[st.sort]||SORT['']);
 grid.innerHTML=r.map(card).join('');
 cnt.textContent=r.length+(r.length===1?' seller':' sellers');
 empty.hidden=!!r.length;grid.hidden=!r.length;
}
/* filter change: the grid fades out, then the new cards fade in one by one (js/reveal.js arms the new nodes) */
var ft=0;
function update(){
 clearTimeout(ft);
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){render();return;}
 grid.classList.add('cx-out');
 ft=setTimeout(function(){grid.classList.remove('cx-out');render();},200);
}
var qIn=document.getElementById('shQ'),qClr=document.querySelector('.sh-search .hs-clr');
qIn.addEventListener('input',function(){st.q=qIn.value.trim();qClr.hidden=!qIn.value;update();});
qClr.addEventListener('click',function(){qIn.value='';st.q='';qClr.hidden=true;qIn.focus();update();});
document.getElementById('shForm').addEventListener('submit',function(e){e.preventDefault();qIn.blur();});
document.querySelector('.sh-types').addEventListener('click',function(e){
 var b=e.target.closest('[data-t]');if(!b||b.classList.contains('on'))return;
 [].forEach.call(this.querySelectorAll('[data-t]'),function(c){c.classList.toggle('on',c===b);c.setAttribute('aria-pressed',c===b)});
 st.type=b.dataset.t;update();
});
document.getElementById('shCity').addEventListener('change',function(){st.city=this.value;update();});
document.getElementById('shSort').addEventListener('change',function(){st.sort=this.value;update();});
/* ?q= / ?type= in the address pre-fill the filters (e.g. links "All shops", "Agents") */
(function(){var p=new URLSearchParams(location.search),t=p.get('type'),q=p.get('q');
 if(q){qIn.value=q;st.q=q;qClr.hidden=false;}
 if(t){var b=document.querySelector('.sh-types [data-t="'+t+'"]');if(b)b.click();}})();
render();

/* ---------- shop window ---------- */
var dlg=null,cur=null,pushed=false,lastFocus=null;
function lcard(l){
 var ph=(l.photos||[])[0]||'';
 return '<a class="card" href="/listing/?id='+esc(l.id)+'"><div class="ph"><div class="pg"><span class="sl" style="--bg:url(\''+esc(img(ph,60))+'\')"><img src="'+esc(img(ph,800))+'" alt="'+esc(l.title)+'" loading="lazy" decoding="async"></span></div>'+
  '<span class="date">'+esc(l.date||'')+'</span><span class="tags">'+(l.top?'<span class="tag top">TOP</span>':'')+'</span>'+
  '<button type="button" class="heart" aria-label="Save">'+IC.heart+'</button>'+
  '<div class="pov">'+esc(l.price)+'<small>'+esc(l.unit||'')+'</small></div></div>'+
  '<div class="cb"><h3 class="ct">'+esc(l.title)+'</h3><div class="loc"><b>●</b> '+esc(l.cat)+' · '+esc(l.area)+'</div></div></a>';
}
function build(){
 dlg=document.createElement('div');dlg.className='shw';dlg.hidden=true;
 dlg.innerHTML='<div class="shw-back" data-sp="close"></div><div class="shw-box" role="dialog" aria-modal="true" aria-labelledby="spName">'+
  '<button type="button" class="shw-x" data-sp="close" aria-label="Close">'+IC.close+'</button><div class="shw-scroll"></div>'+
  '<p class="shw-toast" role="status" aria-live="polite"></p></div>';
 document.body.appendChild(dlg);
 dlg.addEventListener('click',onClick);
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&dlg&&!dlg.hidden&&!(document.querySelector('.pop.open')||document.querySelector('.pk:not([hidden])')))close();});
}
function fill(x){
 var r=x.r,n=x.list.length,sc=dlg.querySelector('.shw-scroll');
 var type=x.type==='Owner'?'Private seller':x.type;
 sc.innerHTML=
  '<div class="shw-head">'+cover(x)+'</div>'+
  '<div class="shw-prof">'+
   '<span class="shw-av'+(x.logo?' img':'')+'">'+(x.logo?'<img src="'+esc(x.logo)+'" alt="">':esc(x.name.charAt(0)))+'</span>'+
   '<div class="shw-id"><h2 id="spName">'+esc(x.name)+(x.verified?'<span class="sh-vb" title="Verified advertiser – identity and phone checked by PHSAR.ASIA">'+BADGE+'<span>Verified</span></span>':'')+'</h2>'+
    '<p class="shw-sub"><span class="sh-type t-'+esc(x.type.toLowerCase())+'">'+esc(type)+'</span><span>'+IC.pin+esc(x.area&&x.area!==x.city?x.area+', '+x.city:x.city)+'</span>'+(x.hours?'<span>'+IC.clock+esc(x.hours)+'</span>':'')+x.soc+'</p></div>'+
   '<div class="shw-acts">'+
    '<a class="shw-btn tg" href="https://t.me/'+esc(tgn(x))+'" target="_blank" rel="noopener">'+IC.tg+'<span>Telegram</span></a>'+
    (tel(x)===PHONE?'<a class="shw-btn wa" href="https://wa.me/'+PHONE.slice(1)+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="none" fill="currentColor" d="M12 2.2A9.7 9.7 0 0 0 3.7 16.9L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z"/></svg><span>WhatsApp</span></a>':
    '<a class="shw-btn call" href="tel:'+esc(tel(x))+'">'+IC.call+'<span>Call</span></a>')+   /* owner, 2026-12-23: nobody calls him – his own number gets WhatsApp instead of Call */
    '<button type="button" class="shw-btn" data-sp="share">'+IC.share+'<span>Share</span></button></div>'+
  '</div>'+
  '<div class="shw-stats">'+
   '<div><b>'+(r.n?r.avg.toFixed(1):'–')+'</b>'+(r.n?stars(r.avg):'')+'<small>'+(r.n?r.n+(r.n===1?' review':' reviews'):'No reviews yet')+'</small></div>'+
   '<div><b>'+n+'</b><small>active listings</small></div>'+
   '<div><b>'+x.sold+'</b><small>sold on PHSAR.ASIA</small></div>'+
   '<div><b>'+esc(x.since)+'</b><small>member since</small></div>'+
  '</div>'+
  (x.about?'<p class="shw-about">'+esc(x.about)+'</p>':'')+
  (x.verified?'<p class="shw-ver">'+BADGE+'<span><b>Verified advertiser.</b> Identity and phone number checked by PHSAR.ASIA. The badge shows on every listing of this '+(x.type==='Owner'?'seller':x.type.toLowerCase())+'.</span></p>':'')+
  '<div class="shw-lh"><h3>Listings <span>'+n+'</span></h3>'+(x.cats.length>1?'<div class="shw-cf" role="group" aria-label="Category"><button type="button" class="chip on" data-cf="">All</button>'+x.cats.map(function(c){return '<button type="button" class="chip" data-cf="'+esc(c)+'">'+esc(c)+'</button>'}).join('')+'</div>':'')+'</div>'+
  (n?'<div class="row4 ph-cards ph-row6 shw-cards">'+x.list.map(lcard).join('')+'</div>':'<p class="shw-none">No active listings right now.</p>')+
  '<p class="shw-safe">Never pay before you have seen the item. Meet in a public place.</p>';
 sc.scrollTop=0;
}
function url(x){return location.origin+'/shops?s='+encodeURIComponent(x.id)}
function open(id,push){
 var x=byId[id];if(!x)return;if(!dlg)build();
 lastFocus=document.activeElement;cur=x;fill(x);
 dlg.hidden=false;document.documentElement.classList.add('shw-lock');
 requestAnimationFrame(function(){requestAnimationFrame(function(){dlg.classList.add('open');});});
 if(push){history.pushState({shw:id},'',  '/shops?s='+encodeURIComponent(id));pushed=true;}
 setTimeout(function(){var b=dlg.querySelector('.shw-x');if(b)b.focus({preventScroll:true});},60);
}
function shut(){if(!dlg||dlg.hidden)return;dlg.classList.remove('open');document.documentElement.classList.remove('shw-lock');cur=null;
 setTimeout(function(){if(!dlg.classList.contains('open'))dlg.hidden=true;},350);
 if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}}
function close(){if(pushed){pushed=false;history.back();}else{shut();var q=new URLSearchParams(location.search);q.delete('s');q.delete('l');q=q.toString();history.replaceState(null,'',location.pathname+(q?'?'+q:''));}}
function toast(t){var el=dlg.querySelector('.shw-toast');el.textContent=t;el.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(function(){el.classList.remove('on')},2200)}
function onClick(e){
 var cf=e.target.closest('[data-cf]');
 if(cf){var c=cf.dataset.cf;[].forEach.call(dlg.querySelectorAll('[data-cf]'),function(b){b.classList.toggle('on',b===cf)});
  [].forEach.call(dlg.querySelectorAll('.shw-cards .card'),function(k,i){k.hidden=!!c&&cur.list[i].cat!==c});return;}
 var h=e.target.closest('.heart');if(h){e.preventDefault();e.stopPropagation();h.classList.toggle('on');return;}
 var b=e.target.closest('[data-sp]');if(!b)return;
 if(b.dataset.sp==='close')close();
 else if(b.dataset.sp==='share'&&cur){var u=url(cur);
  if(navigator.share)navigator.share({title:cur.name+' on PHSAR.ASIA',url:u}).catch(function(){});
  else if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(function(){toast('Link copied')},function(){prompt('',u)});
  else prompt('',u);}
}
grid.addEventListener('click',function(e){
 var a=e.target.closest('[data-shop]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();open(a.dataset.shop,true);
});
/* "Sold by" lines elsewhere could link here too: any a[href^="/shops?s="] outside the grid opens the window */
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="/shops?s="]');if(!a||grid.contains(a)||(dlg&&dlg.contains(a))||e.button||e.metaKey||e.ctrlKey)return;
 var id=new URLSearchParams(a.getAttribute('href').split('?')[1]).get('s');if(byId[id]){e.preventDefault();open(id,true);}});
addEventListener('popstate',function(){
 if(document.querySelector('.pop.open'))return;   /* the listing popup handles its own Back */
 var id=new URLSearchParams(location.search).get('s');
 if(id&&byId[id]){if(!cur||cur.id!==id)open(id,false);pushed=true;}
 else{pushed=false;shut();}
});
var first=new URLSearchParams(location.search).get('s');if(first&&byId[first])open(first,false);
window.PHShop={open:open,close:close};
})();
