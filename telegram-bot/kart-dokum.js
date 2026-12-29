// STOK KARTI DÖKÜMÜ (Patron, 29 Aralık 2026 akşam): mağaza köprüsünün buluttaki kart kopyasından kart sayıları ve "firma" dökümü.
// Saf işlevler: dışarıya çağrı yok, kayıt yok. Sami hesaplar ve ortak kayda yazar; Venom oradan okuyup Patron'a TEK kısa mesaj yazar.
//  • Firma bilgisi Vegawin'in ayrı bir alanından GELMEZ: köprü karttan sadece kodu, adı ve adedi okur. Firma izi kart ADININ sonundaki
//    ektir (baştaki model numarasından sonra gelen yazı). Ek, kayıtta nasıl yazıldıysa öyle gösterilir: tahmin edilmez, birleştirilmez.
//  • Yazılışı benzeyen ekler (ilk kelimesi aynı; rakam, boşluk ve Türkçe harf farkı sayılmaz) "aynı firma olabilir" diye yan yana
//    gösterilir; her yazılışın kendi sayısı ayrı kalır.
//  • Eki olmayan kart "firması belli değil"dir. Adında numara hiç olmayan kartın yazısı ek SAYILMAZ (çoğu ürün türüdür: ör. "ETEK");
//    o yazılar gizlenmez, "firması belli değil" satırının yanında olduğu gibi gösterilir.
//  • Toplamlar tutmalıdır: yazılışların toplamı genel toplama eşittir; eşit değilse fark yazılır (gizlenmez).

const duzHarf = (s) => String(s ?? "").replace(/[İıi]/g, "I").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const sayi = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const tarihSaat = (t) => new Date((t + 3 * 3600) * 1000).toISOString().slice(0, 16).replace("T", " ").replace(/^(\d{4})-(\d{2})-(\d{2})/, "$3.$2.$1");

// Kart adının başındaki numara (kartın kendi adında yazan kod); yoksa "".
export const adKodu = (ad) => (String(ad ?? "").trim().match(/^(\d+)/) || ["", ""])[1];
// Ek: kart adından baştaki numara çıkınca kalan yazı — kayıttaki yazılışıyla (sadece baş ve sondaki boşluk atılır). Adında numara yoksa ek yoktur.
export const kartEki = (ad) => { const m = String(ad ?? "").trim().match(/^\d+\s*([\s\S]*)$/); return m ? m[1].trim() : ""; };
// Aile: benzer yazılışları yan yana getirmek için anahtar (ekin harflerden oluşan ilk kelimesi). Sadece gruplama içindir, firma adı değildir.
export const ekAilesi = (ek) => duzHarf(ek).replace(/[^A-Z]+/g, " ").trim().split(" ")[0] || "";
export const BELLI_DEGIL = "firması belli değil";
export const DOKUM_SURUM = 2; // dökümün biçimi değişince artırılır: Sami kaydı bir kez yeniden yazar

// urunler: deponun mağaza listesi ({ kod, ad, adet, guncel, tedarikci, ikikart, bkart }) → kart kart döküm + sayılar. Fiyat yoktur, eklenmez.
export function kartDokumu(urunler) {
  const kartlar = (Array.isArray(urunler) ? urunler : []).map((u) => {
    const kod = String(u.kod), ad = String(u.ad ?? "").trim().slice(0, 60), ek = kartEki(ad), n = Number(u.adet) || 0, ak = adKodu(ad);
    return {
      kod, ad, adet: Math.round(n), mal: n > 0, eksi: n < 0, ek, aile: ekAilesi(ek),
      adKodFarkli: Boolean(ak) && ak !== kod, // kartın adında başka numara yazıyor
      numarasiz: Boolean(ad) && !ak, // adında numara yok, sadece yazı var
      celal: u.tedarikci === "CELAL", bKart: Number(u.bkart) === 1, ikiKart: Number(u.ikikart) === 1, guncel: Number(u.guncel) || 0,
    };
  }).sort((a, b) => a.kod.localeCompare(b.kod, "en", { numeric: true }));
  const mal = kartlar.filter((k) => k.mal), eksi = kartlar.filter((k) => k.eksi), topla = (l) => l.reduce((s, k) => s + k.adet, 0);
  const f = new Map();
  for (const k of kartlar) {
    const x = f.get(k.ek) || { ek: k.ek, aile: k.aile, kart: 0, model: 0, adet: 0, eksi: 0 };
    x.kart++; if (k.mal) { x.model++; x.adet += k.adet; } if (k.eksi) x.eksi++;
    f.set(k.ek, x);
  }
  const bos = f.get("");
  if (bos) { // adında sadece yazı olan kartlar: yazı olduğu gibi, sayısıyla
    const y = new Map();
    for (const k of kartlar) if (k.numarasiz) { const z = y.get(k.ad) || { ad: k.ad, kart: 0, model: 0, adet: 0 }; z.kart++; if (k.mal) { z.model++; z.adet += k.adet; } y.set(k.ad, z); }
    if (y.size) bos.yazilar = [...y.values()].sort((a, b) => b.adet - a.adet || b.kart - a.kart || a.ad.localeCompare(b.ad));
  }
  const firmalar = [...f.values()].sort((a, b) => b.adet - a.adet || b.model - a.model || b.kart - a.kart || a.ek.localeCompare(b.ek));
  const say = { toplam: kartlar.length, mal: mal.length, sifir: kartlar.length - mal.length - eksi.length, eksi: eksi.length, malAdet: topla(mal), eksiAdet: topla(eksi) };
  const fark = { kart: say.toplam - firmalar.reduce((s, x) => s + x.kart, 0), model: say.mal - firmalar.reduce((s, x) => s + x.model, 0), adet: say.malAdet - firmalar.reduce((s, x) => s + x.adet, 0) };
  return { kart: say, firmalar, fark, kartlar };
}

// Benzer yazılışlar bir arada: [{ aile, yazilislar: [...firma], kart, model, adet }] — malı çok olan aile üstte; eki olmayanlar en sonda tek satır.
export function aileler(firmalar) {
  const m = new Map();
  for (const x of Array.isArray(firmalar) ? firmalar : []) {
    const a = x.ek ? x.aile || x.ek : "";
    const g = m.get(a) || { aile: a, yazilislar: [], kart: 0, model: 0, adet: 0 };
    g.yazilislar.push(x); g.kart += x.kart; g.model += x.model; g.adet += x.adet;
    m.set(a, g);
  }
  return [...m.values()].sort((p, q) => (p.aile === "") - (q.aile === "") || q.adet - p.adet || q.model - p.model || q.kart - p.kart || p.aile.localeCompare(q.aile));
}

// Fotoğraf durumu: oturumda (yapay zekâsız) sayılır ve ortak kayda yazılır; her model TEK gruptadır.
export const FOTO_GRUPLARI = [["hazir", "hazır"], ["arsiv", "arşivde iyi fotoğrafı var, onayını bekliyor"], ["pelin", "Pelin yenileyecek"], ["bende", "sende"], ["yok", "fotoğrafı yok"]];

// Venom'un Patron'a yazdığı TEK kısa mesaj. l: Sami'nin stok kaydı (kart + firmalar alanlarıyla); istek: { kimlik, model, foto: {...}, stoktaYok }.
export function kartDokumYazisi(l, istek, simdi = null) {
  const k = l.kart, fl = Array.isArray(l.firmalar) ? l.firmalar : [], al = aileler(fl), eskiVeri = !l.veri || !l.veri.son || (simdi != null && simdi - l.veri.son > 2 * 3600);
  const ma = (x) => `${sayi(x.kart)} kart, ${sayi(x.model)} model, ${sayi(x.adet)} adet`;
  const malli = al.filter((g) => g.model > 0 && g.aile !== ""), bos = al.find((g) => g.aile === ""), malsiz = al.filter((g) => g.model === 0 && g.aile !== "");
  const firmaSatiri = (g) => {
    const y = g.yazilislar.filter((x) => x.model > 0);
    if (g.yazilislar.length === 1) return `• ${g.yazilislar[0].ek}: ${ma(g)}`;
    return `• ${g.aile} (${g.yazilislar.length} ayrı yazılış — aynı firma olabilir): ${ma(g)}${y.length > 1 ? ` → ${y.map((x) => `"${x.ek}" ${sayi(x.model)}/${sayi(x.adet)}`).join(" · ")}` : y.length === 1 && y[0].ek !== g.aile ? ` → hepsi "${y[0].ek}"` : ""}`;
  };
  const farklar = [];
  const ft = fl.reduce((s, x) => ({ kart: s.kart + x.kart, model: s.model + x.model, adet: s.adet + x.adet }), { kart: 0, model: 0, adet: 0 });
  if (ft.kart !== k.toplam || ft.model !== k.mal || ft.adet !== k.malAdet) farklar.push(`firmaların toplamı ${sayi(ft.kart)} kart, ${sayi(ft.model)} model, ${sayi(ft.adet)} adet — genel toplam ${sayi(k.toplam)} kart, ${sayi(k.mal)} model, ${sayi(k.malAdet)} adet`);
  if (k.mal !== l.model || k.malAdet !== l.adet) farklar.push(`kart dökümü ${sayi(k.mal)} model, ${sayi(k.malAdet)} adet — stok listesi ${sayi(l.model)} model, ${sayi(l.adet)} adet`);
  const yazilar = bos && bos.yazilislar[0] && Array.isArray(bos.yazilislar[0].yazilar) ? bos.yazilislar[0].yazilar : [];
  const not = istek && typeof istek.not === "string" ? istek.not.trim().slice(0, 400) : "";
  const foto = (istek && istek.foto) || null, fotoToplam = foto ? FOTO_GRUPLARI.reduce((s, [a]) => s + (Number(foto[a]) || 0), 0) : 0;
  if (foto && fotoToplam !== l.model) farklar.push(`fotoğraf sayımı ${sayi(fotoToplam)} model üzerinden yapıldı, stokta şimdi ${sayi(l.model)} model var`);
  return [
    `Stok kartı dökümü — ${l.magaza} (Sami, salt-okunur). ${eskiVeri ? "ESKİ VERİ" : "Veri"}: ${l.veri && l.veri.son ? tarihSaat(l.veri.son) : "yok"}.`,
    `Kart: ${sayi(k.toplam)} — ${sayi(k.mal)} tanesinde mal var (${sayi(k.malAdet)} adet), ${sayi(k.sifir)} sıfır, ${sayi(k.eksi)} eksi${k.eksi ? ` (${sayi(k.eksiAdet)} adet)` : ""}.`,
    "Firmalar (kart adının sonundaki ek, kayıttaki yazılışıyla; malı olanlar):",
    ...malli.map(firmaSatiri),
    bos && bos.kart ? `• ${BELLI_DEGIL} (eki yok): ${ma(bos)}${yazilar.length ? `; ${sayi(yazilar.reduce((s, z) => s + z.kart, 0))} kartın adında sadece şu yazıyor: ${yazilar.map((z) => `"${z.ad}" ${sayi(z.kart)}`).join(", ")}` : ""}` : "",
    malsiz.length ? `Malı olmayanlar (kart sayısı): ${malsiz.map((g) => `${g.yazilislar.length === 1 ? g.yazilislar[0].ek : g.aile} ${sayi(g.kart)}`).join(" · ")}.` : "",
    foto ? `Fotoğraf: ${sayi(foto.hazir)} model hazır, ${sayi(fotoToplam - (Number(foto.hazir) || 0))} değil (${FOTO_GRUPLARI.slice(1).map(([a, ad]) => `${ad} ${sayi(foto[a])}`).join(" · ")}).${Number(istek.stoktaYok) > 0 ? ` Listelerindeki ${sayi(istek.stoktaYok)} kod stokta yok.` : ""}` : "",
    not ? `Not: ${not}` : "",
    farklar.length ? `FARK VAR: ${farklar.join("; ")}.` : "Toplamlar tutuyor.",
    "Ayrıntı gizli resimli listede.",
  ].filter(Boolean).join("\n");
}
