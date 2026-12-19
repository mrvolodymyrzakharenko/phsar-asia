# PHSAR.ASIA

Coming Soon page for phsar.asia. Static site deployed on Vercel.

**Rule – dropdowns:** every dropdown opens as the centred picker card (`css/picker.css` + `js/picker.js`, yourhome.asia style), never as a native list that pushes the page down. Include both files on every page; plain `<select>` elements are converted automatically.

**Rule – fade-in:** all content fades in as it comes into view (page load, scrolling, card rows, listing popup, Map View, content added by scripts). Include `css/reveal.css` + `js/reveal.js` on every page; mark extra blocks with `data-rv`, exclude with `data-rv="off"`.

**Supabase:** one shared Supabase project for all sites (Singapore); PHSAR.ASIA uses the `phsar` prefix – tables in the private `phsar` schema, the site calls only `public.phsar_*` functions through `js/supabase.js` (`PH_DB.rpc(...)`). Photos go to the `phsar-photos` storage bucket. Schema and functions: `supabase/migrations/`. Never create a new Supabase project for a new site – add a new prefix instead.

**Account (/account):** sign-in card + advertiser dashboard modelled on yourhome.asia's account (`account/index.html`, `css/account.css`, `js/auth.js`, `js/account.js`). Sign-in runs on Supabase Auth over plain fetch (`PH_AUTH`; session in localStorage `phAuth`, handed to `PH_DB`). Email sign-in link works now; Google/Apple buttons switch on by themselves once the provider is enabled in Supabase Auth; Telegram login shows "Soon". Tabs: `?tab=overview|listings|saved|shop|alerts|verify|settings` (`?tab=settings&v=1` = verify). Backend: `supabase/migrations/20261219120000_phsar_account.sql`.

**Partnership (/partners):** partner programmes (dealers & shops, real estate agencies, advertising, referral, Telegram/Facebook communities, services & technology), why PHSAR.ASIA, how it works, application form and FAQ (`partners/index.html`, `css/partners.css`, `js/partners.js`). Cards' buttons preselect the type (`/partners?type=dealer|agency|advertising|referral|community|tech`). Applications are saved with `public.phsar_partner_apply` into `phsar.partner_requests` (`supabase/migrations/20261219140000_phsar_partners.sql`).
**All listings (/search):** every listing in one grid (`search/index.html`, `css/listings-page.css`, `js/listings-page.js`) with the main page's search, Filters box, cards and listing popup (`js/search.js`, `js/popup.js`). Category bar (All · Cars · … · More) synced with the Filters box Category and `?cat=`; the red top button is the path (Home / All listings / Cars). Old `/listing/?id=` links keep opening the popup.


**Support (/support):** help & support page – help search, contact cards (Telegram @websupportasia, WhatsApp, phone, email), 8 help topics that filter the answers (FAQ), Stay safe band and a support form (`support/index.html`, `css/support.css` on top of `css/partners.css`, `js/support.js`; class prefix `su-` because `sp-` belongs to the search overlay). `/support?topic=posting|account|telegram|verify|payments|safety|report|business&listing=<url>` preselects the form. Messages are saved with `public.phsar_support_send` into `phsar.support_requests` (`supabase/migrations/20261219160000_phsar_support.sql`).
