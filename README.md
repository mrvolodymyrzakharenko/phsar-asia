# PHSAR.ASIA

Coming Soon page for phsar.asia. Static site deployed on Vercel.

**Rule – dropdowns:** every dropdown opens as the centred picker card (`css/picker.css` + `js/picker.js`, yourhome.asia style), never as a native list that pushes the page down. Include both files on every page; plain `<select>` elements are converted automatically.

**Rule – fade-in:** all content fades in as it comes into view (page load, scrolling, card rows, listing popup, Map View, content added by scripts). Include `css/reveal.css` + `js/reveal.js` on every page; mark extra blocks with `data-rv`, exclude with `data-rv="off"`.

**Supabase:** one shared Supabase project for all sites (Singapore); PHSAR.ASIA uses the `phsar` prefix – tables in the private `phsar` schema, the site calls only `public.phsar_*` functions through `js/supabase.js` (`PH_DB.rpc(...)`). Photos go to the `phsar-photos` storage bucket. Schema and functions: `supabase/migrations/`. Never create a new Supabase project for a new site – add a new prefix instead.
