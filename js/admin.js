/* PHSAR.ASIA – Admin dashboard (/admin). Same look as /account (css/account.css + css/admin.css).
   Access: signed in (js/auth.js PH_AUTH) with an e-mail listed in phsar.admins (checked in the database by every phsar_admin_* function).
   Data: public.phsar_admin_check, phsar_admin_overview, phsar_admin_list(p_kind,p_q,p_status,p_limit,p_offset), phsar_admin_set(p_kind,p_id,p_field,p_value)
   (supabase/migrations/20261220100000_phsar_admin.sql).
   Tabs: /admin?tab=overview|listings|reports|sellers|verify|support|partners|jobs */
(function(){
var root=document.getElementById('adm');if(!root)return;
var A=window.PH_AUTH,DB=window.PH_DB;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var SV=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
var I={overview:SV('<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>'),
  listings:SV('<path d="M4 7h16M4 12h16M4 17h10"/>'),reports:SV('<path d="M5 21V4h11l-1.5 4L16 12H5"/>'),
  sellers:SV('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.9.7 3.1 2.5 3.5 5.2"/>'),
  verify:SV('<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.3 7.5 9.5 4.4-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>'),
  support:SV('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),partners:SV('<path d="m3 12 4-4 5 2 5-2 4 4-4 5-3-2-2 2-2-2-3 2z"/>'),
  jobs:SV('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>'),
  back:SV('<path d="M19 12H5M11 6l-6 6 6 6"/>'),out:SV('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>'),
  open:SV('<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>'),mail:SV('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  check:SV('<path d="m5 12 5 5 9-10"/>'),lock:SV('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>')};
var SECS=['overview','listings','reports','sellers','verify','support','partners','jobs'];
var NM={overview:'Overview',listings:'Listings',reports:'Reports',sellers:'Sellers',verify:'Verification',support:'Support',partners:'Partners',jobs:'Jobs & services'};
var STAT={listings:['','active','hidden','sold','top','reported'],sellers:['','verified','unverified','Owner','Shop','Agent','Employer'],
  verify:['','pending','verified','rejected'],support:['','new','open','answered','closed'],partners:['','new','contacted','active','declined'],
  jobs:['','active','closed','hidden'],services:['','active','hidden']};
var SETS={listings:['active','hidden','sold'],verify:['pending','verified','rejected'],support:['new','open','answered','closed'],
  partners:['new','contacted','active','declined'],jobs:['active','closed','hidden'],services:['active','hidden']};
var LBL={'':'All',active:'Active',hidden:'Hidden',sold:'Sold',top:'Top',reported:'Reported',verified:'Verified',unverified:'Not verified',pending:'Pending',rejected:'Rejected',
  new:'New',open:'Open',answered:'Answered',closed:'Closed',contacted:'Contacted',declined:'Declined',Owner:'Owners',Shop:'Shops',Agent:'Agents',Employer:'Employers'};
var st={q:'',status:'',sub:'jobs',off:0,ov:null,rows:[]},LIM=50;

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
function viewLogin(){
  var err=A.error();
  box('<h2>Admin sign-in</h2><p class="ac-sub">Only for PHSAR.ASIA admins. We email you a sign-in link.</p>'+(err?'<p class="ac-err">'+esc(err)+'</p>':'')+
    '<form id="adMail" class="form"><input type="email" name="email" placeholder="Admin email" autocomplete="email" required><button class="btn red wide">Send sign-in link</button></form>');
  var f=document.getElementById('adMail');
  f.onsubmit=function(e){e.preventDefault();var b=f.querySelector('button'),em=f.email.value.trim();b.disabled=true;b.textContent='Sending…';
    A.emailLink(em).then(function(){f.outerHTML='<div class="ac-sent">'+I.mail+'<b>Check your email</b><small>We sent a sign-in link to '+esc(em)+'. Open it on this device.</small></div>';})
    .catch(function(x){b.disabled=false;b.textContent='Send sign-in link';toast(errMsg(x),true);});};
}
function viewDenied(u){
  box('<div class="ad-lock">'+I.lock+'</div><h2>No admin access</h2><p class="ac-sub">You are signed in as <b>'+esc(u.email||'')+'</b>, but this email is not on the admin list.</p>'+
    '<div class="ac-btns"><a class="btn ghost" href="/start/">Back to site</a><button type="button" class="btn red" id="adOut">Sign out</button></div>');
  document.getElementById('adOut').onclick=function(){A.signOut().then(render)};
}

/* ---------- layout ---------- */
function shell(u,tab,body){
  var o=st.ov||{};
  var sub={overview:(o.listings||0)+' listings',listings:(o.active||0)+' active',reports:(o.reports||0)+' total',sellers:(o.sellers||0)+' sellers',
    verify:(o.verify||0)+' pending',support:(o.support||0)+' open',partners:(o.partners||0)+' new',jobs:(o.jobs||0)+' jobs · '+(o.services||0)+' services'};
  var red={reports:o.reports,verify:o.verify,support:o.support,partners:o.partners};
  root.innerHTML='<div class="adm">'+
    '<div class="atop" data-rv><div class="atl"><span class="alogo">A</span><div><b>Admin dashboard</b><small>PHSAR.ASIA · '+esc(u.email||'')+'</small></div></div>'+
    '<div class="atr"><a class="dxb" href="/start/">'+I.back+'<span>Back to site</span></a><button type="button" class="dxb dxb-out" id="adOut">'+I.out+'<span>Sign out</span></button></div></div>'+
    '<nav class="acards" aria-label="Admin" data-rv>'+SECS.map(function(k){return '<a href="/admin'+(k==='overview'?'':'?tab='+k)+'" data-tab="'+k+'" class="acard'+(tab===k?' on':'')+'"'+(tab===k?' aria-current="page"':'')+'><span class="aci">'+I[k]+'</span><b>'+NM[k]+(red[k]?' <i class="ad-badge">'+red[k]+'</i>':'')+'</b><small>'+sub[k]+'</small></a>';}).join('')+'</nav>'+
    '<div class="asec">'+body+'</div></div>';
  root.querySelectorAll('[data-tab]').forEach(function(a){a.onclick=function(e){if(e.ctrlKey||e.metaKey)return;e.preventDefault();go(a.dataset.tab)}});
  document.getElementById('adOut').onclick=function(){A.signOut().then(render)};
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
    '<div class="akpis" data-rv>'+
      kpi(o.listings,'Listings',(o.active||0)+' active · '+(o.hidden||0)+' hidden','blue','listings')+
      kpi(o.new7,'New this week','listings in 7 days','red','listings')+
      kpi(o.views,'Views','all listings','blue','listings')+
      kpi(o.users,'Accounts','signed up on phsar.asia','red','sellers')+
      kpi(o.sellers,'Sellers',(o.verified||0)+' verified','blue','sellers')+
      kpi(o.favorites,'Saves',(o.alerts||0)+' price alerts','red','listings')+
    '</div>'+
    '<div class="agrid2">'+
      panel('New listings · last 14 days','<div class="ad-bars">'+days.map(function(d){return '<div title="'+esc(date(d.d))+': '+d.n+'"><i style="height:'+Math.round(d.n/mx*100)+'%"></i><em>'+d.n+'</em><small>'+new Date(d.d).getDate()+'</small></div>'}).join('')+'</div>')+
      panel('Listings by category',cats.length?'<div class="ad-cats">'+cats.map(function(c){return '<div><span>'+esc(c.cat)+'</span><i><b style="width:'+Math.max(3,Math.round(c.n/cm*100))+'%"></b></i><em>'+c.n+'</em></div>'}).join('')+'</div>':empty('No listings yet.'))+
    '</div>'+
    panel('Admins','<div class="alist" id="adAdmins">'+empty('Loading…')+'</div><form class="ad-add" id="adAdd"><input type="email" name="email" placeholder="Add admin email" required><button class="btn red sm">Add admin</button></form>');
}
function loadAdmins(){var box=document.getElementById('adAdmins');if(!box)return;
  DB.rpc('phsar_admin_list',{p_kind:'admins'}).then(function(r){box.innerHTML=r.map(function(a){return '<div class="arow"><div><b>'+esc(a.email)+'</b><small>since '+date(a.created_at)+'</small></div>'+(r.length>1?'<button type="button" class="btn ghost sm" data-rmadm="'+esc(a.email)+'">Remove</button>':'')+'</div>'}).join('');
    box.querySelectorAll('[data-rmadm]').forEach(function(b){b.onclick=function(){if(!confirm('Remove '+b.dataset.rmadm+' from the admins?'))return;set('admins',b.dataset.rmadm,'remove','').then(loadAdmins)}});});
  var f=document.getElementById('adAdd');f.onsubmit=function(e){e.preventDefault();set('admins',f.email.value,'add','').then(function(){f.reset();toast('Admin added');loadAdmins()})};}

/* ---------- lists ---------- */
function stl(s){return '<span class="ac-st st-'+esc(s)+'">'+esc(LBL[s]||s)+'</span>';}
function sel(kind,id,cur){return '<select data-set="'+kind+'" data-id="'+esc(id)+'" aria-label="Status">'+SETS[kind].map(function(x){return '<option value="'+x+'"'+(x===cur?' selected':'')+'>'+LBL[x]+'</option>'}).join('')+'</select>';}
function contact(c){c=String(c||'');if(/^@|^[a-z0-9_]{5,}$/i.test(c)&&!/^\+?\d+$/.test(c))return '<a href="https://t.me/'+esc(c.replace(/^@/,''))+'" target="_blank" rel="noopener">'+esc(c)+'</a>';
  if(/^\+?[\d\s-]{8,}$/.test(c))return '<a href="tel:'+esc(c.replace(/[\s-]/g,''))+'">'+esc(c)+'</a>';return esc(c);}
var ROW={
  listings:function(l){return '<div class="arow"><a class="ath" href="/listing/?id='+esc(l.id)+'" target="_blank">'+thumb(l)+'</a><div><b>'+(l.top?'<i class="ad-top">TOP</i> ':'')+esc(l.title)+'</b>'+
    '<small>'+money(l)+' · '+esc(l.cat)+(l.subcat?' / '+esc(l.subcat):'')+' · '+esc(l.area||l.city||'')+'</small><small>'+esc(l.seller)+(l.verified?' ✓':'')+' · '+date(l.created_at)+' · '+(l.views||0)+' views · '+stl(l.status)+(l.reports?' · <b class="ad-red">'+l.reports+' report'+(l.reports>1?'s':'')+'</b>':'')+'</small></div>'+
    '<div class="ac-lact">'+sel('listings',l.id,l.status)+'<button type="button" class="btn ghost sm" data-top="'+esc(l.id)+'" data-v="'+(!l.top)+'">'+(l.top?'Untop':'Top')+'</button><a class="btn ghost sm" href="/post?edit='+encodeURIComponent(l.id)+'">Edit</a><button type="button" class="btn ghost sm ad-del" data-del="'+esc(l.id)+'">Delete</button></div></div>';},
  sellers:function(s){return '<div class="arow"><span class="ath ad-av">'+(s.logo?'<img src="'+esc(s.logo)+'" alt="">':esc((s.name||'?').charAt(0).toUpperCase()))+'</span><div><b>'+esc(s.name)+(s.verified?' <span class="ac-vb">✓ Verified</span>':'')+'</b>'+
    '<small>'+esc(s.type)+' · '+esc(s.area||s.city||'–')+' · '+s.listings+' listing'+(s.listings==1?'':'s')+' · since '+date(s.created_at)+'</small><small>'+[s.email&&esc(s.email),s.phone&&contact(s.phone),s.telegram&&contact(s.telegram)].filter(Boolean).join(' · ')+'</small></div>'+
    '<div class="ac-lact"><a class="btn ghost sm" href="/search?seller='+encodeURIComponent(s.id)+'" target="_blank">Listings</a><button type="button" class="btn '+(s.verified?'ghost':'red')+' sm" data-ver="'+esc(s.id)+'" data-v="'+(!s.verified)+'">'+(s.verified?'Remove badge':'Verify')+'</button><button type="button" class="btn ghost sm ad-del" data-hideall="'+esc(s.id)+'">Hide all</button></div></div>';},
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
  DB.rpc('phsar_admin_list',{p_kind:kind,p_q:st.q||null,p_status:st.status||null,p_limit:LIM,p_offset:st.off}).then(function(r){
    st.rows=r;box.innerHTML=r.length?r.map(ROW[kind]).join(''):empty('Nothing here.');
    document.getElementById('adPg').innerHTML=(st.off?'<button type="button" class="btn ghost sm" data-pg="-1">‹ Previous</button>':'')+(r.length===LIM?'<button type="button" class="btn ghost sm" data-pg="1">Next ›</button>':'');
    bindRows(tab);reveal();
  }).catch(function(x){box.innerHTML=empty('Could not load: '+esc(errMsg(x)));});
}
function set(kind,id,field,value){return DB.rpc('phsar_admin_set',{p_kind:kind,p_id:String(id),p_field:field,p_value:String(value)}).then(function(r){refreshOv();return r;}).catch(function(x){toast(errMsg(x),true);throw x;});}
function refreshOv(){DB.rpc('phsar_admin_overview').then(function(o){st.ov=o;}).catch(function(){});}
function bindRows(tab){
  var R=function(){loadRows(tab)};
  root.querySelectorAll('select[data-set]').forEach(function(s){s.onchange=function(){set(s.dataset.set,s.dataset.id,'status',s.value).then(function(){toast('Saved: '+LBL[s.value]);R()})}});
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
  f.onsubmit=function(e){e.preventDefault();st.q=f.q.value.trim();st.off=0;loadRows(tab)};
  root.querySelectorAll('[data-fst]').forEach(function(b){b.onclick=function(){st.status=b.dataset.fst;st.off=0;root.querySelectorAll('[data-fst]').forEach(function(x){x.classList.toggle('on',x===b)});loadRows(tab)}});
  root.querySelectorAll('[data-sub]').forEach(function(b){b.onclick=function(){st.sub=b.dataset.sub;st.status='';st.off=0;draw(A.user())}});
}

/* ---------- render ---------- */
function draw(u){var tab=tabNow();
  if(tab==='overview'){shell(u,tab,secOverview());loadAdmins();
    root.querySelectorAll('.akpi').forEach(function(a){a.onclick=function(e){e.preventDefault();go(a.dataset.tab)}});return;}
  shell(u,tab,secList(tab));bindTools(tab);loadRows(tab);}
function render(){
  var u=A.user();if(!u){viewLogin();return;}
  root.innerHTML='<div class="ac-load" data-rv="off"><span></span>Checking admin access…</div>';
  DB.rpc('phsar_admin_check').then(function(ok){
    if(!ok){viewDenied(u);return;}
    return DB.rpc('phsar_admin_overview').then(function(o){st.ov=o;draw(u);});
  }).catch(function(x){box('<h2>Admin</h2><p class="ac-err">The admin backend is not ready yet ('+esc(errMsg(x))+').</p>');});
}
addEventListener('popstate',function(){if(A.user()&&st.ov)draw(A.user());});
A.init().then(render);
})();
