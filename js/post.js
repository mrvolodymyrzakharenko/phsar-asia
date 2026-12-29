/* PHSAR.ASIA – Post page (/post). Owner, 2026-12-20: "legyen gyors és egyszerű a posztolás" – one short form like
   yourhome.asia's post page, never a multi-step flow:
     photos first → category / sub-category → brand + condition → title → price → a few category fields → description →
     place → contact → Publish. Map pin sits under "More options".
   - Guests fill it in at once. At Publish the draft (fields + photo blobs) waits in this browser (IndexedDB) and a sign-in
     card opens; after the email link brings them back (/post?resume=1) the photos upload and the listing publishes by itself.
   - Photos are made upright, resized (long edge 1600px) and saved as WebP in the browser before upload (small, fast, no EXIF);
     they go to Supabase Storage "phsar-photos/<user id>/…" – never into the repo. Shown whole, never cropped.
   - An empty title is written for them ("Toyota Prius – Cars for sale").
   - Contact (name, phone, Telegram) is the advertiser profile (phsar_save_my_seller) and is remembered for the next post.
   - /post?edit=<code> edits an own listing; /post?cat=Cars preselects a category.
   Data: public.phsar_save_listing, phsar_save_my_seller, phsar_my_account, phsar_my_listings (js/supabase.js PH_DB, js/auth.js PH_AUTH). */
(function(){
var root=document.getElementById('post');if(!root)return;
var A=window.PH_AUTH,DB=window.PH_DB,MAXP=10;
var CATS={"Cars":{"s":["For sale","For rent","Vans & trucks","Tuk tuk","Parts","Repair","Finance","Bicycles","Boats & other"],"b":["Toyota","Lexus","Ford","Hyundai","Kia","Land Rover","Mercedes-Benz","BMW","Mazda","Honda","Nissan","Mitsubishi","BYD","Porsche","Audi","Isuzu","Rolls-Royce","Tesla","Suzuki","Leapmotor","IM","GAC","MG","SsangYong","AVATR","Changan","Cadillac","Chevrolet","Jeep","Volkswagen","Denza","212","Aeolus","Aion","Aiqar","Aito","Aston Martin","BAIC","Baojun","Bentley","Bestune","Buick","Changhe","Chery","Chrysler","Citroen","Daewoo","Daihatsu","DFSK","Dodge","Farizon","Ferrari","Forthing","Foton","Geely","GMC","Great Wall","GTV","GWM","Hawtai","Hino","Hongqi","Hummer","iCar","Infiniti","JAC","Jaguar","Jetour","JMC","Kaiyi","Kenbo","Lamborghini","Li Auto","Lotus","Maserati","Maxus","McLaren","Mini","ORA","Peugeot","Ram","Rivian","Seres","Smart","Soueast","Subaru","Traum","Venucia","VinFast","Volvo","Voyah","Wuling","Xiaomi","XPeng","Zeekr","Zotye","ZX Auto"]},"Property":{"s":["Houses","Apartments","Condos","Villas","Studios","Rooms","Shops","Offices","Hotels","Hostels","Guesthouses","Projects","Warehouses","Land","Townhouses","Shophouses","Boreys","Penthouses","Serviced apts"]},"Phones":{"s":["Smartphones","Tablets","Smartwatches","Accessories","Parts & repair","Keypad phones","SIM & numbers","Refurbished","Trade-in"],"b":["Apple","Samsung","OPPO","vivo","Xiaomi","Huawei","Realme","Honor","Google","OnePlus","Tecno","Infinix","Sony","Motorola","Nokia","ZTE","ASUS","Lenovo","Garmin"]},"Electronics":{"s":["Laptops","Computers","Monitors","TVs","Projectors","Speakers","Headphones","Cameras","Gaming","Printers","Networking","PC parts","Accessories","Air con","Fridges","Washers","Kitchen","CCTV","Repair"],"b":["Apple","Dell","HP","Lenovo","ASUS","Acer","MSI","Huawei","Corsair","Samsung","LG","ViewSonic","Sony","Xiaomi","Panasonic","Toshiba","Philips","Hitachi","Epson","JBL","Bose","Sennheiser","Beats","Audio-Technica","Canon","Nikon","Fujifilm","DJI","GoPro","Insta360","PlayStation","Xbox","Nintendo","Steam","Razer","Logitech","SteelSeries","Kyocera","Kodak","TP-Link","Ubiquiti","MikroTik","Cisco","Netgear","Intel","AMD","NVIDIA","Kingston","WD","HyperX","Anker","Mitsubishi","Electrolux","Bosch","De'Longhi","Imou","Ring"]},"Motorbikes":{"s":["For sale","For rent","Scooters","Electric","Big bikes","Parts","Helmets & gear","Repair","Plate numbers"],"b":["Honda","Yamaha","Suzuki","Yadea","Kawasaki","Vespa","SYM","Piaggio","Kymco","VinFast","Ducati","BMW","KTM","Harley-Davidson","Royal Enfield","Triumph","Benelli","CFMoto","Aprilia","Husqvarna","MV Agusta","Indian","Haojue"]},"Jobs":{"s":["Sales & Retail","Hospitality","Restaurant & Kitchen","Factory & Warehouse","Garment & Textile","Delivery & Driving","Office & Admin","Construction","Teaching","Customer Service","Security","Cleaning & Household","Beauty & Spa","IT & Tech","Finance & Accounting","Marketing & Media","Healthcare","Engineering & Technician","Agriculture","Assistant / Secretary","Audit / Taxation","Banking / Insurance","Cashier / Receptionist","Consultancy","Design","Human Resources","Lawyer / Legal","Management","Merchandising / Purchasing","Operations","Project Management","Quality Control","Resort / Casino","Telecom","Translation / Interpreting","Travel Agent / Tickets","Other"]},"Services":{"s":["Home Repair","Air-con & Appliances","Cleaning & Maid","Movers & Delivery","Construction","Interior Design","Auto Services","Phone & PC Repair","IT & Web","Beauty & Spa","Health & Medical","Education & Training","Visa & Translation","Accounting & Tax","Travel & Tours","Events & Catering","Wedding & Bridal","Photo & Video","Marketing & Printing","Legal","Insurance & Finance","Property Services","Pet Services","Other Services"]},"Fashion":{"s":["Women","Men","Kids","Dresses","Khmer wear","Sportswear","Sneakers","Shoes","Sandals","Handbags","Backpacks","Luggage","Wallets","Watches","Jewelry","Sunglasses","Accessories","Perfume","Tailoring"],"b":["Zara","H&M","Uniqlo","Mango","Shein","Gucci","Chanel","Dior","Levi's","Calvin Klein","Tommy Hilfiger","Lacoste","Hugo Boss","Carter's","Gap","Nike","Adidas","Puma","Under Armour","The North Face","Reebok","FILA","Jordan","New Balance","Converse","Vans","ASICS","Pedro","Charles & Keith","Clarks","Dr. Martens","Timberland","Skechers","Birkenstock","Crocs","Hermès","Louis Vuitton","Prada","Coach","Michael Kors","JanSport","Herschel","Anello","Kipling","Samsonite","American Tourister","Rimowa","Tumi","Delsey","Antler","Rolex","Casio","G-Shock","Seiko","Citizen","Omega","Longines","TAG Heuer","Pandora","Cartier","Tiffany & Co.","Swarovski","Bvlgari","Ray-Ban","Oakley","Gentle Monster","Versace","Burberry","New Era","YSL","Armani"]},"Furniture":{"s":["Sofas","Beds","Mattresses","Tables","Chairs","Wardrobes","Cabinets","Shelves","Office","Outdoor","Kids & baby","Khmer wood","Kitchenware","Curtains","Carpets & rugs","Lighting","Home decor","Art & crafts","Household","Bathroom","Shop & café"]},"Food":{"s":["Khmer dishes","Street food","Fruits","Vegetables","Meat","Sausage","Fish & seafood","Rice & grains","Noodles","Spices & pepper","Sauces & oils","Snacks & nuts","Desserts","Bakery & cakes","Coffee & tea","Drinks & juices","Beer & wine","Dairy & eggs","Local products","International","Healthy food","Frozen food","Catering"]},"Bus tickets":{"s":["To Phnom Penh","To Siem Reap","To Sihanoukville","To Kampot","To Kep","To Battambang","To Koh Kong","To Poipet","To Kampong Cham","To Kampong Thom","To Kratie","To Mondulkiri","To Ratanakiri","To Stung Treng","To Preah Vihear","To Ho Chi Minh","To Bangkok","To Laos","To Bavet","To Pursat","To Pailin","To Takeo"]},"More":{"s":["Pets","Sports & fitness","Books & music","Baby & kids","Health & beauty","Tools & machines","Plants & flowers","Tickets & vouchers","Collectibles","Other"]}};
/* same order as the homepage category tiles, Phones first (owner, 2026-12-20) */
var ORDER=['Phones','Motorbikes','Cars','Property','Electronics','Jobs','Services','Fashion','Furniture','Food','Bus tickets','More'];
/* which extra fields a category shows */
/* CATEGORY TILES (owner, 2026-12-20): Category opens a box of photo tiles like the homepage row, not a list with a red "Choose".
   PC / tablet: all tiles fit, no scrolling; phones: 2 per row and the box may scroll. 12 categories = complete rows
   (6 / 4 / 2 per row; no big first tile since Bus tickets came, 2026-12-26). The real <select> stays hidden in the form. */
var CTP={"Phones":"1574678720375-897c87118486","Motorbikes":"1558981033-0f0309284409","Cars":"1506244856291-8910ea843e81","Property":"1721222204126-e7042f2893b1","Electronics":"1607603289612-71ae134aa577","Jobs":"1572021335469-31706a17aaef","Services":"1581783898377-1c85bf937427","Fashion":"1624192647570-1131acc12ccf","Furniture":"1605365070248-299a182a2ca6","Food":"1679541946014-a47f1ec0dc1a","Bus tickets":"1570125909232-eb263c188f7e","More":["1562176546-95420556c872","1576435728678-68d0fbf94e91","1519640350407-953bc0614f4c"]};
function ctImg(c,w,h){var u=function(id,ww,hh){return 'https://images.unsplash.com/photo-'+id+'?auto=format&fit=crop&crop=entropy&q=70&w='+ww+'&h='+hh};var x=CTP[c];
  if(!x)return '';if(typeof x!=='string')return '<span class="po-ctcol">'+x.map(function(id){return '<img src="'+u(id,200,200)+'" alt="" loading="lazy">'}).join('')+'</span>';
  return '<img src="'+u(x,w,h)+'" alt="" loading="lazy">';}
function catBtn(){var cs=document.getElementById('poCat'),b=document.getElementById('poCatB');if(!cs||!b)return;var v=cs.value;
  b.classList.toggle('on',!!v);b.innerHTML=v?'<span class="po-cbi">'+ctImg(v,120,80)+'</span><b>'+esc(v)+'</b><small>Change</small>':'<span class="po-cbp">'+I.cam.replace('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>','<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>')+'</span><b>Choose a category</b>';}
function catBox(){var cs=document.getElementById('poCat'),m=document.createElement('div');m.className='po-modal po-ctm';
  m.innerHTML='<div class="po-mback"></div><div class="po-ctbox" role="dialog" aria-modal="true" aria-label="Choose a category"><div class="po-cthead"><b>Choose a category</b><button type="button" class="po-mx" aria-label="Close">'+I.x+'</button></div>'+
    '<div class="po-ctgrid">'+ORDER.map(function(c){return '<button type="button" class="po-ct'+(cs.value===c?' sel':'')+'" data-ct="'+esc(c)+'">'+ctImg(c,280,160)+'<b>'+esc(c)+'</b></button>'}).join('')+'</div></div>';
  document.body.appendChild(m);document.documentElement.classList.add('po-lock');requestAnimationFrame(function(){m.classList.add('on')});
  function close(){m.classList.remove('on');document.documentElement.classList.remove('po-lock');setTimeout(function(){m.remove()},200);document.removeEventListener('keydown',esc_);}
  function esc_(e){if(e.key==='Escape')close();}document.addEventListener('keydown',esc_);
  m.querySelector('.po-mback').onclick=close;m.querySelector('.po-mx').onclick=close;
  m.querySelector('.po-ctgrid').onclick=function(e){var t=e.target.closest('[data-ct]');if(!t)return;cs.value=t.dataset.ct;cs.dispatchEvent(new Event('change',{bubbles:true}));catBtn();close();};}
var COND={Cars:1,Phones:1,Electronics:1,Motorbikes:1,Fashion:1,Furniture:1,More:1};
var TITLE_PH={Cars:'e.g. Toyota Prius 2012, full option',Property:'e.g. 2-bedroom condo for rent in BKK1',Phones:'e.g. iPhone 15 Pro 256GB, like new',
  Electronics:'e.g. MacBook Air M2 13", 8GB / 256GB',Motorbikes:'e.g. Honda Dream 2022, plate number',Jobs:'e.g. Sales staff needed – Toul Kork',
  Services:'e.g. Air-con cleaning – comes to you',Fashion:'e.g. Nike Air Force 1, size 42',Furniture:'e.g. 3-seat sofa, grey fabric',Food:'e.g. Fresh Kampot pepper 1kg','Bus tickets':'e.g. VIP bus Phnom Penh to Siem Reap',More:'What are you selling?'};
var CITIES=['Phnom Penh','Siem Reap','Sihanoukville','Battambang','Kampot','Kep','Kampong Cham','Kandal','Takeo','Kampong Speu','Kampong Chhnang','Kampong Thom',
  'Prey Veng','Svay Rieng','Pursat','Koh Kong','Banteay Meanchey','Pailin','Oddar Meanchey','Preah Vihear','Kratie','Stung Treng','Ratanakiri','Mondulkiri','Tbong Khmum'];
var PP=['BKK1','BKK2','BKK3','Chamkarmon','Chroy Changvar','Daun Penh','Toul Kork','Toul Tom Poung','Tonle Bassac','Sen Sok','7 Makara','Russey Keo','Chbar Ampov','Mean Chey','Por Sen Chey','Dangkao','Prek Pnov','Kamboul'];
var CENTRE={'Phnom Penh':[11.5564,104.9282],'Siem Reap':[13.3633,103.8564],'Sihanoukville':[10.6253,103.5234],'Battambang':[13.0957,103.2022],'Kampot':[10.6104,104.1815],'Kep':[10.4829,104.3167]};

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var SV=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
var I={cam:SV('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),x:SV('<path d="M6 6l12 12M18 6 6 18"/>'),star:SV('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  eye:SV('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),pin:SV('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  ok:SV('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),mail:SV('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),tg:SV('<path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/>')};
function toast(msg,bad){var t=document.createElement('div');t.className='ac-toast'+(bad?' bad':'');t.textContent=msg;document.body.appendChild(t);
  requestAnimationFrame(function(){t.classList.add('on')});setTimeout(function(){t.classList.remove('on');setTimeout(function(){t.remove()},300)},4200);}
function qs(){return new URLSearchParams(location.search)}
function opts(list,cur,first){return (first!=null?'<option value="">'+esc(first)+'</option>':'')+list.map(function(v){return '<option'+(v===cur?' selected':'')+'>'+esc(v)+'</option>'}).join('');}
function seg(name,list,cur){return '<div class="po-seg" role="radiogroup">'+list.map(function(v){return '<label><input type="radio" name="'+name+'" value="'+esc(v)+'"'+(v===cur?' checked':'')+'><span>'+esc(v)+'</span></label>'}).join('')+'</div>';}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function reveal(){if(window.PHReveal)window.PHReveal.scan(root);}

/* ---------- draft kept in this browser while a guest signs in ---------- */
function idb(){return new Promise(function(ok,no){var r=indexedDB.open('ph_draft',1);r.onupgradeneeded=function(){r.result.createObjectStore('d')};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)};});}
function draftSet(v){return idb().then(function(db){return new Promise(function(ok,no){var tx=db.transaction('d','readwrite'),st=tx.objectStore('d');v==null?st.delete('post'):st.put(v,'post');tx.oncomplete=function(){ok()};tx.onerror=function(){no(tx.error)};});});}
function draftGet(){return idb().then(function(db){return new Promise(function(ok){var r=db.transaction('d').objectStore('d').get('post');r.onsuccess=function(){ok(r.result||null)};r.onerror=function(){ok(null)};});}).catch(function(){return null});}

/* ---------- photos: upright, max 1600px, WebP (JPEG where WebP can't be made) ---------- */
function shrink(file,edge){edge=edge||1600;
  var load=window.createImageBitmap?createImageBitmap(file,{imageOrientation:'from-image'}).catch(function(){return createImageBitmap(file)}):Promise.reject();
  return load.catch(function(){return new Promise(function(ok,no){var im=new Image();im.onload=function(){ok(im)};im.onerror=no;im.src=URL.createObjectURL(file);});})
   .then(function(bm){var w=bm.width,h=bm.height,k=Math.min(1,edge/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
     c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
     return new Promise(function(ok){c.toBlob(function(b){if(b&&b.type==='image/webp')return ok(b);c.toBlob(function(j){ok(j)},'image/jpeg',.82);},'image/webp',.8);});});
}
function upload(blob){var u=A.user(),s=A.session();if(!u||!s)return Promise.reject({message:'login'});
  var ext=blob.type==='image/webp'?'webp':'jpg',path=u.id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;
  return fetch(DB.url+'/storage/v1/object/phsar-photos/'+path,{method:'POST',headers:{apikey:DB.key,Authorization:'Bearer '+s.access_token,'Content-Type':blob.type,'cache-control':'31536000','x-upsert':'false'},body:blob})
    .then(function(r){if(!r.ok)return r.text().then(function(t){throw {message:'Photo upload failed'+(t?' – '+t.slice(0,80):'')}});return DB.photoUrl(path);});}

/* ---------- bank QR codes are not ads (owner, 2026-12-24): js/qrguard.js finds them, the photo is not added ---------- */
function isPay(f){return window.PH_QR?PH_QR.isPay(f):Promise.resolve(false);}
function qrBox(){var m=document.createElement('div');m.className='po-modal po-ctm';
  m.innerHTML='<div class="po-mback"></div><div class="po-ctbox po-qr" role="alertdialog" aria-modal="true" aria-label="Bank QR codes are not allowed"><b>មិនអាចដាក់ QR កូដធនាគារបានទេ</b><p>សូមដាក់រូបថតទំនិញ ឬសេវាកម្មដែលអ្នកលក់។</p><b>Bank QR codes are not allowed</b><p>Please add photos of the product or service you sell.</p><button type="button" class="btn">OK</button></div>';
  document.body.appendChild(m);document.documentElement.classList.add('po-lock');requestAnimationFrame(function(){m.classList.add('on')});
  function close(){m.classList.remove('on');document.documentElement.classList.remove('po-lock');setTimeout(function(){m.remove()},200);}
  m.querySelector('.po-mback').onclick=close;var b=m.querySelector('.btn');b.onclick=close;b.focus();}

/* ---------- state ---------- */
var editId=qs().get('edit'),photos=[],av=null,pos=null,map=null,mk=null,seller=null,form=null;

function catSel(cat){return CATS[cat]||{s:[]};}
function needsUnit(c,sub){return c==='Property'&&!/sale/i.test(sub||'')||c==='Jobs'||c==='Services'||/rent/i.test(sub||'');}

function view(l){
  l=l||{};var spec={};(l.specs||[]).forEach(function(p){spec[p[0]]=p[1]});
  var cat=l.cat||(ORDER.indexOf(qs().get('cat'))>=0?qs().get('cat'):(function(){var q=qs().get('cat');if(!q)return '';var m=ORDER.filter(function(c){return c.toLowerCase().replace(/\s+/g,'-')===q.toLowerCase().replace(/\s+/g,'-')})[0];return m||'';})());
  var last=store('phPostContact')||{};
  var c=seller||{};var name=c.name||last.name||'',phone=c.phone||last.phone||'',tg=c.tg||last.tg||'',wa=c.wa||last.wa||'';
  var qc=qs().get('city'),city=l.city||(CITIES.indexOf(qc)>=0?qc:'')||last.city||'Phnom Penh',area=l.area||last.area||'';
  photos=(l.photos||[]).map(function(p){return {url:/^https?:|^\//.test(p)?p:DB.photoUrl(p),saved:p}});
  pos=l.lat&&l.lng?[l.lat,l.lng]:null;
  if(!av&&c.logo)av={saved:c.logo,url:c.logo};
  root.innerHTML='<div class="po-wrap"><form class="panel form po-form" id="poForm" novalidate data-rv>'+
    '<div class="po-head"><h2>'+(editId?'Edit your listing':'Post a listing')+'</h2><span class="po-free">'+(editId?'Changes go live at once':'Free · takes a minute')+'</span></div>'+
    /* 1 photos */
    '<div class="po-sh"><i>1</i>Photos</div>'+
    '<div class="po-ph" id="poPh"><label class="po-add" id="poAdd"><input type="file" id="poFiles" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple>'+I.cam+'<b>Add photos</b><small>Up to '+MAXP+' · first one is the cover</small></label><div class="po-thumbs" id="poThumbs"></div></div>'+
    /* 2 category */
    '<div class="po-sh"><i>2</i>What you offer</div>'+
    '<div class="row"><label>Category *<select name="cat" id="poCat" required hidden>'+opts(ORDER,cat,'Choose')+'</select><button type="button" class="po-catb" id="poCatB"></button></label>'+
      '<label id="poSubL">Sub-category<select name="subcat" id="poSub"></select></label></div>'+
    '<div id="poDyn"></div>'+
    /* 3 title */
    '<label>Title<input name="title" id="poTitle" maxlength="140" value="'+esc(l.title||'')+'" placeholder="'+esc(TITLE_PH[cat]||'What are you selling?')+'"><small class="po-hint">Leave empty and we write it for you</small></label>'+
    /* 4 price */
    '<div class="po-sh"><i>3</i>Price &amp; details</div>'+
    '<div class="po-price"><label id="poPriceL">Price<input name="price" type="number" inputmode="decimal" min="0" step="any" value="'+(l.price!=null?esc(l.price):'')+'" placeholder="Empty = price on request"></label>'+
      '<div class="po-cur"><span class="po-lab">Currency</span>'+seg('currency',['USD','KHR'],l.currency||'USD')+'</div></div>'+
    /* SALE (owner, 2026-12-20: "áthúzott ár, és utána az olcsóbb"): the earlier price is shown crossed out, then the new, lower one */
    '<label class="chk po-sale"><input type="checkbox" name="sale" id="poSale"'+(l.old_price?' checked':'')+'> <span><b>On sale</b> – show the old price crossed out</span></label>'+
    '<label id="poOldL"'+(l.old_price?'':' hidden')+'>Old price (before the sale)<input name="old" type="number" inputmode="decimal" min="0" step="any" value="'+(l.old_price!=null?esc(l.old_price):'')+'" placeholder="Higher than the new price"></label>'+
    '<label id="poUnitL" hidden>Price per<select name="unit" id="poUnit">'+opts(['/month','/day','/week','/hour','/year','/m²'],l.unit||'/month','Total price')+'</select></label>'+
    /* 5 description */
    '<label>Description<textarea name="desc" rows="4" maxlength="8000" placeholder="Condition, what is included, when buyers can see it…">'+esc(l.desc||'')+'</textarea></label>'+
    /* 6 place */
    '<div class="po-sh"><i>4</i>Where</div>'+
    '<div class="row"><label>City / province *<select name="city" id="poCity" required>'+opts(CITIES.indexOf(city)<0?[city].concat(CITIES):CITIES,city)+'</select></label>'+
      '<label id="poAreaL">District<span id="poAreaBox"></span></label></div>'+
    /* 7 contact */
    '<div class="po-sec"><i>5</i><b>Your contact</b><small>Buyers call or message you directly</small></div>'+
    /* owner 2026-12-20: optional selfie, logo or any picture – shown in the big circle of the Seller box on the opened listing */
    '<div class="po-av" id="poAv"><label class="po-avc" aria-label="Add a selfie or logo"><input type="file" id="poAvF" accept="image/*" hidden><span id="poAvI"></span></label>'+
      '<div class="po-avt"><b>Selfie or logo</b><small>Optional – shown next to your name on your listing</small>'+
      '<div class="po-avb"><label class="btn ghost po-avadd" for="poAvF" id="poAvAdd">Add photo</label><button type="button" class="btn ghost po-avrm" id="poAvRm" hidden>Remove</button></div></div></div>'+
    '<div class="row3 po-ct4"><label>Name *<input name="name" maxlength="80" autocomplete="name" required value="'+esc(name)+'"></label>'+
      '<label>Phone *<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="012 345 678" value="'+esc(phone)+'"></label>'+
      '<label>Telegram<input name="tg" maxlength="40" placeholder="@username" value="'+esc(tg?('@'+String(tg).replace(/^@/,'')):'')+'"></label>'+
      /* owner 2026-12-23: with WhatsApp or Telegram given, the cards show those two buttons – Call only when neither is given */
      '<label>WhatsApp<input name="wa" type="tel" inputmode="tel" maxlength="20" placeholder="012 345 678" value="'+esc(wa)+'"></label></div>'+
    /* 8 more */
    '<details class="pmore"'+(pos?' open':'')+'><summary>More options</summary><div class="pmore-in">'+
      '<label>Pin the place on the map<small class="po-hint">Tap the map – buyers see it on Map View</small><div class="pick-map" id="poMap"></div></label>'+
    '</div></details>'+
    '<div class="po-go"><div class="po-gob"><button type="button" class="btn ghost po-pv" data-prev>'+I.eye+'Preview</button><button class="btn red" data-pub>'+(editId?'Save changes':'Publish – free')+'</button></div>'+
    '<p class="ac-fine">By publishing you agree to the <a href="/terms">Terms</a>. Never ask buyers to pay before they have seen the item.</p></div>'+
  '</form>'+
  /* PC / tablet: live preview beside the form (owner, 2026-12-20: "legyen előnézet gomb a posztolás előtt, extra modern és egyszerű") */
  '<aside class="po-side" data-rv><div class="po-sidein"><span class="po-live">Live preview</span><div class="po-card" id="poCard"></div>'+
    '<ul class="po-chk" id="poChk"></ul>'+
    '<div class="po-sbtn"><button type="button" class="btn ghost po-pv" data-prev>'+I.eye+'Preview</button><button type="submit" form="poForm" class="btn red" data-pub>'+(editId?'Save changes':'Publish – free')+'</button></div>'+
    '<p class="ac-fine">Free · buyers contact you directly</p></div></aside></div>';
  form=document.getElementById('poForm');
  var cs=document.getElementById('poCat'),ss=document.getElementById('poSub'),cy=document.getElementById('poCity');
  function fillSub(keep){var C=catSel(cs.value),cur=keep||'';/* owner 2026-12-20: the next field is always shown beside Category, grey until a category is chosen, then it becomes available */
    var off=!cs.value;ss.innerHTML=off?'<option value="">Choose a category first</option>':opts(C.s,cur,C.s.length?'Choose':'—');ss.disabled=off;document.getElementById('poSubL').classList.toggle('po-off',off);}
  function fillArea(keep){var b=document.getElementById('poAreaBox');
    b.innerHTML=cy.value==='Phnom Penh'?'<select name="area" id="poArea">'+opts(PP.indexOf(keep)>=0||!keep?PP:[keep].concat(PP),keep||'','Choose')+'</select>':'<input name="area" id="poArea" maxlength="60" placeholder="District / town" value="'+esc(keep||'')+'">';}
  fillSub(l.subcat);fillArea(area);dyn(spec,l);
  cs.onchange=function(){fillSub();dyn({},{});document.getElementById('poTitle').placeholder=TITLE_PH[cs.value]||'What are you selling?';};
  ss.onchange=function(){dyn(readSpec(),{brand:(form.brand||{}).value})};
  cy.onchange=function(){fillArea();if(map&&!pos)map.setView(CENTRE[cy.value]||CENTRE['Phnom Penh'],12);};
  form.addEventListener('change',function(e){if(e.target.name==='deal')dyn(readSpec(),{brand:(form.brand||{}).value});});
  drawThumbs();drawAv();catBtn();document.getElementById('poCatB').onclick=function(e){e.preventDefault();catBox();};
  document.getElementById('poAvF').onchange=function(e){var f=e.target.files&&e.target.files[0];if(!f)return;
    isPay(f).then(function(q){if(q){qrBox();return;}return shrink(f,480).then(function(b){if(!b)throw 0;av={blob:b,url:URL.createObjectURL(b)};drawAv();});}).catch(function(){toast('Could not read '+f.name,true)}).then(function(){try{e.target.value=''}catch(x){}});};
  document.getElementById('poAvRm').onclick=function(){av=null;drawAv();};
  document.getElementById('poFiles').onchange=addFiles;
  var ph=document.getElementById('poPh');
  ['dragover','dragenter'].forEach(function(t){ph.addEventListener(t,function(e){e.preventDefault();ph.classList.add('drop')})});
  ['dragleave','drop'].forEach(function(t){ph.addEventListener(t,function(e){e.preventDefault();ph.classList.remove('drop')})});
  ph.addEventListener('drop',function(e){if(e.dataTransfer&&e.dataTransfer.files.length)addFiles({target:{files:e.dataTransfer.files,value:''}})});
  document.getElementById('poThumbs').onclick=function(e){var r=e.target.closest('[data-rm]'),c=e.target.closest('[data-cov]');
    if(r){photos.splice(+r.dataset.rm,1);drawThumbs();}else if(c&&+c.dataset.cov>0){photos.unshift(photos.splice(+c.dataset.cov,1)[0]);drawThumbs();toast('Cover photo changed');}};
  var det=form.querySelector('.pmore');det.addEventListener('toggle',function(){if(det.open)initMap();});if(det.open)initMap();
  document.getElementById('poSale').onchange=function(){var o=document.getElementById('poOldL');o.hidden=!this.checked;if(this.checked)form.old.focus();live();};
  form.onsubmit=submit;
  form.addEventListener('input',live);form.addEventListener('change',function(){setTimeout(live,0)});
  [].forEach.call(root.querySelectorAll('[data-prev]'),function(b){b.onclick=preview;});
  live();
  reveal();
}

/* category fields: brand, condition, deal, year/mileage, bedrooms/size, job type – only what fits the category */
function readSpec(){var o={};if(!form)return o;[].forEach.call(form.querySelectorAll('[data-spec]'),function(el){if(el.type==='radio'){if(el.checked)o[el.dataset.spec]=el.value}else if(el.value.trim())o[el.dataset.spec]=el.value.trim();});
  var d=form.querySelector('input[name=deal]:checked');if(d)o.Deal=d.value;return o;}
function dyn(spec,l){
  var box=document.getElementById('poDyn'),cat=form.cat.value,sub=form.subcat.value,C=catSel(cat),h='';spec=spec||{};
  if(C.b&&C.b.length)h+='<div class="row"><label>Brand<select name="brand" id="poBrand">'+opts(C.b.concat(['Other']),l.brand||'','Choose')+'</select></label>'+
    (COND[cat]?'<div><span class="po-lab">Condition</span>'+seg('cond',['New','Used','Like new'],spec.Condition||'Used').replace(/name="cond"/g,'name="cond" data-spec="Condition"')+'</div>':'<span></span>')+'</div>';
  else if(COND[cat])h+='<div><span class="po-lab">Condition</span>'+seg('cond',['New','Used','Like new'],spec.Condition||'Used').replace(/name="cond"/g,'name="cond" data-spec="Condition"')+'</div>';
  if(cat==='Property')h+='<div><span class="po-lab">For</span>'+seg('deal',['For rent','For sale'],spec.Deal||'For rent')+'</div>'+
    '<div class="row"><label>Bedrooms<select data-spec="Bedrooms">'+opts(['Studio','1','2','3','4','5+'],spec.Bedrooms||'','—')+'</select></label>'+
    '<label>Size (m²)<input data-spec="Size" inputmode="decimal" maxlength="12" value="'+esc(spec.Size||'')+'"></label></div>';
  if(cat==='Cars'||cat==='Motorbikes')h+='<div class="row"><label>Year<input data-spec="Year" inputmode="numeric" maxlength="4" placeholder="2019" value="'+esc(spec.Year||'')+'"></label>'+
    '<label>Mileage (km)<input data-spec="Mileage" inputmode="numeric" maxlength="12" placeholder="38,000" value="'+esc(spec.Mileage||'')+'"></label></div>';
  if(cat==='Jobs')h+='<div><span class="po-lab">Job type</span>'+seg('jt',['Full-time','Part-time','Freelance'],spec['Job type']||'Full-time').replace(/name="jt"/g,'name="jt" data-spec="Job type"')+'</div>';
  if(cat==='Bus tickets')h+='<div><span class="po-lab">Ticket</span>'+seg('trip',['One way','Round trip'],spec.Ticket||'One way').replace(/name="trip"/g,'name="trip" data-spec="Ticket"')+'</div>'+   /* owner, 2026-12-26 */
    '<div class="row"><label>Bus type<select data-spec="Bus type">'+opts(['VIP bus','Sleeper bus','Night bus','Day bus','Minivan','Luxury van','Private car','Shared taxi'],spec['Bus type']||'','Choose')+'</select></label>'+
    '<label>Departure time<input data-spec="Departure time" maxlength="40" placeholder="08:30" value="'+esc(spec['Departure time']||'')+'"></label></div>'+
    '<div><label>Travel date<input data-spec="Travel date" maxlength="40" placeholder="Every day" value="'+esc(spec['Travel date']||'')+'"></label></div>';
  box.innerHTML=h;
  var cl=form.city&&form.city.closest('label');if(cl)cl.firstChild.textContent=cat==='Bus tickets'?'Leaving from *':'City / province *';
  var pl=document.getElementById('poPriceL');pl.firstChild.textContent=cat==='Jobs'?'Salary':cat==='Services'?'Price from':'Price';
  var deal=(spec.Deal||(form.querySelector('input[name=deal]:checked')||{}).value||'');
  var un=document.getElementById('poUnitL');un.hidden=!needsUnit(cat,cat==='Property'?deal:sub);
}

function avHtml(name){return av?'<img src="'+esc(av.url)+'" alt="">':esc((name||'?').charAt(0).toUpperCase());}
function drawAv(){var i=document.getElementById('poAvI');if(!i)return;i.innerHTML=av?'<img src="'+esc(av.url)+'" alt="">':I.cam||'+';
  document.getElementById('poAvRm').hidden=!av;document.getElementById('poAvAdd').textContent=av?'Change':'Add photo';document.getElementById('poAv').classList.toggle('on',!!av);}
function drawThumbs(){var t=document.getElementById('poThumbs'),add=document.getElementById('poAdd');if(!t)return;
  t.innerHTML=photos.map(function(p,i){return '<div class="po-th'+(i?'':' cov')+'"><img src="'+esc(p.url)+'" alt=""><button type="button" class="po-rm" data-rm="'+i+'" aria-label="Remove photo">'+I.x+'</button>'+
    (i?'<button type="button" class="po-cov" data-cov="'+i+'">Make cover</button>':'<em>Cover</em>')+'</div>'}).join('');
  add.classList.toggle('mini',photos.length>0);add.querySelector('small').textContent=photos.length?photos.length+' / '+MAXP+' photos':'Up to '+MAXP+' · first one is the cover';
  document.getElementById('poFiles').disabled=photos.length>=MAXP;add.classList.toggle('full',photos.length>=MAXP);live();}
function addFiles(e){var fs=[].slice.call(e.target.files||[]),room=MAXP-photos.length;if(fs.length>room)toast('Up to '+MAXP+' photos');fs=fs.slice(0,room);
  var add=document.getElementById('poAdd'),qr=0;add.classList.add('busy');
  fs.reduce(function(p,f){return p.then(function(){if(!/^image\//.test(f.type)&&!/\.(heic|heif)$/i.test(f.name))return;
    return shrink(f).then(function(b){if(!b)throw 0;return isPay(b).then(function(q){if(q){qr++;return;}photos.push({blob:b,url:URL.createObjectURL(b)});drawThumbs();});}).catch(function(){toast('Could not read '+f.name,true)});});},Promise.resolve())
   .then(function(){add.classList.remove('busy');if(qr)qrBox();try{e.target.value=''}catch(x){}});}

function initMap(){if(map||!window.L)return;var el=document.getElementById('poMap');if(!el)return;
  map=L.map(el,{scrollWheelZoom:false}).setView(pos||CENTRE[form.city.value]||CENTRE['Phnom Penh'],pos?16:12);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
  if(pos)mk=L.marker(pos).addTo(map);
  map.on('click',function(e){pos=[e.latlng.lat,e.latlng.lng];mk?mk.setLatLng(pos):(mk=L.marker(pos).addTo(map));});
  setTimeout(function(){map.invalidateSize()},80);}

/* ---------- live card + preview (what buyers will see) ---------- */
function off(p){return p.old_price&&p.price?Math.round((1-p.price/p.old_price)*100):0}
function sym(p,n){n=Number(n);return p.currency==='KHR'?'៛'+n.toLocaleString('en-US'):'$'+n.toLocaleString('en-US',{maximumFractionDigits:2});}
function priceHtml(p){return (p.old_price&&p.price!=null?'<s class="po-old">'+esc(sym(p,p.old_price))+'</s> ':'')+esc(money(p));}
function money(p){if(p.price==null||isNaN(p.price))return 'Price on request';var n=Number(p.price);
  return (p.currency==='KHR'?'៛'+n.toLocaleString('en-US'):'$'+n.toLocaleString('en-US',{maximumFractionDigits:2}))+(p.unit?' '+p.unit:'');}
function where(p){return [p.area,p.city].filter(Boolean).join(', ');}
function live(){var c=document.getElementById('poCard');if(!c||!form)return;var d=collect(),p=d.p,ph=photos[0];
  c.innerHTML='<div class="po-cimg">'+(ph?'<img src="'+esc(ph.url)+'" alt="">':'<span>'+I.cam+'Your cover photo</span>')+(photos.length>1?'<em>'+photos.length+' photos</em>':'')+(off(p)>0?'<i class="po-salet">−'+off(p)+'%</i>':'')+'</div>'+
    '<div class="po-cb"><b class="po-cp">'+priceHtml(p)+'</b><h3>'+esc(p.title||'Your title')+'</h3><small>'+I.pin+esc(where(p)||'Cambodia')+'</small>'+
    '<div class="po-ctags">'+[p.cat,p.subcat].concat(p.specs.filter(function(x){return x[0]!=='Brand'}).slice(0,2).map(function(x){return x[1]})).filter(Boolean).map(function(t){return '<span>'+esc(t)+'</span>'}).join('')+'</div></div>';
  var ok=function(b,t){return '<li class="'+(b?'on':'')+'">'+I.ok+t+'</li>'};
  document.getElementById('poChk').innerHTML=ok(photos.length,'Photos')+ok(p.cat,'Category')+ok(p.price!=null,'Price')+ok(d.contact.name.length>=2&&/^\+?[0-9]{8,15}$/.test(d.contact.phone),'Contact');}
function preview(){if(!form)return;var d=collect(),p=d.p,i=0;
  var m=document.createElement('div');m.className='po-modal po-pvm';
  function gal(){return photos.length?'<img src="'+esc(photos[i].url)+'" alt="">'+(photos.length>1?'<button type="button" class="po-ga l" data-g="-1" aria-label="Previous photo">‹</button><button type="button" class="po-ga r" data-g="1" aria-label="Next photo">›</button><em>'+(i+1)+' / '+photos.length+'</em>':''):'<span class="po-noph">'+I.cam+'No photos yet</span>';}
  m.innerHTML='<div class="po-mback"></div><div class="po-pvbox" role="dialog" aria-modal="true" aria-label="Preview">'+
    '<div class="po-pvtop"><span>Preview – this is how buyers see your listing</span><button type="button" class="po-mx" aria-label="Close">'+I.x+'</button></div>'+
    '<div class="po-pvin"><div class="po-pvg" id="poPvg">'+gal()+'</div>'+
    '<div class="po-pvd"><div class="po-ctags">'+[p.cat,p.subcat].filter(Boolean).map(function(t){return '<span>'+esc(t)+'</span>'}).join('')+'</div>'+
      '<h2>'+esc(p.title||'Your title')+'</h2><b class="po-cp">'+priceHtml(p)+'</b><p class="po-pvl">'+I.pin+esc(where(p)||'Cambodia')+' · Posted today</p>'+
      (p.specs.length?'<div class="po-pvs">'+p.specs.map(function(x){return '<div><small>'+esc(x[0])+'</small><b>'+esc(x[1])+'</b></div>'}).join('')+'</div>':'')+
      (p.desc?'<h4>Description</h4><p class="po-pvdesc">'+esc(p.desc)+'</p>':'')+
      '<h4>Seller</h4><div class="po-pvsel"><span>'+avHtml(d.contact.name)+'</span><div><b>'+esc(d.contact.name||'Your name')+'</b><small>'+esc(d.contact.phone||'Your phone')+(d.contact.tg?' · @'+esc(d.contact.tg):'')+'</small></div></div>'+
    '</div></div>'+
    '<div class="po-pvbar"><button type="button" class="btn ghost" data-close>Back to edit</button><button type="button" class="btn red" data-go>'+(editId?'Save changes':'Publish – free')+'</button></div></div>';
  document.body.appendChild(m);document.documentElement.classList.add('pk-open');requestAnimationFrame(function(){m.classList.add('on')});
  function close(){m.classList.remove('on');document.documentElement.classList.remove('pk-open');document.removeEventListener('keydown',key);setTimeout(function(){m.remove()},200);}
  function key(e){if(e.key==='Escape')close();if(e.key==='ArrowRight'||e.key==='ArrowLeft')step(e.key==='ArrowRight'?1:-1);}
  function step(k){if(photos.length<2)return;i=(i+k+photos.length)%photos.length;m.querySelector('#poPvg').innerHTML=gal();}
  document.addEventListener('keydown',key);
  m.addEventListener('click',function(e){if(e.target.closest('.po-mback,.po-mx,[data-close]'))close();var g=e.target.closest('[data-g]');if(g)step(+g.dataset.g);
    if(e.target.closest('[data-go]')){close();form.requestSubmit();}});}

/* ---------- collect + publish ---------- */
function phoneNorm(v){v=String(v||'').replace(/[\s().-]/g,'');if(/^0\d{7,9}$/.test(v))v='+855'+v.slice(1);else if(/^855\d+$/.test(v))v='+'+v;return v;}
function collect(){var f=form,sp=readSpec(),cat=f.cat.value,sub=f.subcat.value,brand=f.brand?f.brand.value:'';
  var specs=[];if(brand&&brand!=='Other')specs.push(['Brand',brand]);Object.keys(sp).forEach(function(k){specs.push([k,sp[k]])});
  var title=f.title.value.trim();
  if(title.length<3){var b0=brand&&brand!=='Other'?brand:'',kind=sub&&!/^For (sale|rent)$/.test(sub)?sub:(b0?'':cat);
    var what=[b0,sp.Bedrooms?(sp.Bedrooms==='Studio'?'Studio':sp.Bedrooms+'-bedroom'):'',kind,sp.Year||''].filter(Boolean).join(' ');
    var deal=sp.Deal||(/^For (sale|rent)$/.test(sub)?sub:'');title=(what+(deal?' '+deal.toLowerCase():'')+(f.area.value?' in '+f.area.value:f.city.value?' in '+f.city.value:'')).trim();}
  if(cat==='Bus tickets'&&f.title.value.trim().length<3)title=(sp['Bus type']||'Bus ticket')+(f.city.value?' '+f.city.value:'')+(sub?' '+sub.replace(/^To /,'to '):'')+(sp.Ticket==='Round trip'?', round trip':'');
  var unitOn=!document.getElementById('poUnitL').hidden;
  var cur=(f.querySelector('input[name=currency]:checked')||{}).value||'USD',pr=f.price.value.trim();
  var od=f.sale.checked?Number(f.old.value):NaN,np=pr===''?null:Number(pr);
  return {p:{title:title.slice(0,140),price:np,old_price:np!=null&&od>np?od:null,currency:cur,unit:unitOn&&f.unit.value?f.unit.value:null,cat:cat,subcat:sub||null,brand:brand&&brand!=='Other'?brand:null,
    city:f.city.value,area:(f.area.value||'').trim()||null,lat:pos?pos[0]:null,lng:pos?pos[1]:null,desc:f.desc.value.trim()||null,specs:specs},
    contact:{name:f.name.value.trim(),phone:phoneNorm(f.phone.value),tg:f.tg.value.trim().replace(/^@/,''),wa:f.wa.value.trim()?phoneNorm(f.wa.value):''}};}
function check(){var f=form,bad=null;
  if(!photos.length){var pa=document.getElementById('poFiles');pa=pa&&(pa.closest('label')||pa.parentNode);   /* at least 1 photo (owner, 2026-12-26) */
    if(pa){pa.classList.add('po-bad');pa.scrollIntoView({behavior:'smooth',block:'center'});}toast('Please add at least 1 photo',true);return false;}
  function mark(el,ok){var l=el.closest('label')||el;l.classList.toggle('po-bad',!ok);if(!ok&&!bad)bad=l;}
  mark(f.cat,!!f.cat.value);mark(f.city,!!f.city.value);mark(f.name,f.name.value.trim().length>=2);
  mark(f.phone,/^\+?[0-9]{8,15}$/.test(phoneNorm(f.phone.value)));
  if(f.sale.checked){var np=Number(f.price.value),op=Number(f.old.value);mark(f.price,f.price.value!=='');mark(f.old,op>np);
    if(bad===f.old.closest('label')&&f.price.value!==''){bad.scrollIntoView({behavior:'smooth',block:'center'});toast('The old price must be higher than the new price',true);return false;}}
  if(bad){bad.scrollIntoView({behavior:'smooth',block:'center'});toast(f.cat.value?'Please check the marked fields':'Please choose a category',true);return false;}
  return true;}
function busy(on,txt){[].forEach.call(document.querySelectorAll('[data-pub]'),function(b){b.disabled=on;b.textContent=on?txt:(editId?'Save changes':'Publish – free');});}
function submit(e){e.preventDefault();if(!check())return;var d=collect();
  store('phPostContact',{name:d.contact.name,phone:d.contact.phone,tg:d.contact.tg,wa:d.contact.wa,city:d.p.city,area:d.p.area});
  if(!A.user()){busy(true,'Saving…');
    draftSet({d:d,photos:photos.map(function(p){return p.blob?{blob:p.blob}:{saved:p.saved}}),av:av?(av.blob?{blob:av.blob}:{saved:av.saved}):null,at:Date.now()}).catch(function(){}).then(function(){busy(false);signIn();});return;}
  publish(d);}
function publish(d){
  var n=photos.length,done=0;busy(true,n?'Uploading photos 0/'+n+'…':'Publishing…');
  var ups=photos.reduce(function(p,ph){return p.then(function(arr){if(!ph.blob){arr.push(ph.saved);return arr;}
    return upload(ph.blob).then(function(u){ph.saved=u;delete ph.blob;arr.push(u);done++;busy(true,'Uploading photos '+done+'/'+n+'…');return arr;});});},Promise.resolve([]));
  ups=ups.then(function(urls){if(!av||!av.blob)return urls;return upload(av.blob).then(function(u){av={saved:u,url:u};return urls;});});
  ups.then(function(urls){busy(true,'Publishing…');d.p.photos=urls;var logo=av?av.saved:null;
    var c=d.contact,same=seller&&seller.name===c.name&&(seller.phone||'')===c.phone&&(seller.tg||'')===c.tg&&(seller.wa||'')===c.wa&&(seller.logo||null)===logo;
    var sv=same?Promise.resolve({ok:true}):DB.rpc('phsar_save_my_seller',{p:{name:c.name,type:(seller&&seller.type)||'Owner',phone:c.phone,tg:c.tg||null,wa:c.wa||'',
      city:(seller&&seller.city)||d.p.city,area:(seller&&seller.area)||d.p.area,about:seller&&seller.about||null,hours:seller&&seller.hours||null,logo:logo}});
    return sv.then(function(r){if(!r.ok)throw {message:r.error==='login'?'Please sign in again.':'Please check your name and phone number.'};
      seller=Object.assign({},seller||{},{name:c.name,phone:c.phone,tg:c.tg,wa:c.wa,logo:logo});
      if(editId)d.p.id=editId;return DB.rpc('phsar_save_listing',{p:d.p});});})
  .then(function(r){if(!r||!r.ok)throw {message:r&&r.error==='no_seller'?'Please add your name and phone.':r&&r.error==='limit'?'You can post up to 10 ads in 24 hours – verified sellers up to 50. Please try again later.':'Please check the fields and try again.'};
    draftSet(null).catch(function(){});done_(r.id);})
  .catch(function(x){busy(false);toast((x&&x.message)||'Could not publish – please try again.',true);});}
function done_(code){history.replaceState(null,'','/post'+(editId?'?edit='+encodeURIComponent(code):''));
  root.innerHTML='<div class="panel po-done" data-rv>'+I.ok+'<h2>'+(editId?'Changes saved':'Your listing is live!')+'</h2><p>'+(editId?'Buyers see the new version now.':'Buyers can find it now on PHSAR.ASIA and on Map View.')+'</p>'+
    '<div class="po-dbtn"><a class="btn red" href="/listing/?id='+encodeURIComponent(code)+'">View listing</a><a class="btn ghost" href="/post">+ Post another</a><a class="btn ghost" href="/account?tab=listings">My listings</a></div></div>';
  scrollTo({top:0,behavior:'smooth'});reveal();}

/* ---------- sign-in card at Publish (email link; Google when switched on) ---------- */
var G='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function signIn(){var m=document.createElement('div');m.className='po-modal';
  m.innerHTML='<div class="po-mback"></div><div class="po-mbox auth form ac-auth" role="dialog" aria-modal="true"><button type="button" class="po-mx" aria-label="Close">'+I.x+'</button>'+
    '<h2>Last step: sign in</h2><p class="ac-sub">Your listing is saved on this device. Sign in once and it publishes by itself.</p>'+
    '<button type="button" class="btn blue wide ac-prov" id="poTg"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#29A9EB"/><path fill="#fff" d="M5.4 11.8 16.9 7.4c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-1 .5l-3-2.2-1.5 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5.1c.2-.2 0-.3-.4-.1L8.2 13.7l-3-.9c-.6-.2-.6-.6.2-1z"/></svg> Continue with Telegram</button>'+
    '<button type="button" class="btn ghost wide ac-prov" id="poG" style="display:none">'+G+' Continue with Google</button>'+
    '<div class="sep">or</div>'+
    '<form id="poMail" class="form"><input type="email" name="email" placeholder="Your email" autocomplete="email" required><button class="btn red wide">Send sign-in link</button></form>'+
    '<p class="ac-fine">No password – we email you a link. Open it on this device.</p></div>';
  document.body.appendChild(m);requestAnimationFrame(function(){m.classList.add('on')});
  function close(){m.classList.remove('on');setTimeout(function(){m.remove()},200);}
  m.querySelector('.po-mback').onclick=close;m.querySelector('.po-mx').onclick=close;
  history.replaceState(null,'','/post?resume=1');   /* the link / Google bring them back here */
  A.providers().then(function(ex){var g=document.getElementById('poG');if(g&&ex.google){g.style.display="";g.onclick=function(){A.oauth('google')};}});
  /* 2026-12-21: Telegram sign-up / sign-in – one tap in our bot, then the draft publishes by itself */
  document.getElementById('poTg').onclick=function(){var b=this;b.disabled=true;toast('Telegram opened – tap Start, then Confirm.');
    A.telegram().then(function(){location.replace('/post?resume=1');}).catch(function(x){b.disabled=false;toast((x&&x.message)||'Telegram sign-in failed – try again.',true);});};
  var f=document.getElementById('poMail');
  f.onsubmit=function(e){e.preventDefault();var b=f.querySelector('button'),em=f.email.value.trim();b.disabled=true;b.textContent='Sending…';
    A.emailLink(em).then(function(){f.outerHTML='<div class="ac-sent">'+I.mail+'<b>Check your email</b><small>We sent a link to '+esc(em)+'. Open it on this device – your listing then publishes by itself.</small></div>';})
    .catch(function(x){b.disabled=false;b.textContent='Send sign-in link';toast((x&&(x.msg||x.message||x.error_description))||'Could not send the link – try again.',true);});};}

/* ---------- start ---------- */
function start(){
  var u=A.user();
  var pre=u?DB.rpc('phsar_my_account').then(function(a){seller=a&&a.seller||null}).catch(function(){}):Promise.resolve();
  pre.then(function(){
    if(editId){if(!u){view();toast('Sign in to edit your listing');return;}
      return DB.rpc('phsar_my_listings').then(function(ls){var l=(ls||[]).filter(function(x){return x.id===editId})[0];
        if(!l){editId=null;view();toast('Listing not found – you can post a new one.',true);return;}view(l);}).catch(function(){view()});}
    if(qs().get('resume')){return draftGet().then(function(d){
      if(!d||Date.now()-(d.at||0)>3*864e5){history.replaceState(null,'','/post');view();return;}
      var l=Object.assign({},d.d.p);view(l);
      photos=(d.photos||[]).map(function(p){return p.blob?{blob:p.blob,url:URL.createObjectURL(p.blob)}:{saved:p.saved,url:p.saved}});drawThumbs();
      if(d.av)av=d.av.blob?{blob:d.av.blob,url:URL.createObjectURL(d.av.blob)}:{saved:d.av.saved,url:d.av.saved};drawAv();
      form.name.value=d.d.contact.name;form.phone.value=d.d.contact.phone;form.tg.value=d.d.contact.tg?'@'+d.d.contact.tg:'';if(form.wa)form.wa.value=d.d.contact.wa||'';
      if(u){toast('Signed in – publishing your listing…');publish(collect());}});}
    view();
    if(qs().get('via')==='telegram'){location.replace('/tg?start=post');return;}
  });
}
A.init().then(start,start);
})();
