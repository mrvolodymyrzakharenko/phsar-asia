/* TELEGRAM + PHONE CARDS (owner, 2026-12-19: "beillesztett kép alapján működjön az alsó és felső – egészítsd ki a whatsappal";
   "TELEPHONE menü, gomb"; Telegram username: @websupportasia, WhatsApp stays on the phone number).
   - Telegram button in the header (.rb-tg) and in the bottom menu (.bnav-tg): yourhome-style card – "✕ Close" strip, title,
     choices: channel · post from Telegram · message support on Telegram · WhatsApp. Header one drops under the header, bottom one
     sits above the bottom menu.
   - Phone button in the header (.rb[aria-label=Contact]): the same card with Call · WhatsApp · Telegram · Email. */
/* PH_TGOPEN (owner 2026-12-21: "megnyitva marad a page ahol start bot van" – "számítógépen is?"): opens our bot for /tg?start=….
   Computer: straight into the Telegram app (tg://), no extra tab at all; a small "Not opening? Open Telegram Web" note stays for
   a few seconds in case the app is not installed. Phone: /tg in a new tab (it jumps into the app) and that leftover tab closes
   by itself – when the job is done (sign-in / connect: done()) or after a few seconds. Every /tg link on the site goes through it. */
if(!window.PH_TGOPEN){(function(){
  var BOT='phsarasia_bot';try{BOT=localStorage.getItem('phTgBot')||BOT;}catch(e){}
  try{fetch('https://osocxhmniltiekgavslq.supabase.co/rest/v1/rpc/phsar_tg_info',{method:'POST',headers:{apikey:'sb_publishable_hbf8GHO4SuFMTD0agChDbg_U9ObE3hz','Content-Type':'application/json'},body:'{}'})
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
  var PHONE='+855963068590',PHONE_TXT='+855 96 306 8590',TG_USER='websupportasia',WA='https://wa.me/855963068590';
  var I={
    tg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 4.1 3.1 10.9c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 1.7 5.3c.2.6.1.8.7.8.5 0 .7-.2.9-.5l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.3c.3-1.2-.5-1.8-1.4-1.5z"/></svg>',
    wa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2A9.7 9.7 0 0 0 3.7 16.9L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z"/></svg>',
    ph:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    ch:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10v4h4l5 4V6L7 10z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>',
    plus:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    msg:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    mail:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
    x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };
  var MENUS={
    tg:{title:'PHSAR.ASIA on Telegram',ic:'tg',items:[
      ['ch','Join our channel','Every new listing','https://t.me/phsar_asia',1],
      ['plus','Post from Telegram','Free · in our bot','/tg?start=post',1],
      ['msg','Message us','@'+TG_USER,'https://t.me/'+TG_USER,1],
      ['wa','Chat on WhatsApp',PHONE_TXT,WA,1,'wa']]},
    ph:{title:'Contact PHSAR.ASIA',ic:'ph',items:[
      ['wa','WhatsApp',PHONE_TXT,WA,1,'wa'],
      ['tg','Telegram','@'+TG_USER,'https://t.me/'+TG_USER,1],
      ['mail','Email','info@phsar.asia','mailto:info@phsar.asia',0,'ph']]}
  };
  var st=document.createElement('style');
  st.textContent='.tgch-oi.oi-wa{background:#E7F8EE;color:#25D366}.tgch-oi.oi-ph{background:#FDECEF;color:var(--red,#E00025)}'+
    '.tgch-oi.oi-tg svg{fill:#229ED9}.tgch-ic.ic-ph{background:var(--red,#E00025)}.tgch-ic.ic-ph svg{fill:none;stroke:#fff}'+
    '.tgch-o:hover .oi-wa{background:#d6f4e2}'+
    /* 2026-12-19 14:05 sized like the YourHome card; 2026-12-20 08:36 (owner: "nagyon csúnya hatalmas! Csináld kisebbre 20%,
       vedd ki a contact szöveget, Telegram gombnál ugyanez"): everything 20% smaller and no title row on either card */
    'body .tgch.tgch-opts{width:min(212px,calc(100% - 24px));min-width:0;max-width:none;padding:0 0 11px;gap:6px;border-radius:13px}'+
    'body .tgch.tgch-opts .tgch-close{padding:9px 11px!important;font-size:13px;gap:6px;margin-bottom:5px}'+
    'body .tgch.tgch-opts .tgch-close svg{width:13px;height:13px}'+
    'body .tgch.tgch-opts .tgch-h{display:none}'+
    'body .tgch.tgch-opts .tgch-o{margin:0 8px;padding:6px 8px 6px 7px;gap:8px;min-height:45px;box-sizing:border-box;border-radius:10px;border-color:#F6E3E7}'+
    'body .tgch.tgch-opts .tgch-oi{width:26px;height:26px}body .tgch.tgch-opts .tgch-oi svg{width:13px;height:13px}'+
    'body .tgch.tgch-opts .tgch-o>span:last-child{flex:1;text-align:center;padding-right:0}'+
    'body .tgch.tgch-opts .tgch-o b{font-size:13px;font-weight:600;letter-spacing:-.01em}'+
    'body .tgch.tgch-opts .tgch-o small{font-size:11.5px;letter-spacing:0}';
  document.head.appendChild(st);

  var card=null,trig=null;
  function close(){if(!card)return;var c=card;card=null;c.classList.remove('on');setTimeout(function(){c.remove()},250);
    if(trig){trig.setAttribute('aria-expanded','false');trig=null}}
  function open(kind,btn,top){
    var same=card&&trig===btn;close();if(same)return;
    var m=MENUS[kind],h='<button type="button" class="tgch-x tgch-close">'+I.x+'<span>Close</span></button>'+
      '<div class="tgch-h"><span class="tgch-ic'+(kind==='ph'?' ic-ph':'')+'">'+I[m.ic]+'</span><b>'+m.title+'</b></div>';
    m.items.forEach(function(o){
      h+='<a class="tgch-o" href="'+o[3]+'"'+(o[4]?' target="_blank" rel="noopener"':'')+'><span class="tgch-oi'+(o[5]?' oi-'+o[5]:(o[0]==='tg'?' oi-tg':''))+'">'+I[o[0]]+
         '</span><span><b>'+o[1]+'</b><small>'+o[2]+'</small></span></a>';
    });
    card=document.createElement('div');card.className='tgch tgch-opts'+(top?' at-top':'');
    card.setAttribute('role','dialog');card.setAttribute('aria-label',m.title);card.innerHTML=h;
    document.body.appendChild(card);trig=btn;btn.setAttribute('aria-expanded','true');
    card.querySelector('.tgch-close').addEventListener('click',close);
    card.addEventListener('click',function(e){if(e.target.closest('.tgch-o'))setTimeout(close,50)});
    requestAnimationFrame(function(){requestAnimationFrame(function(){card&&card.classList.add('on')})});
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('.hdr .rb-tg,.bnav .bnav-tg,.hdr a.rb[aria-label="Contact"]');
    if(b){e.preventDefault();e.stopPropagation();
      open(b.matches('[aria-label="Contact"]')?'ph':'tg',b,!!b.closest('.hdr'));return}
    if(card&&!e.target.closest('.tgch'))close();
  },true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
})();
