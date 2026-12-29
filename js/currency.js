/* PHSAR.ASIA – the currency button in the header (2026-12-29: before, it only changed its own label).
   USD = every price exactly as the advertiser posted it. Any other currency = prices are shown converted at today's rate
   (/api/rates), marked with ≈. Only what is on the screen changes: the listing data, filters and shared texts keep the posted price.
   Works on cards, the listing popup, Map View, search results, shops, jobs, services and a listing's own page. */
(function(){
var sel=document.getElementById('cur');if(!sel)return;
var SYM={USD:'$',KHR:'៛',THB:'฿',CNY:'CN¥',JPY:'¥',EUR:'€'},R=null,cur='USD',OLD=new WeakMap(),nodes=new Set(),mo=null;
var TOK=/([$៛])\s?(\d[\d,]*(?:\.\d+)?)/g,REST=/^[\s–-]*(?:from|ចាប់ពី)?[\s–-]*(?:\/.*)?$/i,SKIP='script,style,noscript,select,textarea,input,[data-notr],footer,.phw,.fm,.pk,.ph-btg,.sp-price,.sp-bar,.hs-chips,.gd,h1,h2,h3';
function fmt(n,c){var d=c==='KHR'?0:c==='JPY'||n>=100?0:2;if(c==='KHR')n=Math.round(n/100)*100||Math.round(n);
  return SYM[c]+n.toLocaleString('en-US',{minimumFractionDigits:n%1&&d?2:0,maximumFractionDigits:d});}
function conv(t){var hit=false,o=t.replace(TOK,function(m,s,v){var from=s==='$'?'USD':'KHR';if(from===cur)return m;hit=true;
    return fmt(parseFloat(v.replace(/,/g,''))/R[from]*R[cur],cur);});return hit?o.replace(/^(\s*)/,'$1≈ '):null;}
function one(n){var t=n.data,o=OLD.get(n);if(o&&o.k===t)return;if(t.length>60||!/[$៛]/.test(t)||!REST.test(t.replace(TOK,'')))return;
  var p=n.parentElement;if(!p||p.closest(SKIP))return;var c=conv(t);if(c===null)return;OLD.set(n,{e:t,k:c});nodes.add(n);n.data=c;}
function walk(r){if(r.nodeType===3)return one(r);if(r.nodeType!==1)return;var w=document.createTreeWalker(r,4),a=[],n;while(n=w.nextNode())a.push(n);a.forEach(one);}
function undo(){nodes.forEach(function(n){var o=OLD.get(n);if(o&&n.isConnected)n.data=o.e;OLD.delete(n);});nodes.clear();}
function apply(){if(mo)mo.disconnect();undo();if(cur==='USD'||!R)return;walk(document.body);
  mo=mo||new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')one(m.target);else m.addedNodes.forEach(walk);});});
  mo.observe(document.body,{subtree:true,childList:true,characterData:true});}
function set(){cur=SYM[sel.value]?sel.value:'USD';if(cur==='USD'||R)return apply();
  fetch('/api/rates').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){R=d.rates;apply();}).catch(function(){});}
sel.addEventListener('change',set);set();
})();
