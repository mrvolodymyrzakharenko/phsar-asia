/* PHSAR.ASIA – Jobs page (/jobs). Owner, 2026-12-03: "JOBS oldal – studyandworkingeorgia.com/jobs e szerint építsd fel,
   vedd alapul a szabályokat". Same building blocks as the Georgian page – search box with pickers, category tiles with
   counts, job list with sort and pages, "Example offers" note, candidates box – by the PHSAR.ASIA rules: pickers open as
   the centred card (js/picker.js), all content fades in (js/reveal.js), tile/filter grids have only complete rows, a job
   opens as a window over the page (X, Esc, backdrop or Back closes it) with more jobs and categories underneath, and the
   Verified badge belongs to the employer. ?j=<id> opens a job directly (shareable). The jobs below are EXAMPLES ONLY
   (owner: keep them until real jobs come in); later everything comes from Supabase. */
(function(){
var CATS=[   /* 37 job categories (the 36 of Khmer24 + ours). Most popular first: the first 19 are the tiles (2 rows of 10 with More),
              the rest open from the More tile as the centred card (owner, 2026-12-04) */
 ['sales','Sales & Retail','#f26a1b','<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>'],
 ['hospitality','Hospitality','#e3201b','<path d="M4 18h16M6 18a6 6 0 0 1 12 0M12 9V7M10 7h4"/>'],
 ['restaurant','Restaurant & Kitchen','#b45309','<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2.5-3 6h3M17 3v18"/>'],
 ['factory','Factory & Warehouse','#5b6b8c','<path d="M3 20V10l5 3V10l5 3V10l5 3V5h3v15z"/>'],
 ['garment','Garment & Textile','#9333ea','<path d="M8 3l-5 3 2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z"/>'],
 ['delivery','Delivery & Driving','#1b3a9e','<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'],
 ['office','Office & Admin','#7b3fe4','<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"/>'],
 ['construction','Construction','#c9861a','<path d="M4 15a8 8 0 0 1 16 0M3 15h18v3H3zM12 7v4M9 8l1 3M15 8l-1 3"/>'],
 ['teaching','Teaching','#0e8a5f','<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>'],
 ['service','Customer Service','#2563eb','<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-2 2.5-5 2.5"/>'],
 ['security','Security','#334155','<path d="M12 3l8 3v6c0 4.5-3.5 8-8 9-4.5-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'],
 ['cleaning','Cleaning & Household','#0891b2','<path d="M14 3l-4 9M7 12h8l2 9H5z"/>'],
 ['beauty','Beauty & Spa','#d63384','<path d="M12 3c3 4 5 6.5 5 9.5a5 5 0 0 1-10 0C7 9.5 9 7 12 3z"/>'],
 ['it','IT & Tech','#0b7fc1','<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M9 9l-2 1.5L9 12M15 9l2 1.5-2 1.5"/>'],
 ['finance','Finance & Accounting','#0f766e','<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 19h0"/>'],
 ['marketing','Marketing & Media','#ea580c','<path d="M3 10v4h3l7 5V5L6 10zM16 9a3 3 0 0 1 0 6M18.5 6.5a7 7 0 0 1 0 11"/>'],
 ['health','Healthcare','#dc2626','<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'],
 ['engineering','Engineering & Technician','#475569','<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>'],
 ['agriculture','Agriculture','#15803d','<path d="M12 21V11M12 11c0-4 3-7 8-7 0 5-3 7-8 7zM12 14c0-3-2.5-5.5-7-5.5 0 4 2.5 5.5 7 5.5z"/>'],
 ['assistant','Assistant / Secretary','#7c3aed','<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 11h6M9 15h4"/>'],
 ['audit','Audit / Taxation','#0f766e','<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>'],
 ['banking','Banking / Insurance','#1d4ed8','<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>'],
 ['cashier','Cashier / Receptionist','#db2777','<rect x="3" y="10" width="18" height="10" rx="2"/><path d="M7 10V5h10v5M7 15h4"/>'],
 ['consultancy','Consultancy','#0891b2','<path d="M4 5h11v8H8l-4 3z"/><path d="M15 9h5v8l-3-2h-6v-2"/>'],
 ['design','Design','#e11d48','<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>'],
 ['hr','Human Resources','#9333ea','<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"/>'],
 ['legal','Lawyer / Legal','#0f172a','<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>'],
 ['management','Management','#b45309','<path d="M5 20V11M10 20V5M15 20v-6M20 20V9M3 20h18"/>'],
 ['purchasing','Merchandising / Purchasing','#ea580c','<circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2l2.5 11h11L21 7H6"/>'],
 ['operations','Operations','#475569','<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"/>'],
 ['project','Project Management','#2563eb','<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h4M7 17h7"/>'],
 ['quality','Quality Control','#15803d','<circle cx="12" cy="10" r="6"/><path d="M9.5 10l2 2 3.5-3.5M8.5 15l-1.5 6 5-2.5 5 2.5-1.5-6"/>'],
 ['resort','Resort / Casino','#c026d3','<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.3"/><circle cx="15" cy="15" r="1.3"/><circle cx="15" cy="9" r="1.3"/><circle cx="9" cy="15" r="1.3"/>'],
 ['telecom','Telecom','#0284c7','<path d="M12 20v-8M8.5 8.5a5 5 0 0 1 7 0M6 6a8.5 8.5 0 0 1 12 0M10.8 10.8a1.7 1.7 0 0 1 2.4 0"/>'],
 ['translation','Translation / Interpreting','#65a30d','<path d="M4 5h8M8 3v2M6 5c0 4 2 7 5 8M10 5c0 3-2 6-6 8M13 21l4-10 4 10M14.5 17.5h5"/>'],
 ['travel','Travel Agent / Tickets','#0d9488','<path d="M21 4 3 11l7 2 2 7z"/><path d="M10 13 21 4"/>'],
 ['other','Other','#8A93A6','<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>']
];
var MORE_KEYS=['assistant','audit','banking','cashier','consultancy','design','hr','legal','management','purchasing','operations','project','quality','resort','telecom','translation','travel','other'];
/* BASE RULE (owner, 2026-12-19): the first tile is "All jobs", the last tile of the 2nd row is "More jobs".
   The All tile goes in front; to keep the 2 rows full, the tile before More moves into the More card. */
(function(){var ul=document.querySelector('.jb-cats'),mo=ul&&ul.querySelector('.jb-more'),li=mo&&mo.closest('li'),last=li&&li.previousElementSibling,
  box=document.querySelector('#jbMore .jb-mcats');if(!ul||!li||ul.querySelector('.jb-cat[data-c=""]'))return;
  if(last&&box){var lb=last.querySelector('.jb-cat[data-c]');if(lb){box.insertBefore(last,box.firstElementChild);MORE_KEYS.unshift(lb.dataset.c);}}
  ul.insertAdjacentHTML('afterbegin','<li><button type="button" class="jb-cat" data-c="" aria-pressed="false" style="--c:#1b3a9e"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg><b>All jobs</b><small>(0)</small></button></li>');})();
var CN={};CATS.forEach(function(c){CN[c[0]]=c[1]});
var CC={};CATS.forEach(function(c){CC[c[0]]=c[2]});
/* example jobs – salary in USD per month; date = posted (YYYY-MM-DD) */
var JOBS=[
 {id:'j101',t:'Food Delivery Rider',co:'FoodPanda Partner Fleet',v:1,city:'Phnom Penh',area:'Toul Kork',cat:'delivery',type:'Part-time',min:250,max:400,lang:['Khmer'],permit:'no',start:'now',date:'2026-12-02',
  tags:['Flexible hours','No experience','Own motorbike'],d:'Deliver food orders around Toul Kork and BKK with your own motorbike. Choose your own shifts in the app; tips are yours.',req:['Own motorbike and driving licence','Smartphone with mobile data','Basic map reading'],ben:['Weekly pay','Fuel bonus on busy days','Rain gear provided']},
 {id:'j102',t:'Barista – Riverside Coffee House',co:'Brown Bean Café',v:1,city:'Phnom Penh',area:'Daun Penh',cat:'restaurant',type:'Full-time',min:300,max:380,lang:['English','Khmer'],permit:'help',start:'now',date:'2026-12-02',
  tags:['Training provided','Free meals'],d:'Prepare espresso drinks and serve guests in a busy riverside café. Full barista training in the first two weeks.',req:['Friendly, on time','Basic English with guests'],ben:['Staff meal every shift','Service charge share','1 day off per week + public holidays']},
 {id:'j103',t:'Hotel Front Desk Agent',co:'Angkor Riverside Hotel',v:1,city:'Siem Reap',area:'Siem Reap',cat:'hospitality',type:'Full-time',min:400,max:550,lang:['English'],permit:'help',start:'1m',date:'2026-12-01',
  tags:['English','Accommodation'],d:'Welcome international guests, handle check-in and check-out, book tours and answer questions about Siem Reap.',req:['Good spoken English','1 year in a hotel or tour desk preferred','Shift work incl. weekends'],ben:['Staff room available','Uniform and meals','Work permit support for foreigners']},
 {id:'j104',t:'Shop Sales Assistant – Phones',co:'Mobile Point Cambodia',v:1,city:'Phnom Penh',area:'Daun Penh',cat:'sales',type:'Full-time',min:280,max:450,lang:['Khmer','English'],permit:'no',start:'now',date:'2026-12-01',
  tags:['Commission','No experience'],d:'Help customers choose phones and accessories, set up new phones and handle the till.',req:['Interest in phones and gadgets','Basic English'],ben:['Base salary + commission','Staff discount']},
 {id:'j105',t:'Junior Web Developer',co:'TechZone Digital',v:1,city:'Phnom Penh',area:'Sen Sok',cat:'it',type:'Full-time',min:700,max:1200,lang:['English'],permit:'help',start:'1m',date:'2026-11-30',
  tags:['Remote days','English'],d:'Build and maintain websites and small web apps for local clients with HTML, CSS, JavaScript and Supabase.',req:['Portfolio or GitHub with real projects','Good written English','Git basics'],ben:['2 remote days a week','Laptop provided','Paid training courses']},
 {id:'j106',t:'English Teacher (Kids & Teens)',co:'Bright Future School',v:1,city:'Phnom Penh',area:'BKK1',cat:'teaching',type:'Full-time',min:1200,max:1800,lang:['English'],permit:'help',start:'3m',date:'2026-11-30',
  tags:['Visa support','TEFL'],d:'Teach English to classes of 12–18 students aged 7–16. Curriculum and materials are provided.',req:['Native or fluent English','Bachelor degree','TEFL/TESOL certificate'],ben:['Work permit and visa handled','Paid holidays','Housing allowance']},
 {id:'j107',t:'Warehouse Packer',co:'KH Express Logistics',v:0,city:'Phnom Penh',area:'Por Sen Chey',cat:'factory',type:'Full-time',min:220,max:260,lang:['Khmer'],permit:'no',start:'now',date:'2026-11-29',
  tags:['No experience','Overtime paid'],d:'Pick and pack online orders, label parcels and load delivery vans.',req:['Able to lift up to 20 kg','Reliable and on time'],ben:['Overtime paid','Lunch provided']},
 {id:'j108',t:'Spa Therapist',co:'Lotus Spa & Wellness',v:1,city:'Siem Reap',area:'Siem Reap',cat:'beauty',type:'Full-time',min:250,max:420,lang:['Khmer','English'],permit:'no',start:'1m',date:'2026-11-28',
  tags:['Tips','Training provided'],d:'Give Khmer massage, foot and body treatments to hotel and spa guests.',req:['Massage experience or willing to learn','Basic English'],ben:['Tips kept by you','Free training','Uniform']},
 {id:'j109',t:'Office Administrator',co:'Mekong Trading Co.',v:1,city:'Phnom Penh',area:'Chamkar Mon',cat:'office',type:'Full-time',min:450,max:600,lang:['Khmer','English'],permit:'no',start:'1m',date:'2026-11-27',
  tags:['Mon–Fri','English'],d:'Run the office: documents, invoices, phone calls, meeting rooms and supplies.',req:['Microsoft Office / Google Workspace','Good English and Khmer','Organised'],ben:['Monday–Friday','NSSF','13th month salary']},
 {id:'j110',t:'Construction Site Worker',co:'Golden Build Construction',v:0,city:'Sihanoukville',area:'Sihanoukville',cat:'construction',type:'Seasonal',min:300,max:400,lang:['Khmer','Chinese'],permit:'no',start:'now',date:'2026-11-26',
  tags:['Accommodation','Daily overtime'],d:'General site work on a condo project – carrying, concrete, scaffolding support.',req:['Physically fit','Safety rules followed'],ben:['Free dormitory','Helmet, boots and gloves provided']},
 {id:'j111',t:'Security Guard (Night Shift)',co:'SafeGuard Services',v:1,city:'Phnom Penh',area:'Toul Kork',cat:'security',type:'Full-time',min:260,max:320,lang:['Khmer'],permit:'no',start:'now',date:'2026-11-25',
  tags:['Night shift','Uniform'],d:'Guard a residential building at night, check visitors and do patrols.',req:['Clean record','Reliable'],ben:['Uniform','Night allowance','NSSF']},
 {id:'j112',t:'Housekeeper / Cleaner',co:'Sunrise Serviced Apartments',v:1,city:'Phnom Penh',area:'BKK1',cat:'cleaning',type:'Part-time',min:180,max:240,lang:['Khmer'],permit:'no',start:'now',date:'2026-11-24',
  tags:['Morning shift','No experience'],d:'Clean apartments, change bed linen and keep hallways tidy. Morning shift 7:00–12:00.',req:['Careful and honest'],ben:['Lunch','Annual bonus']},
 {id:'j113',t:'Tour Guide (English / Chinese)',co:'Temple Trails Tours',v:0,city:'Siem Reap',area:'Siem Reap',cat:'hospitality',type:'Seasonal',min:400,max:700,lang:['English','Chinese'],permit:'help',start:'1m',date:'2026-11-23',
  tags:['Tips','High season'],d:'Lead small groups through Angkor Wat and the temples during the high season (Dec–Apr).',req:['Licensed guide or willing to get licensed','Fluent English or Chinese'],ben:['Tips','Transport provided']},
 {id:'j115',t:'Pharmacy Assistant',co:'Healthy Life Pharmacy',v:1,city:'Phnom Penh',area:'Chamkar Mon',cat:'health',type:'Full-time',min:280,max:380,lang:['Khmer','English'],permit:'no',start:'1m',date:'2026-11-23',
  tags:['Training provided','Day shift'],d:'Help customers at the counter, find medicines on the pharmacist\'s instructions, keep shelves and stock in order.',req:['High school diploma','Careful with names and numbers','Basic English'],ben:['Training by the pharmacist','NSSF','Uniform']},
 {id:'j116',t:'Junior Accountant',co:'Angkor Supply Co.',v:1,city:'Siem Reap',area:'Siem Reap',cat:'finance',type:'Full-time',min:450,max:650,lang:['Khmer','English'],permit:'no',start:'1m',date:'2026-11-22',
  tags:['Mon–Fri','Excel'],d:'Record sales and purchases, prepare invoices, reconcile bank statements and help with monthly tax filing.',req:['Degree in accounting or finance','Excel','Good English'],ben:['Monday–Friday','13th month salary','NSSF']},
 {id:'j117',t:'Sewing Machine Operator',co:'Mekong Garment Factory',v:1,city:'Phnom Penh',area:'Por Sen Chey',cat:'garment',type:'Full-time',min:210,max:260,lang:['Khmer'],permit:'no',start:'now',date:'2026-11-21',
  tags:['Overtime paid','Free transport'],d:'Sew T-shirts and sportswear on an industrial sewing machine in a modern export factory. New workers are trained on the line.',req:['Sewing experience or willing to learn','Good eyesight and patience'],ben:['Overtime paid','Free factory bus','Attendance bonus','NSSF']},
 {id:'j118',t:'Tuk-tuk / Car Driver for Guesthouse',co:'Green Palm Guesthouse',v:0,city:'Kampot',area:'Kampot',cat:'other',type:'Part-time',min:200,max:300,lang:['Khmer','English'],permit:'no',start:'1m',date:'2026-11-20',
  tags:['Tips','Flexible hours'],d:'Pick up guests from the bus station, drive them to Kep, Bokor and the pepper farms, and help at the reception when quiet.',req:['Driving licence','Basic English'],ben:['Tips','Meals']},
 {id:'j119',t:'Kitchen Helper / Cook Assistant',co:'Mekong Kitchen Restaurant',v:1,city:'Siem Reap',area:'Siem Reap',cat:'restaurant',type:'Full-time',min:220,max:300,lang:['Khmer'],permit:'no',start:'now',date:'2026-11-19',
  tags:['Free meals','No experience'],d:'Prepare vegetables and ingredients, help the cooks during service and keep the kitchen clean.',req:['Clean and quick','Able to stand for long shifts'],ben:['2 meals per shift','Service charge share']},
 {id:'j120',t:'Call Center Agent (English)',co:'Asia Connect Services',v:1,city:'Phnom Penh',area:'Sen Sok',cat:'service',type:'Full-time',min:400,max:550,lang:['English','Khmer'],permit:'help',start:'1m',date:'2026-11-18',
  tags:['English','Training provided'],d:'Answer customer calls and chats for an international client, solve simple problems and log every case.',req:['Good spoken English','Basic computer skills'],ben:['Paid training','Night shift allowance','NSSF']},
 {id:'j121',t:'Electrician / Maintenance Technician',co:'Riverside Condo Management',v:0,city:'Phnom Penh',area:'Chroy Changvar',cat:'engineering',type:'Full-time',min:350,max:500,lang:['Khmer'],permit:'no',start:'now',date:'2026-11-17',
  tags:['Tools provided','On-call bonus'],d:'Fix electrical, plumbing and air-con problems in a 30-floor condo building and do monthly checks.',req:['Electrical or technical certificate','2 years of experience'],ben:['Tools and uniform','On-call bonus','NSSF']},
 {id:'j122',t:'Farm Worker – Pepper Plantation',co:'Kampot Pepper Farm',v:1,city:'Kampot',area:'Kampot',cat:'agriculture',type:'Seasonal',min:180,max:240,lang:['Khmer'],permit:'no',start:'1m',date:'2026-11-16',
  tags:['Accommodation','Harvest season'],d:'Pick, sort and dry Kampot pepper during the harvest season (Feb–May).',req:['Able to work outdoors'],ben:['Free room on the farm','Meals']},
 {id:'j123',t:'Hotel Receptionist / Cashier',co:'Royal Palm Boutique Hotel',v:1,city:'Phnom Penh',area:'BKK1',cat:'cashier',type:'Full-time',min:350,max:450,lang:['English','Khmer'],permit:'no',start:'now',date:'2026-11-15',
  tags:['English','Uniform'],d:'Welcome guests, take payments at the front desk and the café, answer calls and keep the daily cash report.',req:['Good English','Careful with money','Shift work'],ben:['Meals','Service charge share','NSSF']},
 {id:'j124',t:'Chinese – Khmer Interpreter',co:'Golden Bridge Trading',v:1,city:'Phnom Penh',area:'Chamkar Mon',cat:'translation',type:'Full-time',min:700,max:1000,lang:['Chinese','Khmer'],permit:'help',start:'1m',date:'2026-11-14',
  tags:['Chinese','Office hours'],d:'Interpret in meetings and on site visits, translate contracts and messages between Chinese managers and Khmer staff.',req:['Fluent Chinese and Khmer','Good written skills'],ben:['Phone allowance','13th month salary']},
 {id:'j125',t:'Bank Teller',co:'Mekong Commercial Bank',v:1,city:'Battambang',area:'Battambang',cat:'banking',type:'Full-time',min:400,max:520,lang:['Khmer','English'],permit:'no',start:'1m',date:'2026-11-13',
  tags:['Mon–Fri','Training provided'],d:'Serve customers at the counter: deposits, withdrawals, transfers and account questions.',req:['Degree in finance or business','Accurate with numbers'],ben:['Health insurance','13th month salary','NSSF']},
 {id:'j114',t:'Marketing Intern',co:'PHSAR Media Lab',v:0,city:'Phnom Penh',area:'BKK1',cat:'marketing',type:'Internship',min:150,max:200,lang:['English','Khmer'],permit:'no',start:'1m',date:'2026-11-22',
  tags:['Students welcome','Certificate'],d:'Help create Facebook, TikTok and Telegram posts, take product photos and track results.',req:['Student or recent graduate','Phone camera skills'],ben:['Certificate','Flexible hours for classes']}
];
var START={now:'Immediately','1m':'Within 1 month','3m':'Within 3 months'};
var BADGE='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="r" d="M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2z"/><path class="k" d="M8.5 12.2l2.4 2.4 4.6-4.8"/></svg>';
var IC={
 pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
 clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
 cash:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
 cal:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
 tg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M20.7 4.1 3.1 10.9c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 1.7 5.3c.2.6.1.8.7.8.5 0 .7-.2.9-.5l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.3c.3-1.2-.5-1.8-1.4-1.5z"/></svg>',
 call:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
 share:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/></svg>',
 close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 heart:'<svg viewBox="0 0 26 22" aria-hidden="true"><path d="M13 20.5S2 14.2 2 7.3A5.3 5.3 0 0 1 13 4.6a5.3 5.3 0 0 1 11 2.7C24 14.2 13 20.5 13 20.5z"/></svg>'
};
/* real ads: the advertiser's own phone / Telegram (owner, 2026-12-21: "old meg"); examples keep PHSAR.ASIA support */
function telOf(x){var p=String(x.phone||'').replace(/[^\d+]/g,'');if(!p)return PHONE;if(p.charAt(0)==='+')return p;if(p.charAt(0)==='0'&&p.charAt(1)!=='0')return '+855'+p.slice(1);return p.length<=9?'+855'+p:'+'+p.replace(/^00/,'')}
function tgOf(x){var t=String(x.tg||'').trim().replace(/^@/,'').replace(/^(https?:\/\/)?(t\.me|telegram\.me)\//i,'');return /^[A-Za-z][\w]{3,31}$/.test(t)?t:'phsar_asia'}
var PHONE='+855963068590',PER=12;   /* 12 = full rows of 4, 3 and 2 */
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){return n==null||isNaN(n)?'Negotiable':'$'+Number(n).toLocaleString('en-US')}
function pay(j){return j.min==null?'Negotiable':money(j.min)+(j.max&&j.max!==j.min?'–'+money(j.max):'')+' / month'}
function day(s){var p=s.split('-');return (+p[2])+' '+MON[+p[1]-1]+' '+p[0]}
function logo(j){var c=CC[j.cat]||'#1b3a9e';return '<span class="jb-logo" style="--lc:'+c+';--lb:'+c+'1a">'+esc(j.co.charAt(0))+'</span>'}
/* REAL JOBS (owner, 2026-12-21: "amint valaki hirdet, így eltűnik"): jobs posted on /post or with the Telegram bot
   (category Jobs, from Supabase via /api/live + js/live.js) replace ALL the example jobs as soon as there is at least one */
var REAL=(function(){var L=window.PH_LISTINGS||[],S=window.PH_SELLERS||{},K={};CATS.forEach(function(c){K[c[1].toLowerCase()]=c[0]});
 return L.filter(function(l){return l.live&&l.cat==='Jobs'}).map(function(l){var s=S[l.seller]||{},sp={};(l.specs||[]).forEach(function(x){sp[x[0]]=x[1]});
  return {id:l.id,t:l.title,co:s.name||'Employer',v:s.verified?1:0,city:l.city||'Phnom Penh',area:l.area||l.city||'',cat:K[String(l.subcat||'').toLowerCase()]||'other',
   type:sp['Job type']||'Full-time',min:l.n,max:l.n,lang:[],permit:'',start:'',date:String(l.created||'').slice(0,10)||new Date().toISOString().slice(0,10),
   tags:[],d:l.desc||'',req:[],ben:[],pimg:l.ownPhoto?l.photos[0]:'',tg:s.tg||'',phone:s.phone||'',real:true};});})();
if(REAL.length){JOBS=REAL;var exNote=document.querySelector('.jb-note');if(exNote)exNote.remove();}
var byId={};JOBS.forEach(function(j,i){j.i=i;byId[j.id]=j});

/* ---------- state + filters ---------- */
var st={q:'',city:'',cat:'',type:'',sal:0,lang:'',permit:'',start:'',sort:'',page:1};
var $=function(id){return document.getElementById(id)};
var rows=$('jbRows'),cnt=$('jbCount'),empty=$('jbEmpty'),pages=$('jbPages'),reset=$('jbReset'),fm=$('jbFm'),fbtn=$('jbFBtn'),
 chipsBox=document.querySelector('.jb-search .hs-chips'),fn=fbtn.querySelector('.hs-n'),done=fm.querySelector('.fm-done span');
var SELS={city:'jbCity',cat:'jbCat',type:'jbType',sal:'jbSal',lang:'jbLang',permit:'jbPermit',start:'jbStart'};
function match(j,skipCat){
 if(st.city&&j.city!==st.city)return false;
 if(!skipCat&&st.cat&&j.cat!==st.cat)return false;
 if(st.type&&j.type!==st.type)return false;
 if(st.sal&&j.max<st.sal)return false;
 if(st.lang&&j.lang.indexOf(st.lang)<0)return false;
 if(st.permit&&j.permit!==st.permit)return false;
 if(st.start){var o={now:1,'1m':2,'3m':3};if(o[j.start]>o[st.start])return false;}
 if(st.q){var h=(j.t+' '+j.co+' '+j.city+' '+j.area+' '+CN[j.cat]+' '+j.type+' '+j.tags.join(' ')+' '+j.lang.join(' ')).toLowerCase();
  if(st.q.toLowerCase().split(/\s+/).some(function(w){return w&&h.indexOf(w)<0}))return false;}
 return true;
}
var SORT={
 '':function(a,b){return b.date.localeCompare(a.date)||a.i-b.i},
 high:function(a,b){return b.max-a.max||b.min-a.min},
 low:function(a,b){return a.min-b.min||a.max-b.max}
};
/* one photo per category (Unsplash), shown whole like on the start-page cards (blurred copy fills the edges) */
var PH={sales:'1441986300917-64674bd600d8',hospitality:'1566073771259-6a8506099945',restaurant:'1556910103-1c02745aae4d',factory:'1586528116311-ad8dd3c8310d',
 garment:'1605518216938-7c31b7b14ad0',delivery:'1526367790999-0150786686a2',office:'1497366216548-37526070297c',construction:'1504307651254-35680f356dfd',
 teaching:'1503676260728-1c00da094a0b',service:'1553877522-43269d4ea984',security:'1558002038-1055907df827',cleaning:'1581578731548-c64695cc6952',
 beauty:'1544161515-4ab6ce6db874',it:'1461749280684-dccba630e2f6',finance:'1554224155-6726b3ff858f',marketing:'1460925895917-afdab827c52f',
 health:'1587854692152-cbe660dbde88',engineering:'1581092160562-40aa08e78837',agriculture:'1500937386664-56d1dfef3854',other:'1521791136064-7986c2920216'};
function photo(j,w){if(j.pimg)return j.pimg;var id=j.img||PH[j.cat]||PH.other;return 'https://images.unsplash.com/photo-'+id+'?auto=format&fit=max&w='+w+'&q='+(w<100?40:70)}
function card(j,small){
 /* job CARD like the start-page listings (owner, 2026-12-04): photo on top with the salary written on it (white pill),
    Example tag and Save on the photo; under it the title, company + Verified, place · type. 6 per row PC, 4 tablet, 2 phones */
 var sal=money(j.min)+(j.max&&j.max!==j.min?'–'+money(j.max):'');
 return '<a class="jb-card'+(small?' sm':'')+'" href="/jobs?j='+esc(j.id)+'" data-job="'+esc(j.id)+'" data-rv>'+
  '<span class="jb-ph" style="--bg:url(\''+photo(j,60)+'\')"><img src="'+photo(j,600)+'" alt="'+esc(j.t)+'" loading="lazy" decoding="async">'+
   (j.real?'':'<span class="jb-ex">Example</span>')+
   (small?'':'<button type="button" class="jb-heart'+(saved(j.id)?' on':'')+'" data-save="'+esc(j.id)+'" aria-label="Save job">'+IC.heart+'</button>')+
   '<span class="jb-price">'+esc(j.min==null?'Negotiable':sal)+(j.min==null?'':'<small>/ month</small>')+'</span>'+
  '</span>'+
  '<span class="jb-cb">'+
   '<h3 class="jb-t">'+esc(j.t)+'</h3>'+
   '<span class="jb-co"><span>'+esc(j.co)+'</span>'+(j.v?'<span class="jb-vb" title="Verified employer – company and phone checked by PHSAR.ASIA">'+BADGE+'</span>':'')+'</span>'+
   '<span class="jb-meta"><span>'+esc(j.city)+'</span><span class="jb-ty">'+esc(j.type)+'</span></span>'+
  '</span>'+
 '</a>';
}
/* saved jobs, per browser */
function savedList(){try{return JSON.parse(localStorage.getItem('phJobsSaved')||'[]')}catch(e){return []}}
function saved(id){return savedList().indexOf(id)>=0}
function toggleSave(id){var l=savedList(),i=l.indexOf(id);if(i<0)l.push(id);else l.splice(i,1);try{localStorage.setItem('phJobsSaved',JSON.stringify(l))}catch(e){}return i<0}

function tiles(){
 [].forEach.call(document.querySelectorAll('.jb-cat[data-c]'),function(b){
  var k=b.dataset.c,n=JOBS.filter(function(j){return (!k||j.cat===k)&&match(j,true)}).length;
  b.querySelector('small').textContent='('+n+')';
  b.classList.toggle('on',st.cat===k);b.setAttribute('aria-pressed',st.cat===k);
 });
}
/* the red top button is the path – Home / Jobs / IT – like every category (owner base rule, 2026-12-19; js/crumbs.js) */
function crumb(){var el=document.querySelector('.ph-cclose');if(!el||!window.PHCrumb)return;
 var it=[{l:'Home',go:function(){location.href='/start/';}},{l:'Jobs',go:function(){st.cat='';syncSel('cat','');mfOpen(false);update();}}];
 if(st.cat)it.push({l:CN[st.cat]||st.cat,go:function(){}});PHCrumb(el,it);}
function render(){
 crumb();
 var r=JOBS.filter(function(j){return match(j)}).sort(SORT[st.sort]||SORT['']);
 var np=Math.max(1,Math.ceil(r.length/PER));if(st.page>np)st.page=np;
 rows.innerHTML=r.slice((st.page-1)*PER,st.page*PER).map(function(j){return card(j)}).join('');
 cnt.textContent='('+r.length+')';
 empty.hidden=!!r.length;rows.hidden=!r.length;
 var h='';if(np>1){h='<button type="button" data-pg="'+(st.page-1)+'"'+(st.page===1?' disabled':'')+' aria-label="Previous page">‹</button>';
  for(var i=1;i<=np;i++)h+='<button type="button" data-pg="'+i+'"'+(i===st.page?' class="on" aria-current="page"':'')+'>'+i+'</button>';
  h+='<button type="button" data-pg="'+(st.page+1)+'"'+(st.page===np?' disabled':'')+' aria-label="Next page">›</button>';}
 pages.innerHTML=h;pages.hidden=np<2;
 tiles();
 chips(r.length);
 moreTile();
}
/* More tile (owner, 2026-12-04): opens the other categories as the centred card; while one of them is open it shows in red */
var moreBtn=document.querySelector('.jb-more'),mf=$('jbMore');
function icon(k){for(var i=0;i<CATS.length;i++)if(CATS[i][0]===k)return CATS[i][3];return ''}
function moreTile(){
 var on=MORE_KEYS.indexOf(st.cat)>=0,n=JOBS.filter(function(j){return MORE_KEYS.indexOf(j.cat)>=0&&match(j,true)}).length;
 moreBtn.classList.toggle('on',on);moreBtn.setAttribute('aria-pressed',on);
 moreBtn.querySelector('b').textContent=on?CN[st.cat]:'More jobs';
 moreBtn.querySelector('small').textContent='('+(on?JOBS.filter(function(j){return j.cat===st.cat&&match(j,true)}).length:n)+')';
 moreBtn.querySelector('svg').innerHTML=on?icon(st.cat):'<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>';
 moreBtn.style.setProperty('--c',on?CC[st.cat]:'#1b3a9e');
}
function mfOpen(on){
 if(on){mf.hidden=false;document.documentElement.classList.add('fm-open');requestAnimationFrame(function(){mf.classList.add('open')});moreBtn.setAttribute('aria-expanded','true');}
 else{if(mf.hidden)return;mf.classList.remove('open');document.documentElement.classList.remove('fm-open');moreBtn.setAttribute('aria-expanded','false');
  setTimeout(function(){if(!mf.classList.contains('open'))mf.hidden=true},260);}
}
mf.addEventListener('click',function(e){
 if(e.target.closest('[data-mf-close]')){mfOpen(false);return;}
 var b=e.target.closest('.jb-cat[data-c]');if(!b)return;
 st.cat=st.cat===b.dataset.c?'':b.dataset.c;syncSel('cat',st.cat);mfOpen(false);update();
 var l=$('jbListH');if(l&&l.getBoundingClientRect().top>innerHeight-160)setTimeout(function(){l.scrollIntoView({behavior:'smooth',block:'start'})},300);
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!mf.hidden)mfOpen(false);});
/* the tags stay on ONE line (owner, 2026-12-04) – only the tags that fit whole are shown (all of them are in the job window) */
function fitTags(){
 [].forEach.call(rows.querySelectorAll('.jb-tags'),function(t){
  var i=t.children,k;for(k=0;k<i.length;k++)i[k].hidden=false;
  var r=t.getBoundingClientRect().right;
  for(k=1;k<i.length;k++)if(i[k].getBoundingClientRect().right>r+0.5){for(;k<i.length;k++)i[k].hidden=true;}
 });
}
var fitT=0;addEventListener('resize',function(){clearTimeout(fitT);fitT=setTimeout(fitTags,120)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitTags);
/* active filters = red chips under the search row (× removes one), count on the Filters button, live count in the box */
var ACT=[];
function chips(n){
 ACT=[];Object.keys(SELS).forEach(function(k){var s=$(SELS[k]);if(s.value)ACT.push({k:k,t:s.options[s.selectedIndex].textContent});});
 chipsBox.innerHTML=ACT.map(function(a,i){return '<button type="button" class="hs-chip" data-i="'+i+'" aria-label="Remove '+esc(a.t)+'"><span>'+esc(a.t)+'</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'}).join('');
 chipsBox.hidden=!ACT.length;fn.hidden=!ACT.length;fn.textContent=ACT.length;fbtn.classList.toggle('on',!!ACT.length);
 done.textContent=n?'Show '+n+(n===1?' job':' jobs'):'No jobs – change the filters';
}
chipsBox.addEventListener('click',function(e){var b=e.target.closest('.hs-chip');if(!b||!ACT[+b.dataset.i])return;var k=ACT[+b.dataset.i].k;st[k]=k==='sal'?0:'';syncSel(k,'');update();});
function fmOpen(on){
 if(on){fm.hidden=false;document.documentElement.classList.add('fm-open');requestAnimationFrame(function(){fm.classList.add('open')});fbtn.setAttribute('aria-expanded','true');}
 else{if(fm.hidden)return;fm.classList.remove('open');document.documentElement.classList.remove('fm-open');fbtn.setAttribute('aria-expanded','false');
  setTimeout(function(){if(!fm.classList.contains('open'))fm.hidden=true},260);}
}
fbtn.addEventListener('click',function(){fmOpen(true)});
fm.addEventListener('click',function(e){if(e.target.closest('[data-fm-close]')){fmOpen(false);if(e.target.closest('.fm-done')){var l=$('jbListH');if(l&&l.getBoundingClientRect().top>innerHeight-160)setTimeout(function(){l.scrollIntoView({behavior:'smooth',block:'start'})},280);}}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!fm.hidden&&!document.querySelector('.pk:not([hidden])'))fmOpen(false);});
/* filter change: the list fades out, then the new rows fade in (js/reveal.js arms the new nodes) */
var ft=0;
function update(keepPage){
 if(!keepPage)st.page=1;clearTimeout(ft);
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){render();return;}
 rows.classList.add('cx-out');
 ft=setTimeout(function(){rows.classList.remove('cx-out');render();},200);
}
function syncSel(k,v){var s=$(SELS[k]);if(s&&s.value!==String(v||''))s.value=v||'';}
var qIn=$('jbQ'),qClr=document.querySelector('.jb-search .hs-clr');
qIn.addEventListener('input',function(){st.q=qIn.value.trim();qClr.hidden=!qIn.value;update();});
qClr.addEventListener('click',function(){qIn.value='';st.q='';qClr.hidden=true;qIn.focus();update();});
Object.keys(SELS).forEach(function(k){$(SELS[k]).addEventListener('change',function(){st[k]=k==='sal'?+this.value||0:this.value;update();});});
['jbSort','jbSort2'].forEach(function(id){$(id).addEventListener('change',function(){st.sort=this.value;var o=$(id==='jbSort'?'jbSort2':'jbSort');if(o.value!==this.value)o.value=this.value;update();});});
$('jbForm').addEventListener('submit',function(e){e.preventDefault();qIn.blur();
 var l=document.getElementById('jbListH');if(l)l.scrollIntoView({behavior:'smooth',block:'start'});});
document.querySelector('.jb-cats').addEventListener('click',function(e){
 var b=e.target.closest('.jb-cat');if(!b)return;
 if(b.classList.contains('jb-more')){if(b.classList.contains('on')){st.cat='';syncSel('cat','');update();}else mfOpen(true);return;}
 st.cat=st.cat===b.dataset.c?'':b.dataset.c;syncSel('cat',st.cat);update();
 /* the jobs must be seen to change: bring the list into view if it is below the screen */
 var l=$('jbListH');if(l&&l.getBoundingClientRect().top>innerHeight-160)setTimeout(function(){l.scrollIntoView({behavior:'smooth',block:'start'})},220);
});
pages.addEventListener('click',function(e){var b=e.target.closest('[data-pg]');if(!b||b.disabled)return;
 st.page=+b.dataset.pg;update(true);var l=$('jbListH');if(l)l.scrollIntoView({behavior:'smooth',block:'start'});});
reset.addEventListener('click',function(){
 st.q='';qIn.value='';qClr.hidden=true;Object.keys(SELS).forEach(function(k){st[k]=k==='sal'?0:'';syncSel(k,'');});update();
});
/* ?q= / ?cat= / ?city= in the address pre-fill the filters (e.g. footer and category links) */
(function(){var p=new URLSearchParams(location.search);
 if(p.get('q')){qIn.value=p.get('q');st.q=p.get('q');qClr.hidden=false;}
 if(p.get('cat')&&CN[p.get('cat')]){st.cat=p.get('cat');syncSel('cat',st.cat);}
 if(p.get('city')){st.city=p.get('city');syncSel('city',st.city);if($(SELS.city).value!==st.city)st.city='';}})();
render();

/* ---------- job window ---------- */
var dlg=null,cur=null,pushed=false,lastFocus=null;
function build(){
 dlg=document.createElement('div');dlg.className='jw';dlg.hidden=true;
 dlg.innerHTML='<div class="jw-back" data-jw="close"></div><div class="jw-box" role="dialog" aria-modal="true" aria-labelledby="jwTitle">'+
  '<button type="button" class="jw-x" data-jw="close" aria-label="Close">'+IC.close+'</button><div class="jw-scroll"></div>'+
  '<p class="jw-toast" role="status" aria-live="polite"></p></div>';
 document.body.appendChild(dlg);
 dlg.addEventListener('click',onClick);
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&dlg&&!dlg.hidden&&!document.querySelector('.pk:not([hidden])'))close();});
}
function more(j){
 /* same category first, then same city, then newest – 4 jobs = 2 complete rows */
 return JOBS.filter(function(x){return x!==j}).sort(function(a,b){
  return ((b.cat===j.cat)-(a.cat===j.cat))||((b.city===j.city)-(a.city===j.city))||b.date.localeCompare(a.date);}).slice(0,4);
}
function fill(j){
 var sc=dlg.querySelector('.jw-scroll'),msg=encodeURIComponent('Hello, I am interested in the job "'+j.t+'" on PHSAR.ASIA.');
 sc.innerHTML=
  '<div class="jw-head">'+logo(j)+'<div class="jw-id"><h2 id="jwTitle">'+esc(j.t)+'</h2>'+
   '<p class="jw-sub"><span><b>'+esc(j.co)+'</b></span>'+(j.v?'<span class="jb-vb">'+BADGE+'<span>Verified employer</span></span>':'')+'<span>'+IC.pin+esc(j.area&&j.area!==j.city?j.area+', '+j.city:j.city)+'</span><span>'+IC.cal+'Posted '+day(j.date)+'</span></p></div></div>'+
  '<div class="jw-facts">'+
   '<div class="pay"><small>Salary</small><b>'+esc(pay(j))+'</b></div>'+
   '<div><small>Job type</small><b>'+esc(j.type)+'</b></div>'+
   '<div><small>Category</small><b>'+esc(CN[j.cat])+'</b></div>'+
   (j.real?'<div><small>Location</small><b>'+esc(j.area&&j.area!==j.city?j.area+', '+j.city:j.city)+'</b></div>'+
     '<div><small>Posted</small><b>'+esc(day(j.date))+'</b></div>'+'<div><small>Employer</small><b>'+esc(j.co)+'</b></div>':
   '<div><small>Start</small><b>'+esc(START[j.start])+'</b></div>'+
   '<div><small>Language</small><b>'+esc(j.lang.join(', '))+'</b></div>'+
   '<div><small>Work permit help</small><b>'+(j.permit==='help'?'Included':'Not needed')+'</b></div>')+
  '</div>'+
  '<div class="jw-acts">'+
   '<a class="jw-btn tg" href="https://t.me/'+esc(tgOf(j))+'?text='+msg+'" target="_blank" rel="noopener">'+IC.tg+'<span class="l">Apply on Telegram</span><span class="s">Telegram</span></a>'+
   (telOf(j)===PHONE?'<a class="jw-btn wa" href="https://wa.me/'+PHONE.slice(1)+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="none" fill="currentColor" d="M12 2.2A9.7 9.7 0 0 0 3.7 16.9L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z"/></svg><span>WhatsApp</span></a>':
    '<a class="jw-btn call" href="tel:'+esc(telOf(j))+'">'+IC.call+'<span>Call</span></a>')+   /* owner, 2026-12-23: nobody calls him – his own number gets WhatsApp instead of Call */
   '<button type="button" class="jw-btn" data-jw="share">'+IC.share+'<span>Share</span></button></div>'+
  (j.real?'':'<p class="jw-ex"><b>Example offer.</b> This job is only an example – it shows how employers\' offers will look here. Real offers will replace it soon.</p>')+
  (j.d?'<div class="jw-sec"><h3>About the job</h3><p>'+esc(j.d)+'</p></div>':'')+
  (j.req.length?'<div class="jw-sec"><h3>Requirements</h3><ul>'+j.req.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>':'')+
  (j.ben.length?'<div class="jw-sec"><h3>What you get</h3><ul>'+j.ben.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>':'')+
  (j.v?'<p class="jw-ver">'+BADGE+'<span><b>Verified employer.</b> Company and phone number checked by PHSAR.ASIA. The badge shows on every job of this employer.</span></p>':'')+
  (more(j).length?'<h3 class="jw-mh">More jobs</h3><div class="jw-more">'+more(j).map(function(x){return card(x,true)}).join('')+'</div>':'')+
  '<h3 class="jw-mh">Job categories</h3><div class="jw-cats">'+CATS.map(function(c){return '<button type="button" data-jc="'+c[0]+'">'+esc(c[1])+'</button>'}).join('')+'</div>'+
  '<p class="jw-safe">Never pay an employer to get a job. Meet at the company\'s address, and report suspicious offers to PHSAR.ASIA.</p>';
 sc.scrollTop=0;
}
function open(id,push){
 var j=byId[id];if(!j)return;if(!dlg)build();
 if(dlg.hidden)lastFocus=document.activeElement;cur=j;fill(j);
 dlg.hidden=false;document.documentElement.classList.add('jw-lock');
 requestAnimationFrame(function(){requestAnimationFrame(function(){dlg.classList.add('open');});});
 if(push){if(pushed)history.replaceState({jw:id},'','/jobs?j='+encodeURIComponent(id));else{history.pushState({jw:id},'','/jobs?j='+encodeURIComponent(id));pushed=true;}}
 setTimeout(function(){var b=dlg.querySelector('.jw-x');if(b)b.focus({preventScroll:true});},60);
}
function shut(){if(!dlg||dlg.hidden)return;dlg.classList.remove('open');document.documentElement.classList.remove('jw-lock');cur=null;
 setTimeout(function(){if(!dlg.classList.contains('open'))dlg.hidden=true;},350);
 if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}}
function close(){if(pushed){pushed=false;history.back();}else{shut();var q=new URLSearchParams(location.search);q.delete('j');q=q.toString();history.replaceState(null,'',location.pathname+(q?'?'+q:''));}}
function toast(t){var el=dlg.querySelector('.jw-toast');el.textContent=t;el.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(function(){el.classList.remove('on')},2200)}
function onClick(e){
 var a=e.target.closest('[data-job]');
 if(a&&!e.button&&!e.metaKey&&!e.ctrlKey){e.preventDefault();open(a.dataset.job,true);return;}
 var c=e.target.closest('[data-jc]');
 if(c){st.cat=c.dataset.jc;syncSel('cat',st.cat);close();update();
  setTimeout(function(){var l=$('jbListH');if(l)l.scrollIntoView({behavior:'smooth',block:'start'});},380);return;}
 var b=e.target.closest('[data-jw]');if(!b)return;
 if(b.dataset.jw==='close')close();
 else if(b.dataset.jw==='share'&&cur){var u=location.origin+'/jobs?j='+encodeURIComponent(cur.id);
  if(navigator.share)navigator.share({title:cur.t+' – '+cur.co+' | PHSAR.ASIA',url:u}).catch(function(){});
  else if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(function(){toast('Link copied')},function(){prompt('',u)});
  else prompt('',u);}
}
rows.addEventListener('click',function(e){
 var h=e.target.closest('[data-save]');
 if(h){e.preventDefault();e.stopPropagation();h.classList.toggle('on',toggleSave(h.dataset.save));return;}
 var a=e.target.closest('[data-job]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();open(a.dataset.job,true);
});
addEventListener('popstate',function(){
 var id=new URLSearchParams(location.search).get('j');
 if(id&&byId[id]){if(!cur||cur.id!==id)open(id,false);pushed=true;}
 else{pushed=false;shut();}
});
var first=new URLSearchParams(location.search).get('j');if(first&&byId[first])open(first,false);
window.PHJobs={open:open,close:close};
})();
