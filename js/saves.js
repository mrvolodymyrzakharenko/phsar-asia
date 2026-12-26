/* PHSAR.ASIA – saved listings (♥), one list for the whole site (owner, 2026-12-21: "kösd be").
   - Every ♥ (listing cards, the shop window's cards, the listing popup's Save button) uses this list.
   - Kept in the browser (localStorage "ph_saved") so it works for guests too, and for signed-in users the real listings
     are saved in Supabase as well (public.phsar_toggle_favorite / phsar_my_favorites) → /account → Saved, on every device.
   - Signing in uploads what was saved as a guest; removing one on /account (or another device) removes it here too
     ("ph_saved_sync" remembers which ones were already in the account).
   - Preview listings (no Supabase row) stay saved in the browser only.
   API: PH_SAVES.has(id), PH_SAVES.toggle(id) → Promise(on), PH_SAVES.list(); event "ph-saves" on window after a change. */
(function(){
var K='ph_saved',KS='ph_saved_sync';
function get(k){try{var a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function set(k,a){try{localStorage.setItem(k,JSON.stringify(a))}catch(e){}}
function find(id){var L=window.PH_LISTINGS||[];for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function live(id){var l=find(id);return !!(l&&l.live)}
function signed(){var A=window.PH_AUTH;return !!(A&&A.session()&&window.PH_DB)}
function idOf(el){var a=el&&el.closest('a[href*="id="]');if(!a)return null;var m=(a.getAttribute('href')||'').match(/[?&]id=([\w-]+)/);return m?m[1]:null}
function paint(quiet){var s=get(K);document.querySelectorAll('.heart').forEach(function(h){var id=idOf(h);if(id)h.classList.toggle('on',s.indexOf(id)>=0);});
  if(!quiet)try{dispatchEvent(new Event('ph-saves'))}catch(e){}}
/* make the account match "want" (true = saved) – the database call is a toggle, so check its answer */
function server(id,want){return window.PH_DB.rpc('phsar_toggle_favorite',{p_code:id}).then(function(r){
  if(r&&r.ok&&r.saved!==want)return window.PH_DB.rpc('phsar_toggle_favorite',{p_code:id});return r;});}
function toggle(id){var s=get(K),i=s.indexOf(id),on=i<0;if(on)s.push(id);else s.splice(i,1);set(K,s);paint();
  if(!live(id)||!signed())return Promise.resolve(on);
  return server(id,on).then(function(r){if(r&&r.ok){var y=get(KS),j=y.indexOf(id);if(on&&j<0)y.push(id);if(!on&&j>=0)y.splice(j,1);set(KS,y);}return on;})
    .catch(function(){return on;});}
/* after sign-in: merge the account's list with this browser's */
var busy=false;
function sync(){if(!signed()||busy)return;busy=true;
  window.PH_DB.rpc('phsar_my_favorites').then(function(rows){
    var db=(Array.isArray(rows)?rows:[]).map(function(r){return r.id}),s=get(K),y=get(KS),up=[];
    s=s.filter(function(id){if(db.indexOf(id)>=0||!live(id))return true;
      if(y.indexOf(id)>=0)return false;   /* was in the account, removed there → remove here too */
      up.push(id);return true;});
    db.forEach(function(id){if(s.indexOf(id)<0)s.push(id);});
    set(K,s);set(KS,db.concat(up));paint();
    up.forEach(function(id){server(id,true).catch(function(){});});
  }).catch(function(){}).then(function(){setTimeout(function(){busy=false},3000);});}
window.PH_SAVES={has:function(id){return get(K).indexOf(id)>=0},toggle:toggle,list:function(){return get(K)},paint:paint};

/* every ♥ on a listing card (capture on window = before the pages' own click handlers) */
window.addEventListener('click',function(e){var h=e.target.closest&&e.target.closest('.heart');if(!h)return;var id=idOf(h);if(!id)return;
  e.preventDefault();e.stopPropagation();toggle(id);
  h.classList.remove('hbeat');if(h.classList.contains('on')){void h.offsetWidth;h.classList.add('hbeat');setTimeout(function(){h.classList.remove('hbeat')},450);}},true);   /* one beat when saved (owner, 2026-12-26) */
/* cards added later (shop window, popup "More offers", filters) get the right ♥ */
var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){paint(true)},60);}).observe(document.documentElement,{childList:true,subtree:true});
paint();
var A=window.PH_AUTH;
if(A){if(A.session())sync();else if(A.init)A.init().then(function(s){if(s)sync();}).catch(function(){});
  if(A.onChange)A.onChange(function(s){if(s)sync();});}
})();
