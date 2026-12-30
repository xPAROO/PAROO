// nick, rola PL, rola EN, avatar, opinia PL, opinia EN
const OPINIE = [
  ["Thequba", "YouTuber • 30,6 tys. subów", "YouTuber • 30.6K subs", "avatars/thequba.png", "Bardzo ładna miniaturka od xPAROO, polecam.", "Very nice thumbnail from xPAROO recommend them."],
  ["Toon3k", "YouTuber • 1,06 tys. subów", "YouTuber • 1.06K subs", "avatars/toon3k.png", "Uwielbiam prace PAROO, jego miniaturki są bardzo szczegółowe.", "i love paroo's art, his thumbnales are very detailed."],
  ["Edzzi", "YouTuber • 126 tys. subów", "YouTuber • 126K subs", "avatars/edzzi.png", "Jak zawsze świetna miniaturka od xPAROO.", "As always, a amazing thumbnail by xPAROO."],
  ["Lusik", "Klient", "Client", "avatars/lusik.png", "Najlepszy grafik od miniaturek, z jakim pracowałem.", "Best thumbnail maker I've ever worked with."],
  ["Vexxy_", "YouTuber • 24 tys. subów", "YouTuber • 24K subs", "avatars/vexxy.png", "xPAROO to GOAT.", "Goat xPAROO."]
];
// ===== PRACE: ścieżki do miniaturek =====
const PRACE = Array.from({ length: 12 }, (_, i) => `prace/${i + 1}.jpg`);

let lang = "pl";
try { lang = localStorage.getItem("lang") === "en" ? "en" : "pl"; } catch (e) {}

function opinie() {
  document.querySelectorAll(".track").forEach((track, row) => {
    const lista = row ? [...OPINIE].reverse() : OPINIE;
    // lista powtórzona, żeby przesuwanie nie miało przerw
    const pol = [...lista, ...lista];
    track.replaceChildren(...pol.map(([nick, rolaPl, rolaEn, avatar, pl, en]) => {
      const card = document.createElement("div");
      card.className = "review glass";
const who = document.createElement("div");
      who.className = "who";
      const pic = document.createElement("img");
      pic.className = "pic";
      pic.src = avatar;
      pic.alt = "";
      pic.loading = "lazy";
      pic.decoding = "async";
      pic.onerror = () => pic.replaceWith(Object.assign(document.createElement("span"), { className: "pic" }));
      const info = document.createElement("div");
      info.append(Object.assign(document.createElement("b"), { textContent: nick }),
                  Object.assign(document.createElement("small"), { textContent: lang === "pl" ? rolaPl : rolaEn }));
      who.append(pic, info);
      card.append(who, Object.assign(document.createElement("p"), { textContent: lang === "pl" ? pl : en }));
      return card;
    }));
  });
}

const FLAGI = {
  pl: '<svg viewBox="0 0 26 18"><path fill="#fff" d="M0 0h26v9H0z"/><path fill="#dc143c" d="M0 9h26v9H0z"/></svg>',
  en: '<svg viewBox="0 0 26 18" preserveAspectRatio="none"><path fill="#012169" d="M0 0h26v18H0z"/><path stroke="#fff" stroke-width="4" d="M0 0l26 18M26 0L0 18"/><path stroke="#c8102e" stroke-width="1.6" d="M0 0l26 18M26 0L0 18"/><path stroke="#fff" stroke-width="6" d="M13 0v18M0 9h26"/><path stroke="#c8102e" stroke-width="3.6" d="M13 0v18M0 9h26"/></svg>'
};

function jezyk() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-en]").forEach(el => {
    el.dataset.pl ??= el.textContent;
    el.textContent = el.dataset[lang];
  });
  document.getElementById("lang").innerHTML = FLAGI[lang];
  opinie();
}
document.getElementById("lang").onclick = () => {
  lang = lang === "pl" ? "en" : "pl";
  try { localStorage.setItem("lang", lang); } catch (e) {}
  jezyk();
};
jezyk();

// Poświata podąża za kursorem
["pointerover", "pointermove"].forEach(type => document.addEventListener(type, e => {
  const el = e.target.closest(".glass");
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--x", e.clientX - r.left + "px");
  el.style.setProperty("--y", e.clientY - r.top + "px");
}));

// Galeria (tylko na portfolio.html)
const grid = document.getElementById("grid");
if (grid) {
  const box = document.getElementById("box");
  const big = box.querySelector("img");
  const observer = new IntersectionObserver(entries => entries.forEach(
    e => e.target.classList.toggle("hide", !e.isIntersecting)), { threshold: 0.15 });

  PRACE.forEach((src, i) => {
    const card = document.createElement("button");
    card.className = "card glass";
    const img = new Image();
    img.onerror = () => {
      img.replaceWith(Object.assign(document.createElement("div"), { className: "empty", textContent: "Coming soon" }));
      card.onclick = null;
    };
    img.src = src;
    img.alt = "Thumbnail " + (i + 1);
    card.append(img);
    card.onclick = () => { big.src = src; big.alt = img.alt; box.showModal(); };
    grid.append(card);
    observer.observe(card);
  });

  let zamykanie = false;
  const zamknij = () => {
    if (zamykanie || !box.open) return;
    zamykanie = true;
    const anim = box.animate({ opacity: [1, 0], transform: ["scale(1)", "scale(.92)"] },
      { duration: 250, easing: "ease", fill: "forwards" });
    anim.onfinish = () => { box.close(); anim.cancel(); zamykanie = false; };
  };
  document.getElementById("close").onclick = zamknij;
  box.addEventListener("cancel", e => { e.preventDefault(); zamknij(); });
  box.addEventListener("click", e => { if (e.target === box) zamknij(); });
}

// Kopiowanie nicku Discord
const copy = document.getElementById("copy");
if (copy) copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText("_xparoo");
    copy.textContent = lang === "pl" ? "Skopiowano ✓" : "Copied ✓";
  } catch (e) {
    copy.textContent = lang === "pl" ? "Wpisz w Discordzie: _xparoo" : "Type in Discord: _xparoo";
  }
};

// Płynne otwieranie i zamykanie FAQ
document.querySelectorAll("details").forEach(d => {
  const summary = d.querySelector("summary");
  let anim;
  summary.onclick = e => {
    e.preventDefault();
    const start = d.offsetHeight;
    const opening = !d.open || d.classList.contains("closing");
    anim?.cancel();
    d.open = true;
    d.classList.toggle("closing", !opening);
    const end = opening ? d.offsetHeight : summary.offsetHeight + 2;
    d.style.overflow = "hidden";
    anim = d.animate({ height: [start + "px", end + "px"] }, { duration: 400, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" });
    anim.onfinish = () => {
      d.open = opening;
      d.classList.remove("closing");
      d.style.overflow = "";
      anim.cancel();
    };
  };
});

// Utrudnienie kopiowania i inspekcji (nie da się tego zablokować w 100%)
["contextmenu", "copy", "cut", "dragstart", "selectstart"].forEach(type =>
  document.addEventListener(type, e => e.preventDefault()));
document.addEventListener("keydown", e => {
  const key = (e.key || "").toLowerCase();
  const ctrl = e.ctrlKey || e.metaKey;
  const devtools = ctrl && (e.shiftKey || e.altKey) && ["KeyI", "KeyJ", "KeyC"].includes(e.code);
  if (key === "f12" || devtools || (ctrl && ["u", "s", "c", "a", "p"].includes(key))) e.preventDefault();
});

// Wydajność: opinie zatrzymują się, gdy nie widać ich na ekranie
const widok = new IntersectionObserver(entries => entries.forEach(
  e => e.target.classList.toggle("off", !e.isIntersecting)));
document.querySelectorAll(".marquee").forEach(el => widok.observe(el));

// Zapasowe logo, gdy brakuje avatar.png (zamiast kodu w HTML, którego zabrania CSP)
const avatar = document.querySelector(".brand img");
const zapasowe = () => { avatar.onerror = null; avatar.src = "logobrandwhite.png"; };
avatar.onerror = zapasowe;
if (avatar.complete && !avatar.naturalWidth) zapasowe();

// Pamięć podręczna (działa tylko po opublikowaniu przez HTTPS)
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
