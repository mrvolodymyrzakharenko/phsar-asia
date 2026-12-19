/* PHSAR.ASIA – real photos on every category / sub-category tile (owner, 2026-12-19: "ÖSSZES IKON ALKATEGÓRIA, BÁRMILYEN
   CSEMPE CSAK ÉLŐ KÉPPEL, JÓ MINŐSÉGŰ KÉPPEL, ÉRHETŐ KÉPPEL, A TÁRGYHOZ TARTOZÓ ELEMMEL A KÉPEN" – like the homepage category row).
   Brand logo tiles are NOT touched (owner: "a logós megjelölésre a szabály nem vonatkozik"), and neither is Motorbikes
   (owner, 2026-12-19: "motorbike kész van - az ne bántsd").
   Works on the homepage category rows (.ph-sub .ps-l), their "More" card (.ps-mb .mc-t) and the Jobs / Services tiles (.jb-cat):
   any tile that still shows a line icon gets the photo for "<category>|<label>"; the icon stays in the DOM (hidden), because
   the page scripts still write into it. Free Unsplash photos, picked one by one for each tile. */
(function(){
var P={"phones|All phones":"1759680191098-8a622ad64a6d","phones|Smartphones":"1488509082528-cefbba5ad692","phones|Tablets":"1760708369071-e8a50a8979cb",
"phones|Smartwatches":"1579586337278-3befd40fd17a","phones|Accessories":"1677145503731-87bfe49e5c67","phones|Cases":"1692780256774-198bc0a3bbf0",
"phones|Screen glass":"1714058948949-4414c2007759","phones|Chargers":"1731616103600-3fe7ccdc5a59","phones|Cables":"1572721546624-05bf65ad7679",
"phones|Power banks":"1706275399494-fb26bbc5da63","phones|Earphones":"1572569511254-d8f925fe2cbb","phones|Holders":"1764347923709-fc48487f2486",
"phones|Memory cards":"1632251350035-7f750a5973b6","phones|Parts & repair":"1550041473-d296a3a8a18a","phones|Keypad phones":"1587017234728-932c80f3e56f",
"phones|SIM & numbers":"1779896412317-5768a1911afb","phones|Smart":"1640545232493-9a9b5c88ede4","phones|Cellcard":"1676315487585-ccddc7934f50",
"phones|Metfone":"1676315487585-ccddc7934f50","phones|Seatel":"1483478550801-ceba5fe50e8e","phones|CooTel":"1779896411979-35844de55d13",
"phones|Lucky numbers":"1618588845382-4267677cfc11","phones|eSIM":"1711535767088-cdd77839b13d","phones|Data SIM":"1606904825846-647eb07f5be2",
"phones|Refurbished":"1616410011236-7a42121dd981","phones|Trade-in":"1714895350994-36db222ac84a","phones|Other":"1587017234728-932c80f3e56f",
"cars|All cars":"1542362567-b07e54358753","cars|For sale":"1692863211226-cbba732754c9","cars|For rent":"1533473359331-0135ef1b58bf",
"cars|Vans & trucks":"1776988038414-29a4a1869275","cars|Tuk tuk":"1764571292428-38d75087fe21","cars|Parts":"1767340078222-98633f3ffd27",
"cars|Repair":"1615906655593-ad0386982a0f","cars|Finance":"1710006548781-eff5670376fa","cars|Bicycles":"1485965120184-e220f721d03e",
"cars|Boats & other":"1593351415075-3bac9f45c877","cars|Other":"1650905764353-c6b3e2bf0e1b","cars|SUV":"1622893288761-823ba60f17a6",
"cars|Pickup":"1551830820-330a71b99659","cars|Electric":"1615829386703-e2bb66a7cb7d","cars|Crossover":"1758411898280-2dc7c95e0ba7",
"cars|Hybrid":"1638618164682-12b986ec2a75","cars|Van":"1597685204565-110abf469a1e","cars|MPV":"1623371857133-6d5552bbdc13",
"cars|Sedan":"1619767886558-efdc259cde1a","cars|Hatchback":"1610768207795-72169abdf0d4","cars|Coupe":"1784818007758-cba79fa307c8",
"cars|Convertible":"1567725925717-c97179625db9","cars|Truck":"1601584115197-04ecc0da31d7","cars|Wagon":"1671277100931-446fe28368b6",
"motorbikes|All motorbikes":"1763270204968-0b49cc03efbc","motorbikes|For sale":"1795767554187-7b632b932ea8","motorbikes|For rent":"1503434396599-58ba8a18d932",
"motorbikes|Scooters":"1554223789-df81106a45ed","motorbikes|Electric":"1648204834832-78e68052c04f","motorbikes|Big bikes":"1609630875171-b1321377ee65",
"motorbikes|Parts":"1669136048337-5daa3adef7b2","motorbikes|Helmets & gear":"1649027421785-6827863f0891","motorbikes|Repair":"1636761358757-0a616eb9e17e",
"motorbikes|Plate numbers":"1718784492504-b57e8a88c725","motorbikes|Other":"1556036518-705db5129896",
"electronics|All electronics":"1519389950473-47ba0277781c","electronics|Laptops":"1541807084-5c52b6b3adef","electronics|Computers":"1587831990711-23ca6441447b",
"electronics|Monitors":"1527443224154-c4a3942d3acf","electronics|TVs":"1521607630287-ee2e81ad3ced","electronics|Projectors":"1528395874238-34ebe249b3f2",
"electronics|Speakers":"1531104985437-603d6490e6d4","electronics|Headphones":"1505740420928-5e560c06d30e","electronics|Cameras":"1502920917128-1aa500764cbd",
"electronics|Gaming":"1509198397868-475647b2a1e5","electronics|Printers":"1612815154858-60aa4c59eaa6","electronics|Networking":"1681383064412-171e5bee5f6e",
"electronics|PC parts":"1624701928517-44c8ac49d93c","electronics|Accessories":"1652850494316-3d30b01debca","electronics|Air con":"1762341123870-d706f257a12e",
"electronics|Fridges":"1721613877687-c9099b698faa","electronics|Washers":"1626806819282-2c1dc01a5e0c","electronics|Kitchen":"1586208958839-06c17cacdf08",
"electronics|CCTV":"1528312635006-8ea0bc49ec63","electronics|Repair":"1550041473-d296a3a8a18a","electronics|Other":"1595303526913-c7037797ebe7",
"fashion|All fashion":"1769981281734-4d8cf9fe7b75","fashion|Women":"1483985988355-763728e1935b","fashion|Men":"1617137968427-85924c800a22",
"fashion|Kids":"1768383235583-99e9d8c836b0","fashion|Dresses":"1595777457583-95e059d581b8","fashion|Khmer wear":"1744704661164-71ee15342f18",
"fashion|Sportswear":"1593419528756-3cdfa1615b86","fashion|Sneakers":"1542291026-7eec264c27ff","fashion|Shoes":"1605733160314-4fc7dac4bb16",
"fashion|Sandals":"1603487742131-4160ec999306","fashion|Handbags":"1584917865442-de89df76afd3","fashion|Backpacks":"1622560480605-d83c853bc5c3",
"fashion|Luggage":"1639598003276-8a70fcaaad6c","fashion|Wallets":"1627123424574-724758594e93","fashion|Watches":"1523170335258-f5ed11844a49",
"fashion|Jewelry":"1617038220319-276d3cfab638","fashion|Sunglasses":"1584036553516-bf83210aa16c","fashion|Accessories":"1775135946288-ab8f63edff52",
"fashion|Perfume":"1587017539504-67cfbddac569","fashion|Tailoring":"1787046426124-6f071dade5a6","fashion|Other":"1558769132-cb1aea458c5e",
"property|All types":"1774486053868-e6a5163f74ff","property|Houses":"1580587771525-78b9dba3b914","property|Apartments":"1760235674447-fe0cc115b697",
"property|Condos":"1629224834618-1cf72b367162","property|Villas":"1613977257365-aaae5a9817ff","property|Studios":"1522708323590-d24dbb6b0267",
"property|Rooms":"1616594039964-ae9021a400a0","property|Shops":"1528698827591-e19ccd7bc23d","property|Offices":"1763306934305-39de4bbf19d9",
"property|Hotels":"1618773928121-c32242e63f39","property|Hostels":"1555854877-bab0e564b8d5","property|Guesthouses":"1694152490829-4aeea5599af4",
"property|Projects":"1785585508606-36e0b82f4887","property|Warehouses":"1782948603191-065fb15e2e8e","property|Land":"1587745890135-20db8c79b027",
"property|Townhouses":"1782116987589-046f4908e130","property|Shophouses":"1704858253140-567c2fae5f4f","property|Boreys":"1786544976629-f8e9ca34246b",
"property|Penthouses":"1542928658-22251e208ac1","property|Serviced apts":"1758448511322-8bfc73daf606",
"jobs|Sales & Retail":"1797392759169-61b193a20080","jobs|Hospitality":"1556741533-6e6a62bd8b49","jobs|Restaurant & Kitchen":"1577219491135-ce391730fb2c",
"jobs|Factory & Warehouse":"1664382953403-fc1ac77073a0","jobs|Garment & Textile":"1589793463357-5fb813435467","jobs|Delivery & Driving":"1617347454431-f49d7ff5c3b1",
"jobs|Office & Admin":"1773332598414-44a45e364d85","jobs|Construction":"1589939705384-5185137a7f0f","jobs|Teaching":"1758270704021-361c165d68fd",
"jobs|Customer Service":"1766066014237-00645c74e9c6","jobs|Security":"1581568736305-49a04e012c13","jobs|Cleaning & Household":"1686178827149-6d55c72d81df",
"jobs|Beauty & Spa":"1600334089648-b0d9d3028eb2","jobs|IT & Tech":"1758873268131-a2636b120d81","jobs|Finance & Accounting":"1628348068343-c6a848d2b6dd",
"jobs|Marketing & Media":"1553877522-43269d4ea984","jobs|Healthcare":"1584432810601-6c7f27d2362b","jobs|Engineering & Technician":"1581091226825-a6a2a5aee158",
"jobs|Agriculture":"1505471768190-275e2ad7b3f9","jobs|Assistant / Secretary":"1560264280-88b68371db39","jobs|Audit / Taxation":"1772588627342-5ec373e236d8",
"jobs|Banking / Insurance":"1501167786227-4cba60f6d58f","jobs|Cashier / Receptionist":"1778790508237-3c6cb00f152a","jobs|Consultancy":"1758873269013-d914addd5d3b",
"jobs|Design":"1561070791-2526d30994b5","jobs|Human Resources":"1686771416282-3888ddaf249b","jobs|Lawyer / Legal":"1589829545856-d10d557cf95f",
"jobs|Management":"1542744173-8e7e53415bb0","jobs|Merchandising / Purchasing":"1664455340023-214c33a9d0bd","jobs|Operations":"1785314981488-8345bc70dc92",
"jobs|Project Management":"1531403009284-440f080d1e12","jobs|Quality Control":"1768839722142-a980c55e994b","jobs|Resort / Casino":"1517232115160-ff93364542dd",
"jobs|Telecom":"1782055984204-43c6cdfb99b1","jobs|Translation / Interpreting":"1555564883-acd71fa27745","jobs|Travel Agent / Tickets":"1553697388-94e804e2f0f6",
"jobs|Other":"1558227691-41ea78d1f631","jobs|More":"1768839724944-6f7101c5a4da",
"services|Home Repair":"1676210134188-4c05dd172f89","services|Air-con & Appliances":"1776860150250-757406c52438","services|Cleaning & Maid":"1686178827149-6d55c72d81df",
"services|Movers & Delivery":"1766040923580-16ad32fae8b4","services|Construction":"1768926968986-a88590ce5025","services|Interior Design":"1618221195710-dd6b41faaea6",
"services|Auto Services":"1771340012378-3c86cb649193","services|Phone & PC Repair":"1550041473-d296a3a8a18a","services|IT & Web":"1498050108023-c5249f4df085",
"services|Beauty & Spa":"1580618672591-eb180b1a973f","services|Health & Medical":"1758691463582-11aea602cd4a","services|Education & Training":"1758270703928-6a8597669abc",
"services|Visa & Translation":"1454496406107-dc34337da8d6","services|Accounting & Tax":"1772588627373-729b0f47e5bb","services|Travel & Tours":"1768904532098-7ac5bcee6b65",
"services|Events & Catering":"1555244162-803834f70033","services|Wedding & Bridal":"1606800052052-a08af7148866","services|Photo & Video":"1772441936562-b7136602856e",
"services|Marketing & Printing":"1715154470884-1c2be0b0129f","services|Legal":"1593115057322-e94b77572f20","services|Insurance & Finance":"1769028867649-ee192a26d43e",
"services|Property Services":"1781229771042-2a859f8f8022","services|Pet Services":"1772437883387-8076cf660c65","services|Other Services":"1581166397057-235af2b3c6dd",
"services|More":"1521791136064-7986c2920216"};
/* the category's own photo for tiles with no exact match ("All brands", "All laptops", "Other" without a photo …) */
var DEF={phones:'All phones',cars:'All cars',motorbikes:'All motorbikes',electronics:'All electronics',fashion:'All fashion',property:'All types',jobs:'Other',services:'Other Services'};
var SKIP={motorbikes:1};   /* finished category – left exactly as it is */
var U='https://images.unsplash.com/photo-',Q='?auto=format&fit=crop&crop=entropy&q=70&';
function src(id,w,h){return U+id+Q+'w='+w+'&h='+h;}
function mk(id){var i=document.createElement('img');i.className='ps-pi tp-i';i.alt='';i.decoding='async';i.loading='lazy';
  i.src=src(id,240,150);i.srcset=src(id,240,150)+' 1x, '+src(id,480,300)+' 2x';i.width=240;i.height=150;return i;}
var PAGE=/^\/jobs/.test(location.pathname)?'jobs':/^\/services/.test(location.pathname)?'services':'';
var lastCat='';
function ctxOf(t){var s=t.closest('.ph-sub[data-cat]');if(s)return s.dataset.cat;if(t.closest('.ps-mb'))return lastCat;return PAGE;}
function lab(t){var e=t.querySelector(':scope>span,:scope>b');return (e?e.textContent:t.textContent).trim();}
function idFor(t,c){var l=lab(t),id=P[c+'|'+l];if(id)return id;
  if(/^All\b/.test(l)){var b=t.closest('.ph-sub'),on=b&&b.querySelector('.ps-tl.on .tp-i');if(on&&on.dataset.id)return on.dataset.id;}
  if(t.classList.contains('jb-more'))return P[c+'|More'];
  return DEF[c]?P[c+'|'+DEF[c]]:'';}
function own(t){var im=t.querySelector(':scope>img:not(.tp-i)');return !!im;}   /* a logo or the motorbike model photo: leave it */
function one(t){if(own(t))return;var sv=t.querySelector(':scope>svg');if(!sv)return;
  var c=ctxOf(t);if(t.closest('.ph-sub[data-cat]'))lastCat=c;if(SKIP[c])return;var id=idFor(t,c);if(!id)return;
  var im=t.querySelector(':scope>img.tp-i');if(im&&im.dataset.id===id)return;
  if(!im){im=mk(id);sv.before(im);t.classList.add('tp','ps-ph');}else{im.src=src(id,240,150);im.srcset=src(id,240,150)+' 1x, '+src(id,480,300)+' 2x';}
  im.dataset.id=id;}
/* "More" tile in the sub-rows: a small collage of the tiles it holds (photos or logos) */
function more(m){var row=m.parentNode;if(!row||SKIP[ctxOf(m)])return;var ims=[].slice.call(row.querySelectorAll('.ps-ovf>img')).slice(0,4);if(!ims.length)return;
  var key=ims.map(function(i){return i.getAttribute('src')}).join('|'),col=m.querySelector(':scope>.tp-col');if(col&&col.dataset.k===key)return;
  if(!col){col=document.createElement('span');col.className='tp-col';var sv=m.querySelector(':scope>svg');if(sv)sv.before(col);else m.prepend(col);m.classList.add('tp','tp-m');}
  col.dataset.k=key;col.innerHTML=ims.map(function(i){var s=i.getAttribute('src');return '<img src="'+s+'" alt=""'+(/\/img\/brands\//.test(s)?' class="tp-lg"':'')+' decoding="async">';}).join('');}
function mc(t){var im=t.querySelector(':scope>img');if(im&&/images\.unsplash\.com/.test(im.getAttribute('src')))t.classList.add('tp-mc');}
var busy=false;
function run(){busy=false;
  document.querySelectorAll('.ph-sub .ps-l:not(.ps-more),.jb-cat').forEach(one);
  document.querySelectorAll('.ph-sub .ps-more').forEach(more);
  document.querySelectorAll('.ps-mb .mc-t').forEach(mc);}
function later(){if(busy)return;busy=true;Promise.resolve().then(run);}
new MutationObserver(function(l){for(var i=0;i<l.length;i++){var n=l[i].target;if(n.nodeType===3)n=n.parentNode;
  if(n&&n.closest&&n.closest('.tp-col,.tp-i'))continue;later();return;}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
