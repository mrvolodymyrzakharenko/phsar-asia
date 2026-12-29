/* PHSAR.ASIA listing popup (owner, 2026-11-30: "mint a yourhome.asian – nem új lap, hanem rányílik és X-el bezárhatja").
   Any card link to /listing/?id=... opens this popup over the current page; X, Esc, a click on the dark backdrop or the
   browser Back button closes it. The address gets ?l=<id>, so a copied link opens the same popup. Data: js/listings.js. */
(function(){
var L=window.PH_LISTINGS||[],S=window.PH_SELLERS||{},dlg=null,cur=null,photo=0,pushed=false,lastFocus=null,mapOn=false,lmap=null,lmk=null,lcirc=null;
var I={
 close:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
 prev:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 next:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 share:'<svg viewBox="0 0 24 24"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/></svg>',
 tg:'<svg viewBox="0 0 24 24"><path d="M21 3.5L2.8 10.6l6.4 2.3L19 6.4l-7.6 8 .2 5.8 3.3-3.6 4 3z" stroke-linejoin="round"/></svg>',
 fb:'<svg viewBox="0 0 24 24" class="fill"><path d="M13.5 21v-7.6H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.2H8v3h2.5V21z"/></svg>',
 wa:'<svg viewBox="0 0 24 24" class="fill"><path d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.7 0 2.2 1 4.2 2.7 5.6l-.7 3.7 3.8-2c.9.3 1.8.4 2.7.4 4.7 0 8.5-3.4 8.5-7.7S16.7 3.5 12 3.5z"/></svg>',
 copy:'<svg viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></svg>',
 heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" stroke-linejoin="round"/></svg>',
 bell:'<svg viewBox="0 0 24 24"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" stroke-linejoin="round"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>',
 flag:'<svg viewBox="0 0 24 24"><path d="M5.5 21V4M5.5 4.5h11l-2.2 4 2.2 4h-11" stroke-linejoin="round"/></svg>',
 up:'<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" stroke-linejoin="round"/></svg>',
 down:'<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" stroke-linejoin="round"/></svg>',
 eye:'<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.8"/></svg>',
 map:'<svg viewBox="0 0 24 24"><path d="M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6z" stroke-linejoin="round"/><path d="M9 4v14M15 6v14"/></svg>',
 photos:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 15.5l-5-5L7 19" stroke-linejoin="round"/></svg>',
 pin:'<svg viewBox="0 0 24 24"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
 badge:'<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2z"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
var PHONE='+855963068590',WA='855963068590',TGCH='phsar_asia';
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var CATS=[['cars','Cars'],['property','Property'],['phones','Phones'],['electronics','Electronics'],['motorbikes','Motorbikes'],['jobs','Jobs'],['services','Services'],['fashion','Fashion'],['furniture','Furniture'],['food','Food'],['bus-tickets','Bus tickets'],['more','More']];
function more(l){return L.filter(function(x){return x.cat===l.cat&&x.id!==l.id}).concat(L.filter(function(x){return x.cat!==l.cat&&x.id!==l.id})).slice(0,6)}
function mini(x){return '<button type="button" class="pop-mini" data-pop="open" data-id="'+x.id+'"><span class="im"><img src="'+esc(x.photos[0].replace('w=1600','w=500'))+'" alt="" loading="lazy"><em>'+esc(x.price)+'<small>'+esc(x.unit||'')+'</small></em></span><b>'+esc(x.title)+'</b><small>'+esc(x.cat)+' · '+esc(x.area)+'</small></button>'}
function active(sel){var n=0;L.forEach(function(x){if(x.seller===sel)n++});return n}
/* Seller reviews (owner, 2026-11-30). Rating belongs to the SELLER, 1–5 stars, from buyers who contacted them through PHSAR.ASIA.
   Preview: average/count from PH_SELLERS.rating, spread and the two short reviews are sample data until Supabase. */
var RV=['Fast reply on Telegram, item exactly as in the photos.','Honest seller, easy meeting, would buy again.','Good price and everything worked as described.','Friendly and on time. Recommended.','Small delay, but the item was fine.'];
var RN=['Sokha','Dara','Lina','Vibol','Chenda','Mony','Rotha','Sophea'];
function rate(s){var m=String(s.rating||'').match(/([\d.]+)\s*\((\d+)\)/);return m?{avg:+m[1],n:+m[2]}:{avg:0,n:0}}
function stars(v,sz){var h='';for(var i=1;i<=5;i++){var f=Math.max(0,Math.min(1,v-i+1));h+='<i style="--f:'+Math.round(f*100)+'%"></i>'}return '<span class="pop-st'+(sz?' '+sz:'')+'" role="img" aria-label="'+v.toFixed(1)+' out of 5 stars">'+h+'</span>'}
function spread(r){var a=r.avg,w=[0,0,0,0,0];if(!r.n)return w;var p5=Math.max(0,Math.min(1,(a-3.6)/1.4)),rest=1-p5;w[4]=p5;w[3]=rest*.62;w[2]=rest*.22;w[1]=rest*.1;w[0]=rest*.06;
 var c=w.map(function(x){return Math.round(x*r.n)}),d=r.n-c.reduce(function(x,y){return x+y},0);c[4]+=d;return c}
function reviews(l,s,r){
 if(s.live)return '<h3 class="pop-h" id="popRev">Reviews</h3><div class="pop-rlive"><p class="pop-norev">Loading reviews…</p></div>';
 if(!r.n)return '<h3 class="pop-h" id="popRev">Reviews</h3><p class="pop-norev">No reviews yet. Buyers can rate this seller after contacting them through PHSAR.ASIA.</p>';
 var c=spread(r),k=l.id.charCodeAt(l.id.length-1);
 var bars=[5,4,3,2,1].map(function(st){var n=c[st-1];return '<div class="pop-rb"><span>'+st+'★</span><i><b style="width:'+Math.round(n/r.n*100)+'%"></b></i><em>'+n+'</em></div>'}).join('');
 var two=r.n>=2?[0,1]:[0];
 return '<h3 class="pop-h" id="popRev">Reviews</h3><div class="pop-rev"><div class="pop-ravg"><b>'+r.avg.toFixed(1)+'</b>'+stars(r.avg)+'<small>'+r.n+(r.n===1?' review':' reviews')+'</small></div><div class="pop-rbars">'+bars+'</div></div>'+
  two.map(function(j){var st=j===0?5:(r.avg>=4.7?5:4);return '<div class="pop-rc"><div class="pop-rch"><span class="pop-rav">'+RN[(k+j)%RN.length].charAt(0)+'</span><b>'+RN[(k+j)%RN.length]+'</b>'+stars(st,'sm')+'<small>'+(j===0?'2 weeks ago':'1 month ago')+'</small></div><p>'+RV[(k+j*2)%RV.length]+'</p><small class="pop-rver">✓ Contacted through PHSAR.ASIA</small></div>'}).join('')+
  '<p class="pop-rnote">Sample reviews for the preview – real reviews appear after launch.</p>';
}
/* contact buttons (owner, 2026-12-21: "old meg"): a real advertiser's own Telegram / WhatsApp / phone from /post or the bot;
   preview sellers (and an advertiser without any contact) keep PHSAR.ASIA support */
function digits(p){p=String(p||'').replace(/[^\d+]/g,'');if(!p)return '';if(p.charAt(0)==='+')return p.slice(1);if(p.charAt(0)==='0'&&p.charAt(1)!=='0')return '855'+p.slice(1);return p.length<=9?'855'+p:p.replace(/^00/,'')}
function tgName(t){t=String(t||'').trim().replace(/^@/,'').replace(/^(https?:\/\/)?(t\.me|telegram\.me)\//i,'');return /^[A-Za-z][\w]{3,31}$/.test(t)?t:''}
var CI={tg:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.7 4.1 3.1 10.9c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 1.7 5.3c.2.6.1.8.7.8.5 0 .7-.2.9-.5l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.3c.3-1.2-.5-1.8-1.4-1.5z"/></svg>',wa:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.7 0 2.2 1 4.2 2.7 5.6l-.7 3.7 3.8-2c.9.3 1.8.4 2.7.4 4.7 0 8.5-3.4 8.5-7.7S16.7 3.5 12 3.5z"/></svg>',call:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'};
function cbtn(s){var t=s.live?tgName(s.tg):'',d=s.live?digits(s.phone):'',h='',n=0;
 if(!t&&!d)return '<div class="pop-cbtn n2"><a class="tg" href="https://t.me/'+TGCH+'" target="_blank" rel="noopener">'+CI.tg+'Telegram</a><a class="wa" href="https://wa.me/'+WA+'" target="_blank" rel="noopener">'+CI.wa+'WhatsApp</a></div>';
 if(t){h+='<a class="tg" href="https://t.me/'+esc(t)+'" target="_blank" rel="noopener">'+CI.tg+'Telegram</a>';n++}
 if(d){h+='<a class="wa" href="https://wa.me/'+d+'" target="_blank" rel="noopener">'+CI.wa+'WhatsApp</a>';n++;if(d!==WA){h+='<a class="call" href="tel:+'+d+'">'+CI.call+'Call</a>';n++}}   /* owner, 2026-12-23: nobody calls him – his own number gets WhatsApp instead of Call */
 return '<div class="pop-cbtn n'+n+'">'+h+'</div>'}
/* real reviews (owner, 2026-12-21: "élesítsd az értékelést"): real advertisers' reviews from Supabase (phsar_seller_reviews);
   signed-in buyers rate the advertiser 1–5 stars + optional comment (phsar_add_review – one per buyer, writing again updates it) */
function ago(iso){var d=(Date.now()-new Date(iso))/864e5;if(!(d>=0))return '';if(d<1)return 'today';if(d<2)return 'yesterday';if(d<14)return Math.floor(d)+' days ago';
 if(d<60)return Math.floor(d/7)+' weeks ago';if(d<730)return Math.floor(d/30)+' months ago';return Math.floor(d/365)+' years ago'}
function liveReviews(l){var box=dlg.querySelector('.pop-rlive');if(!box)return;if(!window.PH_DB){box.innerHTML='<p class="pop-norev">No reviews yet.</p>';return;}var s=S[l.seller]||{};
 PH_DB.rpc('phsar_seller_reviews',{p_seller:l.seller,p_limit:20}).then(function(rows){if(!cur||cur.seller!==l.seller)return;rows=Array.isArray(rows)?rows:[];
  var n=rows.length,sum=0,c=[0,0,0,0,0],mine=false;rows.forEach(function(r){sum+=r.rating;c[r.rating-1]++;if(r.mine)mine=true;});
  var btn='<button type="button" class="pop-wbtn" data-pop="wrev">'+(mine?'Edit your review':'Write a review')+'</button>';
  if(!n){box.innerHTML='<p class="pop-norev">No reviews yet. Bought from this seller or met them? Be the first to rate them.</p>'+btn;return;}
  var avg=Math.round(sum/n*10)/10;s.rating=avg+' ('+n+')';
  box.innerHTML='<div class="pop-rev"><div class="pop-ravg"><b>'+avg.toFixed(1)+'</b>'+stars(avg)+'<small>'+n+(n===1?' review':' reviews')+'</small></div><div class="pop-rbars">'+
   [5,4,3,2,1].map(function(st){return '<div class="pop-rb"><span>'+st+'★</span><i><b style="width:'+Math.round(c[st-1]/n*100)+'%"></b></i><em>'+c[st-1]+'</em></div>'}).join('')+'</div></div>'+
   rows.slice(0,10).map(function(r){var a=r.author||'Buyer';return '<div class="pop-rc"><div class="pop-rch"><span class="pop-rav">'+esc(a.charAt(0).toUpperCase())+'</span><b>'+esc(a)+'</b>'+stars(r.rating,'sm')+'<small>'+esc(ago(r.created_at))+'</small></div>'+(r.body?'<p>'+esc(r.body)+'</p>':'')+'</div>'}).join('')+btn;
 }).catch(function(){box.innerHTML='<p class="pop-norev">No reviews yet.</p>';});}
var wv=0;
function wrevOpen(){var A=window.PH_AUTH;if(!A||!A.session()){toast('Please sign in to write a review – opening sign-in…');setTimeout(function(){location.href='/account'},1400);return;}
 var w=dlg.querySelector('.pop-wrv');wv=0;w.querySelector('textarea').value='';wst();w.hidden=false;requestAnimationFrame(function(){w.classList.add('open')});}
function wrevShut(){var w=dlg&&dlg.querySelector('.pop-wrv');if(w&&!w.hidden){w.classList.remove('open');w.hidden=true}}
function wst(){dlg.querySelectorAll('[data-pop=wst]').forEach(function(b){b.classList.toggle('on',+b.dataset.v<=wv);b.setAttribute('aria-pressed',+b.dataset.v===wv)});}
function wrevSend(b){if(!wv){toast('Tap the stars to choose a rating');return;}var l=cur,t=dlg.querySelector('.pop-wrv textarea').value;b.disabled=true;
 PH_DB.rpc('phsar_add_review',{p_seller:l.seller,p_rating:wv,p_body:t}).then(function(r){b.disabled=false;
  if(!r||!r.ok){toast(r&&r.error==='own'?'You cannot rate your own shop':r&&r.error==='login'?'Please sign in again':'Could not send – please try again');return;}
  wrevShut();toast('Thank you – your review is live');var s=S[l.seller];if(s&&r.reviews)s.rating=r.rating+' ('+r.reviews+')';if(cur===l)liveReviews(l);
 }).catch(function(){b.disabled=false;toast('Could not send – please try again');});}
function find(id){for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function url(l){var q=new URLSearchParams(location.search);q.set('l',l.id);return location.origin+location.pathname+'?'+q.toString()}
function saved(){if(window.PH_SAVES)return PH_SAVES.list();try{return JSON.parse(localStorage.getItem('ph_saved')||'[]')}catch(e){return []}}
/* owner, 2026-12-04: price alert, report, previous/next listing, views/saves – under the share column on PC,
   on phones (and short PC screens) under the title / on the photo / as a row on top of the details */
function alerts(){try{return JSON.parse(localStorage.getItem('ph_alerts')||'[]')}catch(e){return []}}
function setAlerts(a){try{localStorage.setItem('ph_alerts',JSON.stringify(a))}catch(e){}}
function hsh(t){var h=7;for(var i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;return h}
function kfmt(n){return n>=1000?(n/1000).toFixed(1).replace('.0','')+'k':String(n)}
/* preview counts (sample until Supabase) */
/* real listings (js/live.js): real counts from Supabase – phsar_listing counts this view and returns views + saves (owner, 2026-12-21) */
function stats(l){if(l.live)return {v:l.views||0,s:l.saves||0};var h=hsh(l.id),v=180+h%2300,sv=Math.round(v/28)+(h%7)+(saved().indexOf(l.id)>=0?1:0);return {v:v,s:sv}}
var order=[];
function listOrder(){var seen={},ids=[];document.querySelectorAll('a[href^="/listing/?id="]').forEach(function(a){if(dlg&&dlg.contains(a))return;
 var id=new URLSearchParams(a.getAttribute('href').split('?')[1]).get('id');if(id&&!seen[id]&&find(id)){seen[id]=1;ids.push(id)}});
 return ids.length?ids:L.map(function(x){return x.id})}
function step(d){if(!cur)return;var i=order.indexOf(cur.id);if(i<0)return;var j=i+d;if(j<0||j>=order.length)return;open(order[j],'swap');
 /* owner, 2026-12-05: the new listing slides in like a slide – Next from the right, Previous from the left */
 var c=d>0?'sl-r':'sl-l';dlg.querySelectorAll('.pop-gal,.pop-scroll').forEach(function(e){e.classList.remove('sl-r','sl-l');void e.offsetWidth;e.classList.add(c)});
 clearTimeout(step._t);step._t=setTimeout(function(){dlg.querySelectorAll('.sl-r,.sl-l').forEach(function(e){e.classList.remove('sl-r','sl-l')})},500)}
function setSaved(a){try{localStorage.setItem('ph_saved',JSON.stringify(a))}catch(e){}}

function build(){
 dlg=document.createElement('div');dlg.className='pop';dlg.hidden=true;
 dlg.innerHTML='<div class="pop-back" data-pop="close"></div>'+
 '<div class="pop-box" role="dialog" aria-modal="true" aria-labelledby="popTitle">'+
  '<div class="pop-sc"><div class="pop-gal"><div class="pop-blur"></div><img class="pop-img" alt=""><img class="pop-img pop-sharp" alt="" aria-hidden="true"><div class="pop-badges"><span class="pop-date"></span><span class="pop-date pop-dpr"></span></div><span class="pop-gstat"><span>'+I.eye+'<b class="pv"></b></span><span>'+I.heart+'<b class="ps"></b></span></span>'+
   '<button type="button" class="pop-nav pop-prev" data-pop="prev" aria-label="Previous photo">'+I.prev+'</button>'+
   '<button type="button" class="pop-nav pop-next" data-pop="next" aria-label="Next photo">'+I.next+'</button><div class="pop-dots"></div>'+
   /* map in place of the photo (owner, 2026-11-30: "váltson át a kép térképre és kell majd vissza gomb") */
   '<div class="pop-map" aria-label="Map"></div><span class="pop-mnote">Approximate area · preview location</span>'+
   '<button type="button" class="pop-mback" data-pop="photos">'+I.prev+'<span>Back to photos</span></button></div>'+
  '<div class="pop-side"><div class="pop-scroll"></div>'+
   '<div class="pop-bar"><div class="pop-prbtn" role="button" tabindex="0" data-pop="contact"><small>Price</small><b class="pr"></b></div><div class="pop-acts">'+
    '<button type="button" class="pop-mapbtn" data-pop="map" aria-pressed="false" aria-label="Show on map">'+I.map+'<span>Map</span></button>'+
    '<a class="pop-tgo" href="https://t.me/'+TGCH+'" target="_blank" rel="noopener">'+I.tg+'<span>Telegram</span></a>'+
    '<button type="button" class="pop-contact" data-pop="contact">Contact seller</button></div></div>'+
   '<button type="button" class="pop-close" data-pop="close" aria-label="Close">'+I.close+'</button>'+
   '<div class="pop-tools" role="group" aria-label="Share">'+
    '<button type="button" data-pop="share" aria-label="Share">'+I.share+'</button>'+
    '<button type="button" data-pop="tg" aria-label="Share on Telegram">'+I.tg+'</button>'+
    '<button type="button" data-pop="fb" aria-label="Share on Facebook">'+I.fb+'</button>'+
    '<button type="button" data-pop="wa" aria-label="Share on WhatsApp">'+I.wa+'</button>'+
    '<button type="button" data-pop="copy" aria-label="Copy link">'+I.copy+'</button>'+
    '<button type="button" data-pop="save" aria-pressed="false" aria-label="Save listing">'+I.heart+'</button>'+
    /* phones only (owner, 2026-12-05): price alert + report join the red top strip instead of the row under the title */
    '<button type="button" class="pt-m" data-pop="alert" aria-pressed="false" aria-label="Price alert – tell me if it gets cheaper">'+I.bell+'</button>'+
    '<button type="button" class="pt-m" data-pop="report" aria-label="Report listing">'+I.flag+'</button>'+
    /* PC only (owner, 2026-12-05): previous / next listing at the end of the red strip */
    '<i class="pt-d pt-sep"></i><button type="button" class="pt-d" data-pop="lprev" aria-label="Previous listing">'+I.prev+'</button>'+
    '<button type="button" class="pt-d" data-pop="lnext" aria-label="Next listing">'+I.next+'</button></div>'+
   '<div class="pop-tools pop-tools2" role="group" aria-label="Listing">'+
    '<button type="button" data-pop="alert" aria-pressed="false" aria-label="Price alert">'+I.bell+'</button>'+
    '<button type="button" data-pop="report" aria-label="Report listing">'+I.flag+'</button><i class="pop-tsep"></i>'+
    '<button type="button" data-pop="lprev" aria-label="Previous listing">'+I.up+'</button>'+
    '<button type="button" data-pop="lnext" aria-label="Next listing">'+I.down+'</button></div>'+
   '<div class="pop-stats" aria-label="Listing stats"><span title="Views">'+I.eye+'<b class="pv"></b></span><span title="Saved">'+I.heart+'<b class="ps"></b></span></div>'+
   '<p class="pop-toast" role="status" aria-live="polite"></p></div></div></div>'+
 '<div class="pop-rep" hidden><div class="pop-repbox" role="dialog" aria-modal="true" aria-labelledby="popRepT"><h3 id="popRepT">Report this listing</h3>'+
  ['Scam or fraud','Item already sold','Wrong category or price','Fake or stolen photos','Offensive content','Something else'].map(function(t,i){return '<label><input type="radio" name="poprep" value="'+i+'"'+(i?'':' checked')+'><span>'+t+'</span></label>'}).join('')+
  '<div class="pop-repbtn"><button type="button" data-pop="repx">Cancel</button><button type="button" class="send" data-pop="repsend">Send report</button></div></div></div>'+
 '<div class="pop-rep pop-wrv" hidden><div class="pop-repbox" role="dialog" aria-modal="true" aria-labelledby="popWrT"><h3 id="popWrT">Rate this seller</h3>'+
  '<div class="pop-wstars" role="group" aria-label="Rating">'+[1,2,3,4,5].map(function(v){return '<button type="button" data-pop="wst" data-v="'+v+'" aria-label="'+v+(v===1?' star':' stars')+'">★</button>'}).join('')+'</div>'+
  '<textarea maxlength="1000" rows="4" placeholder="How was it? (optional)"></textarea>'+
  '<div class="pop-repbtn"><button type="button" data-pop="wrx">Cancel</button><button type="button" class="send" data-pop="wrsend">Send review</button></div></div></div>';
 document.body.appendChild(dlg);
 dlg.addEventListener('click',onClick);
 /* owner, 2026-12-05: zoom pop on the clicked icon of the top bar/strip */
 dlg.querySelector('.pop-tools').addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.disabled)return;
  b.classList.remove('zoom');void b.offsetWidth;b.classList.add('zoom');setTimeout(function(){b.classList.remove('zoom')},400)});
 dlg.querySelector('.pop-rep').addEventListener('click',function(e){if(e.target===this)repShut()});
 dlg.querySelector('.pop-wrv').addEventListener('click',function(e){if(e.target===this)wrevShut()});
 /* phones: swipe the details sideways for the previous / next listing (the photo keeps its own photo swipe) */
 var sd=dlg.querySelector('.pop-side'),sx=null,sy=0;
 sd.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 sd.addEventListener('touchend',function(e){if(sx==null)return;var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;
  if(Math.abs(dx)>70&&Math.abs(dy)<40&&!e.target.closest('.pop-more,.pop-cats'))step(dx<0?1:-1)});
 var g=dlg.querySelector('.pop-gal'),x0=null,y0=0;
 g.addEventListener('touchstart',function(e){x0=mapOn?null:e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 g.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))go(dx<0?1:-1)});
 document.addEventListener('keydown',function(e){if(!dlg||dlg.hidden)return;
  var rp=dlg.querySelector('.pop-rep');if(e.key==='Escape'&&rp&&!rp.hidden){repShut();return;}
  var wr=dlg.querySelector('.pop-wrv');if(wr&&!wr.hidden){if(e.key==='Escape')wrevShut();return;}
  if(e.key==='Escape'){if(mapOn)photos();else close();}else if(mapOn)return;else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);});
}
/* phones and tablets (owner, 2026-12-25: "legyen mind görgethetős"): photo, share strip, price + contact row and text are ONE scrolling
   sheet (.pop-sc); only the X stays. The price + contact row stands under the title. PC keeps its two columns. The listing's own
   page (html.pop-page) scrolls with the page itself – js/lspage.js */
var MQ=matchMedia('(max-width:900px)');
function sheet(){return MQ.matches&&!document.documentElement.classList.contains('pop-page')}
function scr(){return dlg.querySelector(sheet()?'.pop-sc':'.pop-scroll')}
function toEl(el){if(!el)return;var c=scr();c.scrollTo({top:Math.max(0,el.getBoundingClientRect().top-c.getBoundingClientRect().top+c.scrollTop-20),behavior:'smooth'})}
function barHome(){var b=dlg.querySelector('.pop-bar'),sc=dlg.querySelector('.pop-scroll');if(b.previousElementSibling!==sc||b.parentNode!==sc.parentNode)sc.insertAdjacentElement('afterend',b)}
function barPlace(){if(!dlg||document.documentElement.classList.contains('pop-page'))return;var l=dlg.querySelector('.pop-loc');if(sheet()&&l)l.insertAdjacentElement('afterend',dlg.querySelector('.pop-bar'));else barHome()}
if(MQ.addEventListener)MQ.addEventListener('change',barPlace);
function showPhoto(first){
 /* no dark box + fade-in any more (owner, 2026-11-30: "mobil nézetben bevillan valami"): the card's photo (w=800, already
    loaded on the page) shows at once, the sharp w=1600 one replaces it silently when it has arrived */
 var ph=cur.photos||[],n=ph.length,src=n?ph[photo]:'',sm=small(src),img=dlg.querySelector('.pop-img'),bl=dlg.querySelector('.pop-blur');
 var tok=showPhoto.t=(showPhoto.t||0)+1;
 img.alt=cur.title+' – photo '+(photo+1)+' of '+n;
 if(sm)img.src=sm;else img.removeAttribute('src');
 img.classList.add('in');bl.classList.add('in');
 /* soft fade-in on every photo change (owner, 2026-11-30) */
 /* but not when the listing opens (owner, 2026-12-03: it flashed on phones) – the photo is simply there with the window */
 img.classList.remove('fade');bl.classList.remove('fade');if(!first){void img.offsetWidth;img.classList.add('fade');bl.classList.add('fade');}
 bl.style.backgroundImage=sm?'url("'+sm.replace(/"/g,'%22')+'")':'none';
 /* owner, 2026-12-05 ("mobilon villan"): the sharp photo is swapped in only once it is fully decoded, so phones never show
    an empty frame between the small and the sharp photo */
  /* owner, 2026-12-05 ("villogások mobilon, néha 2"): the sharp photo no longer replaces the small one in the same <img> – that
    swap blinked on phones. It is a second layer on top that softly appears once decoded; the small photo stays underneath. */
 var sh=dlg.querySelector('.pop-sharp');sh.classList.remove('on');sh.removeAttribute('src');
 if(src&&src!==sm){sh.src=src;
  (sh.decode?sh.decode():new Promise(function(r,j){sh.onload=r;sh.onerror=j})).then(function(){if(showPhoto.t===tok)sh.classList.add('on')}).catch(function(){});}
 [].forEach.call(dlg.querySelectorAll('.pop-nav'),function(b){b.hidden=n<2});
 dlg.querySelector('.pop-dots').innerHTML=n>1?ph.map(function(_,i){return '<button type="button" data-pop="dot" data-i="'+i+'" aria-label="Photo '+(i+1)+'"'+(i===photo?' aria-current="true"':'')+'></button>'}).join(''):'';
 if(n>1){var nx=new Image();nx.src=small(ph[(photo+1)%n]);}
}
function small(u){return String(u||'').replace('w=1600','w=800')}
function go(d){var n=(cur&&cur.photos||[]).length;if(n<2)return;photo=(photo+d+n)%n;showPhoto()}

/* ---- map in the photo area ---- */
function where(l){return (window.PH_POS&&window.PH_POS[l.id])||[11.5640,104.9160]}
function showMap(){
 if(!cur)return;var g=dlg.querySelector('.pop-gal'),b=dlg.querySelector('.pop-mapbtn');
 if(!window.L){window.open('https://www.openstreetmap.org/search?query='+encodeURIComponent(cur.area+', Cambodia'),'_blank','noopener');return}
 mapOn=true;g.classList.add('mapon');b.setAttribute('aria-pressed','true');b.querySelector('span').textContent='Photos';b.firstChild.outerHTML=I.photos;
 var p=where(cur),LF=window.L;   /* L here = the listings array, Leaflet is window.L */
 if(!lmap){
  lmap=LF.map(dlg.querySelector('.pop-map'),{zoomControl:false,attributionControl:true});
  LF.control.zoom({position:'bottomright'}).addTo(lmap);
  LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,
   attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(lmap);
 }
 /* an area circle, not an exact door – the seller's address stays private */
 if(lcirc)lcirc.remove();if(lmk)lmk.remove();
 lcirc=LF.circle(p,{radius:450,color:'#e3201b',weight:2,fillColor:'#e3201b',fillOpacity:.12}).addTo(lmap);
 lmk=LF.marker(p,{icon:LF.divIcon({className:'pop-pinw',iconSize:null,html:'<span class="pop-pin">'+I.pin+'<b>'+esc(cur.area)+'</b></span>'}),keyboard:false}).addTo(lmap);
 setTimeout(function(){lmap.invalidateSize();lmap.setView(p,15,{animate:false})},0);
}
function photos(){
 mapOn=false;if(!dlg)return;var g=dlg.querySelector('.pop-gal'),b=dlg.querySelector('.pop-mapbtn');
 g.classList.remove('mapon');b.setAttribute('aria-pressed','false');b.querySelector('span').textContent='Map';b.firstChild.outerHTML=I.map;
}
/* the photo grows out of the card that was clicked (owner, 2026-12-26 "NEW TREND"). Only when the card shows the very photo the
   window opens with and both are loaded – otherwise the window opens as before. from() = the photo's place on the card,
   grow() = a copy flies from there to its place in the window, then the real one takes over in the same spot (no blink). */
function key(u){return String(u||'').split('?')[0]}
function fitBox(i){var r=i.getBoundingClientRect(),w=i.naturalWidth,h=i.naturalHeight,s=Math.min(r.width/w,r.height/h);
 return {x:r.left+(r.width-w*s)/2,y:r.top+(r.height-h*s)/2,w:w*s,h:h*s}}
function from(a,l){
 if(!a||!a.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return null;
 var k=key((l.photos||[])[0]);if(!k)return null;
 var im=[].filter.call(a.querySelectorAll('img'),function(i){if(key(i.currentSrc||i.src)!==k||!i.complete||!i.naturalWidth)return false;
  var r=i.getBoundingClientRect(),f=(i.closest('.ph')||a).getBoundingClientRect(),x=r.left+r.width/2;return r.width>40&&x>f.left&&x<f.right&&r.bottom>0&&r.top<innerHeight})[0];
 return im?fitBox(im):null}
function grow(b){
 var im=dlg.querySelector('.pop-img');if(!im.complete||!im.naturalWidth)return false;
 dlg.classList.add('pop-grow');void dlg.offsetHeight;
 var t=fitBox(im);if(!(t.w>0)||Math.abs(t.w/t.h-b.w/b.h)>.03){dlg.classList.remove('pop-grow');return false;}
 var f=document.createElement('img'),l=cur,done=false;f.className='pop-fly';f.alt='';f.setAttribute('aria-hidden','true');f.src=im.currentSrc||im.src;
 f.style.cssText='left:'+t.x+'px;top:'+t.y+'px;width:'+t.w+'px;height:'+t.h+'px';dlg.appendChild(f);
 function end(){if(done)return;done=true;dlg.classList.remove('pop-grow');
  requestAnimationFrame(function(){requestAnimationFrame(function(){f.remove()})});}
 var an=f.animate([{transform:'translate('+(b.x-t.x)+'px,'+(b.y-t.y)+'px) scale('+b.w/t.w+')'},{transform:'none'}],{duration:380,easing:'cubic-bezier(.22,.61,.36,1)',fill:'both'});
 an.onfinish=end;an.oncancel=end;setTimeout(end,600);
 grow.stop=function(){if(!done){done=true;dlg.classList.remove('pop-grow')}f.remove()};
 return true}
function open(id,push,card){
 var l=find(id);if(!l)return false;
 if(!dlg)build();
 if(grow.stop){grow.stop();grow.stop=null;}
 var fly=push!=='swap'&&dlg.hidden?from(card,l):null;
 cur=l;photo=0;if(push!=='swap')lastFocus=document.activeElement;photos();
 var s=S[l.seller]||{name:'Advertiser',type:'Owner',verified:false,since:'2026',rating:'New'};
 var f=l.specs.slice(0,3),rest=l.specs.slice(3),R=rate(s);
 dlg.querySelector('.pop-date').textContent=l.date;dlg.querySelector('.pop-dpr').textContent=l.price+(l.unit||'');
 if(!document.documentElement.classList.contains('pop-page'))barHome();   /* the row is kept while the text is replaced */
 dlg.querySelector('.pop-scroll').innerHTML=
  '<div class="pop-lnav"><button type="button" data-pop="lprev">'+I.prev+'<span>Previous</span></button><small class="pop-lpos"></small><button type="button" data-pop="lnext"><span>Next</span>'+I.next+'</button></div>'+
  '<div class="pop-tags">'+(l.top?'<span class="top">TOP</span>':'')+'<span>'+esc(l.cat)+'</span>'+(s.verified?'<span class="v">'+I.badge+'Verified seller</span>':'')+(s.sold?'<span class="sold">'+s.sold.toLocaleString('en-US')+' sold</span>':'')+'</div>'+
  '<h2 id="popTitle" class="pop-title">'+esc(l.title)+'</h2>'+
  '<p class="pop-loc">'+I.pin+'<b>'+esc(l.area)+'</b>'+(R.n?'<button type="button" class="pop-lrate" data-pop="rev">'+stars(R.avg,'sm')+'<span>'+R.avg.toFixed(1)+'</span></button>':'')+'<small>Posted '+esc(l.date.toLowerCase())+'</small></p>'+
  '<div class="pop-qa"><button type="button" data-pop="alert" aria-pressed="false">'+I.bell+'<span>Price alert</span></button><button type="button" data-pop="report">'+I.flag+'<span>Report</span></button></div>'+
  '<div class="pop-facts">'+f.map(function(p){return '<div><small>'+esc(p[0])+'</small><b>'+esc(p[1])+'</b></div>'}).join('')+'</div>'+
  '<h3 class="pop-h">Description</h3><p class="pop-desc">'+esc(l.desc)+'</p>'+
  (rest.length?'<h3 class="pop-h">Details</h3><div class="pop-specs">'+rest.map(function(p){return '<div><small>'+esc(p[0])+'</small><b>'+esc(p[1])+'</b></div>'}).join('')+'</div>':'')+
  '<div id="popContact"><h3 class="pop-h">Seller</h3>'+
  '<div class="pop-sel"><div class="pop-av'+(s.logo?' img':'')+'">'+(s.logo?'<img src="'+esc(s.logo)+'" alt="">':esc(s.name.charAt(0)))+'</div><div><b>'+esc(s.name)+'</b>'+(s.verified?'<span class="vb">'+I.badge+'Verified</span>':'')+(window.PHSoc?PHSoc(s):'')+
  '<small>'+esc(s.type)+' · Member since '+esc(s.since)+'</small>'+(R.n?'<button type="button" class="pop-srate" data-pop="rev">'+stars(R.avg,'sm')+'<span>'+R.avg.toFixed(1)+' ('+R.n+')</span></button>':'<small>New seller – no reviews yet</small>')+'</div></div>'+
  /* how many the seller has sold (owner, 2026-11-30) + active listings */
  '<div class="pop-stat"><div><b>'+(s.sold||0).toLocaleString('en-US')+'</b><small>'+((s.sold||0)===1?'item sold':'items sold')+'</small></div>'+
  '<div><b>'+active(l.seller)+'</b><small>active listings</small></div>'+
  '<button type="button" data-pop="rev"><b>'+(R.n?R.avg.toFixed(1)+'★':'–')+'</b><small>'+(R.n?R.n+' reviews':'no reviews yet')+'</small></button></div>'+
  cbtn(s)+'</div>'+
  reviews(l,s,R)+
  '<div class="pop-safe"><b>Stay safe</b><span>Meet in a public place, check the item and any papers, and never pay before you have seen it.</span></div>'+
  '<small class="pop-id">Listing no. '+esc(l.id.toUpperCase())+'</small>'+
  /* scrolling further down: more offers and categories (owner, 2026-11-30) */
  '<h3 class="pop-h">More offers</h3><div class="pop-more">'+more(l).map(mini).join('')+'</div>'+
  '<h3 class="pop-h">Browse categories</h3><div class="pop-cats">'+CATS.map(function(c){return '<a href="/start/?cat='+c[0]+'"'+(c[1]===l.cat?' class="on"':'')+'>'+c[1]+'</a>'}).join('')+'</div>'+
  '<a class="pop-all" href="/start/">See all listings →</a>';
 barPlace();
 /* sale (owner, 2026-12-20): old price crossed out, then the cheaper one */
 var prE=dlg.querySelector('.pr');prE.innerHTML=(l.old?'<s class="pop-old">'+esc(l.old)+'</s> ':'')+esc(l.price+(l.unit||''));
 dlg.querySelector('[data-pop=save]').setAttribute('aria-pressed',saved().indexOf(l.id)>=0);
 if(push!=='swap'||order.indexOf(l.id)<0)order=listOrder();
 var st=stats(l),oi=order.indexOf(l.id),al=alerts().indexOf(l.id)>=0;
 dlg.querySelectorAll('.pv').forEach(function(e){e.textContent=kfmt(st.v)});dlg.querySelectorAll('.ps').forEach(function(e){e.textContent=kfmt(st.s)});
 dlg.querySelectorAll('[data-pop=alert]').forEach(function(e){e.setAttribute('aria-pressed',al)});
 if(l.live)liveReviews(l);
 /* bottom-bar Telegram: the advertiser's own Telegram on real listings (owner, 2026-12-21) */
 var tgo=dlg.querySelector('.pop-tgo'),so=S[l.seller]||{};if(tgo)tgo.href='https://t.me/'+((so.live&&tgName(so.tg))||TGCH);
 if(l.live&&window.PH_DB&&!l._seen){l._seen=1;PH_DB.rpc('phsar_listing',{p_code:l.id}).then(function(r){if(!r)return;l.views=r.views||l.views;l.saves=r.saves||0;
   if(cur&&cur.id===l.id){dlg.querySelectorAll('.pv').forEach(function(e){e.textContent=kfmt(l.views)});dlg.querySelectorAll('.ps').forEach(function(e){e.textContent=kfmt(l.saves)});}}).catch(function(){});}
 dlg.querySelectorAll('[data-pop=lprev]').forEach(function(e){e.disabled=oi<=0});
 dlg.querySelectorAll('[data-pop=lnext]').forEach(function(e){e.disabled=oi<0||oi>=order.length-1});
 dlg.querySelector('.pop-lpos').textContent=oi>=0?(oi+1)+' / '+order.length:'';
 repShut();wrevShut();
 scr().scrollTop=0;
 showPhoto(true);
 if(push==='swap'){history.replaceState(history.state,'',url(l));}
 else if(push){history.pushState({phPop:1},'',url(l));pushed=true;}else pushed=false;
 if(push!=='swap'&&dlg.hidden)dlg._title=document.title;
 document.title=l.title+' – '+l.price+(l.unit||'')+' | PHSAR.ASIA';
 /* owner, 2026-12-05 ("villogások mobilon"): a newly opened window waits (max 150 ms) until its photo is decoded, so the
    sheet never slides up with an empty dark frame that fills a moment later */
 var im=dlg.querySelector('.pop-img'),shown=false;
 function show(){if(shown||cur!==l)return;shown=true;
  var was=dlg.hidden;dlg.hidden=false;document.documentElement.classList.add('pop-on');
  /* every listing starts at the top – set after showing it, a hidden box ignores scrollTop (owner, 2026-11-30) */
  var sc=dlg.querySelector('.pop-scroll');scr().scrollTop=0;
  /* phones: what is on the first screen arrives with the sheet itself – no second fade-in on top of the slide (blinked);
     everything further down still fades in when scrolled to */
  if(matchMedia('(max-width:900px)').matches){var lim=sheet()?scr().clientHeight-dlg.querySelector('.pop-gal').offsetHeight+60:sc.clientHeight;[].forEach.call(sc.children,function(c){if(c.offsetTop<lim){c.setAttribute('data-rv','off');c.classList.remove('rv','rv-in');c.classList.add('rv-done');c.style.transitionDelay=''}});}
  if(was&&fly)grow(fly);
  if(was)void dlg.offsetHeight;   /* start position committed before the slide starts */
  requestAnimationFrame(function(){dlg.classList.add('open');dlg.querySelector('.pop-close').focus({preventScroll:true})});}
 if(dlg.hidden&&im.getAttribute('src')&&im.decode){setTimeout(show,150);im.decode().then(show,show);}else show();
 return true;
}
function shut(){
 if(!dlg||dlg.hidden)return;
 if(grow.stop){grow.stop();grow.stop=null;}
 dlg.classList.remove('open');document.documentElement.classList.remove('pop-on');
 if(dlg._title)document.title=dlg._title;
 setTimeout(function(){if(!dlg.classList.contains('open'))dlg.hidden=true},450);
 cur=null;if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});
}
function close(){
 if(!dlg||dlg.hidden)return;
 if(pushed){history.back();return;}            /* popstate closes it */
 shut();var q=new URLSearchParams(location.search);q.delete('l');var s=q.toString();
 history.replaceState(null,'',location.pathname+(s?'?'+s:''));
}
function repShut(){var r=dlg&&dlg.querySelector('.pop-rep');if(r&&!r.hidden){r.classList.remove('open');r.hidden=true}}
function toast(t){var el=dlg.querySelector('.pop-toast');el.textContent=t;el.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(function(){el.classList.remove('on')},2200)}
function copy(u){var done=function(){toast('Link copied')};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,function(){prompt('',u)});else prompt('',u);}
function pop(u){window.open(u,'_blank','noopener,noreferrer,width=640,height=640')}
function onClick(e){
 var b=e.target.closest('[data-pop]');if(!b||!cur)return;
 var a=b.dataset.pop,u=cur.live?location.origin+'/listing/?id='+encodeURIComponent(cur.id):url(cur),   /* 2026-12-23: a shared real listing opens its own page (api/listing.js) – own photo and title on Facebook/Telegram/Google */
  text=cur.title+' – '+cur.price+(cur.unit||'');
 if(a==='close')close();
 else if(a==='open')open(b.dataset.id,'swap');
 else if(a==='rev')toEl(dlg.querySelector('#popRev'));
 else if(a==='map'){if(mapOn)photos();else showMap();if(sheet())scr().scrollTo({top:0,behavior:'smooth'});}
 else if(a==='photos')photos();
 else if(a==='prev')go(-1);else if(a==='next')go(1);
 else if(a==='dot'){photo=+b.dataset.i;showPhoto();}
 else if(a==='share'){if(navigator.share)navigator.share({title:cur.title,text:text,url:u}).catch(function(){});else copy(u);}
 else if(a==='tg')pop('https://t.me/share/url?url='+encodeURIComponent(u)+'&text='+encodeURIComponent(text));
 else if(a==='fb')pop('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(u));
 else if(a==='wa')pop('https://wa.me/?text='+encodeURIComponent(text+' '+u));
 else if(a==='copy')copy(u);
 else if(a==='save'){var sid=cur.id,sl=cur;
  if(window.PH_SAVES){PH_SAVES.toggle(sid).then(function(on){b.setAttribute('aria-pressed',on);
     if(sl.live){sl.saves=Math.max(0,(sl.saves||0)+(on?1:-1));if(cur===sl)dlg.querySelectorAll('.ps').forEach(function(e){e.textContent=kfmt(sl.saves)});}
     var A=window.PH_AUTH,inAcc=sl.live&&A&&A.session();toast(on?(inAcc?'Saved ♥ – also in your account':'Saved ♥'):'Removed from saved');});}
  else{var sv=saved(),i=sv.indexOf(sid),on=i<0;if(on)sv.push(sid);else sv.splice(i,1);setSaved(sv);b.setAttribute('aria-pressed',on);toast(on?'Saved ♥':'Removed from saved');}}
 else if(a==='alert'){var al=alerts(),k=al.indexOf(cur.id),on2=k<0;if(on2)al.push(cur.id);else al.splice(k,1);setAlerts(al);
  dlg.querySelectorAll('[data-pop=alert]').forEach(function(e){e.setAttribute('aria-pressed',on2)});
  /* 2026-12-21: real listings (ph-…) open our bot, which turns the alert on for that Telegram chat */
  if(on2&&/^ph-/.test(String(cur.id))){if(window.PH_TGOPEN)window.PH_TGOPEN('pa_'+cur.id);else location.href='/tg?start=pa_'+encodeURIComponent(cur.id);}
  toast(on2?'Price alert on – tap Start in Telegram and we\'ll message you there if it gets cheaper':'Price alert off');}
 else if(a==='report'){var r=dlg.querySelector('.pop-rep');r.hidden=false;requestAnimationFrame(function(){r.classList.add('open')});r.querySelector('input:checked').focus();}
 else if(a==='repx')repShut();
 else if(a==='wrev')wrevOpen();else if(a==='wrx')wrevShut();else if(a==='wst'){wv=+b.dataset.v;wst();}else if(a==='wrsend')wrevSend(b);
 else if(a==='repsend'){var rc=dlg.querySelector('input[name=poprep]:checked'),rt=rc&&rc.nextElementSibling?rc.nextElementSibling.textContent:'Something else';
  /* real listings: the report goes to Supabase (public.phsar_report) → /admin → Reports (owner, 2026-12-21) */
  if(cur.live&&window.PH_DB)PH_DB.rpc('phsar_report',{p_code:cur.id,p_reason:rt}).catch(function(){});
  repShut();toast('Thanks – our team will check this listing');}
 else if(a==='lprev')step(-1);else if(a==='lnext')step(1);
 else if(a==='contact')toEl(dlg.querySelector('#popContact'));
}
/* any card link opens the popup instead of leaving the page (photo arrows and the heart keep their own job) */
document.addEventListener('click',function(e){
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey)return;
 if(e.target.closest('.heart,.pa'))return;
 var a=e.target.closest('a[href^="/listing/?id="]');if(!a||(dlg&&dlg.contains(a)))return;
 var id=new URLSearchParams(a.getAttribute('href').split('?')[1]).get('id');
 if(find(id)){e.preventDefault();open(id,true,a);}
});
window.addEventListener('popstate',function(){
 var id=new URLSearchParams(location.search).get('l');
 if(id&&find(id)){if(!cur||cur.id!==id)open(id,false);pushed=true;}
 else if(dlg&&!dlg.hidden){shut();pushed=false;}
});
/* a shared link (?l=ph-1001) opens the popup straight away */
var first=new URLSearchParams(location.search).get('l');if(first)open(first,false);
window.PHPopup={open:open,close:close};
})();
