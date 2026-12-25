/* PHSAR.ASIA – Support page (/support). Owner, 2026-12-19.
   Help search + topic tiles filter the FAQ; "Write to us" buttons and ?topic= preselect the form topic.
   The form is saved through Supabase public.phsar_support_send (supabase/migrations/20261225064500_phsar_support_chat.sql).
   Owner, 2026-12-25: after sending, the customer's own chat opens here (private link /support?chat=<token>, kept on this device). */
(function(){
var q=document.getElementById('suQ'),qs=[].slice.call(document.querySelectorAll('#suQs details')),
    tiles=[].slice.call(document.querySelectorAll('.su-topic')),bar=document.getElementById('suBar'),
    barT=document.getElementById('suBarT'),none=document.getElementById('suNone'),cur='';
var names={};tiles.forEach(function(t){names[t.dataset.t]=t.querySelector('b').textContent});
function norm(s){return (s||'').toLowerCase().replace(/\s+/g,' ').trim()}
function apply(){var s=norm(q.value),n=0;
  qs.forEach(function(d){var ok=(!cur||d.dataset.t===cur)&&(!s||norm(d.textContent).indexOf(s)>-1);d.hidden=!ok;if(ok)n++;if(ok&&s)d.open=true;});
  tiles.forEach(function(t){t.classList.toggle('on',t.dataset.t===cur)});
  bar.hidden=!cur&&!s;
  barT.textContent=n+(n===1?' answer':' answers')+(cur?' in '+names[cur]:'')+(s?' for “'+q.value.trim()+'”':'');
  none.hidden=n>0;}
function toFaq(){var t=document.getElementById('suFaq');scrollTo({top:t.getBoundingClientRect().top+scrollY-80,behavior:'smooth'});}
q.addEventListener('input',apply);
q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();toFaq();}});
tiles.forEach(function(t){t.addEventListener('click',function(){cur=cur===t.dataset.t?'':t.dataset.t;apply();toFaq();})});
document.getElementById('suClear').addEventListener('click',function(){cur='';q.value='';qs.forEach(function(d){d.open=false});apply();});

/* ---------- chat ---------- */
var T0=Date.now(),tok=null,chat=document.getElementById('suChat'),log=document.getElementById('suLog'),cf=document.getElementById('suCF'),cm=document.getElementById('suCM'),lastId=-1,tm=null;
function uuid(x){return /^[0-9a-f-]{36}$/i.test(x||'')?x:null}
function keep(t){tok=t;try{localStorage.setItem('phSupChat',t)}catch(e){}}
function drop(){tok=null;try{localStorage.removeItem('phSupChat')}catch(e){}clearInterval(tm);chat.hidden=true;f.hidden=false;}
function when(d){d=new Date(d);var t=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);return d.toDateString()===new Date().toDateString()?t:d.getDate()+'/'+(d.getMonth()+1)+' '+t;}
function load(){if(!tok)return Promise.resolve();return window.PH_DB.rpc('phsar_support_chat',{p_token:tok}).then(function(r){
  if(!r){drop();return;}
  var m=r.messages,l=m.length?m[m.length-1].id:0;if(l===lastId)return;lastId=l;log.textContent='';
  m.forEach(function(x){var d=document.createElement('div'),b=document.createElement('p'),s=document.createElement('small');
    d.className='su-m'+(x.sender==='admin'?'':' me');b.textContent=x.body;s.textContent=(x.sender==='admin'?'PHSAR.ASIA · ':'')+when(x.at);d.appendChild(b);d.appendChild(s);log.appendChild(d);});
  log.scrollTop=log.scrollHeight;});}
function openChat(){f.hidden=true;done.hidden=true;chat.hidden=false;lastId=-1;clearInterval(tm);
  tm=setInterval(function(){if(!document.hidden)load().catch(function(){})},15000);return load().catch(function(){});}

/* ---------- form ---------- */
var f=document.getElementById('suF'),topic=document.getElementById('suTopic'),msg=document.getElementById('suMsg'),
    btn=document.getElementById('suSubmit'),done=document.getElementById('suDone');
function go(){var t=document.getElementById('suForm');scrollTo({top:t.getBoundingClientRect().top+scrollY-80,behavior:'smooth'});}
function pick(v){if([].some.call(topic.options,function(o){return o.value===v})){topic.value=v;topic.dispatchEvent(new Event('change',{bubbles:true}));}}
document.addEventListener('click',function(e){var b=e.target.closest('[data-write]');if(!b)return;e.preventDefault();
  pick(b.dataset.write||cur||'other');go();
  setTimeout(function(){var n=f.querySelector('[name=name]');if(n)n.focus({preventScroll:true});},450);});
cf.addEventListener('submit',function(e){e.preventDefault();var v=cf.t.value.trim(),b=cf.querySelector('button');if(!v||b.disabled)return;b.disabled=true;cm.textContent='';
  window.PH_DB.rpc('phsar_support_reply',{p_token:tok,p_text:v}).then(function(r){if(!r||!r.ok)throw r;cf.t.value='';return load();})
  .catch(function(r){cm.textContent=r&&r.error==='too_many'?'You have already sent several messages today – we will answer you soon.':r&&r.error==='robot'?'Please write your message in a few words.':'Sending failed. Please try again or write to us on Telegram.';})
  .then(function(){b.disabled=false;});});
var p=new URLSearchParams(location.search),pc=uuid(p.get('chat')),pt=p.get('topic'),pl=p.get('listing');
if(pt)pick(pt);if(pl)f.elements.listing.value=pl.slice(0,300);
if(pc){keep(pc);p.delete('chat');history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:''));}
else try{tok=uuid(localStorage.getItem('phSupChat'))}catch(e){}
if(tok)openChat();
if(pc||pt||pl||location.hash==='#suForm')setTimeout(go,300);
f.addEventListener('input',function(e){var l=e.target.closest('.pt-f');if(l)l.classList.remove('bad');msg.textContent='';});
f.addEventListener('submit',function(e){e.preventDefault();
  var v=function(n){var el=f.elements[n];return el?el.value.trim():'';},bad=[];
  if(v('name').length<2)bad.push('name');if(v('contact').length<3)bad.push('contact');
  var em=v('email');if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))bad.push('email');
  if(v('message').length<5)bad.push('message');
  bad.forEach(function(n){f.elements[n].closest('.pt-f').classList.add('bad')});
  if(bad.length){msg.textContent=bad.length===1&&bad[0]==='email'?'Please check the email address.':bad.length===1&&bad[0]==='message'?'Please tell us how we can help.':'Please fill in your name, a Telegram or phone contact and your message.';f.elements[bad[0]].focus();return;}
  btn.disabled=true;btn.textContent='Sending…';msg.textContent='';
  window.PH_DB.rpc('phsar_support_send',{p_topic:topic.value,p_name:v('name'),p_contact:v('contact'),p_message:v('message'),
    p_email:em||null,p_listing:v('listing')||null,p_token:tok,p_trap:v('ph_ref2'),p_ms:Date.now()-T0})
  .then(function(r){if(!r||!r.ok)throw r;f.elements.message.value='';if(r.token){keep(r.token);openChat();}else{f.hidden=true;done.hidden=false;}go();})
  .catch(function(r){msg.textContent=r&&r.error==='too_many'?'You have already sent several messages today – we will answer you soon.':r&&r.error==='robot'?'Please write your message in a few words.':'Sending failed. Please try again or write to us on Telegram.';})
  .then(function(){btn.disabled=false;btn.textContent='Send message';});});
document.getElementById('suAgain').addEventListener('click',function(){f.reset();done.hidden=true;f.hidden=false;go();});
})();
