/* PHSAR.ASIA – sign-in (Supabase Auth over plain fetch, no library). Load after js/supabase.js.
   The session is kept in localStorage "phAuth" and handed to PH_DB, so PH_DB.rpc() calls run as the signed-in user.
   Email: one-tap sign-in link. Google / Apple: enabled automatically once the provider is switched on in Supabase Auth.
   Telegram (2026-12-21): PH_AUTH.telegram() – opens our bot (/tg?start=login_<code>), the person taps Confirm there, the page
   polls the "phsar-telegram" edge function and gets a one-time token that Supabase Auth turns into a normal session. */
/* PH_TGOPEN (owner 2026-12-21: "megnyitva marad a page ahol start bot van" – "számítógépen is?"): opens our bot for /tg?start=….
   Computer: straight into the Telegram app (tg://), no extra tab at all; a small "Not opening? Open Telegram Web" note stays for
   a few seconds in case the app is not installed. Phone: /tg in a new tab (it jumps into the app) and that leftover tab closes
   by itself – when the job is done (sign-in / connect: done()) or after a few seconds. Every /tg link on the site goes through it. */
if(!window.PH_TGOPEN){(function(){
  var BOT='phsarasia_bot';try{BOT=localStorage.getItem('phTgBot')||BOT;}catch(e){}
  try{fetch('https://uuzevmbfcxtvjuguiygy.supabase.co/rest/v1/rpc/phsar_tg_info',{method:'POST',headers:{apikey:'sb_publishable__Q20CYCQEZ3YzjiEeqpxkQ_W4dW-i34','Content-Type':'application/json'},body:'{}'})
    .then(function(r){return r.json()}).then(function(d){if(d&&d.bot){BOT=d.bot;try{localStorage.setItem('phTgBot',d.bot)}catch(e){}}}).catch(function(){});}catch(e){}
  var desk=!/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform));
  function note(u){var n=document.createElement('div');n.setAttribute('role','status');
    n.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#fff;color:#111;border-radius:14px;box-shadow:0 10px 30px rgba(15,23,42,.18);padding:10px 14px;font:500 13.5px/1.35 inherit;display:flex;gap:10px;align-items:center;max-width:calc(100% - 24px)';
    n.innerHTML='<span>Opening Telegram… Not opening?</span><a href="'+u+'" target="_blank" rel="noopener" style="color:#229ED9;font-weight:600;white-space:nowrap">Open Telegram Web</a><button type="button" aria-label="Close" style="border:0;background:none;font-size:18px;line-height:1;cursor:pointer;color:#888">×</button>';
    document.body.appendChild(n);function rm(){if(n.parentNode)n.parentNode.removeChild(n);}n.querySelector('button').onclick=rm;n.querySelector('a').addEventListener('click',function(){setTimeout(rm,300)});setTimeout(rm,15000);return rm;}
  window.PH_TGOPEN=function(start,waitDone){
    start=String(start||'').replace(/[^A-Za-z0-9_-]/g,'');var u='/tg?start='+start;
    if(desk){var rm=note('https://t.me/'+BOT+(start?'?start='+start:''));
      location.href='tg://resolve?domain='+BOT+(start?'&start='+start:'');
      return {done:rm};}
    var w=null;try{w=window.open(u,'_blank');}catch(e){}
    if(!w){location.href=u;return {done:function(){}};}
    function shut(){try{if(!w.closed)w.close();}catch(e){}try{window.focus();}catch(e){}}
    setTimeout(shut,waitDone?10*60000:7000);
    return {done:shut};};
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="/tg?start="]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();window.PH_TGOPEN(a.getAttribute('href').split('start=')[1]||'');},true);
})();}
(function(){
var DB=window.PH_DB,URL=DB.url,KEY=DB.key,LS='phAuth',sess=null,listeners=[];
function H(tok){var h={'apikey':KEY,'Content-Type':'application/json'};if(tok)h.Authorization='Bearer '+tok;return h;}
/* phMember stays after signing out: this browser belongs to someone who has an account (welcome pop-up is for new people only, owner 2026-12-27) */
function save(s){sess=s;try{if(s)localStorage.setItem('phMember','1');}catch(e){}try{s?localStorage.setItem(LS,JSON.stringify(s)):localStorage.removeItem(LS)}catch(e){}DB.setSession(s&&s.access_token);listeners.forEach(function(f){try{f(s)}catch(e){}});}
function load(){try{return JSON.parse(localStorage.getItem(LS)||'null')}catch(e){return null}}
function api(path,opt){return fetch(URL+'/auth/v1/'+path,opt).then(function(r){return r.text().then(function(t){var d=t?JSON.parse(t):{};if(!r.ok)throw d;return d;});});}
function fromTokens(d){return {access_token:d.access_token,refresh_token:d.refresh_token,expires_at:d.expires_at?+d.expires_at:Math.floor(Date.now()/1000)+(+d.expires_in||3600),user:d.user||null};}
function refresh(s){return api('token?grant_type=refresh_token',{method:'POST',headers:H(),body:JSON.stringify({refresh_token:s.refresh_token})})
  .then(function(d){var n=fromTokens(d);save(n);return n;}).catch(function(){save(null);return null;});}
function getUser(s){return api('user',{headers:H(s.access_token)}).then(function(u){s.user=u;save(s);return s;});}
/* returning from the email link / Google: #access_token=…&refresh_token=…  or  #error_description=… */
var hashErr=null;
function readHash(){var h=location.hash.replace(/^#/,'');if(!/access_token=|error/.test(h))return null;
  var p=new URLSearchParams(h);history.replaceState(null,'',location.pathname+location.search);
  if(p.get('error')){hashErr=(p.get('error_description')||p.get('error')).replace(/\+/g,' ');return null;}
  return fromTokens({access_token:p.get('access_token'),refresh_token:p.get('refresh_token'),expires_in:p.get('expires_in'),expires_at:p.get('expires_at')});}
/* a brand-new account from Google can't carry signup_site, so mark it here right after the first sign-in – the owner's
   Telegram bot then reports it as a phsar.asia sign-up (owner 2026-12-22) */
function markSite(s){try{var u=s&&s.user;if(!u||(u.user_metadata&&u.user_metadata.signup_site))return s;
  if(Date.now()-new Date(u.created_at).getTime()>15*60*1000)return s;
  api('user',{method:'PUT',headers:H(s.access_token),body:JSON.stringify({data:{signup_site:'phsar'}})}).then(function(nu){s.user=nu;save(s);}).catch(function(){});}catch(e){}return s;}
function init(){var fresh=readHash(),s=fresh||load();if(!s||!s.refresh_token){save(null);return Promise.resolve(null);}
  sess=s;DB.setSession(s.access_token);
  var p=(s.expires_at||0)-60<Date.now()/1000?refresh(s):Promise.resolve(s);
  return p.then(function(x){return x?getUser(x).catch(function(){return refresh(x).then(function(y){return y&&getUser(y)})}):null;})
    .then(function(x){return fresh&&x?markSite(x):x;}).catch(function(){save(null);return null;});}
/* 2026-12-21 ("ne kelljen frissíteni a böngészőt"): signed in or out in another tab (e.g. one Telegram opened) → this tab follows
   by itself, no refresh needed */
window.addEventListener('storage',function(e){if(e.key!==LS)return;var n=load(),was=!!(sess&&sess.refresh_token),now=!!(n&&n.refresh_token);
  if(was!==now||(n&&sess&&n.access_token!==sess.access_token&&!now)){location.reload();return;}if(now){sess=n;DB.setSession(n.access_token);}});
/* keep the token fresh while the page is open */
setInterval(function(){if(sess&&(sess.expires_at||0)-120<Date.now()/1000)refresh(sess);},60000);
function back(){return location.origin+location.pathname+location.search;}
/* Google straight from phsar.asia (owner 2026-12-23: the Google window must not say "…supabase.co" but PHSAR.ASIA): Google
   comes back to phsar.asia/auth/google/ with an ID token, Supabase Auth turns it into the normal session (grant_type=id_token).
   Google then shows "to continue to phsar.asia". The Supabase redirect stays only as a fallback (old browser / missing crypto). */
var GID='57742150292-hr6h6jpfa8u65008279fqt8jqpfj51v2.apps.googleusercontent.com';
function google(){var r=new Uint8Array(24);crypto.getRandomValues(r);var raw=Array.from(r,function(b){return('0'+b.toString(16)).slice(-2)}).join('');
  var st=raw.slice(0,16);
  return crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)).then(function(h){
    var hn=Array.from(new Uint8Array(h),function(b){return('0'+b.toString(16)).slice(-2)}).join('');
    try{sessionStorage.setItem('phGoogle',JSON.stringify({nonce:raw,state:st,back:back()}));localStorage.setItem('phGoogle',JSON.stringify({nonce:raw,state:st,back:back(),t:Date.now()}));}catch(e){}
    location.href='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:GID,redirect_uri:location.origin.replace('://www.','://')+'/auth/google/',
      response_type:'id_token',scope:'openid email profile',nonce:hn,state:st,prompt:'select_account'}).toString();});}
window.PH_AUTH={
  init:init,
  error:function(){return hashErr},
  session:function(){return sess},
  user:function(){return sess&&sess.user},
  onChange:function(f){listeners.push(f)},
  providers:function(){return api('settings',{headers:H()}).then(function(d){return d.external||{}}).catch(function(){return {email:true}});},
  emailLink:function(email){return api('otp?redirect_to='+encodeURIComponent(back()),{method:'POST',headers:H(),
    body:JSON.stringify({email:email,create_user:true,data:{signup_site:'phsar'}})});},
  oauth:function(provider){if(provider==='google'&&GID&&window.crypto&&crypto.subtle)return google();location.href=URL+'/auth/v1/authorize?provider='+encodeURIComponent(provider)+'&redirect_to='+encodeURIComponent(back());},
  update:function(data){return api('user',{method:'PUT',headers:H(sess.access_token),body:JSON.stringify({data:data})}).then(function(u){sess.user=u;save(sess);return u;});},
  /* Continue with Telegram. Call it straight from the click (it opens the Telegram tab). Resolves with the session. */
  telegram:function(){
    var abc='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',code='',r=new Uint32Array(28);crypto.getRandomValues(r);
    for(var i=0;i<28;i++)code+=abc[r[i]%abc.length];
    var tw=window.PH_TGOPEN('login_'+code,true);
    DB.rpc('phsar_tg_login_code',{p_code:code}).catch(function(){});
    var FN=URL+'/functions/v1/phsar-telegram?a=login',t0=Date.now();
    return new Promise(function(ok,bad){
      var busy=false,stop=false;
      function poll(){if(stop||busy)return;if(Date.now()-t0>14*60000){stop=true;return bad({message:'The Telegram sign-in timed out – please try again.'});}
        busy=true;fetch(FN,{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY},body:JSON.stringify({code:code})}).then(function(r){return r.json()})
        .then(function(d){busy=false;if(!d||!d.token_hash){if(d&&d.ok===false&&d.error!=='invalid')return;return;}stop=true;
          return api('verify',{method:'POST',headers:H(),body:JSON.stringify({type:'magiclink',token_hash:d.token_hash})})
            .then(function(t){tw.done();var s=fromTokens(t);save(s);return getUser(s);}).then(ok,bad);})
        .catch(function(){busy=false;});}
      var iv=setInterval(function(){if(stop)return clearInterval(iv);poll();},2000);
      document.addEventListener('visibilitychange',function(){if(!document.hidden)poll();});
    });
  },
  signOut:function(){var t=sess&&sess.access_token;save(null);return t?api('logout',{method:'POST',headers:H(t)}).catch(function(){}):Promise.resolve();}
};
})();
