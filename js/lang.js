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
/* English → Khmer interface texts. The short core list stays here; the full list (every page, every category level,
   wording taken from Khmer24 so it reads natural to Cambodians) is js/lang-km.js, loaded only when Khmer is picked. */
var KM={
'Buy and sell everything in Cambodia':'ទិញ និងលក់គ្រប់យ៉ាងនៅកម្ពុជា',
'Language':'ភាសា','Currency':'រូបិយប័ណ្ណ','Menu':'ម៉ឺនុយ','Close menu':'បិទម៉ឺនុយ','Close':'បិទ',
'+ Post for free':'+ ដាក់លក់ឥតគិតថ្លៃ','Post for free':'ដាក់លក់ឥតគិតថ្លៃ','Post free':'ដាក់លក់','Post':'ដាក់លក់',
'Shops':'ហាង','Map View':'មើលផែនទី','Map':'ផែនទី','Listings':'ការផ្សាយ','Shops & sellers':'ហាង និងអ្នកលក់',
'Support':'ជំនួយ','Partnership':'ភាពជាដៃគូ','Account':'គណនី','Contact':'ទំនាក់ទំនង',
'Phones':'ទូរស័ព្ទ','Motorbikes':'ម៉ូតូ','Cars':'រថយន្ត','Property':'ផ្ទះ និងដី','Electronics':'អេឡិចត្រូនិច',
'Jobs':'ការងារ','Services':'សេវាកម្ម','Fashion':'សម្លៀកបំពាក់','Furniture':'គ្រឿងសង្ហារិម','Food':'អាហារ','More':'ផ្សេងៗ',
'Guides':'ការណែនាំ','Close – Back to main page':'បិទ – ត្រឡប់ទៅទំព័រដើម','Home':'ទំព័រដើម'
};
var ATTRS=['placeholder','title'];  /* aria-labels stay English: the CSS uses them as selectors */
/* Khmer is the default (owner, 2026-12-21); English only when the visitor picked it */
/* owner 2026-12-23: every visit starts in Khmer – an English pick lasts only for this visit (sessionStorage); the old saved pick is dropped */
try{localStorage.removeItem('phLang');}catch(e){}
var cur='km';try{cur=sessionStorage.getItem('phLang')==='en'?'en':'km';}catch(e){}
var root=document.documentElement,busy=false,box=null,lastFocus=null;
if(cur==='km'){root.lang='km';root.classList.add('lg-km');}
/* the full Khmer list: written into the page right here (same file every page, cached), so Khmer shows at first paint */
if(cur==='km'&&!window.PH_KM){
  var src=(document.currentScript&&document.currentScript.src||'/js/lang.js').replace(/lang\.js(\?.*)?$/,'lang-km.js?v=20');
  if(document.readyState==='loading')document.write('<script src="'+src+'"><\/script>');
  else{var sc=document.createElement('script');sc.src=src;sc.onload=function(){merge();if(cur==='km')apply('km');};document.head.appendChild(sc);}
}
function merge(){var X=window.PH_KM;if(!X||merge.done)return;merge.done=1;LOW=null;for(var k in X)if(!(k in KM)||X.__over&&X.__over[k])KM[k]=X[k];}
/* numbers, counters and "x · y" labels (e.g. "16 listings", "2 days ago", "Cars · Toul Kork") */
var PAT=[
 [/^(\d[\d,.]*) (listings?|ads?)$/,function(m){return m[1]+' ការផ្សាយ';}],
 [/^(\d[\d,.]*) (jobs?)$/,function(m){return m[1]+' ការងារ';}],
 [/^(\d[\d,.]*) (services?)$/,function(m){return m[1]+' សេវាកម្ម';}],
 [/^(\d[\d,.]*) (sellers?|shops?)$/,function(m){return m[1]+' '+(/shop/.test(m[2])?'ហាង':'អ្នកលក់');}],
 [/^(\d[\d,.]*) (results?)$/,function(m){return m[1]+' លទ្ធផល';}],
 [/^(\d[\d,.]*) (photos?)$/,function(m){return m[1]+' រូបភាព';}],
 [/^(\d[\d,.]*) (views?)$/,function(m){return m[1]+' អ្នកមើល';}],
 [/^(\d[\d,.]*) (reviews?|ratings?)$/,function(m){return m[1]+' ការវាយតម្លៃ';}],
 [/^(\d[\d,.]*) (saved|saves)$/,function(m){return 'បានរក្សាទុក '+m[1];}],
 [/^(\d[\d,.]*) live$/,function(m){return m[1]+' កំពុងផ្សាយ';}],
 [/^(\d[\d,.]*) in total$/,function(m){return 'សរុប '+m[1];}],
 [/^(\d[\d,.]*) (brands?)$/,function(m){return m[1]+' ម៉ាក';}],
 [/^(\d[\d,.]*) (candidates?)$/,function(m){return m[1]+' បេក្ខជន';}],
 [/^(\d[\d,.]*) (bedrooms?|beds?|BR)$/,function(m){return m[1]+' បន្ទប់គេង';}],
 [/^(\d[\d,.]*) (bathrooms?|baths?)$/,function(m){return m[1]+' បន្ទប់ទឹក';}],
 [/^(.*?)\s*\/\s*(mo|month)$/,function(m){var a=m[1]?(look(m[1])||m[1]):'';return (a?a+' ':'')+'/ខែ';}],
 [/^(.*?)\s*\/\s*(day)$/,function(m){return (m[1]?m[1]+' ':'')+'/ថ្ងៃ';}],
 [/^(.*?)\s*\/\s*(hour|h)$/,function(m){return (m[1]?m[1]+' ':'')+'/ម៉ោង';}],
 [/^(.*?)\s*\/\s*(week)$/,function(m){return (m[1]?m[1]+' ':'')+'/សប្តាហ៍';}],
 [/^(.*?)\s*\/\s*(year)$/,function(m){return (m[1]?m[1]+' ':'')+'/ឆ្នាំ';}],
 [/^(.*?)\s*\/\s*(unit)$/,function(m){return (m[1]?m[1]+' ':'')+'/ឯកតា';}],
 [/^(.*?)\s*\/\s*(visit)$/,function(m){return (m[1]?m[1]+' ':'')+'/ដង';}],
 [/^(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{4})$/,function(m){return m[1]+' '+look(m[2])+' '+m[3];}],
 [/^(\d{4}) or older$/,function(m){return m[1]+' ឬចាស់ជាងនេះ';}],
 [/^(\d{4}) or newer$/,function(m){return m[1]+' ឬថ្មីជាងនេះ';}],
 [/^(\d+) minutes?$/,function(m){return m[1]+' នាទី';}],
 [/^(\d+) hours?$/,function(m){return m[1]+' ម៉ោង';}],
 [/^(\d+) days?$/,function(m){return m[1]+' ថ្ងៃ';}],
 [/^([\d.]+) stars? or more$/,function(m){return m[1]+' ផ្កាយឡើងទៅ';}],
 [/^([\d.]+) out of 5 – (\d[\d,]*) reviews?$/,function(m){return m[1]+'/5 – '+m[2]+' ការវាយតម្លៃ';}],
 [/^from (\$[\d,.]+)$/i,function(m){return 'ចាប់ពី '+m[1];}],
 [/^Show (\d[\d,.]*) items?$/,function(m){return 'បង្ហាញ '+m[1]+' មុខ';}],
 [/^(\d[\d,.]*) items?$/,function(m){return m[1]+' មុខ';}],
 [/^Posted (.+)$/,function(m){var x=look(m[1])||trPat(m[1]);return 'ដាក់ '+(x||m[1]);}],
 [/^Hello, (.+)$/,function(m){return 'សួស្តី '+(look(m[1])||m[1]);}],
 [/^Listing no\. (.+)$/,function(m){return 'លេខការផ្សាយ '+m[1];}],
 [/^(\d[\d,.]*) sold$/,function(m){return 'លក់បាន '+m[1];}],
 [/^(\d+)\s*[–-]\s*(\d+) months?$/,function(m){return m[1]+'–'+m[2]+' ខែ';}],
 [/^(\d+) months?$/,function(m){return m[1]+' ខែ';}],
 [/^(\d+) years?$/,function(m){return m[1]+' ឆ្នាំ';}],
 [/^(.*?)\s*\/\s*(lesson)$/,function(m){return (m[1]?m[1]+' ':'')+'/មេរៀន';}],
 [/^(\d+)-day warranty$/,function(m){return 'ធានា '+m[1]+' ថ្ងៃ';}],
 [/^Warranty (\d+) (days?|months?)$/,function(m){return 'ធានា '+m[1]+(/day/.test(m[2])?' ថ្ងៃ':' ខែ');}],
 [/^(\d+) (minutes?|min) ago$/,function(m){return m[1]+' នាទីមុន';}],
 [/^(\d+) (hours?|h) ago$/,function(m){return m[1]+' ម៉ោងមុន';}],
 [/^(\d+) days? ago$/,function(m){return m[1]+' ថ្ងៃមុន';}],
 [/^(\d+) weeks? ago$/,function(m){return m[1]+' សប្តាហ៍មុន';}],
 [/^(\d+) months? ago$/,function(m){return m[1]+' ខែមុន';}],
 [/^Just now$/i,function(){return 'ទើបតែឥឡូវ';}],
 [/^Show (\d[\d,.]*) (listings?|results?)$/,function(m){return 'បង្ហាញ '+m[1]+' ការផ្សាយ';}],
 [/^Show (\d[\d,.]*) (jobs?)$/,function(m){return 'បង្ហាញ '+m[1]+' ការងារ';}],
 [/^Show (\d[\d,.]*) (services?)$/,function(m){return 'បង្ហាញ '+m[1]+' សេវាកម្ម';}],
 [/^Show (\d[\d,.]*) (cars?)$/,function(m){return 'បង្ហាញ '+m[1]+' រថយន្ត';}],
 [/^Show (\d[\d,.]*) (motorbikes?)$/,function(m){return 'បង្ហាញ '+m[1]+' ម៉ូតូ';}],
 [/^Show (\d[\d,.]*) (sellers?|shops?)$/,function(m){return 'បង្ហាញ '+m[1]+' ហាង';}],
 [/^(\d[\d,.]*) ?\/ ?(\d+)$/,null],
 /* footer links: "Cars in Phnom Penh" (owner, 2026-12-25) */
 [/^(.+) in Cambodia$/,function(m){var x=look(m[1]);return x?x+'ទូទាំងកម្ពុជា':null;}],
 [/^(.+) in (Phnom Penh|Siem Reap|Sihanoukville|Battambang|Kampot|Kep|Kampong Cham|Poipet|Bavet|Koh Kong|Takeo)$/,function(m){var x=look(m[1]),c=look(m[2]);return x&&c?x+'នៅ'+c:null;}],
 [/^All (.+)$/,function(m){var x=look(m[1]);if(x)return x+'ទាំងអស់';if(/^[A-Z0-9]/.test(m[1]))return m[1]+' ទាំងអស់';return null;}],
 [/^More (.+)$/,function(m){var x=look(m[1].charAt(0).toUpperCase()+m[1].slice(1));return x?x+'ផ្សេងទៀត':null;}],
 [/^Back to (.+)$/,function(m){var x=look(m[1])||look(m[1].charAt(0).toUpperCase()+m[1].slice(1));return x?'ត្រឡប់ទៅ'+x:null;}]
];
var LOW=null;
function look(t){var m=KM[t];if(m&&m!==t)return m;
  if(!LOW){LOW={};for(var k in KM)LOW[k.toLowerCase()]=KM[k];}
  m=LOW[t.toLowerCase()];return m&&m!==t?m:null;}
var EDGE=/^([+✓•●♡♥←→‹›»«*:(\s]*)(.*?)([\s:*›»→…)!?.]*)$/;
function trText(t){
  var m=look(t);if(m)return m;
  var c=t.replace(/\s+/g,' ');if(c!==t&&(m=look(c)))return m;
  for(var i=0;i<PAT.length;i++){var r=PAT[i][0].exec(c);if(r){if(!PAT[i][1])return null;var o=PAT[i][1](r);if(o)return o;}}
  if(c.indexOf(' · ')>0){var parts=c.split(' · '),ch=false;
    parts=parts.map(function(p){var q=trText(p);if(q){ch=true;return q;}return p;});
    if(ch)return parts.join(' · ');}
  if(c.indexOf(', ')>0&&c.length<60){var cp=c.split(', '),cc=false;
    cp=cp.map(function(p){var q=look(p);if(q){cc=true;return q;}return p;});
    if(cc)return cp.join(' ');}
  var e=EDGE.exec(c);if(e&&(e[1]||e[3])&&e[2]){m=look(e[2])||trPat(e[2]);if(m)return e[1]+m+e[3];}
  return null;
}
function trPat(c){for(var i=0;i<PAT.length;i++){var r=PAT[i][0].exec(c);if(r&&PAT[i][1]){var o=PAT[i][1](r);if(o)return o;}}return null;}
function tr(s){
  var t=s.trim();if(!t||t.length>600)return null;
  if(/[\u1780-\u17FF]/.test(t)){   /* 2026-12-29: "Property · ប៉ោយប៉ែត" – the English parts of a mixed line are translated too */
    if(t.indexOf(' · ')<0||t.length>120)return null;var hit=false,o=t.split(' · ').map(function(p){if(/[\u1780-\u17FF]/.test(p))return p;var e=/^(●\s*)(.*)$/.exec(p),q=look(e?e[2]:p);if(q){hit=true;return (e?e[1]:'')+q;}return p;}).join(' · ');
    return hit?s.replace(t,o):null;}
  var m=trText(t);if(!m||m===t)return null;
  return s.replace(t,m);
}
/* scripts keep reading English: textContent of anything we translated gives back the original text, so the page
   logic (filters, photo lookup, chips, More-box search) works exactly as in English while the screen shows Khmer */
var ORIG=new WeakMap(),nTr=0,TC=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
function origOf(n){var o=ORIG.get(n);return o&&o.k===n.data?o.e:n.data;}
if(TC&&TC.get&&cur==='km'){
  Object.defineProperty(Node.prototype,'textContent',{configurable:true,enumerable:TC.enumerable,
    get:function(){
      if(!nTr)return TC.get.call(this);
      var ty=this.nodeType;
      if(ty===3)return origOf(this);
      if(ty===1||ty===11||ty===9){
        var w=document.createTreeWalker(this,4),n,s='';
        while((n=w.nextNode()))s+=origOf(n);
        return s;
      }
      return TC.get.call(this);
    },
    set:function(v){TC.set.call(this,v);}});
}
function skip(el){return !el||el.closest('script,style,noscript,.lg,code,textarea')||(el.closest('[data-notr]'));}
/* a few words need a shorter form in tight places (bottom tab bar) */
var CTX=[['.ps-mfb',{'More':'បន្ថែម','filters':'តម្រង'}],['.bnav',{'Saved':'រក្សាទុក','Home':'ដើម','Account':'គណនី','Post':'ដាក់លក់','Map':'ផែនទី','Search':'ស្វែងរក','Menu':'ម៉ឺនុយ','Shops':'ហាង','Listings':'ផ្សាយ'}]];
function ctx(node){var p=node.parentElement,t=node.data.trim();for(var i=0;i<CTX.length;i++){if(p&&p.closest(CTX[i][0])&&CTX[i][1][t])return node.data.replace(t,CTX[i][1][t]);}return null;}
function walk(node,to){
  if(node.nodeType===3){
    if(skip(node.parentElement))return;
    var r=ctx(node);if(r===null)r=tr(node.data);
    if(r!==null){
      var p=node.parentElement;
      if(p&&p.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',node.data.trim());  /* value stays English */
      var o=ORIG.get(node);ORIG.set(node,{e:(o&&o.k===node.data)?o.e:node.data,k:r});nTr++;node.data=r;
    }
    return;
  }
  if(node.nodeType!==1)return;
  if(node.tagName==='TEXTAREA'&&!node.closest('.lg,[data-notr]')){var tp=node.getAttribute('placeholder');if(tp){var r3=tr(tp);if(r3!==null)node.setAttribute('placeholder',r3);}return;}
  if(skip(node))return;
  ATTRS.forEach(function(a){var v=node.getAttribute(a);if(v){var r=tr(v);if(r!==null)node.setAttribute(a,r);}});
  if(node.tagName==='INPUT'&&(node.type==='submit'||node.type==='button')&&node.value){var r2=tr(node.value);if(r2!==null)node.value=r2;}
  for(var c=node.firstChild;c;c=c.nextSibling)walk(c,to);
}
var TITLE=null;
function doTitle(){var t=document.title;if(!t)return;var r=tr(t);if(r===null){var i=t.lastIndexOf(' | ');if(i>0){var a=tr(t.slice(0,i));if(a!==null)r=a+t.slice(i);}}if(r!==null&&r!==t)document.title=r;}
/* Khmer visitors go to the Khmer address of the Buy / Rent / Sell pages */
function kmLinks(){[].forEach.call(document.querySelectorAll('.yft a'),function(a){var h=a.getAttribute('href')||'';if(/^\/(buy|rent|sell|guides)(\/|$)|^\/(jobs|services)\/[a-z]/.test(h))a.setAttribute('href','/km'+h);});}
function apply(to){merge();busy=true;kmLinks();walk(document.body,to);doTitle();busy=false;}
var mo=new MutationObserver(function(ms){
  if(busy||cur!=='km')return;busy=true;
  ms.forEach(function(m){
    if(m.type==='characterData')walk(m.target,'km');
    else if(m.type==='attributes')walk(m.target,'km');
    else [].forEach.call(m.addedNodes,function(n){walk(n,'km');});
  });
  doTitle();busy=false;
});
function setBtn(){
  var L=LANGS.filter(function(l){return l.code===cur;})[0];
  [].forEach.call(document.querySelectorAll('#langBtn'),function(b){var t=b.querySelector('.lcd')||b;t.textContent=L.short;b.setAttribute('aria-label',cur==='km'?'ភាសា':'Language');});
  var s=document.getElementById('lang');if(s)s.value=cur;
}
function set(code){
  if(code===cur){close();return;}
  var was=cur;cur=code;try{sessionStorage.setItem('phLang',code);}catch(e){}
  root.lang=code;root.classList.toggle('lg-km',code==='km');
  var alt=document.querySelector('link[rel="alternate"][hreflang="'+code+'"]');   /* Buy / Rent / Sell pages have an address of their own in each language (owner, 2026-12-25) */
  if(alt){location.href=new URL(alt.href).pathname+location.search;return;}
  location.reload();  /* a fresh load shows every text in the picked language (Khmer list + English for the page logic) */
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
var inited=false;
function init(){if(inited)return;inited=true;
  var s=document.getElementById('lang');
  if(s)[].slice.call(s.options).forEach(function(o){if(!LANGS.some(function(l){return l.code===o.value;}))o.remove();});
  setBtn();
  if(cur==='km'){root.lang='km';root.classList.add('lg-km');apply('km');
    mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
    var tt=document.querySelector('title');if(tt)mo.observe(tt,{childList:true,characterData:true,subtree:true});}
}
function show(){requestAnimationFrame(function(){root.classList.remove('lg-wait');});}
/* Khmer: translate at once (what is already parsed) and keep translating while the rest of the page arrives,
   so the page is shown only when it is already Khmer; English: wait for the page as before */
if(cur==='km'&&document.body){init();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){apply('km');show();});else show();}
else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){init();show();});else{init();show();}
})();
