/* PHSAR.ASIA language button (owner, 2026-12-20): the header EN button opens a wide centred LANGUAGE card
   (css/lang.css) with flag tiles – the picked one pink with a red check, the others with a grey arrow.
   For now only English and Khmer. The choice is kept (localStorage "phLang") and on every page the interface
   texts below are shown in Khmer; anything not in the list (e.g. listing texts) stays English for now.
   Works on every page that has #langBtn; texts added later by scripts are translated too. */
(function(){
var LANGS=[
  {code:'en',short:'EN',name:'English',flag:'<svg viewBox="0 0 60 30" aria-hidden="true"><clipPath id="lgUk"><path d="M30 15h30v15zv15H0zH0V0zV0h30z"/></clipPath><path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30m0-30L0 30" clip-path="url(#lgUk)" stroke="#C8102E" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>'},
  {code:'km',short:'KM',name:'ខ្មែរ',flag:'<svg viewBox="0 0 60 38" aria-hidden="true"><path d="M0 0h60v38H0z" fill="#032EA1"/><path d="M0 9.5h60v19H0z" fill="#E00025"/><g fill="#fff"><path d="M19 27h22v1.6H19z"/><path d="M20.5 24.5h19V27h-19z"/><path d="M22 21h3v3.5h-3zM35 21h3v3.5h-3zM26.5 19.5h7v5h-7z"/><path d="M22.4 21l1.1-3.6 1.1 3.6zM35.4 21l1.1-3.6 1.1 3.6zM27.2 19.5l1.4-3.3h2.8l1.4 3.3z"/><path d="M28.9 16.2L30 11l1.1 5.2z"/><path d="M19.5 21.8h2.5v2.7h-2.5zM38 21.8h2.5v2.7H38z"/></g></svg>'}
];
/* English → Khmer interface texts */
var KM={
'Buy and sell everything in Cambodia':'ទិញ និងលក់គ្រប់យ៉ាងនៅកម្ពុជា',
'Language':'ភាសា','Currency':'រូបិយប័ណ្ណ','Menu':'ម៉ឺនុយ','Close menu':'បិទម៉ឺនុយ','Close':'បិទ',
'+ Post for free':'+ ដាក់លក់ឥតគិតថ្លៃ','Post for free':'ដាក់លក់ឥតគិតថ្លៃ','Post free':'ដាក់លក់','Post':'ដាក់លក់',
'Shops':'ហាង','Map View':'មើលផែនទី','Map':'ផែនទី','Listings':'ការផ្សាយ','Shops & sellers':'ហាង និងអ្នកលក់',
'Support':'ជំនួយ','Partnership':'ភាពជាដៃគូ','Account':'គណនី','Contact':'ទំនាក់ទំនង',
'Phones':'ទូរស័ព្ទ','Motorbikes':'ម៉ូតូ','Cars':'រថយន្ត','Property':'អចលនទ្រព្យ','Electronics':'អេឡិចត្រូនិក',
'Jobs':'ការងារ','Services':'សេវាកម្ម','Fashion':'ម៉ូដ','Furniture':'គ្រឿងសង្ហារិម','Food':'អាហារ','More':'ផ្សេងៗ',
'Close – Back to main page':'បិទ – ត្រឡប់ទៅទំព័រដើម','Home':'ទំព័រដើម',
'Filters':'តម្រង','Search':'ស្វែងរក','Reset':'កំណត់ឡើងវិញ','Show results':'បង្ហាញលទ្ធផល',
'New':'ថ្មី','Used':'មួយទឹក','With photos':'មានរូបភាព','Negotiable':'អាចចរចាបាន','From owner':'ពីម្ចាស់ផ្ទាល់',
'I want to':'ខ្ញុំចង់','Buy':'ទិញ','Sell':'លក់','Rent':'ជួល','City':'ទីក្រុង','District':'ស្រុក/ខណ្ឌ','Category':'ប្រភេទ',
'Budget':'ថវិកា','Any':'ទាំងអស់','All Cambodia':'ទូទាំងកម្ពុជា','Sort by':'តម្រៀបតាម','Newest':'ថ្មីបំផុត',
'Cheapest first':'ថោកបំផុតមុន','Most expensive first':'ថ្លៃបំផុតមុន','Min. price':'តម្លៃអប្បបរមា','Seller':'អ្នកលក់',
'Owner':'ម្ចាស់','Shop':'ហាង','Agent':'ភ្នាក់ងារ','Listed within':'ដាក់ក្នុងរយៈពេល','Any time':'គ្រប់ពេល',
'Last 24 hours':'២៤ ម៉ោងចុងក្រោយ','Last 7 days':'៧ ថ្ងៃចុងក្រោយ','Last 30 days':'៣០ ថ្ងៃចុងក្រោយ',
'Newest listings':'ការផ្សាយថ្មីៗ','Recommended for you':'ណែនាំសម្រាប់អ្នក','See all listings →':'មើលការផ្សាយទាំងអស់ →','What are you looking for?':'តើអ្នកកំពុងស្វែងរកអ្វី?','See all →':'មើលទាំងអស់ →','Today':'ថ្ងៃនេះ','Yesterday':'ម្សិលមិញ',
'Phnom Penh':'ភ្នំពេញ','Siem Reap':'សៀមរាប','Sihanoukville':'ក្រុងព្រះសីហនុ','Battambang':'បាត់ដំបង',
'Never miss a good deal':'កុំឲ្យខកខានការផ្តល់ជូនល្អៗ','Join us':'ចូលរួមជាមួយយើង','Follow us':'តាមដានយើង',
'Post from Telegram':'ដាក់លក់ពី Telegram','Verified provider':'អ្នកផ្តល់សេវាដែលបានផ្ទៀងផ្ទាត់','Customer ratings':'ការវាយតម្លៃរបស់អតិថិជន',
'Example offers':'ការផ្តល់ជូនគំរូ',
'Wedding & Bridal':'អាពាហ៍ពិពាហ៍','Visa & Translation':'ទិដ្ឋាការ និងបកប្រែ','Travel & Tours':'ទេសចរណ៍',
'Property Services':'សេវាអចលនទ្រព្យ','Photo & Video':'ថតរូប និងវីដេអូ','Phone & PC Repair':'ជួសជុលទូរស័ព្ទ និងកុំព្យូទ័រ',
'Pet Services':'សេវាសត្វចិញ្ចឹម','Other Services':'សេវាផ្សេងៗ','Movers & Delivery':'ដឹកជញ្ជូន និងផ្លាស់ទីលំនៅ',
'Marketing & Printing':'ទីផ្សារ និងបោះពុម្ព','Legal':'ច្បាប់','Interior Design':'រចនាផ្ទៃក្នុង','Insurance & Finance':'ធានារ៉ាប់រង និងហិរញ្ញវត្ថុ',
'IT & Web':'IT និងគេហទំព័រ','Home Repair':'ជួសជុលផ្ទះ','Health & Medical':'សុខភាព និងវេជ្ជសាស្ត្រ','Events & Catering':'ព្រឹត្តិការណ៍ និងម្ហូបអាហារ',
'Education & Training':'ការអប់រំ និងបណ្តុះបណ្តាល','Construction':'សំណង់','Cleaning & Maid':'សម្អាត និងអ្នកបម្រើ',
'Beauty & Spa':'សម្ផស្ស និងស្ប៉ា','Auto Services':'សេវារថយន្ត','Accounting & Tax':'គណនេយ្យ និងពន្ធ',
'Apartment':'អាផាតមិន','House':'ផ្ទះ','Studio':'ស្ទូឌីយោ','Room':'បន្ទប់','Land':'ដី','Villa':'វីឡា','Condo':'ខុនដូ',
'For rent':'សម្រាប់ជួល','For sale':'សម្រាប់លក់','All':'ទាំងអស់','Furnished':'មានគ្រឿងសង្ហារិម','Pool':'អាងហែលទឹក','Gym':'កន្លែងហាត់ប្រាណ',
'Save':'រក្សាទុក','Saved':'បានរក្សាទុក','Share':'ចែករំលែក','Call':'ហៅទូរស័ព្ទ','Chat':'ជជែក','Price':'តម្លៃ','Location':'ទីតាំង',
'Description':'ការពិពណ៌នា','Sign in':'ចូលគណនី','Log in':'ចូលគណនី','Log out':'ចាកចេញ','Sign out':'ចាកចេញ',
'My listings':'ការផ្សាយរបស់ខ្ញុំ','Settings':'ការកំណត់','Profile':'ប្រវត្តិរូប','Messages':'សារ',
'Apply':'ដាក់ពាក្យ','Salary':'ប្រាក់ខែ','Full-time':'ពេញម៉ោង','Part-time':'ក្រៅម៉ោង','Brand':'ម៉ាក','Model':'ម៉ូដែល','Year':'ឆ្នាំ',
'Condition':'ស្ថានភាព','Send':'ផ្ញើ','Email':'អ៊ីមែល','Phone':'ទូរស័ព្ទ','Name':'ឈ្មោះ','Message':'សារ'
};
var ATTRS=['placeholder','title'];  /* aria-labels stay English: the CSS uses them as selectors */
var cur='en';try{cur=localStorage.getItem('phLang')==='km'?'km':'en';}catch(e){}
var root=document.documentElement,busy=false,box=null,lastFocus=null;

function tr(s,to){
  var t=s.trim();if(!t)return null;
  var m=KM[t];if(!m||m===t)return null;
  return s.replace(t,m);
}
function skip(el){return !el||el.closest('script,style,noscript,.lg,code,textarea')||(el.closest('[data-notr]'));}
function walk(node,to){
  if(node.nodeType===3){if(skip(node.parentElement))return;var r=tr(node.nodeValue,to);if(r!==null)node.nodeValue=r;return;}
  if(node.nodeType!==1||skip(node))return;
  ATTRS.forEach(function(a){var v=node.getAttribute(a);if(v){var r=tr(v,to);if(r!==null)node.setAttribute(a,r);}});
  if(node.tagName==='INPUT'&&(node.type==='submit'||node.type==='button')&&node.value){var r2=tr(node.value,to);if(r2!==null)node.value=r2;}
  for(var c=node.firstChild;c;c=c.nextSibling)walk(c,to);
}
function apply(to){busy=true;walk(document.body,to);busy=false;}
var mo=new MutationObserver(function(ms){
  if(busy||cur!=='km')return;busy=true;
  ms.forEach(function(m){
    if(m.type==='characterData')walk(m.target,'km');
    else if(m.type==='attributes')walk(m.target,'km');
    else [].forEach.call(m.addedNodes,function(n){walk(n,'km');});
  });
  busy=false;
});
function setBtn(){
  var L=LANGS.filter(function(l){return l.code===cur;})[0];
  [].forEach.call(document.querySelectorAll('#langBtn'),function(b){var t=b.querySelector('.lcd')||b;t.textContent=L.short;b.setAttribute('aria-label',cur==='km'?'ភាសា':'Language');});
  var s=document.getElementById('lang');if(s)s.value=cur;
}
function set(code){
  if(code===cur){close();return;}
  var was=cur;cur=code;try{localStorage.setItem('phLang',code);}catch(e){}
  root.lang=code;root.classList.toggle('lg-km',code==='km');
  if(was==='km'){location.reload();return;}  /* back to English: reload shows every original text */
  if(code==='km'){apply('km');mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});}
  else mo.disconnect();
  setBtn();close();
}
function build(){
  box=document.createElement('div');box.className='lg';box.hidden=true;
  var tiles=LANGS.map(function(l){
    return '<li><button type="button" class="lg-opt" data-lg="'+l.code+'" lang="'+l.code+'"><span class="lg-flag">'+l.flag+'</span><span class="lg-name">'+l.name+'</span>'+
      '<svg class="lg-ic lg-ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'+
      '<svg class="lg-ic lg-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg></button></li>';
  }).join('');
  box.innerHTML='<div class="lg-back"></div><div class="lg-box" role="dialog" aria-modal="true" aria-labelledby="lgTitle">'+
    '<div class="lg-head"><p class="lg-title" id="lgTitle">Language</p><button type="button" class="lg-x" aria-label="Close">'+
    '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><ul class="lg-list" style="--n:'+LANGS.length+'">'+tiles+'</ul></div>';
  document.body.appendChild(box);
  box.querySelector('.lg-back').addEventListener('click',close);
  box.querySelector('.lg-x').addEventListener('click',close);
  box.addEventListener('click',function(e){var b=e.target.closest('.lg-opt');if(b)set(b.dataset.lg);});
  box.addEventListener('keydown',function(e){
    if(e.key==='Escape'){e.preventDefault();close();return;}
    var o=[].slice.call(box.querySelectorAll('.lg-opt,.lg-x')),i=o.indexOf(document.activeElement);
    if(e.key==='Tab'){e.preventDefault();(o[(i+(e.shiftKey?-1:1)+o.length)%o.length]).focus();}
    else if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();(o[i+1]||o[0]).focus();}
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();(o[i-1]||o[o.length-1]).focus();}
  });
}
function open(){
  if(!box)build();lastFocus=document.activeElement;
  box.querySelector('.lg-title').textContent=cur==='km'?'ភាសា':'Language';
  [].forEach.call(box.querySelectorAll('.lg-opt'),function(b){b.setAttribute('aria-pressed',b.dataset.lg===cur);});
  box.hidden=false;root.classList.add('pk-open');
  requestAnimationFrame(function(){box.classList.add('open');});
  var f=box.querySelector('.lg-opt[aria-pressed="true"]');if(f)f.focus({preventScroll:true});
}
function close(){
  if(!box||box.hidden)return;
  box.classList.remove('open');root.classList.remove('pk-open');
  setTimeout(function(){if(!box.classList.contains('open'))box.hidden=true;},260);
  if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});
}
/* the EN button opens this card (before js/picker.js could open its plain list) */
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('#langBtn');if(!b)return;
  e.preventDefault();e.stopPropagation();open();
},true);
function init(){
  var s=document.getElementById('lang');
  if(s)[].slice.call(s.options).forEach(function(o){if(!LANGS.some(function(l){return l.code===o.value;}))o.remove();});
  setBtn();
  if(cur==='km'){root.lang='km';root.classList.add('lg-km');apply('km');
    mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
