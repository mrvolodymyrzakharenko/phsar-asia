/* PHSAR.ASIA – welcome pop-up on the portal homepage (owner, 2026-12-23):
   when the page loads, everything behind dims and blurs and a box says: ads are free, register + post an ad → $10 credit
   for boosting (first 50 accounts, not exchangeable for cash). Khmer big, English small. Closes with ×, a tap outside or Esc.
   Appears 2.5 s after the page has loaded (owner, 2026-12-23: "ne azonnal"). Once per browser session, only to people without an account (owner 2026-12-27);
   the $10 part disappears by itself when all 50 credits are taken. */
(function(d){
  /* phsar.asia/?popup=1 always shows it (owner preview / test) */
  var force=/[?&]popup=1\b/.test(location.search);
  /* signed in now, or signed in here before (js/auth.js sets phMember) = has an account */
  function member(){try{return !!(localStorage.getItem('phAuth')||localStorage.getItem('phMember'))}catch(e){return false}}
  if(!force&&member())return;
  try{if(!force&&sessionStorage.getItem('phWelcome'))return;}catch(e){}
  var css='.phw{position:fixed;inset:0;z-index:9500;display:grid;place-items:center;padding:6%;background:rgba(15,23,42,.38);'+
    '-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);animation:phwIn .45s ease-out both}'+
    '.phw.out{animation:phwOut .25s ease-in both}'+
    '.phw-c{position:relative;width:min(100%,430px);background:#fff;border-radius:24px;padding:30px 24px 22px;text-align:center;'+
    'box-shadow:0 30px 70px rgba(15,36,112,.35);animation:phwPop .5s .05s cubic-bezier(.2,1.4,.4,1) both}'+
    '.phw-x{position:absolute;top:12px;right:12px;width:38px;height:38px;border:0;border-radius:50%;background:#eef2fa;color:#0f2470;padding:0;display:grid;place-items:center;cursor:pointer;box-shadow:0 4px 12px rgba(15,36,112,.28)}'+
    '.phw-x svg{display:block;width:16px;height:16px;pointer-events:none}'+
    '.phw-x:hover{background:#e2e8f5}'+
    '.phw-g{font-size:52px;line-height:1;margin-bottom:6px}'+
    '.phw-k1{font-family:"Noto Sans Khmer",sans-serif;font-weight:800;font-size:25px;line-height:1.45;color:#0f2470;margin:0}'+
    '.phw-e1{font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#e3201b;margin:2px 0 12px}'+
    '.phw-b{background:linear-gradient(180deg,#f2463f,#c9140f);color:#fff;border-radius:16px;padding:14px 14px 12px;margin:0 0 16px;box-shadow:0 10px 24px rgba(201,20,15,.3)}'+
    '.phw-b b{display:block;font-family:"Noto Sans Khmer",sans-serif;font-weight:700;font-size:18px;line-height:1.5}'+
    '.phw-b em{font-style:normal;color:#ffd166;font-weight:800}'+
    '.phw-b small{display:block;font-size:12.5px;font-weight:600;line-height:1.4;opacity:.95;margin-top:3px}'+
    '.phw-b small[lang=km]{font-family:"Noto Sans Khmer",sans-serif;font-size:13px}'+
    '.phw a{display:flex;align-items:center;justify-content:center;gap:6px;height:50px;border-radius:14px;font-weight:700;font-size:15px;text-decoration:none}'+
    '.phw a span[lang=km]{font-family:"Noto Sans Khmer",sans-serif}'+
    '.phw a:focus{outline:none}.phw a:focus-visible{outline:3px solid #ffd166;outline-offset:2px}'+
    '.phw-go{background:#1b3a9e;color:#fff;box-shadow:0 8px 20px rgba(27,58,158,.3)}'+
    '.phw-post{margin-top:10px;background:#fff;color:#0f2470;box-shadow:0 4px 14px rgba(15,36,112,.14)}'+
    '@keyframes phwIn{from{opacity:0}}@keyframes phwOut{to{opacity:0}}'+
    '@keyframes phwPop{from{opacity:0;transform:translateY(18px) scale(.94)}}'+
    '@media (prefers-reduced-motion:reduce){.phw,.phw-c{animation:none}}';
  var left=null;
  try{var DB=window.PH_DB;fetch(DB.url+'/rest/v1/rpc/phsar_boost_gifts_left',{method:'POST',headers:{apikey:DB.key,'Content-Type':'application/json'},body:'{}'})
    .then(function(r){return r.ok?r.json():null}).then(function(n){left=n}).catch(function(){});}catch(e){}
  function show(){
    if(!force&&member())return;
    var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
    var ov=d.createElement('div');ov.className='phw';ov.setAttribute('data-notr','');
    ov.innerHTML='<div class="phw-c" role="dialog" aria-modal="true" aria-label="Free ads + $10 credit">'+
      '<button type="button" class="phw-x" aria-label="Close"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>'+
      '<div class="phw-g" aria-hidden="true">🎁</div>'+
      '<p class="phw-k1" lang="km">ផ្សាយលក់ឥតគិតថ្លៃ ១០០%</p>'+
      '<p class="phw-e1">Post your ads 100% free</p>'+
      '<div class="phw-b"><b lang="km">ចុះឈ្មោះ + ប្រកាសលក់ ទទួលបានក្រេឌីត <em>$10</em> សម្រាប់ Boost ការផ្សាយ</b>'+
        '<small lang="km">សម្រាប់ ៥០ គណនីដំបូង · មិនអាចប្តូរជាសាច់ប្រាក់បានទេ</small>'+
        '<small>Register + post an ad – get <em>$10</em> credit for boosting your ads (first 50 accounts). Not exchangeable for cash.</small></div>'+
      '<a class="phw-go" href="/account"><span lang="km">ចុះឈ្មោះ ឥតគិតថ្លៃ</span> · Sign up free</a>'+
      '<a class="phw-post" href="/post">+ <span lang="km">ដាក់លក់</span> · Post an ad</a></div>';
    if(left===0){ov.querySelector('.phw-b').remove();ov.querySelector('.phw-c').setAttribute('aria-label','Free ads');}
    function close(){try{sessionStorage.setItem('phWelcome','1')}catch(e){}ov.classList.add('out');setTimeout(function(){ov.remove()},260);d.removeEventListener('keydown',esc);}
    function esc(e){if(e.key==='Escape')close();}
    ov.addEventListener('click',function(e){if(e.target===ov||e.target.closest('.phw-x'))close();else if(e.target.closest('a')){try{sessionStorage.setItem('phWelcome','1')}catch(x){}}});
    d.addEventListener('keydown',esc);
    d.body.appendChild(ov);ov.querySelector('.phw-go').focus({preventScroll:true});
  }
  /* 2.5 s after the page is shown (not after every photo has loaded – slow phones would wait much longer) */
  if(d.readyState!=='loading')setTimeout(show,2500);else d.addEventListener('DOMContentLoaded',function(){setTimeout(show,2500)});
})(document);
