/* PHSAR.ASIA – Services page (/services). Owner, 2026-12-04: "Építsd fel a service oldalt, legyenek alkalmazva a portál
   szabályai és a khmer24.com nézd le a kategóriákat, igény szerint bővítsd őket".
   Categories: Khmer24's 24 Services categories (Accounting, Financial Services, Travel & Tourism, Automotive, Advertising & Media,
   Bridal Services, Cleaning & Maid, Construction/Arch./Interiors, Education & Training, Engineering, Insurance, Massage & Spa,
   Hospitality, Health/Medical, IT & Telecom, Interior Design & Renovation, Legal, Movers & Logistics, Plumbing & Electrical,
   Property & Real Estate, Science, Supply Chain, Printing & Publishing, Other) – overlapping ones merged, and the services people
   look for most in Cambodia added (Air-con & appliances, phone & computer repair, beauty & salon, visa & translation, events &
   catering, photo & video, pets). 24 tiles = 3 full rows of 8 on PC; tapping a tile shows its own services as a row underneath
   (the Electronics pattern). Same building blocks and rules as the Jobs page (js/jobs.js): pickers open as the centred card
   (js/picker.js), all content fades in (js/reveal.js), tile/filter grids have only complete rows, a service opens as a window
   over the page (X, Esc, backdrop or Back closes it) with more services and categories underneath, and the Verified badge
   belongs to the provider. ?s=<id> opens a service directly (shareable), ?cat= / ?sub= / ?q= / ?city= pre-fill the filters.
   The services below are EXAMPLES ONLY until real ones come in; later everything comes from Supabase. */
(function(){
/* [key, name, colour, icon, [sub-services]] */
var CATS=[
 ['home','Home Repair','#e3201b','<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-.6-.6-2.6z"/>',
   ['Plumbing','Electrical','Handyman','Locksmith','Water pumps','Solar panels','Roof & leaks','Doors & windows']],
 ['aircon','Air-con & Appliances','#0b7fc1','<rect x="2.5" y="4" width="19" height="8" rx="1.5"/><path d="M5.5 9h13M8 15c-1 1.5-1 3 0 4.5M12 15c-1 1.5-1 3 0 4.5M16 15c-1 1.5-1 3 0 4.5"/>',
   ['Air-con cleaning','Air-con repair','Air-con install','Fridge repair','Washing machine','Water heater','TV repair','Generators']],
 ['cleaning','Cleaning & Maid','#0891b2','<path d="M14 3l-4 9M7 12h8l2 9H5z"/>',
   ['House cleaning','Deep cleaning','Office cleaning','Maid & nanny','Laundry','Sofa & carpet','Pest control','Gardening']],
 ['movers','Movers & Delivery','#1b3a9e','<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
   ['House moving','Office moving','Truck rental','Delivery','Courier','Storage','Shipping & cargo','Customs clearing']],
 ['construction','Construction','#c9861a','<path d="M4 15a8 8 0 0 1 16 0M3 15h18v3H3zM12 7v4M9 8l1 3M15 8l-1 3"/>',
   ['Building','Architects','Engineering','Renovation','Painting','Tiling','Welding & steel','Surveying']],
 ['interior','Interior Design','#9333ea','<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 11h18v5H3zM5 16v3M19 16v3"/>',
   ['Interior design','Furniture making','Kitchens','Curtains & blinds','Ceilings','Flooring','Wallpaper','Lighting']],
 ['auto','Auto Services','#334155','<path d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11M4 11h16v5H4zM6 16v2M18 16v2"/>',
   ['Car repair','Motorbike repair','Car wash','Window tint','Tyres','Car paint & body','Driving lessons','Car rental with driver']],
 ['techrepair','Phone & PC Repair','#f26a1b','<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
   ['Phone repair','Screen replacement','Laptop repair','Data recovery','Printer repair','CCTV install','Software & Windows','Game consoles']],
 ['it','IT & Web','#0e7490','<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M9 9l-2 1.5L9 12M15 9l2 1.5-2 1.5"/>',
   ['Websites','Apps','Online shops','Hosting & domains','Networks & Wi-Fi','IT support','Telecom & internet','Social media']],
 ['beauty','Beauty & Spa','#d63384','<path d="M12 3c3 4 5 6.5 5 9.5a5 5 0 0 1-10 0C7 9.5 9 7 12 3z"/>',
   ['Massage','Spa','Hair salon','Nails','Make-up','Barber','Lashes & brows','Skin care']],
 ['health','Health & Medical','#dc2626','<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
   ['Clinics','Dentists','Home nursing','Physiotherapy','Eye care','Lab tests','Pharmacy delivery','Fitness trainers']],
 ['education','Education & Training','#0e8a5f','<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
   ['English lessons','Khmer lessons','Chinese lessons','Tutoring','Music lessons','Computer courses','Swimming','Driving school']],
 ['visa','Visa & Translation','#7b3fe4','<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8.5 17h7"/>',
   ['Visa extension','Work permit','Translation','Interpreters','Notary & documents','Company registration','Driving licence','Passport photos']],
 ['accounting','Accounting & Tax','#0f766e','<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 19h0"/>',
   ['Bookkeeping','Tax filing','Payroll','Audit','Company accounts','Patent tax','Consulting','Business plans']],
 ['travel','Travel & Tours','#0284c7','<path d="M2.5 19h19M3.5 15.5l5-1 9.5-7.5a2 2 0 0 0-2.5-3L6 11.5l-3-.5 1.5 2.5z"/>',
   ['Tours','Tour guides','Flights & tickets','Hotel booking','Bus & taxi','Boat trips','Visa runs','Hospitality staff']],
 ['events','Events & Catering','#ea580c','<path d="M5 21l4-12 6 6zM14 3l1 2M19 5l-2 1M20 10l-2-.3M9 9l2-2M13 11l3-3"/>',
   ['Catering','Event planning','DJ & music','Sound & lights','Tents & chairs','Party rentals','Cakes','Flowers']],
 ['wedding','Wedding & Bridal','#db2777','<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
   ['Bridal make-up','Wedding dresses','Wedding photos','Decoration','Wedding planners','Monks & ceremony','Invitations','Wedding cars']],
 ['photo','Photo & Video','#475569','<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
   ['Photographers','Videographers','Drone filming','Product photos','Video editing','Photo studio','Live streaming','Printing photos']],
 ['marketing','Marketing & Printing','#e11d48','<path d="M3 10v4h3l7 5V5L6 10zM16 9a3 3 0 0 1 0 6M18.5 6.5a7 7 0 0 1 0 11"/>',
   ['Printing','Signs & banners','Advertising','Graphic design','Logos & branding','Publishing','T-shirt printing','Facebook & TikTok ads']],
 ['legal','Legal','#0f172a','<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
   ['Lawyers','Contracts','Property law','Family law','Business law','Disputes','Labour law','Immigration law']],
 ['finance','Insurance & Finance','#15803d','<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5h.01M17.5 14.5h.01"/>',
   ['Car insurance','Health insurance','Home insurance','Life insurance','Loans','Money transfer','Currency exchange','Financial advice']],
 ['property','Property Services','#b45309','<path d="M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-6h4v6"/>',
   ['Property agents','Property management','Valuation','Land titles','Condo services','Rental help','Inspections','Home staging']],
 ['pets','Pet Services','#a16207','<circle cx="5.5" cy="10" r="1.8"/><circle cx="9.5" cy="5.5" r="1.8"/><circle cx="14.5" cy="5.5" r="1.8"/><circle cx="18.5" cy="10" r="1.8"/><path d="M12 11c3 0 5.5 3.5 5.5 6a2.5 2.5 0 0 1-3.5 2.2 5 5 0 0 0-4 0A2.5 2.5 0 0 1 6.5 17c0-2.5 2.5-6 5.5-6z"/>',
   ['Vets','Pet grooming','Pet hotel','Dog training','Pet sitting','Pet taxi','Aquariums','Pet food delivery']],
 ['other','Other Services','#8A93A6','<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
   ['Security guards','Supply chain','Science & lab','Tailoring','Shoe & bag repair','Key cutting','Funeral services','Everything else']]
];
var CN={},CC={},CS={};CATS.forEach(function(c){CN[c[0]]=c[1];CC[c[0]]=c[2];CS[c[0]]=c[4];});
/* example services – price in USD; unit: job | hour | day | month | visit | person | lesson | quote (= ask for a price) */
var SVC=[
 {id:'s101',t:'Air-con cleaning & gas refill',co:'Cool Breeze Aircon Service',v:1,city:'Phnom Penh',area:'Toul Kork',cat:'aircon',sub:'Air-con cleaning',price:12,unit:'unit',where:'home',avail:['same','weekend'],lang:['Khmer','English'],rate:4.9,rev:128,date:'2026-12-03',
  tags:['Same day','Comes to you','Warranty 30 days'],d:'Full air-con cleaning with high-pressure water: filters, coil, fan and drain. Gas check and refill if needed. All brands, wall and cassette units.',inc:['Cleaning of indoor and outdoor unit','Gas pressure check','Drain pipe flush','30-day warranty'],areas:['Phnom Penh – all districts']},
 {id:'s102',t:'Plumber – leaks, pipes, toilets, water pumps',co:'Sokha Home Fix',v:1,city:'Phnom Penh',area:'Sen Sok',cat:'home',sub:'Plumbing',price:10,unit:'visit',where:'home',avail:['same','weekend','247'],lang:['Khmer'],rate:4.7,rev:64,date:'2026-12-03',
  tags:['24/7 emergency','Comes to you'],d:'Fix leaking pipes, blocked drains and toilets, install water heaters and pumps. Fast call-out, price agreed before work starts.',inc:['Call-out and check','Small parts at cost','Clean-up after work'],areas:['Sen Sok','Toul Kork','Russey Keo','7 Makara']},
 {id:'s103',t:'Deep cleaning for houses & condos',co:'Sparkle Clean Cambodia',v:1,city:'Phnom Penh',area:'BKK1',cat:'cleaning',sub:'Deep cleaning',price:45,unit:'job',where:'home',avail:['weekend'],lang:['Khmer','English'],rate:4.8,rev:212,date:'2026-12-02',
  tags:['Team of 3','Own equipment','Move-in / move-out'],d:'Top-to-bottom cleaning for apartments, condos and houses – kitchen degreasing, bathrooms, windows, floors and furniture. Price from 1-bedroom condo.',inc:['3 cleaners, 4–5 hours','All products and machines','Balcony and windows inside'],areas:['Phnom Penh – all districts']},
 {id:'s104',t:'iPhone & Samsung screen replacement in 30 min',co:'Mobile Point Repair',v:1,city:'Phnom Penh',area:'Daun Penh',cat:'techrepair',sub:'Screen replacement',price:35,unit:'job',where:'shop',avail:['same','weekend'],lang:['Khmer','English','Chinese'],rate:4.6,rev:341,date:'2026-12-02',
  tags:['30 minutes','Original parts','Warranty 3 months'],d:'Screen, battery, charging port and camera repairs for iPhone, Samsung, OPPO, vivo and Xiaomi. Wait in the shop while we fix it.',inc:['Free check','Original or high-quality parts – your choice','3-month warranty'],areas:['Shop near Central Market']},
 {id:'s105',t:'House & office moving with truck and team',co:'Fast Move KH',v:1,city:'Phnom Penh',area:'Chbar Ampov',cat:'movers',sub:'House moving',price:60,unit:'job',where:'home',avail:['same','weekend'],lang:['Khmer','English'],rate:4.7,rev:89,date:'2026-12-01',
  tags:['Packing included','Insured'],d:'Moving inside Phnom Penh and to any province. Box packing, furniture dismantling and assembly, careful loading.',inc:['Truck + 4 workers','Boxes and wrapping','Furniture taken apart and put back'],areas:['Phnom Penh','All provinces on request']},
 {id:'s106',t:'Visa extension & work permit service',co:'Easy Visa Cambodia',v:1,city:'Phnom Penh',area:'BKK1',cat:'visa',sub:'Visa extension',price:0,unit:'quote',where:'online',avail:['weekend'],lang:['English','Khmer','Chinese','Russian'],rate:4.9,rev:176,date:'2026-12-01',
  tags:['Passport pick-up','English','Online'],d:'Business (EB) and retirement (ER) visa extensions, work permits and quota, company registration. We pick up and return your passport.',inc:['Free consultation','Passport pick-up and delivery','Status updates on Telegram'],areas:['Phnom Penh','Siem Reap','Sihanoukville']},
 {id:'s107',t:'Khmer massage & foot spa – hotel visits',co:'Lotus Spa & Wellness',v:1,city:'Siem Reap',area:'Siem Reap',cat:'beauty',sub:'Massage',price:15,unit:'hour',where:'shop',avail:['same','weekend'],lang:['Khmer','English'],rate:4.8,rev:95,date:'2026-11-30',
  tags:['Hotel visits','Couples room'],d:'Traditional Khmer massage, oil massage, foot reflexology and herbal compress. Spa in town or therapist to your hotel.',inc:['Free tea and fruit','Hot shower','Hotel visit +$5'],areas:['Siem Reap town']},
 {id:'s108',t:'Website & online shop for small businesses',co:'TechZone Digital',v:1,city:'Phnom Penh',area:'Sen Sok',cat:'it',sub:'Websites',price:350,unit:'job',where:'online',avail:[],lang:['English','Khmer'],rate:4.7,rev:38,date:'2026-11-30',
  tags:['ABA / KHQR payments','English & Khmer'],d:'Fast mobile-friendly website or online shop with ABA, KHQR and Telegram orders. Domain, hosting and 1 year of support included.',inc:['Design + up to 6 pages','Domain and hosting for 1 year','Telegram order alerts'],areas:['All Cambodia – online']},
 {id:'s109',t:'English tutor for kids and adults',co:'Teacher Dara',v:0,by:'individual',city:'Phnom Penh',area:'Chamkar Mon',cat:'education',sub:'English lessons',price:10,unit:'lesson',where:'home',avail:['weekend'],lang:['English','Khmer'],rate:4.9,rev:27,date:'2026-11-29',
  tags:['At your home','IELTS prep'],d:'Private English lessons at your home or online – speaking, grammar, school homework and IELTS preparation. 60-minute lessons.',inc:['Free trial lesson','Learning materials','Progress report every month'],areas:['Chamkar Mon','BKK1','Toul Tom Poung','Online']},
 {id:'s110',t:'Wedding photo & video package',co:'Golden Moments Studio',v:1,city:'Phnom Penh',area:'Toul Tom Poung',cat:'wedding',sub:'Wedding photos',price:450,unit:'job',where:'home',avail:['weekend'],lang:['Khmer','English'],rate:4.9,rev:58,date:'2026-11-28',
  tags:['Drone','Pre-wedding shoot'],d:'Khmer wedding ceremony and reception: 2 photographers, 1 videographer, drone shots and a highlight film delivered in 3 weeks.',inc:['2 photographers + 1 video','500+ edited photos','5-minute highlight film'],areas:['Phnom Penh','Kandal','Provinces +travel']},
 {id:'s111',t:'Bookkeeping & monthly tax filing',co:'Mekong Accounting Partners',v:1,city:'Phnom Penh',area:'Daun Penh',cat:'accounting',sub:'Tax filing',price:80,unit:'month',where:'online',avail:[],lang:['Khmer','English','Chinese'],rate:4.6,rev:41,date:'2026-11-27',
  tags:['GDT e-filing','English'],d:'Monthly bookkeeping, tax on salary, VAT and prepayment filing with the GDT, annual returns and NSSF for small and medium companies.',inc:['Monthly tax returns','Payroll and NSSF','Annual tax on profit'],areas:['All Cambodia – online']},
 {id:'s112',t:'Car wash, polish & interior detailing',co:'Shine Auto Spa',v:0,city:'Phnom Penh',area:'Toul Kork',cat:'auto',sub:'Car wash',price:8,unit:'job',where:'shop',avail:['same','weekend'],lang:['Khmer'],rate:4.5,rev:153,date:'2026-11-27',
  tags:['Same day','Ceramic coating'],d:'Hand car wash from $8, interior detailing, engine cleaning, polish and ceramic coating. Free coffee while you wait.',inc:['Hand wash and dry','Tyre shine','Vacuum inside'],areas:['Shop on Street 2004']},
 {id:'s113',t:'Interior design & renovation – condos, shops',co:'Urban Nest Interiors',v:1,city:'Phnom Penh',area:'BKK1',cat:'interior',sub:'Interior design',price:0,unit:'quote',where:'home',avail:[],lang:['English','Khmer','Chinese'],rate:4.8,rev:33,date:'2026-11-26',
  tags:['3D design','Free site visit'],d:'Design and build for condos, houses, cafés and shops – 3D plans, custom furniture, ceilings, lighting and full fit-out.',inc:['Free site visit','3D design','Fixed-price quote'],areas:['Phnom Penh','Siem Reap']},
 {id:'s114',t:'Dog & cat grooming – pick-up available',co:'Happy Paws Pet Care',v:1,city:'Phnom Penh',area:'Chroy Changvar',cat:'pets',sub:'Pet grooming',price:15,unit:'job',where:'shop',avail:['weekend'],lang:['Khmer','English'],rate:4.9,rev:72,date:'2026-11-25',
  tags:['Pet taxi','Pet hotel'],d:'Bath, haircut, nails and ear cleaning for dogs and cats. Pet taxi pick-up and drop-off, and pet hotel while you travel.',inc:['Bath and dry','Haircut and nails','Ear cleaning'],areas:['Chroy Changvar','Daun Penh','BKK1']},
 {id:'s115',t:'Event catering – Khmer & Western buffet',co:'Mekong Kitchen Catering',v:1,city:'Phnom Penh',area:'7 Makara',cat:'events',sub:'Catering',price:9,unit:'person',where:'home',avail:['weekend'],lang:['Khmer','English'],rate:4.7,rev:47,date:'2026-11-24',
  tags:['From 30 guests','Staff included'],d:'Buffets for company events, house parties, blessings and weddings. Tables, chairs and serving staff available.',inc:['Menu of 6 dishes + dessert','Serving staff','Plates and cutlery'],areas:['Phnom Penh','Kandal']},
 {id:'s116',t:'Licensed English-speaking guide – Angkor temples',co:'Temple Trails Tours',v:1,city:'Siem Reap',area:'Siem Reap',cat:'travel',sub:'Tour guides',price:40,unit:'day',where:'home',avail:['same','weekend'],lang:['English','Chinese'],rate:4.9,rev:264,date:'2026-11-23',
  tags:['Sunrise tour','Tuk-tuk extra'],d:'Full-day tour of Angkor Wat, Angkor Thom and Ta Prohm with a licensed guide. Sunrise start and tuk-tuk or car on request.',inc:['Licensed guide 8 hours','Hotel pick-up','Cold water'],areas:['Siem Reap','Angkor Park']},
 {id:'s117',t:'Signs, banners & business cards – fast printing',co:'Print House Phnom Penh',v:0,city:'Phnom Penh',area:'Daun Penh',cat:'marketing',sub:'Printing',price:0,unit:'quote',where:'shop',avail:['same'],lang:['Khmer','English','Chinese'],rate:4.4,rev:61,date:'2026-11-22',
  tags:['Same day','Design help'],d:'Vinyl banners, shop signs, light boxes, stickers, menus, flyers and business cards. Same-day printing for small orders.',inc:['Free design check','Delivery in Phnom Penh','Installation of signs'],areas:['Phnom Penh']},
 {id:'s118',t:'Lawyer – property & business contracts',co:'Angkor Legal Advisors',v:1,city:'Phnom Penh',area:'Chamkar Mon',cat:'legal',sub:'Property law',price:60,unit:'hour',where:'online',avail:[],lang:['English','Khmer','French'],rate:4.8,rev:19,date:'2026-11-21',
  tags:['English','Title checks'],d:'Contract review, land and condo title checks, lease agreements and company set-up for local and foreign clients.',inc:['First 20 minutes free','Written advice','Meeting in office or online'],areas:['All Cambodia']},
 {id:'s119',t:'Home nurse & elderly care',co:'CareHome Cambodia',v:1,city:'Phnom Penh',area:'Toul Kork',cat:'health',sub:'Home nursing',price:25,unit:'day',where:'home',avail:['weekend','247'],lang:['Khmer','English'],rate:4.8,rev:22,date:'2026-11-20',
  tags:['Trained nurses','Day or night'],d:'Trained nurses for elderly care, after-hospital care and wound dressing at your home – day, night or live-in.',inc:['Nurse visit and care plan','Medicine reminders','Daily report to family'],areas:['Phnom Penh']},
 {id:'s120',t:'Shop & house construction, renovation, painting',co:'Golden Build Construction',v:0,city:'Sihanoukville',area:'Sihanoukville',cat:'construction',sub:'Renovation',price:0,unit:'quote',where:'home',avail:[],lang:['Khmer','Chinese'],rate:4.3,rev:14,date:'2026-11-19',
  tags:['Free quote','Own team'],d:'Building and renovating houses, shops and guesthouses: concrete, walls, tiling, roofing and painting with our own team.',inc:['Free site visit','Written quote','Clean-up'],areas:['Sihanoukville','Kampot','Kep']},
 {id:'s121',t:'Car & motorbike insurance – quote in 10 minutes',co:'Safe Road Insurance Agent',v:1,city:'Phnom Penh',area:'Toul Kork',cat:'finance',sub:'Car insurance',price:0,unit:'quote',where:'online',avail:['same'],lang:['Khmer','English'],rate:4.6,rev:36,date:'2026-11-18',
  tags:['Quote on Telegram','Licensed insurers'],d:'Compare car, motorbike, health and home insurance from licensed Cambodian insurers. Send your car papers on Telegram and get prices the same day.',inc:['Free price comparison','Help with claims','Renewal reminders'],areas:['All Cambodia – online']},
 {id:'s122',t:'Condo & house rental management for owners',co:'KeyStay Property Management',v:1,city:'Phnom Penh',area:'BKK1',cat:'property',sub:'Property management',price:0,unit:'quote',where:'home',avail:[],lang:['English','Khmer','Chinese'],rate:4.7,rev:21,date:'2026-11-17',
  tags:['Tenant finding','Monthly report'],d:'We find tenants, collect rent, handle repairs and send you a monthly report – for owners living abroad or too busy.',inc:['Tenant search and checks','Rent collection','Repairs and inspections'],areas:['Phnom Penh','Siem Reap']},
 {id:'s123',t:'Product & menu photos for shops and restaurants',co:'Snap Studio KH',v:0,by:'individual',city:'Phnom Penh',area:'Toul Tom Poung',cat:'photo',sub:'Product photos',price:60,unit:'job',where:'home',avail:['weekend'],lang:['Khmer','English'],rate:4.8,rev:24,date:'2026-11-16',
  tags:['Edited photos','For Facebook & TikTok'],d:'Clean product and food photos for online shops, menus, Facebook and TikTok. Studio lights brought to your shop.',inc:['Up to 20 edited photos','Lights and backgrounds','Photos ready in 3 days'],areas:['Phnom Penh']},
 {id:'s124',t:'Security guards for buildings, shops & events',co:'SafeGuard Services',v:1,city:'Phnom Penh',area:'Toul Kork',cat:'other',sub:'Security guards',price:280,unit:'month',where:'home',avail:['247'],lang:['Khmer'],rate:4.5,rev:18,date:'2026-11-15',
  tags:['24/7','Trained guards'],d:'Trained, uniformed guards for condos, houses, shops, factories and events. Day, night or 24-hour cover with a supervisor.',inc:['Uniformed guard','Supervisor checks','Replacement if sick'],areas:['Phnom Penh','Kandal']}
];
var UNIT={job:'',hour:'/ hour',day:'/ day',month:'/ month',visit:'/ visit',person:'/ person',lesson:'/ lesson',unit:'/ unit'};
var WHERE={home:'Comes to you',shop:'At their place',online:'Online',any:'Ask the provider'};
var AV={same:'Same day',weekend:'Weekends',247:'24/7'};
var BADGE='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="r" d="M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2z"/><path class="k" d="M8.5 12.2l2.4 2.4 4.6-4.8"/></svg>';
var IC={
 pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
 where:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7M5 9.5V20h14V9.5"/></svg>',
 cal:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
 star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="st" d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>',
 tg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M20.7 4.1 3.1 10.9c-1.2.5-1.2 1.2-.2 1.5l4.5 1.4 1.7 5.3c.2.6.1.8.7.8.5 0 .7-.2.9-.5l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.3c.3-1.2-.5-1.8-1.4-1.5z"/></svg>',
 call:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
 share:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/></svg>',
 close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 heart:'<svg viewBox="0 0 26 22" aria-hidden="true"><path d="M13 20.5S2 14.2 2 7.3A5.3 5.3 0 0 1 13 4.6a5.3 5.3 0 0 1 11 2.7C24 14.2 13 20.5 13 20.5z"/></svg>'
};
/* real ads: the advertiser's own phone / Telegram (owner, 2026-12-21: "old meg"); examples keep PHSAR.ASIA support */
function telOf(x){var p=String(x.phone||'').replace(/[^\d+]/g,'');if(!p)return PHONE;if(p.charAt(0)==='+')return p;if(p.charAt(0)==='0'&&p.charAt(1)!=='0')return '+855'+p.slice(1);return p.length<=9?'+855'+p:'+'+p.replace(/^00/,'')}
function tgOf(x){var t=String(x.tg||'').trim().replace(/^@/,'').replace(/^(https?:\/\/)?(t\.me|telegram\.me)\//i,'');return /^[A-Za-z][\w]{3,31}$/.test(t)?t:'phsar_asia'}
var PHONE='+855963068590',PER=6;
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){return '$'+n.toLocaleString('en-US')}
function priceB(s){return s.unit==='quote'?'Ask for price':(s.unit==='job'?'from ':'')+money(s.price)}
function priceS(s){return s.unit==='quote'?'':UNIT[s.unit]||''}
function day(x){var p=x.split('-');return (+p[2])+' '+MON[+p[1]-1]+' '+p[0]}
function icon(k){var c=null;CATS.forEach(function(x){if(x[0]===k)c=x;});return c?c[3]:'';}
function logo(s){var c=CC[s.cat]||'#1b3a9e';return '<span class="jb-logo sv-logo" style="--lc:'+c+';--lb:'+c+'1a"><svg viewBox="0 0 24 24" aria-hidden="true">'+icon(s.cat)+'</svg></span>'}
function stars(s){if(!s.rev)return '';return '<span class="sv-rate" title="'+s.rate.toFixed(1)+' out of 5 – '+s.rev+' reviews">'+IC.star+'<b>'+s.rate.toFixed(1)+'</b><small>('+s.rev+')</small></span>'}
/* REAL SERVICES (owner, 2026-12-21: "amint valaki hirdet, így eltűnik"): services posted on /post or with the Telegram bot
   (category Services, from Supabase via /api/live + js/live.js) replace ALL the example services as soon as there is at least one */
var REAL=(function(){var L=window.PH_LISTINGS||[],S=window.PH_SELLERS||{},K={};CATS.forEach(function(c){K[c[1].toLowerCase()]=c[0]});
 var U={'/hour':'hour','/day':'day','/month':'month'};
 return L.filter(function(l){return l.live&&l.cat==='Services'}).map(function(l){var s=S[l.seller]||{},k=K[String(l.subcat||'').toLowerCase()]||'other';
  return {id:l.id,t:l.title,co:s.name||'Provider',v:s.verified?1:0,city:l.city||'Phnom Penh',area:l.area||l.city||'',cat:k,sub:CN[k]||'Service',
   price:l.n,unit:l.n==null?'quote':(U[l.rawUnit]||'job'),where:'any',avail:[],lang:[],rate:0,rev:0,
   date:String(l.created||'').slice(0,10)||new Date().toISOString().slice(0,10),tags:[],d:l.desc||'',inc:[],areas:[],tg:s.tg||'',phone:s.phone||'',by:s.type==='Owner'?'person':'company',real:true};});})();
if(REAL.length){SVC=REAL;var exNote=document.querySelector('.jb-note');if(exNote)exNote.remove();}
var byId={};SVC.forEach(function(s,i){s.i=i;s.by=s.by||'company';byId[s.id]=s});

/* ---------- state + filters ---------- */
var st={q:'',city:'',cat:'',sub:'',ptype:'',avail:'',where:'',lang:'',rate:0,sort:'',page:1};
var $=function(id){return document.getElementById(id)};
var rows=$('svRows'),cnt=$('svCount'),empty=$('svEmpty'),pages=$('svPages'),reset=$('svReset'),fm=$('svFm'),fbtn=$('svFBtn'),subs=$('svSubs'),
 chipsBox=document.querySelector('.sv-search .hs-chips'),fn=fbtn.querySelector('.hs-n'),done=fm.querySelector('.fm-done span');
var SELS={city:'svCity',cat:'svCat',ptype:'svPrice',avail:'svAvail',where:'svWhere',lang:'svLang',rate:'svRate'};
function match(s,skipCat){
 if(st.city&&s.city!==st.city)return false;
 if(!skipCat&&st.cat&&s.cat!==st.cat)return false;
 if(!skipCat&&st.sub&&s.sub!==st.sub)return false;
 if(st.ptype==='fixed'&&(s.unit==='quote'||s.unit==='hour'||s.unit==='day'))return false;
 if(st.ptype==='hourly'&&s.unit!=='hour'&&s.unit!=='day')return false;
 if(st.ptype==='quote'&&s.unit!=='quote')return false;
 if(st.avail&&s.avail.indexOf(st.avail)<0)return false;
 if(st.where&&s.where!==st.where)return false;
 if(st.lang&&s.lang.indexOf(st.lang)<0)return false;
 if(st.rate&&s.rate<st.rate)return false;
 if(st.q){var h=(s.t+' '+s.co+' '+s.city+' '+s.area+' '+CN[s.cat]+' '+s.sub+' '+s.tags.join(' ')+' '+s.lang.join(' ')+' '+s.d).toLowerCase();
  if(st.q.toLowerCase().split(/\s+/).some(function(w){return w&&h.indexOf(w)<0}))return false;}
 return true;
}
function pv(s){return s.unit==='quote'?1e9:s.price}
var SORT={
 '':function(a,b){return b.date.localeCompare(a.date)||a.i-b.i},
 low:function(a,b){return pv(a)-pv(b)||b.rate-a.rate},
 rated:function(a,b){return b.rate-a.rate||b.rev-a.rev}
};
function card(s,small){
 return '<a class="jb-card sv-card'+(small?' sm':'')+'" href="/services?s='+esc(s.id)+'" data-svc="'+esc(s.id)+'" data-rv>'+logo(s)+
  '<span class="jb-mid">'+
   '<span class="jb-top"><h3 class="jb-t">'+esc(s.t)+'</h3><span class="jb-pay'+(s.unit==='quote'?' q':'')+'"><b>'+esc(priceB(s))+'</b>'+(priceS(s)?'<small>'+esc(priceS(s))+'</small>':'')+'</span></span>'+
   '<span class="jb-co"><span>'+esc(s.co)+'</span>'+(s.v?'<span class="jb-vb" title="Verified provider – business and phone checked by PHSAR.ASIA">'+BADGE+'<span>Verified</span></span>':'')+stars(s)+'</span>'+
   '<span class="jb-meta"><span>'+IC.pin+esc(s.area&&s.area!==s.city&&!small?s.area+', '+s.city:s.city)+'</span><span>'+IC.where+esc(WHERE[s.where])+'</span>'+(small?'':'<span class="jb-date">'+IC.cal+day(s.date)+'</span>')+'</span>'+
   (small?'':'<span class="jb-tags">'+(s.real?'':'<i class="ex">Example only</i>')+'<i class="c" style="--tc:'+CC[s.cat]+'">'+esc(s.sub)+'</i>'+s.tags.map(function(t){return '<i>'+esc(t)+'</i>'}).join('')+'</span>')+
  '</span>'+
  (small?'':'<span class="jb-end"><button type="button" class="jb-heart'+(saved(s.id)?' on':'')+'" data-save="'+esc(s.id)+'" aria-label="Save service">'+IC.heart+'</button><span class="jb-go">View details</span></span>')+
 '</a>';
}
/* saved services, per browser */
function savedList(){try{return JSON.parse(localStorage.getItem('phSvcSaved')||'[]')}catch(e){return []}}
function saved(id){return savedList().indexOf(id)>=0}
function toggleSave(id){var l=savedList(),i=l.indexOf(id);if(i<0)l.push(id);else l.splice(i,1);try{localStorage.setItem('phSvcSaved',JSON.stringify(l))}catch(e){}return i<0}

/* the open category's own services (Electronics pattern): one row of rounded chips under the tiles,
   "All <category>" first; on PC the chips share the row width so it is always one complete row */
function subRow(){
 if(!st.cat){subs.hidden=true;subs.innerHTML='';return;}
 var l=CS[st.cat]||[];
 subs.innerHTML='<button type="button" class="sv-sub'+(st.sub?'':' on')+'" data-sub="" aria-pressed="'+!st.sub+'">All '+esc(CN[st.cat])+'</button>'+
  l.map(function(x){var n=SVC.filter(function(s){return s.cat===st.cat&&s.sub===x&&match(s,true)}).length;
   return '<button type="button" class="sv-sub'+(st.sub===x?' on':'')+'" data-sub="'+esc(x)+'" aria-pressed="'+(st.sub===x)+'">'+esc(x)+(n?' <small>('+n+')</small>':'')+'</button>'}).join('');
 subs.hidden=false;
}
/* phones (owner, 2026-12-20: every category like Property on the main page): an open category replaces the category row –
   only its own services show as tiles, starting with All <category> (owner, 2026-12-20: no tile of the chosen category itself –
   the path on top goes back).
   PC/tablet keep the chip row under the tiles (css/services.css) */
var tsub=document.createElement('ul');tsub.className='jb-cats sv-tsub';tsub.id='svTSub';tsub.hidden=true;tsub.setAttribute('aria-label','Services in this category');
document.querySelector('.sv-cats').after(tsub);
function subTiles(){var hero=document.querySelector('.sv-hero');if(hero)hero.classList.toggle('sv-open',!!st.cat);
 if(!st.cat){tsub.hidden=true;tsub.innerHTML='';return;}
 var src=document.querySelector('.jb-cat[data-c="'+st.cat+'"]'),im=src&&src.querySelector(':scope>img.tp-i'),c=CC[st.cat]||'#1b3a9e',l=CS[st.cat]||[];
 var pic=im?im.outerHTML:'<svg viewBox="0 0 24 24" aria-hidden="true">'+icon(st.cat)+'</svg>',cls='jb-cat'+(im?' tp ps-ph':'');
 function cnt(x){return SVC.filter(function(s){return s.cat===st.cat&&(!x||s.sub===x)&&match(s,true)}).length;}
 function t(a,lb,on,x){return '<li><button type="button" class="'+cls+(on?' on':'')+a+'" aria-pressed="'+on+'" style="--c:'+c+'">'+pic+'<b>'+esc(lb)+'</b><small>('+cnt(x)+')</small></button></li>';}
 tsub.innerHTML=t('" data-sub="',  'All '+CN[st.cat],!st.sub,'')+
  l.map(function(x){return t('" data-sub="'+esc(x),x,st.sub===x,x);}).join('');
 tsub.hidden=false;}
tsub.addEventListener('click',function(e){var b=e.target.closest('.jb-cat');if(!b)return;
 st.sub=b.dataset.sub===st.sub&&st.sub?'':b.dataset.sub;update();toList();});
function tiles(){
 [].forEach.call(document.querySelectorAll('.jb-cat[data-c]'),function(b){
  var k=b.dataset.c,n=SVC.filter(function(s){return (!k||s.cat===k)&&match(s,true)}).length;
  b.querySelector('small').textContent='('+n+')';
  b.classList.toggle('on',st.cat===k);b.setAttribute('aria-pressed',st.cat===k);
 });
 moreTile();
 subRow();
 subTiles();
}
/* 2 rows of 10 on PC (owner, 2026-12-04: "legyen 2*10 kategória, more-ra nyiljon a többi"): 19 tiles + More;
   More opens the other categories as the centred card. While one of those is open, the More tile shows it in red. */
/* BASE RULE (owner, 2026-12-19): the first tile is "All services", the last tile of the 2nd row is "More services".
   The All tile goes in front; to keep the 2 rows full, the tile before More moves into the More card. */
(function(){var ul=document.querySelector('.jb-cats'),mo=ul&&ul.querySelector('.sv-more'),li=mo&&mo.closest('li'),last=li&&li.previousElementSibling,
  box=document.querySelector('#svMore .sv-mcats');if(!ul||!li||ul.querySelector('.jb-cat[data-c=""]'))return;
  if(last&&box){var lb=last.querySelector('.jb-cat[data-c]');if(lb){box.insertBefore(last,box.firstElementChild);}}
  ul.insertAdjacentHTML('afterbegin','<li><button type="button" class="jb-cat" data-c="" aria-pressed="false" style="--c:#1b3a9e"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg><b>All services</b><small>(0)</small></button></li>');})();
var moreBtn=document.querySelector('.sv-more'),mf=$('svMore'),MORE_KEYS=[].map.call(mf.querySelectorAll('.jb-cat[data-c]'),function(b){return b.dataset.c});
function moreTile(){
 var on=MORE_KEYS.indexOf(st.cat)>=0,n=SVC.filter(function(s){return MORE_KEYS.indexOf(s.cat)>=0&&match(s,true)}).length;
 moreBtn.classList.toggle('on',on);moreBtn.setAttribute('aria-pressed',on);
 moreBtn.querySelector('b').textContent=on?CN[st.cat]:'More services';
 moreBtn.querySelector('small').textContent=on?'('+SVC.filter(function(s){return s.cat===st.cat&&match(s,true)}).length+')':'('+n+')';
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
 st.cat=st.cat===b.dataset.c?'':b.dataset.c;st.sub='';syncSel('cat',st.cat);mfOpen(false);update();
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!mf.hidden)mfOpen(false);});
/* the red top button is the path – Home / Services / Repairs / Phone repair – like every category (owner base rule, 2026-12-19; js/crumbs.js) */
function crumb(){var el=document.querySelector('.ph-cclose');if(!el||!window.PHCrumb)return;
 var it=[{l:'Home',go:function(){location.href='/start/';}},{l:'Services',go:function(){st.cat='';st.sub='';syncSel('cat','');mfOpen(false);update();}}];
 if(st.cat)it.push({l:CN[st.cat]||st.cat,go:function(){st.sub='';update();}});
 if(st.cat&&st.sub)it.push({l:st.sub,go:function(){}});PHCrumb(el,it);}
function render(){
 crumb();
 var r=SVC.filter(function(s){return match(s)}).sort(SORT[st.sort]||SORT['']);
 var np=Math.max(1,Math.ceil(r.length/PER));if(st.page>np)st.page=np;
 rows.innerHTML=r.slice((st.page-1)*PER,st.page*PER).map(function(s){return card(s)}).join('');
 cnt.textContent='('+r.length+')';
 empty.hidden=!!r.length;rows.hidden=!r.length;
 var h='';if(np>1){h='<button type="button" data-pg="'+(st.page-1)+'"'+(st.page===1?' disabled':'')+' aria-label="Previous page">‹</button>';
  for(var i=1;i<=np;i++)h+='<button type="button" data-pg="'+i+'"'+(i===st.page?' class="on" aria-current="page"':'')+'>'+i+'</button>';
  h+='<button type="button" data-pg="'+(st.page+1)+'"'+(st.page===np?' disabled':'')+' aria-label="Next page">›</button>';}
 pages.innerHTML=h;pages.hidden=np<2;
 tiles();
 chips(r.length);
}
/* active filters = red chips under the search row (× removes one), count on the Filters button, live count in the box */
var ACT=[];
function chips(n){
 ACT=[];Object.keys(SELS).forEach(function(k){var s=$(SELS[k]);if(s.value)ACT.push({k:k,t:s.options[s.selectedIndex].textContent});});
 if(st.sub)ACT.push({k:'sub',t:st.sub});
 chipsBox.innerHTML=ACT.map(function(a,i){return '<button type="button" class="hs-chip" data-i="'+i+'" aria-label="Remove '+esc(a.t)+'"><span>'+esc(a.t)+'</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'}).join('');
 chipsBox.hidden=!ACT.length;fn.hidden=!ACT.length;fn.textContent=ACT.length;fbtn.classList.toggle('on',!!ACT.length);
 done.textContent=n?'Show '+n+(n===1?' service':' services'):'No services – change the filters';
}
chipsBox.addEventListener('click',function(e){var b=e.target.closest('.hs-chip');if(!b||!ACT[+b.dataset.i])return;var k=ACT[+b.dataset.i].k;
 st[k]=k==='rate'?0:'';if(k==='cat')st.sub='';if(k!=='sub')syncSel(k,'');update();});
function fmOpen(on){
 if(on){fm.hidden=false;document.documentElement.classList.add('fm-open');requestAnimationFrame(function(){fm.classList.add('open')});fbtn.setAttribute('aria-expanded','true');}
 else{if(fm.hidden)return;fm.classList.remove('open');document.documentElement.classList.remove('fm-open');fbtn.setAttribute('aria-expanded','false');
  setTimeout(function(){if(!fm.classList.contains('open'))fm.hidden=true},260);}
}
function toList(){var l=$('svListH');if(l&&l.getBoundingClientRect().top>innerHeight-160)setTimeout(function(){l.scrollIntoView({behavior:'smooth',block:'start'})},280);}
fbtn.addEventListener('click',function(){fmOpen(true)});
fm.addEventListener('click',function(e){if(e.target.closest('[data-fm-close]')){fmOpen(false);if(e.target.closest('.fm-done'))toList();}});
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
var qIn=$('svQ'),qClr=document.querySelector('.sv-search .hs-clr');
qIn.addEventListener('input',function(){st.q=qIn.value.trim();qClr.hidden=!qIn.value;update();});
qClr.addEventListener('click',function(){qIn.value='';st.q='';qClr.hidden=true;qIn.focus();update();});
Object.keys(SELS).forEach(function(k){$(SELS[k]).addEventListener('change',function(){st[k]=k==='rate'?+this.value||0:this.value;if(k==='cat')st.sub='';update();});});
['svSort','svSort2'].forEach(function(id){$(id).addEventListener('change',function(){st.sort=this.value;var o=$(id==='svSort'?'svSort2':'svSort');if(o.value!==this.value)o.value=this.value;update();});});
$('svForm').addEventListener('submit',function(e){e.preventDefault();qIn.blur();
 var l=$('svListH');if(l)l.scrollIntoView({behavior:'smooth',block:'start'});});
document.querySelector('.sv-cats').addEventListener('click',function(e){
 var b=e.target.closest('.jb-cat');if(!b)return;
 if(b.classList.contains('sv-more')){if(b.classList.contains('on')){st.cat='';st.sub='';syncSel('cat','');update();}else mfOpen(true);return;}
 st.cat=st.cat===b.dataset.c?'':b.dataset.c;st.sub='';syncSel('cat',st.cat);update();
 /* the services must be seen to change: bring the list into view if it is below the screen (not when the sub-row appears) */
 if(!st.cat)toList();
});
subs.addEventListener('click',function(e){var b=e.target.closest('.sv-sub');if(!b)return;st.sub=b.dataset.sub;update();toList();});
pages.addEventListener('click',function(e){var b=e.target.closest('[data-pg]');if(!b||b.disabled)return;
 st.page=+b.dataset.pg;update(true);var l=$('svListH');if(l)l.scrollIntoView({behavior:'smooth',block:'start'});});
reset.addEventListener('click',function(){
 st.q='';qIn.value='';qClr.hidden=true;st.sub='';Object.keys(SELS).forEach(function(k){st[k]=k==='rate'?0:'';syncSel(k,'');});update();
});
/* ?q= / ?cat= / ?sub= / ?city= in the address pre-fill the filters (e.g. footer and category links) */
(function(){var p=new URLSearchParams(location.search);
 if(p.get('q')){qIn.value=p.get('q');st.q=p.get('q');qClr.hidden=false;}
 if(p.get('cat')&&CN[p.get('cat')]){st.cat=p.get('cat');syncSel('cat',st.cat);
  if(p.get('sub')&&CS[st.cat].indexOf(p.get('sub'))>=0)st.sub=p.get('sub');}
 if(p.get('city')){st.city=p.get('city');syncSel('city',st.city);if($(SELS.city).value!==st.city)st.city='';}})();
render();

/* ---------- service window ---------- */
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
function more(s){
 /* same category first, then same city, then best rated – 4 services = 2 complete rows */
 return SVC.filter(function(x){return x!==s}).sort(function(a,b){
  return ((b.cat===s.cat)-(a.cat===s.cat))||((b.city===s.city)-(a.city===s.city))||b.rate-a.rate;}).slice(0,4);
}
function fill(s){
 var sc=dlg.querySelector('.jw-scroll'),msg=encodeURIComponent('Hello, I am interested in your service "'+s.t+'" on PHSAR.ASIA.');
 sc.innerHTML=
  '<div class="jw-head">'+logo(s)+'<div class="jw-id"><h2 id="jwTitle">'+esc(s.t)+'</h2>'+
   '<p class="jw-sub"><span><b>'+esc(s.co)+'</b></span>'+(s.v?'<span class="jb-vb">'+BADGE+'<span>Verified provider</span></span>':'')+stars(s)+'<span>'+IC.pin+esc(s.area&&s.area!==s.city?s.area+', '+s.city:s.city)+'</span><span>'+IC.cal+'Posted '+day(s.date)+'</span></p></div></div>'+
  '<div class="jw-facts">'+
   '<div class="pay"><small>Price</small><b>'+esc(priceB(s)+(priceS(s)?' '+priceS(s):''))+'</b></div>'+
   '<div><small>Service</small><b>'+esc(s.sub)+'</b></div>'+
   '<div><small>Category</small><b>'+esc(CN[s.cat])+'</b></div>'+
   '<div><small>Where</small><b>'+esc(WHERE[s.where])+'</b></div>'+
   '<div><small>Available</small><b>'+esc(s.avail.length?s.avail.map(function(a){return AV[a]}).join(', '):'By appointment')+'</b></div>'+
   '<div><small>Language</small><b>'+esc(s.lang.length?s.lang.join(', '):'Ask the provider')+'</b></div>'+
  '</div>'+
  '<div class="jw-acts">'+
   '<a class="jw-btn tg" href="https://t.me/'+esc(tgOf(s))+'?text='+msg+'" target="_blank" rel="noopener">'+IC.tg+'<span class="l">Message on Telegram</span><span class="s">Telegram</span></a>'+
   (telOf(s)===PHONE?'<a class="jw-btn wa" href="https://wa.me/'+PHONE.slice(1)+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="none" fill="currentColor" d="M12 2.2A9.7 9.7 0 0 0 3.7 16.9L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z"/></svg><span>WhatsApp</span></a>':
    '<a class="jw-btn call" href="tel:'+esc(telOf(s))+'">'+IC.call+'<span>Call</span></a>')+   /* owner, 2026-12-23: nobody calls him – his own number gets WhatsApp instead of Call */
   '<button type="button" class="jw-btn" data-jw="share">'+IC.share+'<span>Share</span></button></div>'+
  (s.real?'':'<p class="jw-ex"><b>Example service.</b> This offer is only an example – it shows how providers\' services will look here. Real services will replace it soon.</p>')+
  (s.d?'<div class="jw-sec"><h3>About the service</h3><p>'+esc(s.d)+'</p></div>':'')+
  (s.inc.length?'<div class="jw-sec"><h3>What\'s included</h3><ul>'+s.inc.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>':'')+
  (s.areas.length?'<div class="jw-sec"><h3>Service area</h3><ul>'+s.areas.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>':'')+
  (s.v?'<p class="jw-ver">'+BADGE+'<span><b>Verified provider.</b> Business and phone number checked by PHSAR.ASIA. The badge shows on every service of this provider.</span></p>':'')+
  (more(s).length?'<h3 class="jw-mh">More services</h3><div class="jw-more">'+more(s).map(function(x){return card(x,true)}).join('')+'</div>':'')+
  '<h3 class="jw-mh">Service categories</h3><div class="jw-cats">'+CATS.map(function(c){return '<button type="button" data-sc="'+c[0]+'">'+esc(c[1])+'</button>'}).join('')+'</div>'+
  '<p class="jw-safe">Agree on the price before the work starts and pay only when it is done. Report suspicious offers to PHSAR.ASIA.</p>';
 sc.scrollTop=0;
}
function open(id,push){
 var s=byId[id];if(!s)return;if(!dlg)build();
 if(dlg.hidden)lastFocus=document.activeElement;cur=s;fill(s);
 dlg.hidden=false;document.documentElement.classList.add('jw-lock');
 requestAnimationFrame(function(){requestAnimationFrame(function(){dlg.classList.add('open');});});
 if(push){if(pushed)history.replaceState({sw:id},'','/services?s='+encodeURIComponent(id));else{history.pushState({sw:id},'','/services?s='+encodeURIComponent(id));pushed=true;}}
 setTimeout(function(){var b=dlg.querySelector('.jw-x');if(b)b.focus({preventScroll:true});},60);
}
function shut(){if(!dlg||dlg.hidden)return;dlg.classList.remove('open');document.documentElement.classList.remove('jw-lock');cur=null;
 setTimeout(function(){if(!dlg.classList.contains('open'))dlg.hidden=true;},350);
 if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}}
function close(){if(pushed){pushed=false;history.back();}else{shut();var q=new URLSearchParams(location.search);q.delete('s');q=q.toString();history.replaceState(null,'',location.pathname+(q?'?'+q:''));}}
function toast(t){var el=dlg.querySelector('.jw-toast');el.textContent=t;el.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(function(){el.classList.remove('on')},2200)}
function onClick(e){
 var a=e.target.closest('[data-svc]');
 if(a&&!e.button&&!e.metaKey&&!e.ctrlKey){e.preventDefault();open(a.dataset.svc,true);return;}
 var c=e.target.closest('[data-sc]');
 if(c){st.cat=c.dataset.sc;st.sub='';syncSel('cat',st.cat);close();update();
  setTimeout(function(){var l=$('svListH');if(l)l.scrollIntoView({behavior:'smooth',block:'start'});},380);return;}
 var b=e.target.closest('[data-jw]');if(!b)return;
 if(b.dataset.jw==='close')close();
 else if(b.dataset.jw==='share'&&cur){var u=location.origin+'/services?s='+encodeURIComponent(cur.id);
  if(navigator.share)navigator.share({title:cur.t+' – '+cur.co+' | PHSAR.ASIA',url:u}).catch(function(){});
  else if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(function(){toast('Link copied')},function(){prompt('',u)});
  else prompt('',u);}
}
rows.addEventListener('click',function(e){
 var h=e.target.closest('[data-save]');
 if(h){e.preventDefault();e.stopPropagation();h.classList.toggle('on',toggleSave(h.dataset.save));return;}
 var a=e.target.closest('[data-svc]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();open(a.dataset.svc,true);
});
addEventListener('popstate',function(){
 var id=new URLSearchParams(location.search).get('s');
 if(id&&byId[id]){if(!cur||cur.id!==id)open(id,false);pushed=true;}
 else{pushed=false;shut();}
});
var first=new URLSearchParams(location.search).get('s');if(first&&byId[first])open(first,false);
window.PHServices={open:open,close:close,CATS:CATS};
})();
