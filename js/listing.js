/* PHSAR.ASIA – a listing's own page (api/listing.js; owner, 2026-12-23, card look 2026-12-25): photo change, share
   buttons, Save, reviews (read + write, like the popup) and the view count. Everything readable is already in the HTML.
   Loaded before js/saves.js, which needs PH_LISTINGS to know this is a real listing (so ♥ also goes to the account). */
(function(){
var ls=document.getElementById('ls');if(!ls)return;
var id=ls.dataset.id,img=document.getElementById('lsImg'),bl=document.getElementById('lsBlur'),th=[].slice.call(ls.querySelectorAll('.ls-th a')),i=0;
window.PH_LISTINGS=[{id:id,live:true}];
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function url(){return document.querySelector('link[rel=canonical]').href}
var tst=ls.querySelector('.pop-toast'),tt;
function toast(m){if(!tst)return;tst.textContent=m;tst.classList.add('show');tst.style.opacity=1;tst.style.transform='translate(-50%,0)';clearTimeout(tt);
  tt=setTimeout(function(){tst.style.opacity=0;tst.style.transform='translate(-50%,10px)'},2200)}
function go(n){if(!th.length)return;i=(n+th.length)%th.length;img.src=th[i].href;img.alt=th[i].dataset.alt||'';if(bl)bl.style.backgroundImage='url("'+th[i].href+'")';
  img.classList.remove('fade');void img.offsetWidth;img.classList.add('fade');
  th.forEach(function(a,k){if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});}
var box=ls.querySelector('.lsc-gal')||ls.querySelector('.ls-ph'),x0=null;
box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
box.addEventListener('touchend',function(e){if(x0==null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>40)go(i+(d<0?1:-1))});
var sv=ls.querySelector('[data-a=save]');
function paint(){if(window.PH_SAVES&&sv)sv.setAttribute('aria-pressed',PH_SAVES.has(id))}
addEventListener('ph-saves',paint);addEventListener('load',paint);
function jump(el){if(!el)return;if(matchMedia('(min-width:901px)').matches){var sc=ls.querySelector('.lsc-scroll');sc.scrollTo({top:el.offsetTop-sc.offsetTop-20,behavior:'smooth'});}
  else el.scrollIntoView({behavior:'smooth',block:'center'});}
function copy(){var u=url();if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){toast('Link copied')},function(){prompt('',u)});else prompt('',u);}
function share(w){var u=encodeURIComponent(url()),t=encodeURIComponent(document.querySelector('h1').textContent);
  var to={stg:'https://t.me/share/url?url='+u+'&text='+t,sfb:'https://www.facebook.com/sharer/sharer.php?u='+u,swa:'https://wa.me/?text='+t+'%20'+u}[w];
  window.open(to,'_blank','noopener');}
ls.addEventListener('click',function(e){
  var t=e.target.closest('.ls-th a');if(t&&!e.ctrlKey&&!e.metaKey){e.preventDefault();go(+t.dataset.i);return;}
  var n=e.target.closest('[data-ls]');if(n){go(i+ +n.dataset.ls);return;}
  var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;
  if(a==='contact'){e.preventDefault();var sel=document.getElementById('lsSel');jump(sel);sel.classList.remove('lsc-hi');void sel.offsetWidth;sel.classList.add('lsc-hi');}
  else if(a==='rev')jump(document.getElementById('lsRev'));
  else if(a==='save'){if(window.PH_SAVES)PH_SAVES.toggle(id).then(function(){paint();toast(PH_SAVES.has(id)?'Saved':'Removed from saved')});}
  else if(a==='share'){if(navigator.share)navigator.share({title:document.title,url:url()}).catch(function(){});else copy();}
  else if(a==='copy')copy();
  else if(a==='stg'||a==='sfb'||a==='swa')share(a);
  else if(a==='wrev')wOpen();
});

/* reviews – same data and rules as the popup (phsar_seller_reviews / phsar_add_review) */
var rv=ls.querySelector('.pop-rlive'),seller=rv&&rv.dataset.seller;
function stars(v,sz){var h='';for(var k=1;k<=5;k++){var f=Math.max(0,Math.min(1,v-k+1));h+='<i style="--f:'+Math.round(f*100)+'%"></i>'}return '<span class="pop-st'+(sz?' '+sz:'')+'" role="img" aria-label="'+v.toFixed(1)+' out of 5 stars">'+h+'</span>'}
function ago(iso){var d=(Date.now()-new Date(iso))/864e5;if(!(d>=0))return '';if(d<1)return 'today';if(d<2)return 'yesterday';if(d<14)return Math.floor(d)+' days ago';
  if(d<60)return Math.floor(d/7)+' weeks ago';if(d<730)return Math.floor(d/30)+' months ago';return Math.floor(d/365)+' years ago'}
function loadRev(){if(!rv)return;if(!window.PH_DB||!seller){rv.innerHTML='<p class="pop-norev">No reviews yet.</p>';return;}
  PH_DB.rpc('phsar_seller_reviews',{p_seller:seller,p_limit:20}).then(function(rows){rows=Array.isArray(rows)?rows:[];
    var n=rows.length,sum=0,c=[0,0,0,0,0],mine=false;rows.forEach(function(r){sum+=r.rating;c[r.rating-1]++;if(r.mine)mine=true;});
    var btn='<button type="button" class="pop-wbtn" data-a="wrev">'+(mine?'Edit your review':'Write a review')+'</button>';
    if(!n){rv.innerHTML='<p class="pop-norev">No reviews yet. Bought from this seller or met them? Be the first to rate them.</p>'+btn;return;}
    var avg=Math.round(sum/n*10)/10,ra=ls.querySelector('.lsRavg'),rn=ls.querySelector('.lsRn');
    if(ra)ra.textContent=avg.toFixed(1)+'★';if(rn)rn.textContent=n+(n===1?' review':' reviews');
    rv.innerHTML='<div class="pop-rev"><div class="pop-ravg"><b>'+avg.toFixed(1)+'</b>'+stars(avg)+'<small>'+n+(n===1?' review':' reviews')+'</small></div><div class="pop-rbars">'+
      [5,4,3,2,1].map(function(st){return '<div class="pop-rb"><span>'+st+'★</span><i><b style="width:'+Math.round(c[st-1]/n*100)+'%"></b></i><em>'+c[st-1]+'</em></div>'}).join('')+'</div></div>'+
      rows.slice(0,10).map(function(r){var a=r.author||'Buyer';return '<div class="pop-rc"><div class="pop-rch"><span class="pop-rav">'+esc(a.charAt(0).toUpperCase())+'</span><b>'+esc(a)+'</b>'+stars(r.rating,'sm')+'<small>'+esc(ago(r.created_at))+'</small></div>'+(r.body?'<p>'+esc(r.body)+'</p>':'')+'</div>'}).join('')+btn;
  }).catch(function(){rv.innerHTML='<p class="pop-norev">No reviews yet.</p>';});}
var w=document.querySelector('.lsc-wrv'),wv=0;
function wst(){if(!w)return;w.querySelectorAll('.pop-wstars button').forEach(function(b){b.classList.toggle('on',+b.dataset.v<=wv)})}
function wOpen(){var A=window.PH_AUTH;if(!A||!A.session()){toast('Please sign in to write a review – opening sign-in…');setTimeout(function(){location.href='/account'},1400);return;}
  wv=0;w.querySelector('textarea').value='';wst();w.hidden=false;requestAnimationFrame(function(){w.classList.add('open')});}
function wClose(){w.classList.remove('open');setTimeout(function(){w.hidden=true},160)}
if(w)w.addEventListener('click',function(e){
  if(e.target===w){wClose();return;}
  var s=e.target.closest('.pop-wstars button');if(s){wv=+s.dataset.v;wst();return;}
  var b=e.target.closest('[data-w]');if(!b)return;
  if(b.dataset.w==='x'){wClose();return;}
  if(!wv){toast('Choose 1–5 stars');return;}
  b.disabled=true;PH_DB.rpc('phsar_add_review',{p_seller:seller,p_rating:wv,p_body:w.querySelector('textarea').value}).then(function(){b.disabled=false;wClose();toast('Thank you – your review is saved');loadRev();},
    function(){b.disabled=false;toast('Could not save the review – please try again');});
});
addEventListener('keydown',function(e){if(e.key==='Escape'&&w&&!w.hidden)wClose()});
if(document.readyState==='complete')loadRev();else addEventListener('load',loadRev);

if(window.PH_DB&&!/bot|crawl|spider/i.test(navigator.userAgent))PH_DB.rpc('phsar_listing',{p_code:id}).catch(function(){});   /* counts one view, like the popup */
})();
