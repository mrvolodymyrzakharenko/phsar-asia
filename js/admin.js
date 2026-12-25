/* PHSAR.ASIA – Admin dashboard (/admin), own panel like yourhome.asia's admin (owner, 2026-12-20: no sign-in, "sőt még jobb, visitor mérő kell").
   Access: no sign-in – the admin link /admin?k=<key> puts the key on this device (localStorage phAdminKey) and removes it from the address bar;
   every phsar_admin_* function checks the key in the database (only its SHA-256 is stored). This device is never counted (phNoCount).
   Data: public.phsar_admin_check, phsar_admin_overview, phsar_admin_list, phsar_admin_set, phsar_admin_visitors, phsar_admin_live
   (supabase/migrations/20261220100000_phsar_admin.sql); visitors come from js/track.js → api/track.js.
   Tabs: /admin?tab=live|overview|visitors|listings|reports|sellers|verify|support|partners|jobs */
(function(){
var root=document.getElementById('adm');if(!root)return;
var DB=window.PH_DB,KEY=null;
try{var u0=new URLSearchParams(location.search),k0=u0.get('k');if(k0){localStorage.setItem('phAdminKey',k0);u0.delete('k');history.replaceState(null,'',location.pathname+(u0.toString()?'?'+u0:''));}
  KEY=localStorage.getItem('phAdminKey');localStorage.setItem('phNoCount','1');}catch(e){}
function rpc(n,a){a=a||{};a.p_key=KEY;return DB.rpc(n,a);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var SV=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
var I={live:SV('<circle cx="12" cy="12" r="2.5"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>'),
  visitors:SV('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),refresh:SV('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>'),overview:SV('<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>'),
  listings:SV('<path d="M4 7h16M4 12h16M4 17h10"/>'),reports:SV('<path d="M5 21V4h11l-1.5 4L16 12H5"/>'),
  sellers:SV('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.9.7 3.1 2.5 3.5 5.2"/>'),
  verify:SV('<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.3 7.5 9.5 4.4-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>'),
  support:SV('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),partners:SV('<path d="m3 12 4-4 5 2 5-2 4 4-4 5-3-2-2 2-2-2-3 2z"/>'),
  jobs:SV('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>'),
  back:SV('<path d="M19 12H5M11 6l-6 6 6 6"/>'),out:SV('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>'),
  open:SV('<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>'),mail:SV('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  check:SV('<path d="m5 12 5 5 9-10"/>'),lock:SV('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>')};
var SECS=['live','overview','visitors','listings','reports','sellers','verify','support','partners','jobs'];
var NM={live:'Live now',visitors:'Visitors',overview:'Overview',listings:'Listings',reports:'Reports',sellers:'Sellers',verify:'Verification',support:'Support',partners:'Partners',jobs:'Jobs & services'};
var STAT={listings:['','active','hidden','sold','top','reported'],sellers:['','verified','unverified','Owner','Shop','Agent','Employer'],
  verify:['','pending','verified','rejected'],support:['','new','open','answered','closed'],partners:['','new','contacted','active','declined'],
  jobs:['','active','closed','hidden'],services:['','active','hidden']};
var SETS={listings:['active','hidden','sold'],verify:['pending','verified','rejected'],support:['new','open','answered','closed'],
  partners:['new','contacted','active','declined'],jobs:['active','closed','hidden'],services:['active','hidden']};
var LBL={'':'All',active:'Active',hidden:'Hidden',sold:'Sold',top:'Top',reported:'Reported',verified:'Verified',unverified:'Not verified',pending:'Pending',rejected:'Rejected',
  new:'New',open:'Open',answered:'Answered',closed:'Closed',contacted:'Contacted',declined:'Declined',Owner:'Owners',Shop:'Shops',Agent:'Agents',Employer:'Employers'};
var st={q:'',status:'',sub:'jobs',off:0,ov:null,rows:[],days:30,mins:30,vis:null,live:null,timer:null},LIM=50;

function toast(msg,bad){var t=document.createElement('div');t.className='ac-toast'+(bad?' bad':'');t.textContent=msg;document.body.appendChild(t);
  requestAnimationFrame(function(){t.classList.add('on')});setTimeout(function(){t.classList.remove('on');setTimeout(function(){t.remove()},300)},3800);}
function tabNow(){var t=new URLSearchParams(location.search).get('tab')||'overview';return SECS.indexOf(t)<0?'overview':t;}
function go(tab){st.q='';st.status='';st.off=0;history.pushState(null,'',location.pathname+(tab!=='overview'?'?tab='+tab:''));render();scrollTo({top:0,behavior:'smooth'});}
function date(d){try{return new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
function money(l){if(l.price==null)return 'Price on request';var n=Number(l.price);return (l.currency==='KHR'?'៛'+n.toLocaleString('en-US'):'$'+n.toLocaleString('en-US',{maximumFractionDigits:2}))+(l.unit?' '+esc(l.unit):'');}
function photo(l){var p=l.photos&&l.photos[0];if(!p)return '';return /^https?:|^\//.test(p)?p:DB.photoUrl(p);}
function thumb(l){var p=photo(l);return p?'<img src="'+esc(p)+'" alt="" loading="lazy">':'<span class="ac-noimg">'+I.listings+'</span>';}
function errMsg(x){return (x&&(x.message||x.msg||x.hint))||'Something went wrong';}
function panel(t,inner,extra){return '<section class="apanel" data-rv><div class="aph"><h3>'+t+'</h3>'+(extra||'')+'</div>'+inner+'</section>';}
function empty(x){return '<div class="aempty">'+x+'</div>';}
function reveal(){if(window.PHReveal)window.PHReveal.scan(root);}
function box(html){root.innerHTML='<div class="auth panel form ac-auth" data-rv>'+html+'</div>';reveal();}

/* ---------- access ---------- */
function viewNoKey(bad){
  box('<div class="ad-lock">'+I.lock+'</div><h2>Admin</h2><p class="ac-sub">'+(bad?'This admin link is not valid.':'Sign in on your account with your admin email, or open your admin link once on this device.')+'</p>'+
    '<div class="ac-btns ad-c"><a class="btn ghost" href="/start/">Back to site</a><a class="btn red" href="/account">My account</a></div>');
}

/* ---------- layout ---------- */
function shell(tab,body){
  var o=st.ov||{};
  var vv=st.vis||{};var sub={live:(vv.online||0)+' online',visitors:(vv.today||0)+' today',overview:(o.listings||0)+' listings',listings:(o.active||0)+' active',reports:(o.reports||0)+' total',sellers:(o.sellers||0)+' sellers',
    verify:(o.verify||0)+' pending',support:(o.support||0)+' open',partners:(o.partners||0)+' new',jobs:(o.jobs||0)+' jobs · '+(o.services||0)+' services'};
  var red={live:vv.online,reports:o.reports,verify:o.verify,support:o.support,partners:o.partners};
  root.innerHTML='<div class="adm">'+
    '<div class="atop" data-rv><div class="atl"><span class="alogo">A</span><div><b>Admin dashboard</b><small>PHSAR.ASIA · '+new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'</small></div></div>'+
    '<div class="atr"><a class="dxb" href="/start/">'+I.back+'<span>Back to site</span></a><button type="button" class="dxb" id="adRef">'+I.refresh+'<span>Refresh</span></button></div></div>'+
    '<nav class="acards" aria-label="Admin" data-rv>'+SECS.map(function(k){return '<a href="/admin'+(k==='overview'?'':'?tab='+k)+'" data-tab="'+k+'" class="acard'+(tab===k?' on':'')+(k==='live'?' ad-live':'')+'"'+(tab===k?' aria-current="page"':'')+'><span class="aci">'+I[k]+'</span><b>'+NM[k]+(red[k]?' <i class="ad-badge">'+red[k]+'</i>':'')+'</b><small>'+sub[k]+'</small></a>';}).join('')+'</nav>'+
    '<div class="asec">'+body+'</div></div>';
  root.querySelectorAll('[data-tab]').forEach(function(a){a.onclick=function(e){if(e.ctrlKey||e.metaKey)return;e.preventDefault();go(a.dataset.tab)}});
  document.getElementById('adRef').onclick=function(){render();};
  reveal();
}

/* ---------- overview ---------- */
function kpi(n,l,sm,col,tab,status){return '<a class="akpi k-'+col+'" href="/admin?tab='+tab+'" data-tab="'+tab+'"'+(status?' data-st="'+status+'"':'')+'><b>'+Number(n||0).toLocaleString('en-US')+'</b><span>'+l+'</span><small>'+sm+'</small></a>';}
function secOverview(){
  var o=st.ov||{},days=o.by_day||[],mx=Math.max.apply(null,[1].concat(days.map(function(d){return d.n})));
  var cats=(o.by_cat||[]).slice(0,10),cm=Math.max.apply(null,[1].concat(cats.map(function(c){return c.n})));
  var need=[];
  if(o.reports)need.push([o.reports+' report'+(o.reports>1?'s':''),'Check the reported listings','reports','red',I.reports]);
  if(o.verify)need.push([o.verify+' verification request'+(o.verify>1?'s':''),'Call or message them, then approve','verify','red',I.verify]);
  if(o.support)need.push([o.support+' support message'+(o.support>1?'s':''),'New or open – answer them','support','blue',I.support]);
  if(o.partners)need.push([o.partners+' partner application'+(o.partners>1?'s':''),'New – get in touch','partners','blue',I.partners]);
  return panel('What needs you now',need.length?'<div class="aneed an'+need.length+'">'+need.map(function(n){return '<a class="aneedi n-'+n[3]+'" href="/admin?tab='+n[2]+'" data-tab="'+n[2]+'"><span>'+n[4]+'</span><div><b>'+n[0]+'</b><small>'+n[1]+'</small></div><em>›</em></a>'}).join('')+'</div>'
      :'<div class="aok">'+I.check+'<b>All good – nothing needs you right now.</b></div>')+
    panel('Telegram bot','<div id="adTg"><div class="ac-load" data-rv="off"><span></span>Checking the bot…</div></div>')+
    '<div class="akpis" data-rv>'+
      kpi((st.vis||{}).online,'Online now','on the site in the last 5 min','red','live')+
      kpi((st.vis||{}).today,'Visitors today',((st.vis||{}).today_pv||0)+' page views','blue','visitors')+
      kpi((st.vis||{}).visitors,'Visitors · 30 days',((st.vis||{}).new||0)+' new','red','visitors')+
      kpi((st.vis||{}).views,'Page views · 30 days','all pages','blue','visitors')+
      kpi(o.new7,'New listings','in the last 7 days','red','listings')+
      kpi(o.users,'Accounts','signed up on phsar.asia','blue','sellers')+
    '</div><div class="akpis" data-rv>'+
      kpi(o.listings,'Listings',(o.active||0)+' active · '+(o.hidden||0)+' hidden','blue','listings')+
      kpi(o.reports,'Reports',(o.reports7||0)+' this week','red','reports')+
      kpi(o.views,'Listing views','all listings','blue','listings')+
      kpi(o.verify,'Waiting for verification','requests','red','verify')+
      kpi(o.sellers,'Sellers',(o.verified||0)+' verified','blue','sellers')+
      kpi(o.favorites,'Saves',(o.alerts||0)+' price alerts','red','listings')+
    '</div>'+
    '<div class="agrid2">'+
      panel('New listings · last 14 days','<div class="ad-bars">'+days.map(function(d){return '<div title="'+esc(date(d.d))+': '+d.n+'"><i style="height:'+Math.round(d.n/mx*100)+'%"></i><em>'+d.n+'</em><small>'+new Date(d.d).getDate()+'</small></div>'}).join('')+'</div>')+
      panel('Listings by category',cats.length?'<div class="ad-cats">'+cats.map(function(c){return '<div><span>'+esc(c.cat)+'</span><i><b style="width:'+Math.max(3,Math.round(c.n/cm*100))+'%"></b></i><em>'+c.n+'</em></div>'}).join('')+'</div>':empty('No listings yet.'))+
    '</div>';
}
/* ---------- Telegram bot (owner 2026-12-21: "be kell kötni minden ami a telegrammal megy") ----------
   Paste the token from @BotFather once: the edge function "phsar-telegram" checks it, sets the webhook, commands and description,
   and from then on posts every new listing to the channel and sends alerts. The token is kept only in the database. */
/* 2026-12-23: the admin panel also opens for a signed-in admin account (no key) – then the bot service gets that session */
function tgCall(a,b){b=b||{};if(KEY)b.k=KEY;var h={'Content-Type':'application/json',apikey:DB.key},se=window.PH_AUTH&&PH_AUTH.session&&PH_AUTH.session();
  if(se&&se.access_token)h.Authorization='Bearer '+se.access_token;
  return fetch(DB.url+'/functions/v1/phsar-telegram?a='+a,{method:'POST',headers:h,body:JSON.stringify(b)}).then(function(r){return r.json()});}
function tgPanel(){var box=document.getElementById('adTg');if(!box)return;
  tgCall('admin_status').then(function(d){
    if(!d||d.ok===false)throw d;
    var chOk=d.channel_status==='administrator'||d.channel_status==='creator';
    var form='<form id="adTgF" class="form ad-tgf"><label>Bot token from @BotFather<input name="token" autocomplete="off" spellcheck="false" placeholder="123456789:AA…" required></label>'+
      '<label>Channel<input name="channel" value="'+esc(d.channel||'@phsar_asia')+'"></label><button class="btn blue">'+(d.on?'Change bot':'Connect bot')+'</button></form>';
    if(!d.on){box.innerHTML='<p class="ac-sub"><b>Not connected yet.</b> 1) In Telegram open <a href="https://t.me/BotFather" target="_blank" rel="noopener">@BotFather</a>, send <code>/newbot</code>, give it a name (e.g. PHSAR.ASIA) and a username ending in “bot”. 2) Copy the token it sends and paste it here. 3) Add the bot to the @phsar_asia channel as an admin.</p>'+form;}
    else box.innerHTML='<div class="ad-tgs">'+
      '<div class="'+(d.webhook&&d.webhook.url&&!d.webhook.error?'aok':'ac-err')+'">'+I.check+'<b>Bot <a href="https://t.me/'+esc(d.bot)+'" target="_blank" rel="noopener">@'+esc(d.bot)+'</a> '+(d.webhook&&d.webhook.url?'is live':'– webhook not set')+'</b>'+(d.webhook&&d.webhook.error?' · '+esc(d.webhook.error):'')+'</div>'+
      '<div class="'+(chOk?'aok':'ac-err')+'">'+I.check+'<b>Channel '+esc(d.channel)+': '+(chOk?'bot is admin – new listings are posted':'add the bot to the channel as an admin')+'</b></div>'+
      '<p class="ac-sub">'+d.users+' people use the bot · '+d.linked+' connected to an account · '+d.posted+' listings posted to the channel'+(d.waiting?' · '+d.waiting+' waiting':'')+(d.last_error?' · last problem: '+esc(d.last_error):'')+'</p>'+
      '<div class="ac-btns"><button type="button" class="btn ghost" id="adTgT">Send a test to the channel</button><a class="btn ghost" href="https://t.me/'+esc(d.bot)+'" target="_blank" rel="noopener">Open the bot</a><button type="button" class="btn ghost" id="adTgC">Change bot</button></div>'+
      '<div id="adTgW" hidden>'+form+'</div></div>';
    var f=document.getElementById('adTgF');
    if(f)f.onsubmit=function(e){e.preventDefault();var b=f.querySelector('button');b.disabled=true;b.textContent='Connecting…';
      tgCall('admin_setup',{token:f.token.value,channel:f.channel.value}).then(function(r){if(!r||r.ok===false)throw r;toast('Bot connected ✓');tgPanel();})
      .catch(function(x){b.disabled=false;b.textContent='Connect bot';toast((x&&x.error)||'Could not connect the bot',true);});};
    var t=document.getElementById('adTgT');if(t)t.onclick=function(){tgCall('admin_test').then(function(r){toast(r&&r.ok?'Test message sent to the channel ✓':'Channel: '+((r&&r.error)||'failed'),!(r&&r.ok));tgPanel();});};
    var c=document.getElementById('adTgC');if(c)c.onclick=function(){document.getElementById('adTgW').hidden=false;c.hidden=true;};
    reveal();
  }).catch(function(){box.innerHTML='<p class="ac-err">Could not reach the bot service – try again in a minute.</p>';});
}
/* ---------- lists ---------- */
function stl(s){return '<span class="ac-st st-'+esc(s)+'">'+esc(LBL[s]||s)+'</span>';}
function sel(kind,id,cur){return '<select data-set="'+kind+'" data-id="'+esc(id)+'" aria-label="Status">'+SETS[kind].map(function(x){return '<option value="'+x+'"'+(x===cur?' selected':'')+'>'+LBL[x]+'</option>'}).join('')+'</select>';}
function contact(c){c=String(c||'');if(/^@|^[a-z0-9_]{5,}$/i.test(c)&&!/^\+?\d+$/.test(c))return '<a href="https://t.me/'+esc(c.replace(/^@/,''))+'" target="_blank" rel="noopener">'+esc(c)+'</a>';
  if(/^\+?[\d\s-]{8,}$/.test(c))return '<a href="tel:'+esc(c.replace(/[\s-]/g,''))+'">'+esc(c)+'</a>';return esc(c);}
/* BOOST (2026-12-21): boosted until / waiting Telegram-paid request; "Start boost" once it is paid */
var BST={};
function boostLine(id){var b=BST[id];if(!b)return '';return '<small>'+(b.until&&new Date(b.until)>new Date()?'<b class="ad-red">Boosted until '+date(b.until)+'</b>':'')+(b.req?(b.until?' · ':'')+'<b class="ad-red">Boost requested: '+b.req+' days – waiting for payment</b>':'')+'</small>';}
function boostBtn(id){var b=BST[id];return b&&b.req?'<button type="button" class="btn red sm" data-bst="'+esc(id)+'" data-d="'+b.req+'">Start boost</button>':'';}
var ROW={
  listings:function(l){return '<div class="arow"><a class="ath" href="/listing/?id='+esc(l.id)+'" target="_blank">'+thumb(l)+'</a><div><b>'+(l.top?'<i class="ad-top">TOP</i> ':'')+esc(l.title)+'</b>'+
    '<small>'+money(l)+' · '+esc(l.cat)+(l.subcat?' / '+esc(l.subcat):'')+' · '+esc(l.area||l.city||'')+'</small><small>'+esc(l.seller)+(l.verified?' ✓':'')+' · '+date(l.created_at)+' · '+(l.views||0)+' views · '+stl(l.status)+(l.reports?' · <b class="ad-red">'+l.reports+' report'+(l.reports>1?'s':'')+'</b>':'')+'</small>'+boostLine(l.id)+'</div>'+
    '<div class="ac-lact">'+sel('listings',l.id,l.status)+boostBtn(l.id)+'<button type="button" class="btn ghost sm" data-top="'+esc(l.id)+'" data-v="'+(!l.top)+'">'+(l.top?'Untop':'Top')+'</button><a class="btn ghost sm" href="/post?edit='+encodeURIComponent(l.id)+'">Edit</a><button type="button" class="btn ghost sm ad-del" data-del="'+esc(l.id)+'">Delete</button></div></div>';},
  sellers:function(s){return '<div class="arow"><span class="ath ad-av">'+(s.logo?'<img src="'+esc(s.logo)+'" alt="">':esc((s.name||'?').charAt(0).toUpperCase()))+'</span><div><b>'+esc(s.name)+(s.verified?' <span class="ac-vb">✓ Verified</span>':'')+'</b>'+
    '<small>'+esc(s.type)+' · '+esc(s.area||s.city||'–')+' · '+s.listings+' listing'+(s.listings==1?'':'s')+' · since '+date(s.created_at)+'</small><small>'+[s.email&&esc(s.email),s.phone&&contact(s.phone),s.telegram&&contact(s.telegram)].filter(Boolean).join(' · ')+'</small></div>'+
    '<div class="ac-lact"><a class="btn ghost sm" href="/shops?s='+encodeURIComponent(s.id)+'" target="_blank">Profile</a><button type="button" class="btn '+(s.verified?'ghost':'red')+' sm" data-ver="'+esc(s.id)+'" data-v="'+(!s.verified)+'">'+(s.verified?'Remove badge':'Verify')+'</button><button type="button" class="btn ghost sm ad-del" data-hideall="'+esc(s.id)+'">Hide all</button></div></div>';},
  reports:function(r){return '<div class="arow"><a class="ath" href="/listing/?id='+esc(r.listing)+'" target="_blank">'+thumb(r)+'</a><div><b>'+esc(r.reason)+' – '+esc(r.title)+'</b><small>'+esc(r.seller)+' · '+date(r.created_at)+' · listing '+stl(r.status)+'</small>'+(r.note?'<small class="ad-msg">'+esc(r.note)+'</small>':'')+'</div>'+
    '<div class="ac-lact"><button type="button" class="btn red sm" data-hidel="'+esc(r.listing)+'" data-rep="'+r.id+'">Hide listing</button><button type="button" class="btn ghost sm" data-dismiss="'+r.id+'">Dismiss</button></div></div>';},
  verify:function(v){return '<div class="arow"><div><b>'+esc(v.seller||v.email||'Unknown')+'</b><small>'+esc(v.method)+': '+contact(v.contact)+(v.best_time?' · best time: '+esc(v.best_time):'')+' · '+date(v.created_at)+'</small><small>'+esc(v.email||'')+'</small>'+(v.note?'<small class="ad-msg">'+esc(v.note)+'</small>':'')+'</div>'+
    '<div class="ac-lact">'+sel('verify',v.id,v.status)+'</div></div>';},
  support:function(t){return '<div class="arow"><div><b>'+esc(t.name)+' · '+esc(t.topic)+'</b><small>'+contact(t.contact)+(t.email?' · <a href="mailto:'+esc(t.email)+'">'+esc(t.email)+'</a>':'')+' · '+date(t.created_at)+(t.listing?' · <a href="'+esc(t.listing)+'" target="_blank" rel="noopener">listing</a>':'')+'</small><small class="ad-msg">'+esc(t.message)+'</small></div>'+
    '<div class="ac-lact">'+sel('support',t.id,t.status)+'</div></div>';},
  partners:function(p){return '<div class="arow"><div><b>'+esc(p.name)+(p.company?' · '+esc(p.company):'')+'</b><small>'+esc(p.kind)+' · '+contact(p.contact)+(p.email?' · <a href="mailto:'+esc(p.email)+'">'+esc(p.email)+'</a>':'')+(p.city?' · '+esc(p.city):'')+(p.website?' · <a href="'+esc(/^https?:/.test(p.website)?p.website:'https://'+p.website)+'" target="_blank" rel="noopener">website</a>':'')+' · '+date(p.created_at)+'</small>'+(p.message?'<small class="ad-msg">'+esc(p.message)+'</small>':'')+'</div>'+
    '<div class="ac-lact">'+sel('partners',p.id,p.status)+'</div></div>';},
  jobs:function(j){return '<div class="arow"><div><b>'+esc(j.title)+(j.is_example?' <i class="ad-ex">example</i>':'')+'</b><small>'+esc(j.company||'')+' · '+esc(j.cat)+(j.job_type?' · '+esc(j.job_type):'')+' · '+esc(j.city||'')+' · '+date(j.created_at)+' · '+stl(j.status)+'</small></div><div class="ac-lact">'+sel('jobs',j.id,j.status)+'</div></div>';},
  services:function(v){return '<div class="arow"><div><b>'+esc(v.title)+(v.is_example?' <i class="ad-ex">example</i>':'')+'</b><small>'+esc(v.cat)+(v.subservice?' / '+esc(v.subservice):'')+' · '+esc(v.city||'')+' · '+date(v.created_at)+' · '+stl(v.status)+'</small></div><div class="ac-lact">'+sel('services',v.id,v.status)+'</div></div>';}
};
function kindOf(tab){return tab==='jobs'?st.sub:tab;}
function secList(tab){
  var kind=kindOf(tab),opts=STAT[kind]||[];
  var tools='<div class="ad-tools">'+(tab==='jobs'?'<div class="ad-seg">'+['jobs','services'].map(function(k){return '<button type="button" data-sub="'+k+'" class="'+(st.sub===k?'on':'')+'">'+(k==='jobs'?'Jobs':'Services')+'</button>'}).join('')+'</div>':'')+
    '<form class="ad-q" id="adQ"><input type="search" name="q" value="'+esc(st.q)+'" placeholder="Search '+NM[tab].toLowerCase()+'…"><button class="btn red sm">Search</button></form>'+
    (opts.length?'<div class="ad-seg">'+opts.map(function(s){return '<button type="button" data-fst="'+s+'" class="'+(st.status===s?'on':'')+'">'+LBL[s]+'</button>'}).join('')+'</div>':'')+'</div>';
  return panel(NM[tab],tools+'<div class="alist" id="adRows">'+empty('Loading…')+'</div><div class="ad-pg" id="adPg"></div>');
}
function loadRows(tab){
  var kind=kindOf(tab),box=document.getElementById('adRows');
  (kind==='listings'?rpc('phsar_admin_boosts').then(function(b){BST=b||{}}).catch(function(){}):Promise.resolve()).then(function(){return rpc('phsar_admin_list',{p_kind:kind,p_q:st.q||null,p_status:st.status||null,p_limit:LIM,p_offset:st.off});}).then(function(r){
    st.rows=r;box.innerHTML=r.length?r.map(ROW[kind]).join(''):empty('Nothing here.');
    document.getElementById('adPg').innerHTML=(st.off?'<button type="button" class="btn ghost sm" data-pg="-1">‹ Previous</button>':'')+(r.length===LIM?'<button type="button" class="btn ghost sm" data-pg="1">Next ›</button>':'');
    bindRows(tab);reveal();
  }).catch(function(x){box.innerHTML=empty('Could not load: '+esc(errMsg(x)));});
}
function set(kind,id,field,value){return rpc('phsar_admin_set',{p_kind:kind,p_id:String(id),p_field:field,p_value:String(value)}).then(function(r){refreshOv();return r;}).catch(function(x){toast(errMsg(x),true);throw x;});}
function refreshOv(){rpc('phsar_admin_overview').then(function(o){st.ov=o;}).catch(function(){});}
function bindRows(tab){
  var R=function(){loadRows(tab)};
  root.querySelectorAll('select[data-set]').forEach(function(s){s.onchange=function(){set(s.dataset.set,s.dataset.id,'status',s.value).then(function(){toast('Saved: '+LBL[s.value]);R()})}});
  root.querySelectorAll('[data-bst]').forEach(function(b){b.onclick=function(){if(!confirm('Payment received? Start the '+b.dataset.d+'-day boost now.'))return;b.disabled=true;
    rpc('phsar_admin_boost',{p_code:b.dataset.bst,p_days:+b.dataset.d}).then(function(){toast('Boost started');R()}).catch(function(x){b.disabled=false;toast(errMsg(x),true)});}});
  root.querySelectorAll('[data-top]').forEach(function(b){b.onclick=function(){set('listings',b.dataset.top,'top',b.dataset.v).then(R)}});
  root.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){if(!confirm('Delete this listing for good? This cannot be undone.'))return;set('listings',b.dataset.del,'delete','').then(function(){toast('Listing deleted');R()})}});
  root.querySelectorAll('[data-ver]').forEach(function(b){b.onclick=function(){set('sellers',b.dataset.ver,'verified',b.dataset.v).then(function(){toast(b.dataset.v==='true'?'Verified badge on':'Verified badge removed');R()})}});
  root.querySelectorAll('[data-hideall]').forEach(function(b){b.onclick=function(){if(!confirm('Hide all active listings of this seller?'))return;set('sellers',b.dataset.hideall,'hide_all','').then(function(){toast('All listings hidden');R()})}});
  root.querySelectorAll('[data-dismiss]').forEach(function(b){b.onclick=function(){set('reports',b.dataset.dismiss,'dismiss','').then(function(){toast('Report dismissed');R()})}});
  root.querySelectorAll('[data-hidel]').forEach(function(b){b.onclick=function(){set('listings',b.dataset.hidel,'status','hidden').then(function(){return set('reports',b.dataset.rep,'dismiss','')}).then(function(){toast('Listing hidden');R()})}});
  root.querySelectorAll('[data-pg]').forEach(function(b){b.onclick=function(){st.off=Math.max(0,st.off+(+b.dataset.pg)*LIM);R();}});
}
function bindTools(tab){
  var f=document.getElementById('adQ');if(!f)return;
  f.onsubmit=function(e){e.preventDefault();st.q=f.q.value.trim();st.off=0;tab==='support'?scList():loadRows(tab)};
  root.querySelectorAll('[data-fst]').forEach(function(b){b.onclick=function(){st.status=b.dataset.fst;st.off=0;root.querySelectorAll('[data-fst]').forEach(function(x){x.classList.toggle('on',x===b)});tab==='support'?scList():loadRows(tab)}});
  root.querySelectorAll('[data-sub]').forEach(function(b){b.onclick=function(){st.sub=b.dataset.sub;st.status='';st.off=0;draw()}});
}

/* ---------- support chat (owner, 2026-12-25: chat window, opened per customer) ----------
   Left the customers, right the open conversation (phone: the list, a tap opens the chat, the arrow goes back). ?tab=support&c=<id> */
var TOPIC={posting:'Posting a listing',account:'Account & sign-in',telegram:'Telegram',verify:'Verified badge',payments:'Boosts & payments',safety:'Safety & scams',report:'Report a problem',business:'Shops & business',other:'Something else'};
function cNow(){return +new URLSearchParams(location.search).get('c')||0;}
function hm(d){d=new Date(d);var t=d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});return d.toDateString()===new Date().toDateString()?t:d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' '+t;}
function secSupport(){
  return panel('Support','<div class="ad-tools"><form class="ad-q" id="adQ"><input type="search" name="q" value="'+esc(st.q)+'" placeholder="Search customer or message…"><button class="btn red sm">Search</button></form>'+
    '<div class="ad-seg">'+STAT.support.map(function(s){return '<button type="button" data-fst="'+s+'" class="'+(st.status===s?'on':'')+'">'+LBL[s]+'</button>'}).join('')+'</div></div>'+
    '<div class="sc" id="sc"><div class="sc-list" id="scList">'+empty('Loading…')+'</div><div class="sc-chat" id="scChat"></div></div>');
}
function scList(){
  return rpc('phsar_admin_support_list',{p_q:st.q||null,p_status:st.status||null,p_limit:100}).then(function(r){
    var box=document.getElementById('scList');if(!box)return;var c=cNow();
    box.innerHTML=r.length?r.map(function(t){return '<button type="button" class="sc-it'+(t.id===c?' on':'')+(t.unread?' new':'')+'" data-c="'+t.id+'"><span class="sc-av">'+esc((t.name||'?').charAt(0).toUpperCase())+'</span><span class="sc-tx"><b>'+esc(t.name)+'</b><small>'+(t.last_by==='admin'?'You: ':'')+esc(t.last)+'</small></span><span class="sc-r"><em>'+hm(t.last_at)+'</em>'+(t.unread?'<i class="ad-badge">'+t.unread+'</i>':'')+'</span></button>';}).join('')
      :empty(st.q||st.status?'Nothing here.':'No support messages yet.');
    box.querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){scOpen(+b.dataset.c)}});
  });
}
function scOpen(id){history.pushState(null,'','/admin?tab=support'+(id?'&c='+id:''));scChat(true);}
function scBubbles(m){return m.map(function(x){return '<div class="sc-m '+(x.sender==='admin'?'me':'')+'"><p>'+esc(x.body)+'</p><small>'+hm(x.at)+(x.sender==='admin'?' · '+(x.via==='telegram'?'sent in Telegram':x.via==='email'?'sent by email':'only on the support page'):'')+'</small></div>'}).join('');}
function scChat(fresh){
  var id=cNow(),box=document.getElementById('scChat'),sc=document.getElementById('sc');if(!box)return Promise.resolve();
  sc.classList.toggle('open',!!id);
  root.querySelectorAll('.sc-it').forEach(function(b){b.classList.toggle('on',+b.dataset.c===id)});
  if(!id){box.dataset.n='';box.innerHTML='<div class="sc-none">'+I.support+'<b>Pick a customer to open the chat</b></div>';return Promise.resolve();}
  if(fresh){box.dataset.n='';box.innerHTML='<div class="sc-none">Loading…</div>';}
  return rpc('phsar_admin_support_chat',{p_id:id}).then(function(t){
    if(cNow()!==id||!document.body.contains(box))return;
    if(!t){box.innerHTML='<div class="sc-none"><b>This conversation was deleted.</b></div>';return;}
    var ms=t.messages,last=ms.length?ms[ms.length-1].id:0,log=document.getElementById('scLog');
    if(!fresh&&log&&+box.dataset.n===last)return;
    if(!fresh&&log){log.innerHTML=scBubbles(ms);}
    else{
      var lk=/^https?:\/\//i.test(t.listing||'')?'<a href="'+esc(t.listing)+'" target="_blank" rel="noopener">Listing</a>':esc(t.listing||'');
      box.innerHTML='<div class="sc-h"><button type="button" class="sc-b" id="scBack" aria-label="Back to customers">'+I.back+'</button><div class="sc-who"><b>'+esc(t.name)+'</b><small>'+[esc(TOPIC[t.topic]||t.topic),contact(t.contact),t.email?'<a href="mailto:'+esc(t.email)+'">'+esc(t.email)+'</a>':'',lk].filter(Boolean).join(' · ')+'</small></div>'+
        '<div class="sc-act">'+sel('support',t.id,t.status)+'<button type="button" class="btn ghost sm ad-del" id="scDel">Delete</button></div></div>'+
        '<div class="sc-log" id="scLog">'+scBubbles(ms)+'</div>'+
        '<form class="sc-f" id="scF"><textarea name="t" rows="2" maxlength="3000" placeholder="Write your answer…" aria-label="Your answer"></textarea><button class="btn red">Send</button></form>'+
        '<small class="sc-via">'+(t.via==='telegram'?'Your answer goes to the customer in Telegram, from the bot.':t.via==='email'?'Your answer goes to the customer by email.':'No email and not in our bot – the customer sees your answer only on the support page. Write or call them on the contact above too.')+'</small>';
      log=document.getElementById('scLog');
      document.getElementById('scBack').onclick=function(){scOpen(0)};
      box.querySelector('select').onchange=function(){var s=this;set('support',id,'status',s.value).then(function(){toast('Saved: '+LBL[s.value]);scList()})};
      document.getElementById('scDel').onclick=function(){if(!confirm('Delete this whole conversation for good? This cannot be undone.'))return;
        rpc('phsar_admin_support_delete',{p_id:id}).then(function(){toast('Conversation deleted');refreshOv();scOpen(0);scList()}).catch(function(x){toast(errMsg(x),true)})};
      var f=document.getElementById('scF');
      f.t.onkeydown=function(e){if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();f.requestSubmit();}};
      f.onsubmit=function(e){e.preventDefault();var v=f.t.value.trim(),b=f.querySelector('button');if(!v||b.disabled)return;b.disabled=true;b.textContent='Sending…';
        rpc('phsar_admin_support_send',{p_id:id,p_text:v}).then(function(){f.t.value='';refreshOv();if(cNow()===id)scChat(true);scList();})
        .catch(function(x){toast(errMsg(x),true)}).then(function(){b.disabled=false;b.textContent='Send'})};
    }
    box.dataset.n=last;log.scrollTop=log.scrollHeight;scList();
  }).catch(function(x){if(fresh)box.innerHTML='<div class="sc-none">Could not load: '+esc(errMsg(x))+'</div>';});
}
function supportStart(){
  bindTools('support');scList().catch(function(x){document.getElementById('scList').innerHTML=empty('Could not load: '+esc(errMsg(x)))});scChat(true);
  st.timer=setInterval(function(){if(tabNow()!=='support'){clearInterval(st.timer);return}if(document.hidden)return;scList().catch(function(){});if(cNow())scChat(false);},15000);
}

/* ---------- live now + visitors (like yourhome.asia's) ---------- */
var flag=function(cc){return cc&&/^[A-Z]{2}$/.test(cc)?String.fromCodePoint.apply(null,cc.split('').map(function(c){return 127397+c.charCodeAt(0)})):'🌐'};
var CN=(function(){try{var dn=new Intl.DisplayNames(['en'],{type:'region'});return function(c){try{return dn.of(c)}catch(e){return c}}}catch(e){return function(c){return c}}})();
function ago(d){var s=(Date.now()-new Date(d))/1000;if(s<60)return 'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';return date(d);}
function fmt(n){return Number(n||0).toLocaleString('en-US');}
function bars(list,lab,tot){var mx=Math.max.apply(null,[1].concat(list.map(function(x){return x.n})));tot=tot||list.reduce(function(a,x){return a+x.n},0)||1;
  return list.length?'<div class="ad-cats">'+list.map(function(x){return '<div><span title="'+esc(lab(x))+'">'+lab(x)+'</span><i><b style="width:'+Math.max(3,Math.round(x.n/mx*100))+'%"></b></i><em>'+fmt(x.n)+'<small> '+Math.round(x.n*100/tot)+'%</small></em></div>'}).join('')+'</div>':empty('No data yet.');}
function seg(name,cur,opts){return '<div class="ad-seg">'+opts.map(function(o){return '<button type="button" data-'+name+'="'+o[0]+'" class="'+(cur===o[0]?'on':'')+'">'+o[1]+'</button>'}).join('')+'</div>';}
function src(r){return esc(r||'direct');}
function secVisitors(){
  var v=st.vis;if(!v)return panel('Visitors',empty('Loading…'));
  var days=v.by_day||[],mx=Math.max.apply(null,[1].concat(days.map(function(d){return d.p}))),hrs=v.by_hour||[],hm=Math.max.apply(null,[1].concat(hrs.map(function(h){return h.n})));
  var tv=v.visitors||1;
  return '<div class="ad-tools" data-rv>'+seg('days',st.days,[[1,'Today'],[7,'7 days'],[30,'30 days'],[90,'90 days']])+'<small class="ad-note">Bots and your own devices are never counted · times in Cambodia time</small></div>'+
    '<div class="akpis" data-rv>'+
      kpi(v.online,'Online now','last 5 minutes','red','live')+kpi(v.today,'Visitors today',fmt(v.today_pv)+' page views','blue','visitors')+
      kpi(v.visitors,'Visitors',st.days===1?'today':'in '+st.days+' days','red','visitors')+kpi(v.views,'Page views',(v.visitors?(v.views/v.visitors).toFixed(1):0)+' per visitor','blue','visitors')+
      kpi(v.new,'New visitors',(v.visitors?Math.round(v.new*100/v.visitors):0)+'% of all','red','visitors')+kpi(v.bots,'Bots left out','not counted','blue','visitors')+
    '</div>'+
    panel('Visitors per day','<div class="ad-bars ad-bars2" style="grid-template-columns:repeat('+days.length+',1fr)">'+days.map(function(d,i){return '<div title="'+esc(date(d.d))+': '+d.v+' visitors, '+d.p+' page views"><em>'+(days.length<=31?d.v:'')+'</em><i style="height:'+Math.round(d.p/mx*100)+'%"><b style="height:'+(d.p?Math.round(d.v/d.p*100):0)+'%"></b></i><small>'+(days.length<=31||i%7===0?new Date(d.d).getDate():'')+'</small></div>'}).join('')+'</div><div class="ad-leg"><span><i class="l1"></i>Visitors</span><span><i class="l2"></i>Page views</span></div>')+
    '<div class="agrid2">'+
      panel('Where they come from',bars(v.sources||[],function(x){return src(x.k)},tv))+
      panel('Countries',bars(v.countries||[],function(x){return flag(x.k)+' '+esc(x.k==='??'?'Unknown':CN(x.k))},tv))+
      panel('Cities',bars(v.cities||[],function(x){return flag(x.c)+' '+esc(x.k)},tv))+
      panel('Time of day',  '<div class="ad-bars ad-hrs">'+hrs.map(function(h){return '<div title="'+h.h+':00 – '+h.n+' page views"><i style="height:'+Math.round(h.n/hm*100)+'%"></i><small>'+(h.h%3===0?h.h:'')+'</small></div>'}).join('')+'</div>')+
      panel('Devices',bars(v.devices||[],function(x){return esc(x.k)},tv))+
      panel('Browsers & apps',bars(v.browsers||[],function(x){return esc(x.k)},tv))+
      panel('Systems',bars(v.systems||[],function(x){return esc(x.k)},tv))+
      panel('Languages',bars(v.langs||[],function(x){return esc(({en:'English',km:'Khmer'})[x.k]||x.k)},tv))+
    '</div>'+
    panel('Most viewed pages',(v.pages||[]).length?'<div class="alist">'+v.pages.map(function(x){return '<div class="arow"><div><b><a href="'+esc(x.k)+'" target="_blank">'+esc(x.k)+'</a></b><small>'+fmt(x.u)+' visitors</small></div><em>'+I.visitors+' '+fmt(x.n)+'</em></div>'}).join('')+'</div>':empty('No page views yet.'))+
    ((v.utm||[]).length?panel('Campaigns (utm)',bars(v.utm,function(x){return esc(x.k)},tv)):'');
}
function secLive(){
  var L=st.live;if(!L)return panel('Live now',empty('Loading…'));
  var on=L.filter(function(x){return x.online}).length,cnt={},pg={},sr={};
  L.forEach(function(x){var c=x.city?x.city+'|'+(x.country||''):'|'+(x.country||'');cnt[c]=(cnt[c]||0)+1;pg[x.page]=(pg[x.page]||0)+1;sr[x.ref||'direct']=(sr[x.ref||'direct']||0)+1;});
  function top(o,f){return Object.keys(o).map(function(k){return {k:k,n:o[k]}}).sort(function(a,b){return b.n-a.n}).slice(0,8);}
  return '<div class="ad-tools" data-rv>'+seg('mins',st.mins,[[5,'5 min'],[30,'30 min'],[60,'1 hour'],[1440,'24 hours']])+'<small class="ad-note"><i class="ad-dot"></i>Refreshes itself every 15 seconds</small></div>'+
    '<div class="akpis ad-k3" data-rv>'+kpi(on,'Online now','page opened in the last 5 min','red','live')+kpi(L.length,'Visitors','in this window','blue','live')+kpi(L.reduce(function(a,x){return a+x.views},0),'Page views','in this window','red','live')+'</div>'+
    '<div class="ad-g3">'+
      panel('Where they are from',bars(top(cnt),function(x){var p=x.k.split('|');return flag(p[1])+' '+esc(p[0]||(p[1]?CN(p[1]):'Unknown'))},L.length))+
      panel('Pages they are on',bars(top(pg),function(x){return esc(x.k)},L.length))+
      panel('How they came',bars(top(sr),function(x){return esc(x.k)},L.length))+
    '</div>'+
    panel('Visitors · '+L.length,L.length?'<div class="ad-vis">'+L.map(function(x){return '<div class="ad-vc'+(x.online?' on':'')+'"><div class="ad-vh"><span class="ad-fl">'+flag(x.country)+'</span><div><b>'+esc(x.city||(x.country?CN(x.country):'Unknown'))+(x.city&&x.country?', '+esc(CN(x.country)):'')+'</b><small>'+(x.online?'<i class="ad-dot"></i>Online now':'Last seen '+ago(x.last))+' · '+(x.is_new?'New visitor':'Returning')+'</small></div></div>'+
      '<small class="ad-now">On <a href="'+esc(x.page)+'" target="_blank">'+esc(x.page)+'</a></small>'+
      '<small>'+[x.device,x.browser,x.os,x.lang&&(({en:'English',km:'Khmer'})[x.lang]||x.lang),'from '+src(x.ref)+(x.utm?' ('+esc(x.utm)+')':'')].filter(Boolean).map(esc).join(' · ').replace(/&amp;/g,'&')+'</small>'+
      '<div class="ad-path">'+x.pages.map(function(p){return '<span>'+esc(p)+'</span>'}).join('<em>›</em>')+(x.views>x.pages.length?'<em>+'+(x.views-x.pages.length)+'</em>':'')+'</div></div>'}).join('')+'</div>':empty('Nobody in this window yet.'));
}
function loadVis(){return rpc('phsar_admin_visitors',{p_days:st.days,p_tz:'Asia/Phnom_Penh'}).then(function(v){st.vis=v;}).catch(function(){st.vis=st.vis||{};});}
function loadLive(){return rpc('phsar_admin_live',{p_minutes:st.mins}).then(function(v){st.live=v;}).catch(function(){st.live=st.live||[];});}

/* ---------- render ---------- */
function draw(){var tab=tabNow();clearInterval(st.timer);
  if(tab==='overview'){shell(tab,secOverview());tgPanel();}
  else if(tab==='visitors'){shell(tab,secVisitors());}
  else if(tab==='live'){shell(tab,secLive());st.timer=setInterval(function(){if(tabNow()!=='live'){clearInterval(st.timer);return}loadLive().then(function(){var y=scrollY;shell('live',secLive());bindSeg();scrollTo(0,y);})},15000);}
  else if(tab==='support'){shell(tab,secSupport());supportStart();}
  else {shell(tab,secList(tab));bindTools(tab);loadRows(tab);}
  root.querySelectorAll('.akpi[data-tab]').forEach(function(a){a.onclick=function(e){e.preventDefault();go(a.dataset.tab)}});
  bindSeg();}
function bindSeg(){
  root.querySelectorAll('[data-days]').forEach(function(b){b.onclick=function(){st.days=+b.dataset.days;loadVis().then(draw)}});
  root.querySelectorAll('[data-mins]').forEach(function(b){b.onclick=function(){st.mins=+b.dataset.mins;loadLive().then(draw)}});}
function render(){
  /* owner 2026-12-23: signed in on /account with an admin email (phsar.admins) → the panel opens without the key link too */
  if(!KEY&&!(window.PH_AUTH&&PH_AUTH.user()&&!PH_AUTH.user().guest)){viewNoKey();return;}
  root.innerHTML='<div class="ac-load" data-rv="off"><span></span>Loading the dashboard…</div>';
  rpc('phsar_admin_check').then(function(ok){
    if(!ok){viewNoKey(true);return;}
    return Promise.all([rpc('phsar_admin_overview').then(function(o){st.ov=o;}),loadVis(),loadLive()]).then(draw);
  }).catch(function(x){box('<h2>Admin</h2><p class="ac-err">The admin backend is not ready yet ('+esc(errMsg(x))+').</p>');});
}
addEventListener('popstate',function(){if(st.ov)draw();});
if(window.PH_AUTH)PH_AUTH.init().then(render,render);else render();
})();
