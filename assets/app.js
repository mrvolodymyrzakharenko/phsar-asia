/* PHSAR.ASIA – shared prototype script: header, footer, language, listing cards */
(function () {
  const P = window.PHSAR;

  /* ---------- language (km default, en optional) ---------- */
  let lang = "km";
  try { lang = localStorage.getItem("phsar-lang") || "km"; } catch (e) {}
  P.lang = () => lang;
  P.setLang = (l) => {
    lang = l;
    try { localStorage.setItem("phsar-lang", l); } catch (e) {}
    location.reload();
  };
  /* t("English", "ខ្មែរ") */
  P.t = (en, km) => (lang === "km" && km ? km : en);

  P.cat = (id) => P.categories.find((c) => c.id === id);
  P.loc = (id) => P.locations.find((l) => l.id === id);
  P.icon = (c, cls) => `<svg class="${cls || "ico"}" viewBox="0 0 24 24" stroke="${c.color}" aria-hidden="true">${c.icon}</svg>`;
  P.price = (l) => "$" + l.price.toLocaleString("en-US") + (l.per ? P.t(" / month", " / ខែ") : "");
  P.ago = (m) => {
    if (m < 60) return P.t(m + " min ago", m + " នាទីមុន");
    const h = Math.round(m / 60);
    if (h < 24) return P.t(h + " h ago", h + " ម៉ោងមុន");
    const d = Math.round(h / 24);
    return P.t(d + " d ago", d + " ថ្ងៃមុន");
  };
  P.qs = (k) => new URLSearchParams(location.search).get(k);

  const SRC = {
    telegram: { label: "Telegram", color: "#229ED9", path: '<path d="M21.5 4.3 2.9 11.5c-1.3.5-1.2 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.5c.3-1.3-.5-1.9-1.4-1.5zM9 14.2l8.7-5.5c.4-.3.8-.1.5.2l-7.2 6.5-.3 3.1z" fill="currentColor" stroke="none"/>' },
    facebook: { label: "Facebook", color: "#1877F2", path: '<path d="M14 8.5V6.8c0-.8.5-1 1-1h2V2.5h-2.8C11.2 2.5 10.5 4.7 10.5 6.4v2.1H8V12h2.5v9.5H14V12h2.7l.4-3.5z" fill="currentColor" stroke="none"/>' },
    tiktok:   { label: "TikTok",   color: "#111",    path: '<path d="M16.5 3c.4 2.3 1.8 3.7 4 3.9v3.2c-1.5.1-2.8-.4-4-1.2v6.3c0 3.5-2.6 5.8-5.8 5.8S5 18.8 5 15.6c0-3.4 3-5.9 6.5-5.4v3.3c-1.6-.4-3.2.6-3.2 2.1 0 1.3 1 2.3 2.4 2.3 1.5 0 2.5-1 2.5-2.8V3z" fill="currentColor" stroke="none"/>' }
  };
  P.srcBadge = (s, withLabel) =>
    `<span class="src" style="color:${SRC[s].color}" title="${P.t("Posted from", "បង្ហោះពី")} ${SRC[s].label}"><svg viewBox="0 0 24 24">${SRC[s].path}</svg>${withLabel ? SRC[s].label : ""}</span>`;

  /* ---------- listing card ---------- */
  P.card = (l) => {
    const c = P.cat(l.cat);
    return `<a class="card" href="listing.html?id=${l.id}">
      <div class="thumb" style="--c:${c.color}">${P.icon(c, "thumb-ico")}
        ${l.boosted ? `<span class="boost">★ ${P.t("Top", "ពិសេស")}</span>` : ""}
        ${P.srcBadge(l.src)}
      </div>
      <div class="card-body">
        <h3>${P.t(l.title, l.km)}</h3>
        <p class="price">${P.price(l)}</p>
        <p class="meta"><span>📍 ${P.t(P.loc(l.loc).en, P.loc(l.loc).km)}</span><span>${P.ago(l.ago)}</span></p>
      </div>
    </a>`;
  };

  /* ---------- header & footer ---------- */
  const header = `
  <header class="top">
    <div class="wrap top-row">
      <a class="brand" href="index.html"><img src="logo.webp" alt="" width="40" height="40"><span><b>PHSAR</b><i>.ASIA</i></span></a>
      <form class="search" action="category.html">
        <input name="q" type="search" placeholder="${P.t("Search cars, phones, property…", "ស្វែងរក ឡាន ទូរស័ព្ទ ផ្ទះ…")}" value="${(P.qs("q") || "").replace(/"/g, "&quot;")}">
        <button aria-label="${P.t("Search", "ស្វែងរក")}"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>
      </form>
      <nav class="top-actions">
        <button class="lang" type="button" onclick="PHSAR.setLang('${lang === "km" ? "en" : "km"}')">${lang === "km" ? "EN" : "ខ្មែរ"}</button>
        <a class="login" href="login.html">${P.t("Log in", "ចូល")}</a>
        <a class="btn-post" href="post.html">+ ${P.t("Post ad", "ដាក់លក់")}</a>
      </nav>
    </div>
  </header>`;

  const footer = `
  <footer class="foot">
    <div class="wrap foot-grid">
      <div><a class="brand" href="index.html"><img src="logo.webp" alt="" width="36" height="36"><span><b>PHSAR</b><i>.ASIA</i></span></a>
        <p>${P.t("Sell once. Show everywhere.", "លក់ម្ដង បង្ហាញគ្រប់ទីកន្លែង។")}</p></div>
      <div><h4>${P.t("Marketplace", "ទីផ្សារ")}</h4>${P.categories.slice(0, 5).map((c) => `<a href="category.html?c=${c.id}">${P.t(c.en, c.km)}</a>`).join("")}</div>
      <div><h4>${P.t("Our network", "បណ្ដាញរបស់យើង")}</h4><a href="https://yourhome.asia" target="_blank" rel="noopener">YourHome.asia</a><span>KhmerJobs.asia</span><span>KhmerCars.asia</span><span>KhmerProperty.asia</span></div>
      <div><h4>${P.t("Follow us", "តាមដានយើង")}</h4><a href="https://www.facebook.com/phsarasia" target="_blank" rel="noopener">Facebook</a><span>Telegram</span><span>TikTok</span></div>
    </div>
    <p class="copy">© 2026 PHSAR.ASIA</p>
  </footer>
  <nav class="bottom-nav">
    <a href="index.html"><svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/></svg>${P.t("Home", "ដើម")}</a>
    <a href="category.html"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>${P.t("Search", "ស្វែងរក")}</a>
    <a href="post.html" class="bn-post"><span>+</span>${P.t("Post", "ដាក់លក់")}</a>
    <a href="#" onclick="return false"><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.3-9A5 5 0 0 1 12 6a5 5 0 0 1 9.3 6c-2.3 4.5-9.3 9-9.3 9z"/></svg>${P.t("Saved", "រក្សាទុក")}</a>
    <a href="login.html"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>${P.t("Account", "គណនី")}</a>
  </nav>`;

  document.documentElement.lang = lang;
  document.body.insertAdjacentHTML("afterbegin", '<div class="proto-bar">' + P.t("PROTOTYPE – sample data only, not public", "គំរូសាកល្បង – ទិន្នន័យគំរូ") + "</div>" + header);
  document.body.insertAdjacentHTML("beforeend", footer);
  document.querySelectorAll("[data-t]").forEach((el) => {
    const [en, km] = el.getAttribute("data-t").split("|");
    el.textContent = P.t(en, km);
  });
})();
