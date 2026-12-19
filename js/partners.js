/* PHSAR.ASIA – Partnership page (/partners). Owner, 2026-12-19.
   The partner cards' buttons pick the type in the form and scroll to it; the form is saved through
   Supabase public.phsar_partner_apply (supabase/migrations/20261219140000_phsar_partners.sql). */
(function(){
var f=document.getElementById('ptF'),kind=document.getElementById('ptKind'),msg=document.getElementById('ptMsg'),
    btn=document.getElementById('ptSubmit'),done=document.getElementById('ptDone');
if(!f)return;
function go(){var t=document.getElementById('ptForm');var y=t.getBoundingClientRect().top+scrollY-80;scrollTo({top:y,behavior:'smooth'});}
document.addEventListener('click',function(e){var b=e.target.closest('.pt-pick');if(!b)return;
  kind.value=b.dataset.kind;kind.dispatchEvent(new Event('change',{bubbles:true}));go();
  setTimeout(function(){var n=f.querySelector('[name=name]');if(n)n.focus({preventScroll:true});},450);});
var k=new URLSearchParams(location.search).get('type');
if(k&&[].some.call(kind.options,function(o){return o.value===k}))kind.value=k;
f.addEventListener('input',function(e){var l=e.target.closest('.pt-f');if(l)l.classList.remove('bad');msg.textContent='';});
f.addEventListener('submit',function(e){e.preventDefault();
  var v=function(n){var el=f.elements[n];return el?el.value.trim():'';},bad=[];
  if(v('name').length<2)bad.push('name');if(v('contact').length<3)bad.push('contact');
  var em=v('email');if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))bad.push('email');
  bad.forEach(function(n){f.elements[n].closest('.pt-f').classList.add('bad')});
  if(bad.length){msg.textContent=bad.indexOf('email')>-1&&bad.length===1?'Please check the email address.':'Please fill in your name and a Telegram or phone contact.';f.elements[bad[0]].focus();return;}
  btn.disabled=true;btn.textContent='Sending…';msg.textContent='';
  window.PH_DB.rpc('phsar_partner_apply',{p_kind:kind.value,p_name:v('name'),p_contact:v('contact'),p_company:v('company')||null,
    p_email:em||null,p_city:v('city')||null,p_website:v('website')||null,p_message:v('message')||null})
  .then(function(r){if(!r||!r.ok)throw r;f.hidden=true;done.hidden=false;go();})
  .catch(function(r){msg.textContent=r&&r.error==='too_many'?'You have already sent several applications today – we will contact you soon.':'Sending failed. Please try again or write to us on Telegram.';})
  .then(function(){btn.disabled=false;btn.textContent='Send application';});});
document.getElementById('ptAgain').addEventListener('click',function(){f.reset();done.hidden=true;f.hidden=false;go();});
})();
