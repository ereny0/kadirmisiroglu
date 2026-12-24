// Gelincik ve Yazma tasarımlarının ortak işlevleri (veri: siirler.js)
window.Ortak = (function () {
  "use strict";
  const { siirler, notlar, lugat } = window.KITAP;
  // Şapka, kesme işareti ve büyük-küçük harf farkını yok sayar.
  const sade = (s) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0302\u0307’'‘]/g, "");
  const kac = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const ciplak = (d) => d.replace(/^>/, "").replace(/\{\d+\}/g, "");
  const dizeMi = (d) => d !== "" && d !== "*";

  const kokler = lugat.map(([soz], i) => [sade(soz), i]);
  kokler.push(["hakkelyakiyn", lugat.findIndex(([s]) => s === "Hakkelyakın")]);
  const zat = lugat.findIndex(([s]) => s.startsWith("Zât"));
  const dugme = (metin, i) => `<button type="button" class="kelime" data-lugat="${i}" aria-expanded="false">${metin}</button>`;

  function dizeHtml(ham) {
    return ham.replace(/^>/, "").split(/(\{\d+\}|ZÂT-I MUTLAK\p{L}*|[\p{L}’]+)/u).map((p) => {
      const n = /^\{(\d+)\}$/.exec(p);
      if (n) return `<button type="button" class="not" data-not="${n[1]}" aria-expanded="false" aria-label="Dipnot ${n[1]}">${n[1]}</button>`;
      if (p.startsWith("ZÂT-I MUTLAK")) return dugme(p, zat);
      if (!/^\p{L}/u.test(p)) return kac(p);
      const k = sade(p), es = kokler.find(([kok]) => k.startsWith(kok));
      return es ? dugme(p, es[1]) : kac(p);
    }).join("");
  }
  const paragraflar = (l) => l.map((p) => `<p>${kac(p)}</p>`).join("");
  function aciklama(b) {
    if (b.dataset.not) return paragraflar(notlar[b.dataset.not]);
    const [soz, anlam] = lugat[b.dataset.lugat];
    return `<p><b>${soz}:</b> ${kac(anlam)}</p>`;
  }
  // Epigrafı parça parça verir; sayfalara bölünebilsin diye.
  function epigraf(s) {
    const l = (s.epigraf || []).map((e) =>
      (e.fa ? `<p class="fa" lang="fa" dir="rtl">${e.fa.join("<br>")}</p>` : "") +
      (e.lat ? `<p><i>${e.lat.join("<br>")}</i></p>` : "") + `<p>${kac(e.tr)}</p>`);
    if (s.kaynak) l.push(`<p class="kaynak">${s.kaynak}</p>`);
    return l;
  }
  function ara(q) {
    const a = sade(q.trim());
    if (a.length < 2) return null;
    const bulunan = [];
    let adet = 0;
    for (const s of siirler) {
      const es = s.dizeler.map((d, i) => [d, i]).filter(([d]) => dizeMi(d) && sade(ciplak(d)).includes(a));
      if (es.length || sade(s.baslik).includes(a)) { bulunan.push({ s, es }); adet += es.length; }
    }
    return { bulunan, adet };
  }
  function araHtml(q) {
    const r = ara(q);
    if (!r) return { durum: "", html: "" };
    if (!r.bulunan.length) return { durum: "Bu sözle bir dize yok. Daha kısa bir parça deneyin.", html: "" };
    return {
      durum: `${r.adet} dize bulundu`,
      html: r.bulunan.map(({ s, es }) => `<section class="sonuc"><h3><a href="#/siir/${s.id}">${s.baslik}</a></h3><ul>${
        es.map(([d, i]) => `<li><a href="#/siir/${s.id}/${i}">${kac(ciplak(d))}</a></li>`).join("")}</ul></section>`).join(""),
    };
  }
  const oku = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch { /* gizli pencere */ } };
  const lugatSirali = [...lugat].sort((x, y) => x[0].localeCompare(y[0], "tr"));
  return { siirler, notlar, lugatSirali, kac, ciplak, dizeMi, dizeHtml, paragraflar, aciklama, epigraf, araHtml, oku, yaz };
})();
