/* PHSAR.ASIA – Supabase connection (no library needed).
   One shared Supabase project for all sites ("eleon", Frankfurt eu-central-1); PHSAR.ASIA uses its own prefix:
   tables in the private "phsar" schema, the site only calls public.phsar_* functions (see supabase/migrations).
   The publishable key below is meant to be public; the tables themselves cannot be read with it.

   Usage:  PH_DB.rpc('phsar_listings', {p_category:'Cars'}).then(function(rows){ ... });
   Read:   phsar_listings, phsar_listing, phsar_sellers, phsar_seller_reviews, phsar_jobs, phsar_services, phsar_spots_left
   Write:  phsar_report, phsar_price_alert, phsar_preregister
   Signed-in only: phsar_toggle_favorite, phsar_my_favorites, phsar_save_my_seller, phsar_save_listing,
                   phsar_set_listing_status, phsar_my_listings
   Photos: storage bucket "phsar-photos" (public read, users upload into their own <user id>/ folder). */
(function(){
var URL='https://uuzevmbfcxtvjuguiygy.supabase.co',KEY='sb_publishable__Q20CYCQEZ3YzjiEeqpxkQ_W4dW-i34';
var token=null;   /* set with PH_DB.setSession(access_token) after sign-in */
function rpc(name,args){
  var h={'apikey':KEY,'Content-Type':'application/json'};
  if(token)h.Authorization='Bearer '+token;
  return fetch(URL+'/rest/v1/rpc/'+name,{method:'POST',headers:h,body:JSON.stringify(args||{})})
    .then(function(r){return r.json().then(function(d){if(!r.ok)throw d;return d;});});
}
function photoUrl(path){return URL+'/storage/v1/object/public/phsar-photos/'+path;}
window.PH_DB={url:URL,key:KEY,rpc:rpc,photoUrl:photoUrl,setSession:function(t){token=t||null;}};
})();
