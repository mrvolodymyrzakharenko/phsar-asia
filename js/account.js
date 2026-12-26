/* PHSAR.ASIA – Account page (/account), modelled on yourhome.asia's account: a sign-in card when signed out,
   and an advertiser dashboard (top bar, big section cards, "What needs you now", number tiles, panels) when signed in.
   Data: Supabase (js/supabase.js PH_DB + js/auth.js PH_AUTH) – public.phsar_my_account, phsar_my_listings, phsar_my_favorites,
   phsar_set_listing_status, phsar_toggle_favorite, phsar_save_my_seller, phsar_request_verify, phsar_save_alerts.
   Tabs: /account?tab=overview|listings|saved|shop|alerts|verify|settings (old links ?tab=settings&v=1 open "Get verified"). */
(function(){
var root=document.getElementById('acc');if(!root)return;
var A=window.PH_AUTH,DB=window.PH_DB;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var SV=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
var I={overview:SV('<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>'),
  listings:SV('<path d="M4 7h16M4 12h16M4 17h10"/>'),saved:SV('<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>'),
  post:SV('<path d="M12 5v14M5 12h14"/>'),shop:SV('<path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M10 20v-5h4v5"/>'),
  alerts:SV('<path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/>'),verify:SV('<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.3 7.5 9.5 4.4-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>'),
  boost:SV('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  settings:SV('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.4-4 4.4-6 8-6s6.6 2 8 6"/>'),back:SV('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  out:SV('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>'),check:SV('<path d="m5 12 5 5 9-10"/>'),open:SV('<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>'),
  mail:SV('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),eye:SV('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')};
var G='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
var TG='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#29A9EB"/><path fill="#fff" d="M5.4 11.8 16.9 7.4c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-1 .5l-3-2.2-1.5 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5.1c.2-.2 0-.3-.4-.1L8.2 13.7l-3-.9c-.6-.2-.6-.6.2-1z"/></svg>';

function toast(msg,bad){var t=document.createElement('div');t.className='ac-toast'+(bad?' bad':'');t.textContent=msg;document.body.appendChild(t);
  requestAnimationFrame(function(){t.classList.add('on')});setTimeout(function(){t.classList.remove('on');setTimeout(function(){t.remove()},300)},4200);}
function qs(){return new URLSearchParams(location.search)}
function tabNow(){var q=qs(),t=q.get('tab')||'overview';if(t==='settings'&&q.get('v')==='1')t='verify';return SECS.indexOf(t)<0?'overview':t;}
function go(tab){var u=location.pathname+(tab&&tab!=='overview'?'?tab='+tab:'');history.pushState(null,'',u);render();scrollTo({top:0,behavior:'smooth'});}
function money(l){if(l.price==null)return 'Price on request';var n=Number(l.price);return (l.currency==='KHR'?'៛'+n.toLocaleString('en-US'):'$'+n.toLocaleString('en-US',{maximumFractionDigits:2}))+(l.unit?' '+esc(l.unit):'');}
function photo(l){var p=l.photos&&l.photos[0];if(!p)return '';return /^https?:|^\//.test(p)?p:DB.photoUrl(p);}
function thumb(l){var p=photo(l);return p?'<img src="'+esc(p)+'" alt="" loading="lazy">':'<span class="ac-noimg">'+I.listings+'</span>';}
function date(d){try{return new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
function name(u){var m=u.user_metadata||{};return m.full_name||m.name||(u.email||'').split('@')[0]||'there';}
function ST(s){return {active:'Active',sold:'Sold',hidden:'Hidden'}[s]||s;}

/* ---------- Telegram (owner 2026-12-21) ---------- */
function rcode(){var a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',c='',r=new Uint32Array(28);crypto.getRandomValues(r);for(var i=0;i<28;i++)c+=a[r[i]%a.length];return c;}
function tgIn(){toast('Telegram opened – tap Start, then Confirm. This page signs you in by itself.');
  A.telegram().then(function(){toast('Signed in with Telegram ✓');cache={};render();}).catch(function(x){toast((x&&x.message)||'Telegram sign-in failed – try again.',true);});}
function tgLink(){var code=rcode(),tw=window.PH_TGOPEN('link_'+code,true);
  DB.rpc('phsar_tg_link_code',{p_code:code}).catch(function(){});toast('Telegram opened – tap Start in our bot.');
  var n=0,iv=setInterval(function(){if(++n>90)return clearInterval(iv);DB.rpc('phsar_my_telegram').then(function(t){if(t&&t.linked){clearInterval(iv);tw.done();toast('Telegram connected ✓');load(true).then(render);}}).catch(function(){});},3000);}

/* ===================== signed out: the sign-in card ===================== */
/* Google refuses sign-in inside the Facebook / Instagram / TikTok in-app browser ("disallowed_useragent") – the campaign's
   visitors all arrive there (owner, 2026-12-21: registrations matter). Android: open this page in Chrome, where the
   Google sign-in starts by itself (?g=1). iPhone: Chrome can't be opened from there, so say how (Khmer + English). */
function inApp(){return /FBAN|FBAV|FB_IAB|FBIOS|Instagram|musical_ly|BytedanceWebview|TikTok|Line\//i.test(navigator.userAgent||'');}
function googleOut(){var ua=navigator.userAgent||'';
  if(/Android/i.test(ua)){var path='/account?g=1';
    location.href='intent://'+location.host+path+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(location.origin+path)+';end';return;}
  var box=document.getElementById('acIab');if(box){box.hidden=false;box.scrollIntoView({block:'center',behavior:'smooth'});return;}}
function viewLogin(){
  document.documentElement.classList.add('ac-dash');   /* owner 2026-12-22: no bottom menu on the sign-in page either */
  document.documentElement.classList.add('ac-out');    /* owner 2026-12-22: no Home / Account bar above the sign-in card for now */
  var err=A.error();
  root.innerHTML='<div class="auth panel form ac-auth" data-rv>'+
    /* owner 2026-12-22: the card starts with signing in; the 0/50 ads counter and the $10 gift come after it */
    '<h2><span lang="km">ចូល ឬចុះឈ្មោះ</span> · Sign in or sign up</h2><p class="ac-sub"><span lang="km">ប្រកាសលក់ ឥតគិតថ្លៃ 100%</span> · Posting is 100% free.</p>'+
    (err?'<p class="ac-err">'+esc(err)+' – please request a new link.</p>':'')+
    '<button type="button" class="btn ghost wide ac-prov" data-p="google">'+G+' Continue with Google<em class="ac-soon" hidden>Soon</em></button>'+
    '<p class="ac-iab" id="acIab" hidden><b lang="km">Google មិនដំណើរការក្នុង Facebook ទេ។ ចុច ⋯ ខាងលើ → «បើកក្នុង Browser» ឬចុះឈ្មោះជាមួយ Telegram / Email ខាងក្រោម។</b><small>Google doesn\'t work inside Facebook. Tap ⋯ at the top → “Open in browser”, or sign up with Telegram or email below.</small></p>'+
    '<button type="button" class="btn ghost wide ac-prov" data-p="telegram">'+TG+' Continue with Telegram<em class="ac-soon" hidden>Soon</em></button>'+
    '<form id="acMail" class="form"><input type="email" name="email" placeholder="Email" autocomplete="email" required><button class="btn red wide">Send sign-in link</button></form>'+
    /* 0/50 ads counter (owner 2026-12-22) – live from Supabase phsar_ad_count; the site goes live at 50 ads */
    '<div class="ac-gifthead"><span aria-hidden="true">🎁</span><div><b lang="km">ចុះឈ្មោះ + ប្រកាសលក់ ទទួលបានក្រេឌីត <em>$10</em> សម្រាប់ Boost ការផ្សាយ</b><small lang="km" data-notr>មិនអាចប្តូរជាសាច់ប្រាក់បានទេ</small><small data-notr>Register + post your first ad – get <em>$10</em> credit for boosting your ads (first 50 accounts). Not exchangeable for cash.</small></div></div>'+
    '<div class="ac-ctr" id="acCtr" role="status" aria-live="polite"><div class="ac-cn"><b id="acCn">0</b><span>/50</span></div>'+
      '<div class="ac-cb"><b lang="km">ការផ្សាយ – គេហទំព័របើកដំណើរការនៅ ៥០</b><small>ads posted – the site goes live at 50</small><div class="ac-bar"><i id="acBar"></i></div></div></div>'+
    '<p class="ac-fine">No password needed – we email you a link that signs you in. By continuing you agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</p></div>';
  A.providers().then(function(ex){[].forEach.call(root.querySelectorAll('.ac-prov'),function(b){var p=b.dataset.p,on=p==='telegram'||!!ex[p];
    b.classList.toggle('off',!on);b.querySelector('.ac-soon').hidden=on;b.onclick=function(){if(p==='telegram')return tgIn();if(on&&p==='google'&&inApp())return googleOut();if(on)A.oauth(p);else toast((p==='telegram'?'Telegram':'Google')+' sign-in is coming soon – use your email for now.');};});
    if(qs().get('g')==='1'&&ex.google&&!inApp()){history.replaceState(null,'',location.pathname);A.oauth('google');}});   /* sent here from the Facebook in-app browser */
  DB.rpc('phsar_ad_count').then(function(v){if(typeof v!=='number')return;v=Math.max(0,v|0);
    var cn=document.getElementById('acCn'),bar=document.getElementById('acBar');if(cn)cn.textContent=Math.min(v,50);if(bar)bar.style.width=Math.min(100,v/50*100)+'%';}).catch(function(){});
  var f=document.getElementById('acMail');
  f.onsubmit=function(e){e.preventDefault();var b=f.querySelector('button'),em=f.email.value.trim();b.disabled=true;b.textContent='Sending…';
    A.emailLink(em).then(function(){f.outerHTML='<div class="ac-sent">'+I.mail+'<b>Check your email</b><small>We sent a sign-in link to '+esc(em)+'. Open it on this device to continue.</small></div>';})
    .catch(function(x){b.disabled=false;b.textContent='Send sign-in link';toast((x&&(x.msg||x.message||x.error_description))||'Could not send the link – try again.',true);});};
  reveal();
}

/* ===================== signed in: dashboard ===================== */
var GUEST={guest:true,email:'',created_at:null,user_metadata:{full_name:'Guest'}};
/* 2026-12-21: guests sign up with Telegram (one tap in our bot) – no sign-in page in between */
function needIn(){if(A.user())return false;tgIn();return true;}
var SECS=['overview','listings','boost','saved','post','shop','alerts','verify','settings'];
var cache={};
function load(force){
  if(cache.acc&&!force)return Promise.resolve(cache);
  return Promise.all([DB.rpc('phsar_my_account'),DB.rpc('phsar_my_listings').catch(function(){return []}),DB.rpc('phsar_my_favorites').catch(function(){return []}),
    DB.rpc('phsar_my_telegram').catch(function(){return {linked:false}}),
    /* owner 2026-12-21: the first 50 accounts get a $10 boost gift – claimed on first dashboard visit */
    DB.rpc('phsar_my_boost_gift',{p_admin_key:(function(){try{return localStorage.getItem('phAdminKey')||null}catch(e){return null}})()}).catch(function(){return null})])
    .then(function(r){cache={acc:r[0]||{},mine:r[1]||[],saved:r[2]||[],tg:r[3]||{linked:false},gift:r[4]};return cache;});
}
function render(){
  /* owner 2026-12-21: signed out = the standard sign-in card again (Google, Telegram, email link) – no guest dashboard */
  var u=A.user();if(!u)return viewLogin();
  if(!cache.acc)root.innerHTML='<div class="ac-load" data-rv="off"><span></span>Loading your dashboard…</div>';
  load().then(function(c){dash(u,c)}).catch(function(){root.innerHTML='<div class="apanel ac-empty">Could not load your account. <a href="">Try again</a></div>';});
}
function dash(u,c){
  document.documentElement.classList.add('ac-dash');   /* owner 2026-12-22: no bottom menu on the advertiser dashboard (like the Post page) */
  document.documentElement.classList.remove('ac-out');
  /* owner 2026-12-22: registered + at least one ad → this browser may see the whole site before launch (api/home.js, middleware.js) */
  try{if((c.mine||[]).length)document.cookie='ph_member=1; Path=/; Max-Age=31536000; SameSite=Lax; Secure';}catch(e){}
  var tab=tabNow(),a=c.acc||{},s=a.stats||{},sel=a.seller,v=a.verify,al=a.alerts;
  var vState=sel&&sel.verified?'done':v?v.status==='verified'?'done':v.status:'';
  var kind=sel?sel.type:'Private seller';
  var sub={overview:(s.views||0)+' views',listings:(s.live||0)+' live',boost:boostSub(c),saved:(s.saved||0)+' saved',post:'Free',shop:sel?esc(sel.name):'Create',
    alerts:al?'On':'Off',verify:vState==='done'?'✓ Verified':vState==='pending'?'Pending':'Not yet',settings:'Name & sign out'};
  var nm={overview:'Overview',listings:'My listings',boost:'Boost',saved:'Saved',post:'Post a listing',shop:'Shop profile',alerts:'Telegram alerts',verify:'Get verified',settings:'Settings'};
  var body=({overview:secOverview,listings:secListings,boost:secBoost,saved:secSaved,shop:secShop,alerts:secAlerts,verify:secVerify,settings:secSettings}[tab]||secOverview)(u,c,vState);
  root.innerHTML='<div class="adm">'+
    '<div class="atop" data-rv><div class="atl"><span class="alogo">'+esc(name(u).charAt(0).toUpperCase())+'</span><div><b>Hello, '+esc(name(u))+'</b><small>Dashboard · '+esc(kind)+(vState==='done'?' · <span class="ac-vb">✓ Verified</span>':'')+'</small></div></div>'+
    '<div class="atr ac-tiles">'+   /* owner 2026-12-22: Back to site / Sign out look like the section tiles */
      '<a class="acard" href="/start/"><span class="aci">'+I.back+'</span><b>Back to site</b><small>Main page</small></a>'+
      (u.guest?'<button type="button" class="acard ac-tgtile" id="acTgUp"><span class="aci">'+TG+'</span><b>Sign up</b><small>with Telegram</small></button>'
              :'<button type="button" class="acard" id="acOut"><span class="aci">'+I.out+'</span><b>Sign out</b><small>See you soon</small></button>')+'</div></div>'+
    (u.guest?'<div class="apanel ac-tgup" data-rv>'+TG+'<div><b>Create your free account with Telegram</b><small>One tap in our bot – no password, no email. Then post, save and get alerts.</small></div><span class="ac-upb"><button type="button" class="btn ghost ac-gup" id="acGUp" aria-label="Sign in with Google">'+G+'<span>Google</span></button><button type="button" class="btn blue" id="acTgUp2">Sign up</button></span></div>':'')+
    '<nav class="acards" aria-label="Dashboard" data-rv>'+SECS.map(function(k){return '<a href="'+(k==='post'?'/post':'/account'+(k==='overview'?'':'?tab='+k))+'" data-tab="'+k+'" class="acard'+(tab===k?' on':'')+(k==='post'?' ac-post':'')+'"'+(tab===k?' aria-current="page"':'')+'><span class="aci">'+I[k]+'</span><b>'+nm[k]+'</b><small>'+sub[k]+'</small></a>';}).join('')+'</nav>'+
    '<div class="asec">'+body+'</div></div>';
  /* owner 2026-12-22: until the advertiser has a shop profile AND a listing, "What needs you now" comes first, the section tiles under it;
     once both exist, the normal order (tiles first) returns by itself */
  if(tab==='overview'&&!(sel&&(c.mine||[]).length)){var nh=root.querySelector('.ac-needh'),np=nh&&nh.closest('.apanel'),cards=root.querySelector('.acards');
    if(np&&cards)cards.parentNode.insertBefore(np,cards);}
  /* owner 2026-12-22: the red $10 gift box is always the first box of the Overview; the invitation box is one big link to the Post page */
  if(tab==='overview'){var gb=root.querySelector('.ac-gift'),first=root.querySelector('.ac-needh');first=first&&first.closest('.apanel');
    var cards2=root.querySelector('.acards'),before=first&&first.compareDocumentPosition(cards2)&Node.DOCUMENT_POSITION_FOLLOWING?first:cards2;
    if(gb&&before)before.parentNode.insertBefore(gb,before);
    if(gb&&gb.classList.contains('ac-gift-go')){gb.addEventListener('click',function(e){if(e.target.closest('a'))return;location.href='/post';});
      gb.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();location.href='/post';}});}}
  /* owner 2026-12-23: Back to site + Sign out in one row, right under them the red Post for free row (taken out of the menu) */
  {var pc=root.querySelector('.acards .ac-post'),top=root.querySelector('.atop');
   if(pc&&top){pc.classList.add('ac-postrow');var pb=pc.querySelector('b');if(pb)pb.textContent='Post for free';top.parentNode.insertBefore(pc,top.nextSibling);}}
  /* owner 2026-12-23: signed in with an admin email (phsar.admins) → a blue "Admin panel" row under Post for free opens /admin */
  if(!u.guest)admRow();
  bind(tab);reveal();
}
var ADM=null;
function admRow(){
  if(ADM===null){ADM=false;DB.rpc('phsar_admin_check',{p_key:null}).then(function(ok){ADM=!!ok;if(ADM)admRow();}).catch(function(){});return;}
  if(!ADM||root.querySelector('.ac-admrow'))return;
  var pc=root.querySelector('.ac-postrow')||root.querySelector('.atop');if(!pc)return;
  var a=document.createElement('a');a.className='acard ac-postrow ac-admrow';a.href='/admin';
  a.innerHTML='<span class="aci"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg></span><b>Admin panel</b><small>PHSAR.ASIA</small>';
  pc.parentNode.insertBefore(a,pc.nextSibling);
}
function panel(t,inner,extra){return '<section class="apanel" data-rv><div class="aph"><h3>'+t+'</h3>'+(extra||'')+'</div>'+inner+'</section>';}
function empty(x){return '<div class="aempty">'+x+'</div>';}
function kpi(n,l,sm,col,tab){return '<a class="akpi k-'+col+'" href="/account?tab='+tab+'" data-tab="'+tab+'"><b>'+n+'</b><span>'+l+'</span>'+(sm?'<small>'+sm+'</small>':'')+'</a>';}
function row(l,act){return '<div class="arow"><a class="ath" href="/listing/?id='+esc(l.id)+'" data-pop="'+esc(l.id)+'">'+thumb(l)+'</a><div><b>'+esc(l.title)+'</b><small>'+money(l)+' · '+esc(l.area||l.city||'')+(l.created_at?' · '+date(l.created_at):'')+'</small>'+
  (act?'<small>'+(l.views||0)+' views · <span class="ac-st st-'+esc(l.status)+'">'+ST(l.status)+'</span>'+(bstate(l)?' · '+bstate(l):'')+'</small>':'')+'</div>'+(act||'<em>'+I.open+'</em>')+'</div>';}

function secOverview(u,c,vState){
  var a=c.acc,s=a.stats||{},sel=a.seller,need=[];
  if(!c.mine.length)need.push(['Post your first listing','It is free and takes a minute','/post','red',I.post]);
  if(!sel)need.push(['Create your shop profile','Your name, contacts and one link for all your listings','shop','red',I.shop]);
  if(vState!=='done'&&vState!=='pending')need.push(['Get the Verified badge','Buyers trust verified sellers more – it shows on every listing','verify','blue',I.verify]);
  if(!a.alerts)need.push(['Turn on Telegram alerts','Messages, price drops and saved searches straight to Telegram','alerts','blue',I.alerts]);
  if(s.hidden)need.push([s.hidden+' hidden listing'+(s.hidden>1?'s':''),'Buyers can’t see them – show them again','listings','blue',I.listings]);
  var top=c.mine.slice().sort(function(x,y){return (y.views||0)-(x.views||0)}).slice(0,5);
  return giftPanel(c.gift)+panel('<span class="ac-needh">What needs you now</span>',(need=need.slice(0,4)).length?'<div class="aneed an'+need.length+'">'+need.map(function(n){var ext=n[2].charAt(0)==='/';
      return '<a class="aneedi n-'+n[3]+'" href="'+(ext?n[2]:'/account?tab='+n[2])+'"'+(ext?'':' data-tab="'+n[2]+'"')+'><span>'+n[4]+'</span><div><b>'+n[0]+'</b><small>'+n[1]+'</small></div><em>›</em></a>';}).join('')+'</div>'
      :'<div class="aok">'+I.check+'<b>All good – nothing needs you right now.</b></div>')+
    '<div class="akpis k6" data-rv>'+
      kpi(s.views||0,'Views','all your listings','blue','listings')+
      kpi(s.saves||0,'Saves','buyers saved your listings','red','listings')+
      kpi(s.live||0,'Live listings',(s.listings||0)+' in total','blue','listings')+
      kpi(s.sold||0,'Sold','marked as sold','red','listings')+
      kpi(s.saved||0,'Saved by you','listings you liked','blue','saved')+
      kpi(vState==='done'?'✓':vState==='pending'?'⏳':'–','Verified',vState==='done'?'badge on every listing':vState==='pending'?'we will contact you':'not yet','red','verify')+
    '</div>'+
    '<div class="agrid2">'+
      panel('Most viewed',top.length?'<div class="alist">'+top.map(function(l){return '<div class="arow"><a class="ath" href="/listing/?id='+esc(l.id)+'" data-pop="'+esc(l.id)+'">'+thumb(l)+'</a><div><b>'+esc(l.title)+'</b><small>'+money(l)+'</small></div><em>'+I.eye+' '+(l.views||0)+'</em></div>';}).join('')+'</div>'
        :empty('No listings yet.')+'<div class="ac-c"><a class="btn red" href="/post">+ Post for free</a></div>','<a class="alink" href="/account?tab=listings" data-tab="listings">My listings ›</a>')+
      panel('Recently saved',c.saved.length?'<div class="alist">'+c.saved.slice(0,5).map(function(l){return row(l)}).join('')+'</div>':empty('Tap ♡ on any listing to keep it here.'),'<a class="alink" href="/account?tab=saved" data-tab="saved">All saved ›</a>')+
    '</div>';
}
/* $10 boost gift for the first 50 accounts (owner, 2026-12-21) */
function giftPanel(g){
  /* the gift is earned by registering AND posting an ad (owner, 2026-12-21) – until the first ad: an invitation */
  if(g&&g.need_ad)return '<section class="apanel ac-gift ac-gift-go" role="link" tabindex="0" aria-label="Post your first ad – get $10 credit for boosting your ads" data-rv><span class="acg-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 7h-2.2A3 3 0 0 0 12 3.8 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h.5v8a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-8h.5a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1Zm-6-1.8a1.6 1.6 0 1 1 1.6 1.8H13.6c0-.7.1-1.3.4-1.8ZM9.2 5a1.6 1.6 0 0 1 1.6 2H9.2a1 1 0 1 1 0-2ZM11 20H6.5v-8H11Zm0-10H5V9h6Zm6.5 10H13v-8h4.5Zm1.5-10h-6V9h6Z"/></svg></span>'+
    '<div class="acg-t"><b>Post your first ad – get $10 credit for boosting your ads</b><small>The first 50 accounts that post an ad get $10 credit to boost their ads on phsar.asia. Not exchangeable for cash.</small></div>'+
    '<div class="acg-b"><b>'+Number(g.left||0)+'</b><small>credits left</small><a class="btn acg-go" href="/post">Post for free</a></div></section>';
  if(!g||!g.gift)return '';
  var bal=Number(g.balance||0),amt=Number(g.amount||10);
  return '<section class="apanel ac-gift" data-rv><span class="acg-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 7h-2.2A3 3 0 0 0 12 3.8 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h.5v8a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-8h.5a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1Zm-6-1.8a1.6 1.6 0 1 1 1.6 1.8H13.6c0-.7.1-1.3.4-1.8ZM9.2 5a1.6 1.6 0 0 1 1.6 2H9.2a1 1 0 1 1 0-2ZM11 20H6.5v-8H11Zm0-10H5V9h6Zm6.5 10H13v-8h4.5Zm1.5-10h-6V9h6Z"/></svg></span>'+
    '<div class="acg-t"><b>Your $'+amt.toFixed(0)+' boost credit</b><small>You are one of the first 50 accounts on PHSAR.ASIA. The credit can only be spent on boosting your ads on phsar.asia. Not exchangeable for cash.</small></div>'+
    '<div class="acg-b"><b>$'+bal.toFixed(2)+'</b><small>Credit balance</small><a class="btn acg-go" href="/account?tab=boost" data-tab="boost">Boost a listing</a></div></section>';
}
/* BOOST (owner, 2026-12-21): TOP spots for 3/7/15/30 days – paid from the gift, or requested and paid via Telegram support */
var PK=[[3,2],[7,4],[15,7],[30,10]],SUPTG='https://t.me/websupportasia';
function bal(c){return c.gift&&c.gift.gift?Number(c.gift.balance||0):0;}
function boostOn(l){return l.boosted_until&&new Date(l.boosted_until)>new Date();}
function boostSub(c){var n=c.mine.filter(boostOn).length;return n?n+' boosted':bal(c)?'$'+bal(c).toFixed(2)+' gift':'Top spots';}
function bstate(l){return boostOn(l)?'<span class="ac-bon">TOP until '+date(l.boosted_until)+'</span>':l.boost_req?'<span class="ac-breq">Boost requested · '+l.boost_req+' days</span>':'';}
function secBoost(u,c){
  var b=bal(c),live=c.mine.filter(function(l){return l.status==='active'});
  var head='<section class="apanel ac-bhead" data-rv><span class="acg-ic" aria-hidden="true">'+I.boost+'</span><div class="acg-t"><b>Boost your listing to the TOP</b>'+
    '<small>A boosted listing gets the TOP badge and shows first in its category and in search, so many more buyers see it.</small></div>'+
    (c.gift&&c.gift.gift?'<div class="acg-b"><b>$'+b.toFixed(2)+'</b><small>Credit balance</small></div>':'')+'</section>';
  var pk='<div class="ac-pk" data-rv>'+PK.map(function(p){return '<div class="ac-pki"><b>'+p[0]+' days</b><span>$'+p[1]+'</span><small>'+(b>=p[1]?'pay with your gift':'pay via Telegram')+'</small></div>';}).join('')+'</div>';
  var list=live.length?'<div class="alist">'+live.map(function(l){return '<div class="arow"><a class="ath" href="/listing/?id='+esc(l.id)+'" data-pop="'+esc(l.id)+'">'+thumb(l)+'</a><div><b>'+esc(l.title)+'</b><small>'+money(l)+' · '+(l.views||0)+' views</small>'+(bstate(l)?'<small>'+bstate(l)+'</small>':'')+'</div>'+
      '<div class="ac-lact"><button type="button" class="btn red sm" data-boost="'+esc(l.id)+'">'+(boostOn(l)?'Extend boost':'Boost')+'</button></div></div>';}).join('')+'</div>'
    :empty('You have no live listings to boost yet.')+'<div class="ac-c"><a class="btn red" href="/post">+ Post for free</a></div>';
  return head+panel('Boost prices',pk)+panel('Your live listings',list);
}
function boostBox(code){
  var c=cache,l=c.mine.filter(function(x){return x.id===code})[0];if(!l)return;var b=bal(c),pick=b>=4?7:b>=2?3:7;
  var ov=document.createElement('div');ov.className='ac-bx';
  function draw(){var p=PK.filter(function(x){return x[0]===pick})[0],gift=b>=p[1];
    ov.innerHTML='<div class="ac-bxc" role="dialog" aria-modal="true" aria-label="Boost listing"><button type="button" class="ac-bxx" aria-label="Close">×</button>'+
      '<h3>'+I.boost+' Boost listing</h3><p class="ac-bxt">'+esc(l.title)+'</p>'+(bstate(l)?'<p class="ac-bxt">'+bstate(l)+'</p>':'')+
      '<div class="ac-pk ac-pk-sel">'+PK.map(function(x){return '<button type="button" class="ac-pki'+(x[0]===pick?' on':'')+'" data-d="'+x[0]+'"><b>'+x[0]+' days</b><span>$'+x[1]+'</span></button>';}).join('')+'</div>'+
      (c.gift&&c.gift.gift?'<p class="ac-bxg">Gift balance: <b>$'+b.toFixed(2)+'</b>'+(gift?' → $'+(b-p[1]).toFixed(2)+' after this boost':' – not enough for this one')+'</p>':'')+
      (gift?'<button type="button" class="btn red wide" id="bxGo">Boost now with my gift – $'+p[1]+'</button>'
           :'<button type="button" class="btn red wide" id="bxTg">Boost '+p[0]+' days – $'+p[1]+' · pay via Telegram</button><p class="ac-bxg">We send you the payment details on Telegram and start the boost as soon as it is paid.</p>')+'</div>';
    ov.querySelector('.ac-bxx').onclick=close;
    ov.querySelectorAll('[data-d]').forEach(function(x){x.onclick=function(){pick=+x.dataset.d;draw();};});
    var go=ov.querySelector('#bxGo'),tg=ov.querySelector('#bxTg');
    if(go)go.onclick=function(){go.disabled=true;DB.rpc('phsar_boost',{p_code:code,p_days:pick,p_pay:'gift'}).then(function(r){if(!r.ok)throw r;close();toast('Boosted – TOP until '+date(r.until));return load(true)}).then(render)
      .catch(function(r){go.disabled=false;toast(r&&r.error==='balance'?'Not enough gift credit.':'Could not boost – try again.',true)});};
    if(tg)tg.onclick=function(){tg.disabled=true;var w=window.open('about:blank','_blank');DB.rpc('phsar_boost',{p_code:code,p_days:pick,p_pay:'telegram'}).then(function(r){if(!r.ok)throw r;
        if(w)w.location.href=SUPTG;else location.href=SUPTG;close();toast('Boost requested – write to us on Telegram to pay');return load(true)}).then(render)
      .catch(function(){if(w)w.close();tg.disabled=false;toast('Could not send the request – try again.',true)});};
  }
  function close(){document.removeEventListener('keydown',kd);ov.remove();}
  function kd(e){if(e.key==='Escape')close();}
  ov.onclick=function(e){if(e.target===ov)close();};document.addEventListener('keydown',kd);
  draw();document.body.appendChild(ov);
}
function secListings(u,c){
  if(!c.mine.length)return panel('My listings',empty('You have no listings yet.')+'<div class="ac-c"><a class="btn red" href="/post">+ Post for free</a></div>');
  return panel('My listings · '+c.mine.length,'<div class="alist">'+c.mine.map(function(l){
    return row(l,'<div class="ac-lact"><select data-status="'+esc(l.id)+'" aria-label="Status">'+['active','hidden','sold'].map(function(x){return '<option value="'+x+'"'+(l.status===x?' selected':'')+'>'+ST(x)+'</option>'}).join('')+'</select><a class="btn ghost sm" href="/post?edit='+encodeURIComponent(l.id)+'">Edit</a>'+(l.status==='active'?'<button type="button" class="btn red sm" data-boost="'+esc(l.id)+'">'+(boostOn(l)?'Extend boost':'Boost')+'</button>':'')+'</div>');}).join('')+'</div>',
    '<a class="alink" href="/post">+ Post a listing</a>');
}
function secSaved(u,c){
  return panel('Saved listings · '+c.saved.length,c.saved.length?'<div class="alist">'+c.saved.map(function(l){
    return row(l,'<div class="ac-lact"><button type="button" class="btn ghost sm" data-unsave="'+esc(l.id)+'">Remove</button></div>');}).join('')+'</div>'
    :empty('Nothing saved yet. Tap ♡ on any listing to keep it here.')+'<div class="ac-c"><a class="btn ghost" href="/">Browse listings</a></div>');
}
function opt(list,v){return list.map(function(x){return '<option'+(x===v?' selected':'')+'>'+x+'</option>'}).join('');}
var CITIES=['Phnom Penh','Siem Reap','Sihanoukville','Battambang','Kampot','Kep','Kampong Cham','Kandal','Takeo','Other'];
/* Facebook page (owner, 2026-12-26): a pasted link or just the page name → one clean https link; '' = empty, null = not Facebook */
function fbLink(v){v=String(v||'').trim();if(!v)return '';var base='https://www.facebook.com/';
  if(v.indexOf('/')<0){v=v.replace(/^@/,'');return /^[\w.-]{2,60}$/.test(v)&&!/\.(com|me)$/i.test(v)?base+v:null;}
  var u;try{u=new URL(/^https?:\/\//i.test(v)?v:'https://'+v);}catch(e){return null;}
  var h=u.hostname.toLowerCase(),p=u.pathname,id=u.searchParams.get('id');
  if(h==='m.me')base='https://m.me/';else if(!/^((www|m|web|mbasic|mobile|[a-z]{2}-[a-z]{2})\.)?(facebook|fb)\.com$/.test(h))return null;
  if(p.length<2||/^\/(l|flx)(\.php|\/)/i.test(p))return null;
  if(/^\/[\w]+\.php$/.test(p)){if(p!=='/profile.php'||!/^\d+$/.test(id||''))return null;p+='?id='+id;}
  var out=base+p.slice(1);return out.length<=300&&/^[\w:.\/?=&%+~-]+$/.test(out)?out:null;}
/* Instagram / TikTok (owner, 2026-12-26): a pasted link, @name or name → one clean https link; '' = empty, null = not theirs */
function igLink(v){v=String(v||'').trim();if(!v)return '';var m=v.match(/^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/([\w.]{1,30})\/?(?:[?#].*)?$/i)||v.match(/^@?([\w.]{1,30})$/);
  return m&&!/^(p|reel|reels|stories|explore|accounts)$/i.test(m[1])&&!/\.com$/i.test(m[1])?'https://www.instagram.com/'+m[1]:null;}
function ttLink(v){v=String(v||'').trim();if(!v)return '';var s=v.match(/^(?:https?:\/\/)?(v[tm])\.tiktok\.com\/(\w{4,30})\/?(?:[?#].*)?$/i);if(s)return 'https://'+s[1].toLowerCase()+'.tiktok.com/'+s[2];
  var m=v.match(/^(?:https?:\/\/)?(?:www\.|m\.)?tiktok\.com\/@([\w.]{2,30})\/?(?:[?#].*)?$/i)||v.match(/^@?([\w.]{2,30})$/);return m&&!/\.com$/i.test(m[1])?'https://www.tiktok.com/@'+m[1]:null;}
function secShop(u,c){
  var s=c.acc.seller||{},m=u.user_metadata||{};
  return '<div class="ac-2">'+
    '<form class="apanel form" id="acShop" data-rv><div class="aph"><h3>Shop profile</h3>'+(s.id?'<a class="alink" href="/shops?s='+esc(s.id)+'">View my page ›</a>':'')+'</div>'+
    '<p class="ac-sub">This is what buyers see on your listings and on your shop page.</p>'+
    '<label>Name<input name="name" required minlength="2" maxlength="80" value="'+esc(s.name||m.full_name||'')+'"></label>'+
    '<div class="row"><label>I am<select name="type">'+[['Owner','Private seller'],['Shop','Shop'],['Agent','Agent'],['Employer','Employer']].map(function(o){return '<option value="'+o[0]+'"'+(s.type===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label>'+
    '<label>City<select name="city"><option value="">Choose city</option>'+opt(CITIES,s.city)+'</select></label></div>'+
    '<div class="row"><label>Area<input name="area" maxlength="60" value="'+esc(s.area||'')+'" placeholder="e.g. BKK1"></label>'+
    '<label>Opening hours<input name="hours" maxlength="80" value="'+esc(s.hours||'')+'" placeholder="e.g. Mon–Sat 8:00–18:00"></label></div>'+
    '<div class="row"><label>Phone<input name="phone" inputmode="tel" maxlength="16" value="'+esc(s.phone||'')+'" placeholder="+85512345678"></label>'+
    '<label>Telegram<input name="tg" maxlength="40" value="'+esc(s.tg||'')+'" placeholder="@username"></label></div>'+
    '<div class="row"><label>WhatsApp<input name="wa" inputmode="tel" maxlength="20" value="'+esc(s.wa||'')+'" placeholder="+85512345678"></label>'+
    '<label>Facebook page<input name="fb" inputmode="url" autocapitalize="none" maxlength="300" value="'+esc(s.fb||'')+'" placeholder="facebook.com/yourshop"></label></div>'+
    '<div class="row"><label>Instagram<input name="ig" inputmode="url" autocapitalize="none" maxlength="300" value="'+esc(s.ig||'')+'" placeholder="@yourshop"></label>'+
    '<label>TikTok<input name="tt" inputmode="url" autocapitalize="none" maxlength="300" value="'+esc(s.tt||'')+'" placeholder="@yourshop"></label></div>'+
    '<label>About<textarea name="about" rows="4" maxlength="2000" placeholder="What you sell, delivery, warranty…">'+esc(s.about||'')+'</textarea></label>'+
    '<button class="btn blue">Save profile</button></form>'+
    '<div class="apanel ac-why" data-rv><h3>Why a shop profile?</h3><ul>'+
    '<li>'+I.shop+'<div><b>Your own shop page</b><small>one link for all your listings</small></div></li>'+
    '<li>'+I.verify+'<div><b>Verified badge</b><small>on your profile and every listing</small></div></li>'+
    '<li>'+I.alerts+'<div><b>Post from Telegram</b><small>manage listings without opening the website</small></div></li></ul></div></div>';
}
function secAlerts(u,c){
  /* owner 2026-12-21 ("be kell kötni minden ami a telegrammal megy"): alerts come from our bot, so the account is connected to
     Telegram with one tap (bot link) instead of typing a username. Guests: the same button signs them in with Telegram. */
  var al=c.acc.alerts,t=c.tg||{},k=(al&&al.kinds)||['messages','price','saved'],on=!!(t.linked&&al);
  function ck(v,l,sm){return '<label class="chk ac-chk"><input type="checkbox" name="k" value="'+v+'"'+(k.indexOf(v)>=0?' checked':'')+'><span><b>'+l+'</b><small>'+sm+'</small></span></label>';}
  var who=t.linked?'<div class="aok">'+I.check+'<b>Connected to Telegram'+(t.username?' as @'+esc(t.username):(t.name?' – '+esc(t.name):''))+'</b></div>':
    '<p class="ac-sub"><b>Step 1:</b> connect Telegram – tap the button, then tap <b>Start</b> in our bot.</p>'+
    '<button type="button" class="btn blue wide" id="acTgCon">'+TG+' Connect Telegram</button>';
  return '<form class="apanel form ac-narrow" id="acAlerts" data-rv><div class="aph"><h3>Telegram alerts</h3>'+(on?'<span class="ac-on">'+I.check+' On</span>':'')+'</div>'+
    '<p class="ac-sub">Get messages from buyers, price drops on listings you saved and new listings for your searches – straight to Telegram. You can also post and manage your listings in the bot.</p>'+
    who+ck('messages','Messages from buyers','when someone writes about your listing')+ck('price','Price drops','on listings you saved')+ck('saved','New listings','in the categories you follow in the bot')+
    '<div class="ac-btns">'+(t.linked?'<button class="btn blue">Save alerts</button><a class="btn ghost" href="/tg?start=alerts" target="_blank" rel="noopener">Choose categories</a><button type="button" class="btn ghost" id="acAlOff">Disconnect</button>':'')+
    '<a class="btn ghost" href="/tg?start=post" target="_blank" rel="noopener">Post from Telegram</a>'+
    '<a class="btn ghost" href="https://t.me/phsar_asia" target="_blank" rel="noopener">Join our channel</a></div></form>';
}
function secVerify(u,c,vState){
  var s=c.acc.seller||{},box;
  if(vState==='done')box='<div class="aok">'+I.check+'<b>You are verified – the badge shows on your profile and every listing.</b></div>';
  else if(vState==='pending')box='<div class="ac-pend">⏳ <b>Request received.</b> We will contact you soon to confirm who you are.</div>';
  else box=(vState==='rejected'?'<p class="ac-err">Your last request could not be confirmed – you can send a new one.</p>':'')+
    '<label>How should we check?<select name="method"><option value="phone">Phone call</option><option value="video">Video call</option><option value="telegram">Telegram</option><option value="whatsapp">WhatsApp</option></select></label>'+
    '<label>Phone or username<input name="contact" required minlength="3" maxlength="80" value="'+esc(s.phone||s.tg||'')+'"></label>'+
    '<label>Best time to reach you<input name="time" maxlength="120" placeholder="e.g. weekdays after 5 pm"></label>'+
    '<label>Note<textarea name="note" rows="3" maxlength="1000" placeholder="Shop address, licence, anything that helps"></textarea></label>'+
    '<button class="btn red">Send verification request</button>';
  return '<div class="ac-2"><form class="apanel form" id="acVerify" data-rv><h3>Get verified</h3><p class="ac-sub">A short call or chat with our team – free. Verified belongs to you as the advertiser and shows on all your listings.</p>'+box+'</form>'+
    '<div class="apanel ac-why" data-rv><h3>What buyers see</h3><div class="ac-vdemo"><span class="ac-vbig">'+I.verify+'</span><div><b>'+esc(s.name||name(u))+' <span class="ac-vb">✓ Verified</span></b><small>Identity checked by PHSAR.ASIA</small></div></div>'+
    '<ul><li>'+I.check+'<div><b>More trust, more calls</b><small>buyers prefer verified sellers</small></div></li><li>'+I.check+'<div><b>Higher in results</b><small>verified listings rank first</small></div></li></ul></div></div>';
}
function secSettings(u){
  var m=u.user_metadata||{};
  return '<form class="apanel form ac-narrow" id="acSet" data-rv><h3>Account</h3>'+
    '<label>Your name<input name="name" maxlength="80" value="'+esc(m.full_name||'')+'"></label>'+
    '<label>Email<input value="'+esc(u.email||'')+'" disabled></label>'+
    (u.created_at?'<p class="ac-sub">Member since '+date(u.created_at)+'.</p>':'')+
    '<div class="ac-btns"><button class="btn blue">Save</button>'+(u.guest?'':'<button type="button" class="btn ghost" id="acOut2">Sign out</button>')+'</div></form>';
}

function bind(tab){
  root.querySelectorAll('[data-tab]').forEach(function(a){a.onclick=function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
    if(a.dataset.tab==='post')return;   /* the Post-a-listing tile opens /post (2026-12-22: it was swallowed by the tab switch and did nothing) */
    e.preventDefault();go(a.dataset.tab);};});
  root.querySelectorAll('[data-pop]').forEach(function(a){a.onclick=function(e){if(!window.PHPopup||e.ctrlKey||e.metaKey)return;try{if(window.PHPopup.open(a.dataset.pop)!==false)e.preventDefault();}catch(x){}};});
  function out(){A.signOut().then(function(){cache={};history.replaceState(null,'','/account');render();});}
  ['acTgUp','acTgUp2'].forEach(function(id){var b=document.getElementById(id);if(b)b.onclick=tgIn;});
  var gu=document.getElementById('acGUp');if(gu)gu.onclick=function(){A.oauth('google');};   /* owner 2026-12-21: Google sign-in */
  var o=document.getElementById('acOut');if(o)o.onclick=out;var o2=document.getElementById('acOut2');if(o2)o2.onclick=out;
  root.querySelectorAll('select[data-status]').forEach(function(s){s.onchange=function(){if(needIn())return;DB.rpc('phsar_set_listing_status',{p_code:s.dataset.status,p_status:s.value})
    .then(function(r){if(!r.ok)throw r;toast('Status saved: '+ST(s.value));load(true).then(function(){render()});}).catch(function(){toast('Could not save the status.',true)});};});
  root.querySelectorAll('[data-boost]').forEach(function(b){b.onclick=function(){if(needIn())return;boostBox(b.dataset.boost);};});
  root.querySelectorAll('[data-unsave]').forEach(function(b){b.onclick=function(){if(needIn())return;b.disabled=true;DB.rpc('phsar_toggle_favorite',{p_code:b.dataset.unsave})
    .then(function(){toast('Removed from saved');return load(true)}).then(render).catch(function(){b.disabled=false;toast('Could not remove it.',true)});};});
  function form(id,fn){var f=document.getElementById(id);if(!f)return;f.onsubmit=function(e){e.preventDefault();var b=f.querySelector('button:not([type=button])');if(b)b.disabled=true;
    Promise.resolve(fn(f)).then(function(msg){if(msg)toast(msg);return load(true)}).then(render).catch(function(x){if(b)b.disabled=false;toast((x&&x.message)||'Please check the fields and try again.',true)});};}
  form('acShop',function(f){var fb=fbLink(f.fb.value);if(fb===null){f.fb.focus();throw {message:'Please check the Facebook link.'};}
    var ig=igLink(f.ig.value),tt=ttLink(f.tt.value);if(ig===null){f.ig.focus();throw {message:'Please check the Instagram link.'};}if(tt===null){f.tt.focus();throw {message:'Please check the TikTok link.'};}
    var ph=f.phone.value.replace(/[\s()-]/g,'');
    return DB.rpc('phsar_save_my_seller',{p:{name:f.name.value.trim(),type:f.type.value,city:f.city.value||null,area:f.area.value.trim()||null,hours:f.hours.value.trim()||null,
      phone:ph||null,tg:f.tg.value.trim().replace(/^@/,'')||null,wa:f.wa.value.replace(/[\s()-]/g,'')||'',fb:fb,ig:ig,tt:tt,about:f.about.value.trim()||null}}).then(function(r){if(!r.ok)throw {message:r.error==='login'?'Please sign in again.':'Please check the name and phone (+855…).'};return 'Profile saved';});});
  form('acAlerts',function(f){var k=[].map.call(f.querySelectorAll('input[name=k]:checked'),function(i){return i.value});
    var t=cache.tg||{};if(!t.linked)throw {message:'Connect Telegram first.'};
    return DB.rpc('phsar_save_alerts',{p_telegram:t.username||(cache.acc.alerts&&cache.acc.alerts.telegram)||'telegram',p_kinds:k.length?k:null}).then(function(r){if(!r.ok)throw {message:'Could not save – try again.'};return 'Telegram alerts saved';});});
  var off=document.getElementById('acAlOff');if(off)off.onclick=function(){if(needIn())return;DB.rpc('phsar_tg_unlink').then(function(){toast('Telegram disconnected');return load(true)}).then(render);};
  var con=document.getElementById('acTgCon');if(con)con.onclick=function(){if(!A.user())return tgIn();tgLink();};
  form('acVerify',function(f){return DB.rpc('phsar_request_verify',{p:{method:f.method.value,contact:f.contact.value,time:f.time.value,note:f.note.value}})
    .then(function(r){if(!r.ok)throw {message:'Please enter a phone number or username.'};return 'Request sent – we will contact you soon';});});
  form('acSet',function(f){return A.update({full_name:f.name.value.trim()}).then(function(){return 'Saved'});});
}
var NM={overview:'Overview',listings:'My listings',boost:'Boost',saved:'Saved',shop:'Shop profile',alerts:'Telegram alerts',verify:'Get verified',settings:'Settings'};
/* top red button = path (js/crumbs.js): Home / Account / <section> – one level back each tap */
function crumb(){var el=document.querySelector('.ph-cclose');if(!el||!window.PHCrumb)return;
  var it=[{l:'Home',go:function(){location.href='/start/';}},{l:'Account',go:function(){go('overview');}}],t=tabNow();
  if(A.user()&&t!=='overview')it.push({l:NM[t],go:function(){}});PHCrumb(el,it);}
function reveal(){crumb();if(window.PHReveal)window.PHReveal.scan(root);}
window.addEventListener('popstate',render);
A.init().then(function(){render();});
})();
