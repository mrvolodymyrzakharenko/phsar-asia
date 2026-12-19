/* PHSAR.ASIA – Support page (/support). Owner, 2026-12-19.
   Help search + topic tiles filter the FAQ; "Write to us" buttons and ?topic= preselect the form topic.
   The form is saved through Supabase public.phsar_support_send (supabase/migrations/20261219160000_phsar_support.sql). */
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

/* ---------- form ---------- */
var f=document.getElementById('suF'),topic=document.getElementById('suTopic'),msg=document.getElementById('suMsg'),
    btn=document.getElementById('suSubmit'),done=document.getElementById('suDone');
function go(){var t=document.getElementById('suForm');scrollTo({top:t.getBoundingClientRect().top+scrollY-80,behavior:'smooth'});}
function pick(v){if([].some.call(topic.options,function(o){return o.value===v})){topic.value=v;topic.dispatchEvent(new Event('change',{bubbles:true}));}}
document.addEventListener('click',function(e){var b=e.target.closest('[data-write]');if(!b)return;e.preventDefault();
  pick(b.dataset.write||cur||'other');go();
  setTimeout(function(){var n=f.querySelector('[name=name]');if(n)n.focus({preventScroll:true});},450);});
var p=new URLSearchParams(location.search),pt=p.get('topic'),pl=p.get('listing');
if(pt)pick(pt);if(pl)f.elements.listing.value=pl.slice(0,300);
if(pt||pl||location.hash==='#suForm')setTimeout(go,300);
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
    p_email:em||null,p_listing:v('listing')||null})
  .then(function(r){if(!r||!r.ok)throw r;f.hidden=true;done.hidden=false;go();})
  .catch(function(r){msg.textContent=r&&r.error==='too_many'?'You have already sent several messages today – we will answer you soon.':'Sending failed. Please try again or write to us on Telegram.';})
  .then(function(){btn.disabled=false;btn.textContent='Send message';});});
document.getElementById('suAgain').addEventListener('click',function(){f.reset();done.hidden=true;f.hidden=false;go();});
})();
