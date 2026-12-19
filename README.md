# PHSAR.ASIA

Homepage: pre-registration page for phsar.asia (first 500 get 4 free 24-hour TOP boosts; data in the ELEON Supabase, table ph_preregistrations). The portal preview lives at /start. Static site deployed on Vercel.

**Rule – dropdowns:** every dropdown opens as the centred picker card (`css/picker.css` + `js/picker.js`, yourhome.asia style), never as a native list that pushes the page down. Include both files on every page; plain `<select>` elements are converted automatically.

**Rule – fade-in:** all content fades in as it comes into view (page load, scrolling, card rows, listing popup, Map View, content added by scripts). Include `css/reveal.css` + `js/reveal.js` on every page; mark extra blocks with `data-rv`, exclude with `data-rv="off"`.
