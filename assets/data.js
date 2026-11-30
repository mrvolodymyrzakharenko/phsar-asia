/* PHSAR.ASIA – prototype data (sample only, will come from Supabase later) */
window.PHSAR = window.PHSAR || {};

PHSAR.categories = [
  { id: "cars",        en: "Cars",        km: "ឡាន",            color: "#1b3a9e", icon: '<path d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11M4 11h16v5H4zM6 16v2M18 16v2"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>' },
  { id: "property",    en: "Property",    km: "អចលនទ្រព្យ",     color: "#f26a1b", icon: '<path d="M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-6h4v6"/>' },
  { id: "phones",      en: "Phones",      km: "ទូរស័ព្ទ",         color: "#7b3fe4", icon: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>' },
  { id: "electronics", en: "Electronics", km: "អេឡិចត្រូនិក",    color: "#1b3a9e", icon: '<rect x="4" y="5" width="16" height="10" rx="1.5"/><path d="M2 19h20M9 15l-1 4M15 15l1 4"/>' },
  { id: "motorbikes",  en: "Motorbikes",  km: "ម៉ូតូ",            color: "#e3201b", icon: '<circle cx="5.5" cy="16" r="3"/><circle cx="18.5" cy="16" r="3"/><path d="M8.5 16h5l3-6h-4l-2 3H7M14 6h3l1.5 4"/>' },
  { id: "jobs",        en: "Jobs",        km: "ការងារ",          color: "#0e8a5f", icon: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"/>' },
  { id: "services",    en: "Services",    km: "សេវាកម្ម",         color: "#d48a00", icon: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-.6-.6-2.6z"/>' },
  { id: "fashion",     en: "Fashion",     km: "ម៉ូដ",             color: "#d63384", icon: '<path d="M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0z"/>' },
  { id: "furniture",   en: "Furniture",   km: "គ្រឿងសង្ហារិម",    color: "#8a5a2b", icon: '<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM5 18v2M19 18v2"/>' },
  { id: "more",        en: "More",        km: "ផ្សេងៗ",           color: "#1b8fd6", icon: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><path d="M16.75 13.5v6.5M13.5 16.75h6.5"/>' }
];

PHSAR.locations = [
  { id: "pp", en: "Phnom Penh",       km: "ភ្នំពេញ" },
  { id: "sr", en: "Siem Reap",        km: "សៀមរាប" },
  { id: "bb", en: "Battambang",       km: "បាត់ដំបង" },
  { id: "sv", en: "Sihanoukville",    km: "ក្រុងព្រះសីហនុ" },
  { id: "kp", en: "Kampot",           km: "កំពត" },
  { id: "kc", en: "Kampong Cham",     km: "កំពង់ចាម" },
  { id: "kd", en: "Kandal",           km: "កណ្ដាល" },
  { id: "tk", en: "Takeo",            km: "តាកែវ" }
];

/* source: where the ad was posted from – the core PHSAR idea */
PHSAR.listings = [
  { id: 1,  cat: "cars",        title: "Toyota Prius 2012, full option, tax paper ready",        km: "តូយ៉ូតា Prius 2012 ពេញលេខ",        price: 13800, loc: "pp", ago: 12,   src: "telegram", seller: "Sokha Auto",      verified: true,  boosted: true  },
  { id: 2,  cat: "property",    title: "2-bedroom condo for rent, BKK1, pool & gym",              km: "ខុនដូ ២បន្ទប់គេង សម្រាប់ជួល BKK1",  price: 650,   per: "month", loc: "pp", ago: 35,   src: "facebook", seller: "YourHome Agent",  verified: true,  boosted: true  },
  { id: 3,  cat: "phones",      title: "iPhone 15 Pro Max 256GB, natural titanium, 98%",         km: "iPhone 15 Pro Max 256GB ស្អាត 98%",  price: 980,   loc: "pp", ago: 50,   src: "telegram", seller: "Dara Phone Shop", verified: true,  boosted: true  },
  { id: 4,  cat: "motorbikes",  title: "Honda Dream 2023, plate number, like new",               km: "ហុងដា ឌ្រីម 2023 មានស្លាកលេខ",     price: 2350,  loc: "kc", ago: 80,   src: "tiktok",   seller: "Vannak",          verified: false, boosted: false },
  { id: 5,  cat: "jobs",        title: "Hiring: Sales staff (Khmer/English), salary $350–500",   km: "ជ្រើសរើសបុគ្គលិកផ្នែកលក់",          price: 500,   per: "month", loc: "pp", ago: 95,   src: "telegram", seller: "Mekong Trading",  verified: true,  boosted: false },
  { id: 6,  cat: "electronics", title: "MacBook Air M2 13\", 8/256, with box",                    km: "MacBook Air M2 មានប្រអប់",           price: 720,   loc: "sr", ago: 130,  src: "facebook", seller: "Chenda",          verified: false, boosted: false },
  { id: 7,  cat: "property",    title: "Land 10x30m near Siem Reap airport, hard title",         km: "ដីលក់ 10x30m ប្លង់រឹង",              price: 42000, loc: "sr", ago: 180,  src: "telegram", seller: "Angkor Land",     verified: true,  boosted: true  },
  { id: 8,  cat: "services",    title: "Air-con cleaning & repair, home service 24/7",           km: "សេវាលាងម៉ាស៊ីនត្រជាក់ 24/7",        price: 10,    loc: "pp", ago: 210,  src: "tiktok",   seller: "Cool Fix",        verified: true,  boosted: false },
  { id: 9,  cat: "fashion",     title: "Original Nike Air Force 1, size 42, new",                km: "ស្បែកជើង Nike ថ្មី ទំហំ 42",         price: 65,    loc: "bb", ago: 260,  src: "facebook", seller: "Sneaker KH",      verified: false, boosted: false },
  { id: 10, cat: "furniture",   title: "Solid wood dining table + 6 chairs",                     km: "តុបាយឈើ + កៅអី ៦",                 price: 380,   loc: "kd", ago: 320,  src: "telegram", seller: "Wood Home",       verified: false, boosted: false },
  { id: 11, cat: "cars",        title: "Lexus RX350 2016, white, Cambodia plate",                km: "Lexus RX350 2016 ពណ៌ស",            price: 41500, loc: "pp", ago: 400,  src: "telegram", seller: "Sokha Auto",      verified: true,  boosted: false },
  { id: 12, cat: "phones",      title: "Samsung Galaxy S24 Ultra 512GB, warranty",               km: "Samsung S24 Ultra 512GB មានធានា",   price: 890,   loc: "sv", ago: 470,  src: "facebook", seller: "Mobile City",     verified: true,  boosted: false },
  { id: 13, cat: "motorbikes",  title: "Yamaha NMAX 2022, black, low km",                        km: "Yamaha NMAX 2022 ពណ៌ខ្មៅ",          price: 2900,  loc: "pp", ago: 560,  src: "telegram", seller: "Moto Plus",       verified: false, boosted: false },
  { id: 14, cat: "property",    title: "Shophouse for sale, Borey Peng Huoth, 4.2x16m",          km: "ផ្ទះអាជីវកម្ម បុរីប៉េងហួត",          price: 189000,loc: "pp", ago: 700,  src: "facebook", seller: "Prime Realty",    verified: true,  boosted: false },
  { id: 15, cat: "more",        title: "Golden retriever puppies, vaccinated",                   km: "កូនឆ្កែ Golden ចាក់វ៉ាក់សាំងរួច",    price: 450,   loc: "kp", ago: 820,  src: "tiktok",   seller: "Kampot Pets",     verified: false, boosted: false },
  { id: 16, cat: "electronics", title: "Sony PS5 slim + 2 controllers + 3 games",                km: "PS5 slim + ដៃ ២ + ហ្គេម ៣",          price: 470,   loc: "tk", ago: 950,  src: "telegram", seller: "Game Zone",       verified: false, boosted: false }
];
