(function () {
  "use strict";
  const { siirler, notlar, lugatSirali, kac, ciplak, dizeHtml, paragraflar, aciklama, epigraf, araHtml, oku, yaz } = window.Ortak;
  const sayfa = document.getElementById("sayfa"), kok = document.documentElement;
  const SITE = "Cemre: Kadir Mısıroğlu’nun şiirleri";
  const hareket = matchMedia("(prefers-reduced-motion: no-preference)");
  const YUMUSAK = "cubic-bezier(.3, .7, .2, 1)";
  // Dal tek bir öğedir ve sayfadan sayfaya taşınır; böylece çiçekler yalnızca ilk açılışta açar.
  const dal = Object.assign(new Image(795, 600), { className: "dal", alt: "", decoding: "sync", src: hareket.matches ? "dal.svg#acan" : "dal.svg" });
  const CICEK = '<svg class="durak" viewBox="-15 -23 30 32" aria-hidden="true"><path fill="#b9478f" d="M0 2C-9-2-13-12-8-19-4-23 0-20 0-16 0-20 4-23 8-19 13-12 9-2 0 2z"/><path fill="#d77bb3" d="M0 3C-7 1-13-3-13-9-8-11-2-7 0-1 2-7 8-11 13-9 13-3 7 1 0 3z"/><path fill="#93316f" d="M0 6C-5 4-6-2-3-6-1-7 1-7 3-6 6-2 5 4 0 6z"/></svg>';

  // Ardışık aynı bölümdeki şiirleri bir araya toplar.
  const gruplar = [];
  for (const s of siirler) {
    const son = gruplar[gruplar.length - 1];
    if (son && son.bolum === s.bolum) son.siirler.push(s); else gruplar.push({ bolum: s.bolum, siirler: [s] });
  }
  const TEK = { cemre: "Kitaba adını veren şiir", muamma: "İkinci basımda eklenen şiir" };

  function listeHtml() {
    return gruplar.map((g) => `<section class="grup"><h2>${g.bolum || TEK[g.siirler[0].id] || ""}</h2><ul>${
      g.siirler.map((s) => `<li><a href="#/siir/${s.id}"><b>${s.baslik}</b><span>${kac(ciplak(s.dizeler[0]))}</span></a></li>`).join("")}</ul></section>`).join("");
  }

  function ana() {
    document.title = SITE;
    sayfa.innerHTML = `
      <section class="giris"><div class="yapraklar" aria-hidden="true">${"<i><b></b></i>".repeat(6)}</div><div>
        <h1>Cemre</h1>
        <p class="sair">Kadir Mısıroğlu’nun şiirleri</p>
        <blockquote>${siirler[0].dizeler.slice(7, 13).map((d) => kac(ciplak(d))).join("<br>")}</blockquote>
        <a class="buton" href="#/siir/cemre">Okumaya başla</a>
      </div></section>
      <section class="icindekiler" aria-label="Şiirler">
        <div class="arama"><label for="q">Şiirlerde ara</label>
          <input id="q" type="search" autocomplete="off" placeholder="gurbet, güvercin, zaman"><p role="status"></p></div>
        <div id="liste">${listeHtml()}</div>
      </section>`;
    sayfa.querySelector("#q").addEventListener("input", (e) => {
      const r = araHtml(e.target.value);
      sayfa.querySelector("[role=status]").textContent = r.durum;
      sayfa.querySelector("#liste").innerHTML = r.durum ? r.html : listeHtml();
    });
  }

  function siir(id, dizeNo) {
    const n = siirler.findIndex((s) => s.id === id);
    if (n < 0) return yok();
    const s = siirler[n], once = siirler[n - 1], sonra = siirler[n + 1], ep = epigraf(s);
    document.title = `${s.baslik}, Kadir Mısıroğlu`;
    sayfa.innerHTML = `<div class="okuma-duzeni">
      <nav class="yan" aria-label="Şiirler">${gruplar.map((g) => `${g.bolum ? `<h2>${g.bolum}</h2>` : ""}<ul${g.bolum ? "" : ' class="ayri"'}>${
        g.siirler.map((x) => `<li><a href="#/siir/${x.id}"${x === s ? ' aria-current="page"' : ""}>${x.baslik}</a></li>`).join("")}</ul>`).join("")}</nav>
      <article class="siir">
        <h1>${s.baslik}</h1>
        <p class="kimlik">${s.bolum ? `${s.bolum} bölümünden, kitapta` : "Kitapta"} sayfa ${s.sayfa}</p>
        ${s.not ? `<details class="izah"><summary>Şairin bu şiir için yazdığı izah</summary>${paragraflar(notlar[s.not])}</details>` : ""}
        ${ep.length ? `<div class="epigraf">${ep.map((e) => `<div>${e}</div>`).join("")}</div>` : ""}
        <div class="dizeler${dizeNo ? "" : " yeni"}">${s.dizeler.map((d, i) =>
          d === "" ? '<div class="bosluk"></div>' : d === "*" ? CICEK
            : `<div class="d${d[0] === ">" ? " girinti" : ""}" data-i="${i}">${dizeHtml(d)}</div>`).join("")}
          ${s.yer ? `<p class="yer">${s.yer}</p>` : ""}</div>
        <nav class="devam" aria-label="Önceki ve sonraki şiir">
          ${once ? `<a href="#/siir/${once.id}"><small>Önceki şiir</small>${once.baslik}</a>` : ""}
          ${sonra ? `<a href="#/siir/${sonra.id}"><small>Sonraki şiir</small>${sonra.baslik}</a>` : '<a href="#/"><small>Son şiiri okudunuz</small>Bütün şiirler</a>'}
        </nav>
      </article></div>`;
    const hedef = dizeNo && sayfa.querySelector(`[data-i="${Number(dizeNo)}"]`);
    if (hedef) { hedef.classList.add("bulunan"); hedef.scrollIntoView({ block: "center" }); }
    return Boolean(hedef);
  }

  sayfa.addEventListener("click", (e) => {
    const b = e.target.closest(".dizeler button");
    if (!b) return;
    const acikti = b.getAttribute("aria-expanded") === "true", d = b.closest(".d");
    d.querySelectorAll("button").forEach((x) => x.setAttribute("aria-expanded", "false"));
    let kutu = d.nextElementSibling?.matches(".acilan:not(.kapanan)") ? d.nextElementSibling : null;
    if (acikti) { if (kutu) kapat(kutu); return; }
    b.setAttribute("aria-expanded", "true");
    if (kutu) { // aynı dizede başka bir söz: kutu yeni boyuna geçer
      const boyu = kutu.offsetHeight;
      kutu.innerHTML = aciklama(b);
      if (hareket.matches) kutu.animate([{ height: `${boyu}px` }, { height: `${kutu.offsetHeight}px` }], { duration: 300, easing: YUMUSAK });
      return;
    }
    d.insertAdjacentHTML("afterend", `<div class="acilan" role="status">${aciklama(b)}</div>`);
    kutu = d.nextElementSibling;
    if (hareket.matches) kutu.animate(kareler(kutu), { duration: 380, easing: YUMUSAK });
  });
  function kareler(k) {
    const c = getComputedStyle(k);
    return [
      { height: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0, opacity: 0 },
      { height: `${k.offsetHeight}px`, paddingTop: c.paddingTop, paddingBottom: c.paddingBottom, marginTop: c.marginTop, marginBottom: c.marginBottom, opacity: 1 },
    ];
  }
  function kapat(k) {
    if (!hareket.matches) { k.remove(); return; }
    k.classList.add("kapanan");
    k.animate(kareler(k).reverse(), { duration: 260, easing: YUMUSAK, fill: "forwards" }).onfinish = () => k.remove();
  }

  // Kıta aralarındaki çiçekler, okur oraya varınca açar.
  const gozcu = new IntersectionObserver((l) => {
    for (const g of l) if (g.isIntersecting) { g.target.classList.add("acik"); gozcu.unobserve(g.target); }
  }, { rootMargin: "0px 0px -12% 0px" });

  function lugatce() {
    document.title = "Lügatçe, Cemre";
    sayfa.innerHTML = `<section class="duz"><h1>Lügatçe</h1><p>Kitabın sonundaki kelime karşılıkları. Şiirlerde altı noktalı kelimelere basınca da açılır.</p>
      <dl>${lugatSirali.map(([s, a]) => `<div><dt>${s}</dt><dd>${kac(a)}</dd></div>`).join("")}</dl></section>`;
  }
  function yok() {
    document.title = "Sayfa bulunamadı, Cemre";
    sayfa.innerHTML = '<section class="duz"><h1>Sayfa bulunamadı</h1><p>Bu adreste bir şiir yok. <a href="#/">Bütün şiirlere dön</a>.</p></section>';
  }

  // Basılan şiir adı ile yeni sayfanın başlığı aynı adı alır; tarayıcı birini ötekine dönüştürür.
  let basilan = null;
  sayfa.addEventListener("click", (e) => { basilan = e.target.closest("a"); }, true);
  function basligiEsle() {
    const buyuk = sayfa.querySelector(".giris h1");
    if (buyuk) buyuk.style.viewTransitionName = "";
    const ad = basilan?.isConnected && (basilan.matches(".buton") ? buyuk : basilan.matches(".sonuc h3 a") ? basilan : basilan.querySelector("b"));
    if (ad) ad.style.viewTransitionName = "baslik";
    basilan = null;
  }
  // Önceki sayfa yenisine yumuşakça karışır (desteklemeyen tarayıcıda hemen değişir).
  function gecisle(degistir) {
    if (!hareket.matches || !document.startViewTransition) { degistir(); return; }
    document.startViewTransition(degistir).ready.catch(() => {}); // art arda basılınca yarıda kesilebilir
  }

  let ilk = true;
  function yonlendir() {
    if (location.hash && !location.hash.startsWith("#/")) return;
    if (ilk) { ciz(); return; }
    basligiEsle();
    gecisle(ciz);
  }
  function ciz() {
    const [, tur, id, dize] = location.hash.split("/");
    const kaydi = !tur ? ana() : tur === "siir" ? siir(id, dize) : tur === "lugatce" ? lugatce() : yok();
    sayfa.querySelector(".giris, .okuma-duzeni")?.prepend(dal);
    gozcu.disconnect();
    sayfa.querySelectorAll(".durak").forEach((c) => gozcu.observe(c));
    document.body.classList.toggle("okuma", Boolean(sayfa.querySelector(".dizeler")));
    document.querySelectorAll(".ust nav a").forEach((a) =>
      a.getAttribute("href") === (location.hash || "#/") ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    if (!ilk) { if (!kaydi) scrollTo(0, 0); sayfa.focus({ preventScroll: true }); }
    ilk = false;
  }
  addEventListener("hashchange", yonlendir);

  const dugme = document.getElementById("tema");
  const tema = (t) => { kok.dataset.tema = t; dugme.textContent = t === "gece" ? "Gündüz" : "Gece"; };
  tema(oku("cemre-tema") || (matchMedia("(prefers-color-scheme: dark)").matches ? "gece" : "gunduz"));
  dugme.addEventListener("click", () => { const t = kok.dataset.tema === "gece" ? "gunduz" : "gece"; gecisle(() => tema(t)); yaz("cemre-tema", t); });
  let boy = Number(oku("cemre-boy")) || 1;
  const boyKur = (b) => { boy = Math.min(1.6, Math.max(0.8, Math.round(b * 10) / 10)); kok.style.setProperty("--boy", boy); };
  boyKur(boy);
  document.getElementById("kucult").addEventListener("click", () => { boyKur(boy - 0.1); yaz("cemre-boy", boy); });
  document.getElementById("buyult").addEventListener("click", () => { boyKur(boy + 0.1); yaz("cemre-boy", boy); });
  yonlendir();
})();
