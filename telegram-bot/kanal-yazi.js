// KANAL YAZISI — YENİ DÜZEN (28 Aralık 2026, Patron — kitap kural 102, 114–117). Saf işlevler: yapay zekâ YOK, ağ YOK, maliyet 0.
//  • grupYazisiCoz : Kamil'in fotoğraf grubuna yazdığı satırı çözer (kod, renk, beden). Eksik varsa neyin eksik olduğunu söyler.
//  • altYaziGrup   : kanal alt yazısını Patron'un YENİ PAYLAŞIM TASARIMIYLA kurar (28 Aralık gece): sadece İngilizce + Fransızca;
//                    vurucu cümle (EN kalın, FR italik) · alıntı kutusu (Nº kod · parça, renk, beden, seri) · imza ve adres satırı.
//                    Renk Kamil yazdıysa onunki, yazmadıysa fotoğraftan okunan; ikisi de yoksa renk satırı yoktur. Hiçbir bilgi uydurulmaz.
//  • kanalDugmeleri: her paylaşımın altındaki üç sıra düğme (sipariş · fiyat sor + site · WhatsApp kanalı); albümde düğmeler albümün altındaki kısa mesajda.
//  • kanalLint     : kanala gidecek HER yazıyı denetler (Kemal göndermeden önce, Venom onaylamadan önce — iki yerde aynı işlev).
//  • paylasimSirasi / paylasimZamani : günde 4–5 model (üst sınır 12), 09:00–21:00, arası en az 60 dk, hepsi paylaşılmadan tekrar yok.
// Sipariş hattı herkese açık numaradır (sitede ve kanalda yazar); kişi kimliği / özel numara bu dosyada YOKTUR.
export const MARKA = "VOLONTE ROSE";
export const KANAL_ADRESI = "t.me/volonte_official";
export const SIPARIS_WA = "https://wa.me/905362390091", SITE_ADRESI = "https://wearvolonte.com";
export const SLOGAN = "Live your life", ADRES_SATIRI = "Laleli, Istanbul · Wholesale · En gros"; // Patron, 29 Aralık: "Vente en gros" → "En gros"
export const WA_KANAL = "https://whatsapp.com/channel/0029VbDEqne3mFY4XGJsvC0b"; // markanın WhatsApp kanalı (herkese açık)
export const sitedekiSayfa = (kod) => `https://www.wearvolonte.com/#model/${String(kod).replace(/\D/g, "")}`; // modelin sitedeki kendi sayfası
export const GUNLUK_HEDEF = 5, GUNLUK_UST_SINIR = 12, ARALIK_DK = 60, SAAT_BAS = 9, SAAT_BIT = 21;

// renk: [EN, FR, RU] — anahtar Türkçe; Kamil Türkçe, Rusça, İngilizce ya da Fransızca yazabilir (hepsi tanınır). Bilinmeyen renk UYDURULMAZ.
const R = {
  siyah: ["black", "noir", "чёрный"], beyaz: ["white", "blanc", "белый"], "kırmızı": ["red", "rouge", "красный"], bordo: ["burgundy", "bordeaux", "бордовый"],
  lacivert: ["navy", "bleu marine", "тёмно-синий"], mavi: ["blue", "bleu", "синий"], "yeşil": ["green", "vert", "зелёный"], haki: ["khaki", "kaki", "хаки"],
  bej: ["beige", "beige", "бежевый"], krem: ["cream", "crème", "кремовый"], ekru: ["ecru", "écru", "экрю"], pembe: ["pink", "rose", "розовый"],
  pudra: ["powder pink", "rose poudré", "пудровый"], mor: ["purple", "violet", "фиолетовый"], lila: ["lilac", "lilas", "сиреневый"], gri: ["grey", "gris", "серый"],
  antrasit: ["anthracite", "anthracite", "антрацит"], kahverengi: ["brown", "marron", "коричневый"], vizon: ["mink", "vison", "визон"], taba: ["tan", "camel", "кэмел"],
  "zümrüt": ["emerald", "émeraude", "изумрудный"], mint: ["mint", "menthe", "мятный"], "fuşya": ["fuchsia", "fuchsia", "фуксия"], "sarı": ["yellow", "jaune", "жёлтый"],
  hardal: ["mustard", "moutarde", "горчичный"], turuncu: ["orange", "orange", "оранжевый"], somon: ["salmon", "saumon", "лососевый"], mercan: ["coral", "corail", "коралловый"],
  "altın": ["gold", "doré", "золотой"], "gümüş": ["silver", "argenté", "серебристый"], petrol: ["teal", "bleu pétrole", "петроль"], turkuaz: ["turquoise", "turquoise", "бирюзовый"],
  nude: ["nude", "nude", "нюд"], leopar: ["leopard print", "imprimé léopard", "леопард"], desenli: ["printed", "imprimé", "с принтом"],
  zeytin: ["olive", "olive", "оливковый"], "füme": ["smoky grey", "gris fumé", "дымчатый"], kiremit: ["terracotta", "terracotta", "терракотовый"], indigo: ["indigo", "indigo", "индиго"],
  saks: ["royal blue", "bleu roi", "васильковый"], "bebe mavi": ["sky blue", "bleu ciel", "голубой"], "gece mavisi": ["midnight blue", "bleu nuit", "полночно-синий"], denim: ["denim blue", "bleu denim", "джинсовый"],
  "kırık beyaz": ["off-white", "blanc cassé", "молочный"], "fildişi": ["ivory", "ivoire", "слоновая кость"], "şampanya": ["champagne", "champagne", "шампань"], "taş": ["stone", "pierre", "каменный"],
  "mürdüm": ["plum", "prune", "сливовый"], "vişne": ["cherry", "cerise", "вишнёвый"], "gül kurusu": ["dusty rose", "vieux rose", "пыльная роза"], "şeftali": ["peach", "pêche", "персиковый"],
  "bakır": ["copper", "cuivre", "медный"], karamel: ["caramel", "caramel", "карамельный"], "tarçın": ["cinnamon", "cannelle", "корица"], "sütlü kahve": ["latte", "café au lait", "кофе с молоком"],
  "fıstık yeşili": ["pistachio", "pistache", "фисташковый"], "su yeşili": ["aqua green", "vert d'eau", "аквамарин"], nefti: ["forest green", "vert sapin", "тёмно-зелёный"], limon: ["lemon", "citron", "лимонный"],
  "çizgili": ["striped", "rayé", "в полоску"], puantiyeli: ["polka dot", "à pois", "в горошек"], "çiçekli": ["floral", "fleuri", "цветочный принт"], ekose: ["plaid", "à carreaux", "в клетку"],
  zebra: ["zebra print", "imprimé zèbre", "зебра"],
};
const ES = { kahve: "kahverengi", ten: "nude", "çok renkli": "desenli", gray: "gri", multicolor: "desenli", multicolour: "desenli", "темно-синий": "lacivert", "navy blue": "lacivert", "леопардовый": "leopar", "принт": "desenli",
  "bebe mavisi": "bebe mavi", "açık mavi": "bebe mavi", "light blue": "bebe mavi", "светло-синий": "bebe mavi", olive: "zeytin", "zeytin yeşili": "zeytin", "fume": "füme", kot: "denim", "kot mavisi": "denim", "saks mavisi": "saks",
  kemik: "fildişi", camel: "taba", "deve tüyü": "taba", nane: "mint", "yavruağzı": "şeftali", "koyu yeşil": "nefti", "тёмно-зеленый": "nefti", "çizgi": "çizgili", puantiye: "puantiyeli", "çiçek": "çiçekli", "çiçek desenli": "çiçekli", "kareli": "ekose", "off white": "kırık beyaz", "kirli beyaz": "kırık beyaz" };
const ON = { koyu: ["dark", "foncé", "тёмно-"], "açık": ["light", "clair", "светло-"] };
const ON_ES = { acik: "açık", dark: "koyu", light: "açık", "тёмно": "koyu", "темно": "koyu", "светло": "açık", "foncé": "koyu", fonce: "koyu", clair: "açık", "тёмный": "koyu", "темный": "koyu", "светлый": "açık" };
const sade = (s) => String(s || "").toLocaleLowerCase("tr").replace(/ё/g, "е").replace(/\s+/g, " ").trim();
const SOZLUK = new Map(); // yazılış → anahtar
for (const [k, [en, fr, ru]] of Object.entries(R)) for (const y of [k, en, fr, ru]) SOZLUK.set(sade(y), SOZLUK.get(sade(y)) || k);
for (const [y, k] of Object.entries(ES)) SOZLUK.set(sade(y), k);
// Büyük harfle ya da Türkçe harfsiz yazılan söz de tanınır ("SIZE", "WHITE", "kirmizi"): önce tam yazılış, sonra harf işaretleri atılmış hali.
const DUZ = { ı: "i", ş: "s", ğ: "g", ü: "u", ö: "o", ç: "c", é: "e", è: "e", ê: "e", à: "a", â: "a", î: "i", ô: "o", û: "u" };
const duz = (s) => String(s || "").replace(/[ışğüöçéèêàâîôû]/g, (h) => DUZ[h]);
const SOZLUK_DUZ = new Map();
for (const [y, k] of SOZLUK) { const d = duz(y); if (!SOZLUK.has(d) && !SOZLUK_DUZ.has(d)) SOZLUK_DUZ.set(d, k); }
const sozluk = (t) => SOZLUK.get(t) || SOZLUK.get(duz(t)) || SOZLUK_DUZ.get(duz(t)) || null;
const ruSifat = (ru) => /(ый|ий|ой)$/.test(ru);
// Renk adı (herhangi bir dilde, isteğe bağlı koyu/açık ön ekiyle) → { en, fr, ru } ya da null
export function renkCevir(r) {
  let t = sade(r).replace(/-/g, " ");
  if (sozluk(sade(r))) t = sade(r);
  let on = null;
  const m = /^(\S+) (.+)$/.exec(t);
  const onAd = m ? (ON[m[1]] ? m[1] : ON_ES[m[1]] || ON_ES[duz(m[1])] || null) : null;
  if (!sozluk(t) && onAd && sozluk(m[2])) { on = onAd; t = m[2]; }
  const k = sozluk(t);
  if (!k) return null;
  const [en, fr, ru] = R[k];
  if (!on) return { anahtar: k, en, fr, ru };
  const o = ON[on];
  return { anahtar: `${on} ${k}`, en: `${o[0]} ${en}`, fr: `${fr} ${o[1]}`, ru: ruSifat(ru) ? `${o[2]}${ru}` : `${on === "koyu" ? "тёмный" : "светлый"} ${ru}` };
}

const PARA = /[$€₺₽£]\s?\d+(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s?(?:[$€₺₽£]|usd|eur|euro|tl|try|dolar|dollars?|руб|rub)(?![\p{L}])/giu;
const HARF_BEDEN = /(?<![\p{L}\d])(xxs|xs|s|m|l|xl|xxl|2xl|3xl|4xl|5xl|std|standart|standard|tek beden|one size|oversize)(?![\p{L}\d])/giu;
// Seri bilgisi (Patron, 28 Aralık gece: "seri bilgisi sadece Kamil yazdıysa kutuya eklenir"). Sadece iki açık yazılış tanınır:
//  "seri 4" / "4'lü seri" / "seri 4 adet" → { n: 4 } (2–12);  "seri 1-2-2-1" → { oran: "1-2-2-1" } (bedene düşen adet). Başka yazılış: eklenmez (uydurulmaz).
const SERI_AD = "(?:seri(?:si|li|lı)?|series|s[ée]rie|сери[яи])";
const SERI_ORAN = new RegExp(`(?<![\\p{L}])${SERI_AD}(?![\\p{L}])\\D{0,4}((?:\\d\\s*[-–]\\s*){1,7}\\d)(?![\\d-])`, "iu");
const SERI_SONRA = new RegExp(`(?<![\\p{L}])${SERI_AD}(?![\\p{L}])\\D{0,4}(\\d{1,2})(?!\\d)(?!\\s*[-–]\\s*\\d)(?:\\s*'?\\s*(?:l[iıuü]k?|adet|pcs|parça|шт)(?![\\p{L}]))?`, "iu");
const SERI_ONCE = new RegExp(`(?<![\\d-])(\\d{1,2})\\s*'?\\s*(?:l[iıuü]k?|adet|pcs|parça|шт)?\\s*${SERI_AD}(?![\\p{L}])`, "iu");
function seriCoz(y) {
  const o = SERI_ORAN.exec(y);
  if (o) return { oran: o[1].replace(/\s*[-–]\s*/g, "-"), ham: o[0] };
  for (const k of [SERI_SONRA, SERI_ONCE]) { const m = k.exec(y), n = m ? Number(m[1]) : 0; if (n >= 2 && n <= 12) return { n, ham: m[0] }; }
  return null;
}
const GRUP_AYIRICI = /\n|\/|\||;|\+|&|(?<![\p{L}])(?:ve|and|et|и)(?![\p{L}])/u;
// Kamil'in yazısı → { kod, kodlar, renkler: [{anahtar,en,fr,ru}], bedenler, eksik: ["kod" | "tek_kod" | "renk" | "beden"], bilinmeyen: [kelime], renkIsaretli }
// Kod: 3–6 haneli sayı ("3701", "Code : 5068", "#3701", "арт 3701"). Beden: iki haneli sayılar (30–60; "Size 44-46-48-50") ya da harf bedenler.
// Renk ZORUNLU DEĞİL (Patron, 28 Aralık): yazılmadıysa eksik sayılmaz. Sadece "renk: …" diye yazılıp anlaşılamadıysa eksik sayılır (sorulur, uydurulmaz).
// Renk sözü olmadan yazılan ve anlaşılamayan söz (kumaş adı, "elbise" …) soru açmaz; alt yazıya da girmez.
export function grupYazisiCoz(metin) {
  const ham = String(metin || "").replace(/[\u200b-\u200f\ufeff]/g, "").trim();
  const kodlar = [...new Set([...ham.matchAll(/(?<!\d)(\d{3,6})(?!\d)/g)].map((m) => m[1]))];
  const kod = kodlar.length === 1 ? kodlar[0] : null;
  let kalan = ham;
  for (const k of kodlar) kalan = kalan.replace(new RegExp(`(?<!\\d)${k}(?!\\d)`, "g"), " ");
  kalan = kalan.replace(PARA, " "); // "45 $" beden değildir (fiyat alt yazıya da girmez)
  const seri = seriCoz(kalan);
  if (seri) kalan = kalan.replace(seri.ham, " "); // seri sayıları beden değildir
  const bedenSayilari = (y) => [...new Set([...y.matchAll(/(?<!\d)(\d{2})(?!\d)/g)].map((m) => Number(m[1])).filter((n) => n >= 30 && n <= 60))].sort((a, b) => a - b);
  const sayilar = bedenSayilari(kalan);
  const harfler = [...kalan.matchAll(HARF_BEDEN)].map((m) => m[1].toLocaleUpperCase("en"));
  // İki beden grubu (Patron, 28 Aralık gece: "iki beden grubu varsa alt alta"): Kamil grupları ayrı satıra ya da "/" ile ayırıp yazdıysa
  // ("36-38-40-42 / 44-46-48-50") gruplar " / " ile saklanır. Her grupta en az iki beden yoksa (örn. "44/46/48/50") tek gruptur.
  const gruplar = [...new Set(kalan.split(GRUP_AYIRICI).map((x) => bedenSayilari(x).join("-")).filter(Boolean))];
  const ikiGrup = gruplar.length >= 2 && gruplar.length <= 3 && gruplar.every((x) => x.includes("-")) && new Set(gruplar.join("-").split("-")).size === gruplar.join("-").split("-").length;
  const bedenler = sayilar.length ? (ikiGrup ? gruplar.join(" / ") : sayilar.join("-")) : harfler.length ? [...new Set(harfler)].join("-") : null;
  kalan = kalan.replace(/(?<!\d)\d{2}(?!\d)/g, " ").replace(HARF_BEDEN, " ");
  const kelimeler = sade(kalan).replace(/[#№:;,.()\[\]{}|/\\+&*_=<>!?"“”«»–—]/g, " ").split(/\s+/).filter(Boolean)
    .flatMap((w) => (sozluk(w) || !w.includes("-") ? [w] : w.split("-"))).map((w) => w.replace(/^'+|'+$/g, "")).filter(Boolean); // "siyah-beyaz" iki renk; "тёмно-синий" tek renk
  const ATLA = new Set(["kod", "kodu", "code", "model", "модель", "арт", "артикул", "art", "renk", "renkler", "color", "colour", "colors", "couleur", "цвет", "цвета", "beden", "bedenler", "size", "sizes", "taille", "tailles", "размер", "размеры", "ve", "and", "et", "и", "yeni", "new", "новый", "новая", "yok", "none", "нет", "sans", "pcs", "adet", "seri", "serisi", "series", "serie", "série", "серия", "lü", "lu", "li", "lı", "luk", "lük", "parça", "шт", "-"]);
  const renkler = [], bilinmeyen = [];
  for (let i = 0; i < kelimeler.length; i++) {
    if (ATLA.has(kelimeler[i]) || ATLA.has(duz(kelimeler[i])) || /^\d+$/.test(kelimeler[i])) continue;
    const iki = i + 1 < kelimeler.length ? renkCevir(`${kelimeler[i]} ${kelimeler[i + 1]}`) : null;
    const r = iki || renkCevir(kelimeler[i]);
    if (iki) i++;
    if (r) { if (!renkler.some((x) => x.anahtar === r.anahtar)) renkler.push(r); } else bilinmeyen.push(kelimeler[i]);
  }
  const renkIsaretli = /(?<![\p{L}])(renk|renkler|rengi|colou?rs?|couleurs?|цвет|цвета)(?![\p{L}])/iu.test(ham);
  const eksik = [];
  if (!kodlar.length) eksik.push("kod"); else if (kodlar.length > 1) eksik.push("tek_kod");
  if (!renkler.length && renkIsaretli && bilinmeyen.length) eksik.push("renk");
  if (!bedenler) eksik.push("beden");
  return { kod, kodlar, renkler, bedenler, seri: seri ? (seri.oran ? { oran: seri.oran } : { n: seri.n }) : null, eksik, bilinmeyen, renkIsaretli };
}

// =====================================================================================================================
// KANAL ALT YAZISI — YENİ PAYLAŞIM TASARIMI (Patron, 28 Aralık 2026 gece — kural 117). Sadece İngilizce + Fransızca; Rusça YOK.
//   <b>All white. All eyes on you.</b>                      vurucu cümle, İngilizce (kalın)
//   <i>Tout en blanc. Tous les regards sur vous.</i>        vurucu cümle, Fransızca (italik)
//   (boş satır)
//   <blockquote><b>Nº 5079</b> · Jumpsuit & Blazer          alıntı kutusu: numara kalın · parça adı
//   White · Blanc                                           renk (EN · FR)
//   44 – 46 – 48 – 50</blockquote>                          beden (iki grup varsa alt alta); seri sadece Kamil yazdıysa
//   (boş satır)
//   <b>VOLONTE ROSE</b> · <i>Live your life</i>             imza
//   Laleli, Istanbul · Wholesale · En gros                  adres
// Ayırıcı çizgi, "Réf. / Couleur / Tailles" etiketi ve emoji YOK. Yazı Telegram'a HTML biçimiyle (parse_mode: "HTML") gider.
// Kod, beden ve seri Kamil'in yazısından gelir; yapay zekâ onlara dokunmaz. Cümle yoksa (fotoğraf okunamadı) kutu ve imza kalır.
// =====================================================================================================================
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Biçim etiketleri atılmış düz yazı (denetim, site ve karşılaştırma bununla yapılır).
export const htmlDuz = (s) => String(s || "").replace(/<\/?(?:b|i|blockquote)>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
export const duzSatirlar = (s) => htmlDuz(s).split("\n").map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean);
const ilkBuyuk = (y) => (y ? y.charAt(0).toLocaleUpperCase("en") + y.slice(1) : "");
export const bedenSatirlari = (bedenler) => String(bedenler || "").split(" / ").map((g) => g.split("-").map((x) => x.trim()).filter(Boolean).join(" – ")).filter(Boolean);
export const renkSatiri = (renkler) => { const r = (renkler || []).filter((x) => x && x.en && x.fr); return r.length ? `${r.map((x) => ilkBuyuk(x.en)).join(" & ")} · ${r.map((x) => ilkBuyuk(x.fr)).join(" & ")}` : ""; };
export const seriSatiri = (seri) => (seri && seri.oran ? `Series ${seri.oran} · Série ${seri.oran}` : seri && seri.n ? `Series of ${seri.n} · Série de ${seri.n}` : "");
export const KELIME_EN_FAZLA = 8, CUMLE_EN_FAZLA = 90;
export const kelimeSayisi = (y) => String(y || "").trim().split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;

// cumle: { en, fr } (yoksa vurucu cümle yazılmaz) · parca: İngilizce parça adı ("Jumpsuit & Blazer"; yoksa yazılmaz) · renkler: [{ en, fr }] ya da renk adları
export function altYaziGrup({ kod, renkler, bedenler, cumle = null, parca = "", seri = null }) {
  const r = (renkler || []).map((x) => (typeof x === "string" ? renkCevir(x) : x));
  const k = String(kod || "").replace(/\D/g, ""), c = cumle ? { en: String(cumle.en || "").trim(), fr: String(cumle.fr || "").trim() } : null;
  if (!k || !bedenler || r.some((x) => !x) || (c && (!c.en || !c.fr))) return null;
  const kutu = [`<b>Nº ${k}</b>${String(parca || "").trim() ? ` · ${esc(String(parca).trim())}` : ""}`, esc(renkSatiri(r)), ...bedenSatirlari(bedenler).map(esc), esc(seriSatiri(seri))].filter(Boolean);
  return [
    ...(c ? [`<b>${esc(c.en)}</b>`, `<i>${esc(c.fr)}</i>`, ""] : []),
    `<blockquote>${kutu.join("\n")}</blockquote>`, "",
    `<b>${MARKA}</b> · <i>${SLOGAN}</i>`,
    ADRES_SATIRI,
  ].join("\n");
}
// Sitede ve yazıda renk: Kamil yazdıysa onun rengi, yazmadıysa fotoğraftan okunan renk. [{ en, fr, ru? }]
export const modelRenkleri = (m) => { const k = ((m && m.renkler) || []).map(renkCevir).filter(Boolean); return k.length ? k : ((m && m.okuma && m.okuma.renkler) || []); };
// Modelin kaydından alt yazı (Kemal yazar, Venom AYNI kayıttan yeniden kurup karşılaştırır).
export const modelYazisi = (m) => (m ? altYaziGrup({ kod: m.kod, bedenler: m.bedenler, renkler: modelRenkleri(m), cumle: (m.okuma && m.okuma.cumle) || null, parca: (m.okuma && m.okuma.parca) || "", seri: m.seri || null }) : null);
// Yazının kısa özeti: Kamil'in onayladığı yazı ile kanala giden yazının AYNI olduğu bununla denetlenir.
export function yaziOzeti(s) { let h = 5381, g = 52711; const t = String(s || ""); for (let i = 0; i < t.length; i++) { const k = t.charCodeAt(i); h = ((h * 33) ^ k) >>> 0; g = ((g * 33) ^ k) >>> 0; g = (g + h) >>> 0; } return h.toString(36) + g.toString(36); }

// ---------- DÜĞMELER (kural 125 — Patron, 28 Aralık gece) ----------
//  1. sıra: 🛒 Order KOD · WhatsApp  (hazır mesaj: "Hello, I want to order model KOD")
//  2. sıra: 💬 Price (hazır mesaj: "Hello, what is the price of model KOD?") | 🌐 Website (modelin kendi sayfası; yoksa wearvolonte.com)
//  3. sıra: 📢 WhatsApp Channel
export const siparisYazisi = (kod) => `Hello, I want to order model ${kod}`;
export const fiyatYazisi = (kod) => `Hello, what is the price of model ${kod}?`;
const wa = (yazi) => `${SIPARIS_WA}?text=${encodeURIComponent(yazi)}`;
export const dugmeSiparis = (kod) => `🛒 Order ${kod} · WhatsApp`;
export const DUGME_FIYAT = "💬 Price", // Patron, 29 Aralık: "Ask price" → "Price"
   DUGME_SITE = "🌐 Website", DUGME_WA_KANAL = "📢 WhatsApp Channel";
// sayfa: true → Website düğmesi modelin sitedeki kendi sayfasına gider (model siteye girdikten sonra); değilse ana sayfaya.
export function kanalDugmeleri(kod, { sayfa = false } = {}) {
  const k = String(kod || "").replace(/\D/g, "");
  return { inline_keyboard: [
    [{ text: dugmeSiparis(k), url: wa(siparisYazisi(k)) }],
    [{ text: DUGME_FIYAT, url: wa(fiyatYazisi(k)) }, { text: DUGME_SITE, url: sayfa ? sitedekiSayfa(k) : SITE_ADRESI }],
    [{ text: DUGME_WA_KANAL, url: WA_KANAL }],
  ] };
}
export const albumNotu = (kod) => `<b>Order ${String(kod).replace(/\D/g, "")}</b>`; // albüme düğme konamaz: albümün hemen altına düğmeli tek kısa mesaj
export const dugmeAdlari = (kod) => kanalDugmeleri(kod).inline_keyboard.flat().map((x) => x.text).join(" · ");
// Düğme denetimi: tam üç sıra, dört düğme, yazıları ve adresleri kuraldaki gibi. Başka düğme ya da bağlantı (Instagram dahil) yok.
export function dugmeDenetimi(d, { kod = null } = {}) {
  const sira = ((d && d.inline_keyboard) || []).map((x) => (Array.isArray(x) ? x : [x])), l = sira.flat(), sorunlar = [], k = String(kod || "").replace(/\D/g, "");
  if (!k) return { ok: false, sorunlar: ["düğmeler için model kodu yok"] };
  const b = kanalDugmeleri(k).inline_keyboard.flat();
  if (l.length !== 4) sorunlar.push(`düğme sayısı 4 değil (${l.length})`);
  if (sira.map((x) => x.length).join("-") !== "1-2-1") sorunlar.push("düğme sıraları kurala uymuyor (1 · 2 · 1)");
  const ayni = (x, y) => Boolean(x && x.text === y.text && x.url === y.url);
  if (!ayni(l[0], b[0])) sorunlar.push("sipariş düğmesi kurala uymuyor");
  if (!ayni(l[1], b[1])) sorunlar.push("fiyat düğmesi kurala uymuyor");
  if (!(l[2] && l[2].text === DUGME_SITE && (l[2].url === SITE_ADRESI || l[2].url === sitedekiSayfa(k)))) sorunlar.push("site düğmesi kurala uymuyor");
  if (!ayni(l[3], b[3])) sorunlar.push("WhatsApp kanalı düğmesi kurala uymuyor");
  return { ok: sorunlar.length === 0, sorunlar };
}

// ---------- Denetim (kural 102, 117) ----------
const ABARTI = [
  /en ucuz/i, /garanti/i, /son f[ıi]rsat/i, /ind[iİ]r[iİ]m/i, /kampanya/i, /bedava/i,
  /cheapest/i, /lowest price/i, /best price/i, /guarantee/i, /last chance/i, /limited offer/i, /only today/i, /hurry/i, /discount/i, /\bsale\b/i, /\d\s?% ?off/i, /\bfree\b/i,
  /moins cher/i, /meilleur prix/i, /derni[eè]re chance/i, /offre limit[ée]e/i, /\bpromo/i, /\bsoldes?\b/i, /gratuit/i,
  /сам(ый|ая|ое|ые) деш[её]в/i, /дешевле/i, /гарант/i, /последн(ий|яя) шанс/i, /только сегодня/i, /скидк/i, /акци[яи]/i, /распродаж/i, /бесплатн/i,
];
// KUMAŞ YAZILMAZ (Patron, 28 Aralık gece): fotoğraftan kumaş bilinemez; kumaş / malzeme adı alt yazıya girmez.
const KUMAS = [
  /\b(cotton|silk|linen|wool|woolen|cashmere|polyester|viscose|satin|velvet|chiffon|crepe|crêpe|tweed|denim|leather|suede|lace|knit|knitted|knitwear|jersey|tulle|organza|fabrics?|textile|materials?)\b/i,
  /(?<![\p{L}])(coton|soie|lin|laine|cachemire|velours|mousseline|cuir|daim|dentelle|maille|tricot|tissus?|matières?|étoffe)(?![\p{L}])/iu,
  /(?<![\p{L}])(хлоп[оа]?к\p{L}*|хлопков\p{L}*|ш[её]лк\p{L}*|л[её]н|льнян\p{L}*|шерст\p{L}*|кашемир\p{L}*|полиэстер\p{L}*|вискоз\p{L}*|атлас\p{L}*|бархат\p{L}*|шифон\p{L}*|твид\p{L}*|деним\p{L}*|кож[аиу]|кожан\p{L}*|замш\p{L}*|кружев\p{L}*|трикотаж\p{L}*|вязан\p{L}*|ткан[ьи]\p{L}*|материал\p{L}*)(?![\p{L}])/iu,
  /(?<![\p{L}])(pamuk\p{L}*|ipek\p{L}*|keten|yün\p{L}*|kaşmir|polyester|viskon|saten|kadife|şifon|krep|deri|süet|dantel\p{L}*|triko|kumaş\p{L}*)(?![\p{L}])/iu,
];
const BASKA_MARKA = [/black\s*rose/i, /blackrose/i, /бл[эе]к\s*ро[уз]/i, /volonteroseoffic/i];
const BUYUK_SERBEST = new Set(["VOLONTE", "ROSE"]);
const FIYAT = [/[$€₺₽£]\s?\d/, /\d\s?(?:[$€₺₽£]|usd|eur|euro|tl|try|dolar|dollars?|руб|rub)(?![\p{L}])/iu];
// Herkesin kullandığı / cansız sözler (Patron, 28 Aralık gece): vurucu cümlede YOK.
const CANSIZ = [/\belegan(?:t|tly|ce)\b/i, /[ée]l[ée]gan(?:te?s?|ce|mment)(?![\p{L}])/iu, /\btimeless/i, /intemporel/i, /soft depth/i, /calm tone/i, /\bsophisticat/i, /sophistiqu/i, /\bclassy\b/i, /\bstylish\b/i, /\bstunning\b/i, /\bgorgeous\b/i, /\bmust[- ]have\b/i, /\beffortless/i];
export const emojiSayisi = (s) => (String(s || "").match(/\p{Regional_Indicator}{2}|\p{Extended_Pictographic}/gu) || []).filter((x) => !/^[#*0-9©®™]$/.test(x)).length;
const BAGLANTI = /(?:https?:\/\/|www\.|(?:t|telegram|wa)\.me\/|instagram\.com|tiktok\.com|whatsapp\.com)\S*/i;
const bagiran = (s) => (String(s || "").match(/(?<![\p{L}])[\p{Lu}]{4,}(?![\p{L}])/gu) || []).filter((w) => !BUYUK_SERBEST.has(w));
const BEDEN_SATIRI = /^(?:\d{2}|[A-Z0-9]{1,8}(?: [A-Z]+)?)(?:\s*[–-]\s*(?:\d{2}|[A-Z0-9]{1,8}(?: [A-Z]+)?))*$/;
export const bedenSatiriMi = (x) => BEDEN_SATIRI.test(String(x || "").trim());

// Serbest metin yasakları (kural 102, 117): vurucu cümle, parça adı, site yazısı ve kanalda sonradan düzeltilen yazı için — abartı, başka marka, fiyat, kumaş.
export function metinYasaklari(metin) {
  const s = String(metin || ""), sorunlar = [];
  for (const k of ABARTI) { const m = k.exec(s); if (m) { sorunlar.push(`abartı sözü var ("${m[0]}")`); break; } }
  for (const k of BASKA_MARKA) { const m = k.exec(s); if (m) { sorunlar.push(`başka marka / eski kanal adı var ("${m[0]}")`); break; } }
  if (FIYAT.some((k) => k.test(s))) sorunlar.push("fiyat var");
  for (const k of KUMAS) { const m = k.exec(s); if (m) { sorunlar.push(`kumaş / malzeme adı var ("${m[0]}")`); break; } }
  return sorunlar;
}
// İki cümle birbirine benziyor mu ("son 30 paylaşımdaki cümle ve kalıplar tekrar etmesin"): aynı yazı ya da sözlerin çoğu ortak (aynı kalıp).
const sozler = (y) => new Set(String(y || "").toLocaleLowerCase("en").replace(/[^\p{L}\d\s']/gu, " ").split(/\s+/).filter(Boolean));
export function cumleBenzer(a, b) {
  const x = sozler(a), y = sozler(b);
  if (!x.size || !y.size) return false;
  let ortak = 0; for (const w of x) if (y.has(w)) ortak++;
  return ortak / (x.size + y.size - ortak) >= 0.6;
}
// Vurucu cümlenin (bir dil ya da { en, fr }) kurala uymayan ilk yanı; uyuyorsa null. onceki: [{ en, fr }] — son paylaşımların cümleleri.
export function cumleSorunu(c, onceki = []) {
  for (const dil of ["en", "fr"]) {
    const y = String((c && c[dil]) || "").trim(), ad = dil.toUpperCase();
    if (!y) return `vurucu cümle eksik (${ad})`;
    if (/\n/.test(y)) return `vurucu cümle tek satır değil (${ad})`;
    if (kelimeSayisi(y) > KELIME_EN_FAZLA) return `vurucu cümle ${KELIME_EN_FAZLA} kelimeden uzun (${ad}: ${kelimeSayisi(y)})`;
    if (y.length > CUMLE_EN_FAZLA) return `vurucu cümle çok uzun (${ad}: ${y.length} > ${CUMLE_EN_FAZLA})`;
    for (const k of CANSIZ) { const m = k.exec(y); if (m) return `cansız söz var ("${m[0]}")`; }
    const yasak = metinYasaklari(y); if (yasak.length) return yasak[0];
    if (/[а-яё]/i.test(y)) return "Rusça var (sadece İngilizce + Fransızca)";
    if (emojiSayisi(y)) return "vurucu cümlede emoji var";
    if (y.includes("!")) return "ünlem var";
    if (/\d/.test(y)) return "vurucu cümlede rakam var";
    if (/#[\p{L}\d_]+/u.test(y)) return "etiket (#) var";
    if (BAGLANTI.test(y)) return "bağlantı var";
    if (bagiran(y).length) return `büyük harfle yazılmış söz var ("${bagiran(y)[0]}")`;
    if (/[<>]/.test(y)) return "vurucu cümlede izinsiz işaret var";
    const tekrar = (onceki || []).find((o) => o && cumleBenzer(y, o[dil]));
    if (tekrar) return `son paylaşımlardaki bir cümleyi / kalıbı tekrar ediyor ("${String(tekrar[dil]).slice(0, 40)}")`;
  }
  return null;
}
// Parça adı ("Jumpsuit & Blazer"): kısa, İngilizce, kumaş / abartı / marka yok. Uymuyorsa sebep; uyuyorsa null.
export function parcaSorunu(p) {
  const y = String(p || "").trim();
  if (!y) return null;
  if (y.length > 40 || kelimeSayisi(y) > 5 || /\n/.test(y)) return "parça adı çok uzun";
  if (!/^[\p{L}][\p{L} &'-]*$/u.test(y)) return "parça adında izinsiz işaret var";
  const yasak = metinYasaklari(y); if (yasak.length) return `parça adı: ${yasak[0]}`;
  for (const k of CANSIZ) { const m = k.exec(y); if (m) return `parça adı: cansız söz var ("${m[0]}")`; }
  if (bagiran(y).length) return "parça adında büyük harfle yazılmış söz var";
  return null;
}
// Kanala gidecek HER yazının denetimi. Dönüş: { ok, sorunlar: [tek satırlık Türkçe sebep] }. kod verilirse kutuda o kod aranır.
// cumleSart: true → vurucu cümlesi olmayan yazı KALIR (Patron, 29 Aralık: cümlesiz paylaşım yok). Kanala çıkış ve onay kartı bu seçenekle denetlenir.
export function kanalLint(metin, { kod = null, cumleSart = false } = {}) {
  const ham = String(metin || ""), s = htmlDuz(ham), sorunlar = [], satirlar = duzSatirlar(ham);
  if (!satirlar.length) return { ok: false, sorunlar: ["yazı boş"] };
  if ((ham.match(/<[^>]*>/g) || []).some((e) => !/^<\/?(?:b|i|blockquote)>$/.test(e))) sorunlar.push("izinsiz biçim etiketi var");
  const k = kod ? String(kod).replace(/\D/g, "") : null;
  const no = satirlar.findIndex((x) => /^Nº \d{3,6}(?: · .+)?$/.test(x));
  if (no < 0 || (k && !new RegExp(`^Nº ${k}(?: · |$)`).test(satirlar[no]))) sorunlar.push("model kodu yok");
  if (!/<blockquote><b>Nº \d{3,6}<\/b>/.test(ham) || !/<\/blockquote>/.test(ham)) sorunlar.push("bilgi kutusu (alıntı) yok");
  const n = satirlar.length, imza = `${MARKA} · ${SLOGAN}`;
  if (satirlar[n - 2] !== imza || !ham.includes(`<b>${MARKA}</b> · <i>${SLOGAN}</i>`)) sorunlar.push(`imza satırı ("${imza}") yok`);
  if (satirlar[n - 1] !== ADRES_SATIRI) sorunlar.push(`son satır "${ADRES_SATIRI}" değil`);
  const ust = no < 0 ? [] : satirlar.slice(0, no), kutu = no < 0 ? [] : satirlar.slice(no, Math.max(no + 1, n - 2));
  if (ust.length !== 0 && ust.length !== 2) sorunlar.push("vurucu cümle iki satır değil (İngilizce + Fransızca)");
  if (cumleSart && no >= 0 && ust.length === 0) sorunlar.push("vurucu cümle yok — cümlesiz paylaşılmaz");
  if (ust.length === 2) {
    const c = cumleSorunu({ en: ust[0], fr: ust[1] });
    if (c) sorunlar.push(c);
    if (!ham.startsWith("<b>") || !/<\/b>\n<i>[^\n]*<\/i>\n\n<blockquote>/.test(ham)) sorunlar.push("vurucu cümlenin biçimi kurala uymuyor (İngilizce kalın, Fransızca italik)");
  }
  if (!kutu.slice(1).some((x) => BEDEN_SATIRI.test(x))) sorunlar.push("beden yok");
  if (no >= 0) { const p = parcaSorunu(satirlar[no].split(" · ").slice(1).join(" · ")); if (p) sorunlar.push(p); }
  const etiket = kutu.map((x) => /(?<![\p{L}])(r[ée]f|couleurs?|colou?rs?|tailles?|sizes?)(?![\p{L}])/iu.exec(x)).find(Boolean);
  if (etiket) sorunlar.push(`etiket sözü var ("${etiket[0]}")`);
  if (/[─━═▬_=~*•]{3,}|✦|(?:^|\n)\s*[-–—]{2,}\s*(?:\n|$)/.test(s)) sorunlar.push("ayırıcı çizgi var");
  if (/[а-яё]/i.test(s)) sorunlar.push("Rusça var (sadece İngilizce + Fransızca)");
  if (emojiSayisi(s)) sorunlar.push(`yazıda emoji var (${emojiSayisi(s)})`);
  for (const r of ABARTI) { const m = r.exec(s); if (m) { sorunlar.push(`abartı sözü var ("${m[0]}")`); break; } }
  for (const r of BASKA_MARKA) { const m = r.exec(s); if (m) { sorunlar.push(`başka marka / eski kanal adı var ("${m[0]}")`); break; } }
  for (const r of KUMAS) { const m = r.exec(s); if (m) { sorunlar.push(`kumaş / malzeme adı var ("${m[0]}")`); break; } } // KUMAŞ YAZILMAZ: yazının hiçbir yerinde (renk satırı dahil)
  const link = BAGLANTI.exec(s);
  if (link) sorunlar.push(`izinsiz bağlantı var (${link[0].slice(0, 40)})`);
  if (FIYAT.some((r) => r.test(s))) sorunlar.push("fiyat var");
  if (/#[\p{L}\d_]+/u.test(s)) sorunlar.push("etiket (#) var");
  if (s.includes("!")) sorunlar.push("ünlem var");
  if (s.length > 1024) sorunlar.push(`yazı çok uzun (${s.length} > 1024)`);
  return { ok: sorunlar.length === 0, sorunlar: [...new Set(sorunlar)] };
}

// ---------- Sıra ve saat (kural 116) ----------
const SAAT_FARKI = 3 * 3600; // İstanbul
export const istGun = (t) => new Date((t + SAAT_FARKI) * 1000).toISOString().slice(0, 10);
export const istSaat = (t) => new Date((t + SAAT_FARKI) * 1000).getUTCHours();
// modeller: [{ kod, geldi (grupta hazır olduğu an), son (kanalda son paylaşım; yoksa 0) }] → sıradaki model ya da null.
// "Bütün modeller paylaşılmadan tekrar yok": hiç paylaşılmamış varsa SADECE onlar aday; hepsi paylaşılmışsa en eski paylaşılan.
export function paylasimSirasi(modeller) {
  const l = (modeller || []).filter((m) => m && m.kod);
  if (!l.length) return null;
  const yeni = l.filter((m) => !m.son);
  if (yeni.length) return yeni.sort((a, b) => (a.geldi || 0) - (b.geldi || 0) || String(a.kod).localeCompare(String(b.kod)))[0];
  return l.sort((a, b) => a.son - b.son || String(a.kod).localeCompare(String(b.kod)))[0];
}
// BU GECE (Patron, 28 Aralık gece — tek gecelik; bitis geçince KENDİLİĞİNDEN biter): ortak ayarda "gece" kaydı
// { bas, bitis, aralikSn, sessiz, tavanUsd, bazUsd }. Geçerliyken saat / günlük sayı / 60 dakika kuralı uygulanmaz; iki paylaşım arası
// aralikSn (3 dk), bildirim sessiz, o gecenin harcama tavanı tavanUsd. 16 saatten uzun ya da süresi geçmiş kayıt sayılmaz.
// PAYLAŞIM KİLİDİ (Patron, 29 Aralık gece): "duzen:kanal" kaydındaki üç alan — Kemal de Venom da AYNI işlevle okur.
//  dur      → Patron paylaşımı durdurdu: kanala çıkış yok, siteye yeni model yok, onay kartı gitmez ("paylaşım başlasın" diyene kadar).
//  onayBasi → bu andan ÖNCE gönderilmiş onay kartları (ve kararları) geçersizdir; modeller silinmez, yeni kart gerekir.
//  beklet   → Patron'un beklemeye aldığı model kodları: kart gitmez, kanala çıkmaz (silinmez).
export function paylasimKilidi(ayar) {
  const a = ayar && typeof ayar === "object" ? ayar : {};
  return { dur: Boolean(a.dur), onayBasi: Math.max(0, Number(a.onayBasi) || 0), beklet: new Set((Array.isArray(a.beklet) ? a.beklet : []).map((x) => String(x))) };
}
export function geceModu(ayar, simdi) {
  const g = ayar && ayar.gece;
  if (!g || !(Number(g.bas) <= simdi) || !(Number(g.bitis) > simdi) || Number(g.bitis) - Number(g.bas) > 16 * 3600) return null;
  return { bas: Number(g.bas), bitis: Number(g.bitis), aralikSn: Math.max(60, Number(g.aralikSn) || 180), sessiz: g.sessiz !== false, tavanUsd: Math.max(0, Number(g.tavanUsd) || 0), bazUsd: Math.max(0, Number(g.bazUsd) || 0) };
}
// ÖZEL LİSTE (Patron, 29 Aralık sabah): Patron'un seçtiği modeller için ortak ayarda "ozel" kaydı { kodlar, bas, bitis, aralikSn, sessiz }.
// SADECE listedeki kodlar için saat / günlük sayı / 60 dakika kuralı uygulanmaz: onaylanan model hemen çıkar, iki paylaşım arası aralikSn (3 dk),
// bildirim sessiz. Listede olmayan model için kural 116 aynen geçerlidir ("bitince normal düzene dön": liste bitince kendiliğinden biter).
// 3 günden uzun ya da süresi geçmiş kayıt sayılmaz. Dönüş geceModu ile aynı biçimdedir (ozel: true).
export function ozelModu(ayar, simdi, kod) {
  const o = ayar && ayar.ozel;
  if (!o || !Array.isArray(o.kodlar) || !o.kodlar.map(String).includes(String(kod)) || !(Number(o.bas) <= simdi) || !(Number(o.bitis) > simdi) || Number(o.bitis) - Number(o.bas) > 3 * 86400) return null;
  return { ozel: true, bas: Number(o.bas), bitis: Number(o.bitis), aralikSn: Math.max(60, Number(o.aralikSn) || 180), sessiz: o.sessiz !== false, tavanUsd: 0, bazUsd: 0 };
}
// ONAY KARTI KİME GİDER (Patron, 29 Aralık sabah): "iki" → özel listedeki model: kart iki tanınan hesaba da gider, birinden basılan onay yeter;
// "patron" → ortak ayarda kart.patron listesindeki model: kart sadece Patron'un hesabına gider; "magaza" → olağan düzen (Kamil'in kullandığı hesap).
export function kartHedefi(ayar, simdi, kod) {
  if (ozelModu(ayar, simdi, kod)) return "iki";
  const k = ayar && ayar.kart;
  return k && Array.isArray(k.patron) && k.patron.map(String).includes(String(kod)) ? "patron" : "magaza";
}
// Harcamanın yazıldığı gün: gece modunda gece yarısından sonraki harcama gecenin BAŞLADIĞI güne yazılır (ertesi günün 3 $'ına karışmaz).
export const hesapAni = (simdi, gece) => (gece && istGun(simdi) !== istGun(gece.bas) ? gece.bas : simdi);
// Şimdi paylaşılabilir mi: { izin: true } ya da { izin: false, neden }. hedef: günlük model sayısı (1–12; varsayılan 5).
// bugun: bugün NORMAL düzende yapılan paylaşım sayısı (gece modunda yapılanlar sayılmaz). gece: geceModu() sonucu.
export function paylasimZamani({ simdi, bugun = 0, sonPaylasim = 0, hedef = GUNLUK_HEDEF, gece = null }) {
  if (gece) return sonPaylasim && simdi - sonPaylasim < gece.aralikSn ? { izin: false, neden: `son paylaşımdan beri ${Math.round(gece.aralikSn / 60)} dakika geçmedi` } : { izin: true, gece: true };
  const h = Math.max(1, Math.min(GUNLUK_UST_SINIR, Math.floor(Number(hedef) || GUNLUK_HEDEF)));
  const saat = istSaat(simdi);
  if (saat < SAAT_BAS || saat >= SAAT_BIT) return { izin: false, neden: "saat 09:00–21:00 dışında" };
  if (bugun >= GUNLUK_UST_SINIR) return { izin: false, neden: `günlük üst sınır doldu (${GUNLUK_UST_SINIR})` };
  if (bugun >= h) return { izin: false, neden: `bugünkü ${h} model paylaşıldı` };
  if (sonPaylasim && simdi - sonPaylasim < ARALIK_DK * 60) return { izin: false, neden: `son paylaşımdan beri ${ARALIK_DK} dakika geçmedi` };
  return { izin: true };
}
// Bugün NORMAL düzende yapılan paylaşım sayısı (kural 116 sayımı): gece modunda (gece: true) ve özel listeden (ozel: true) yapılanlar sayılmaz.
export const bugunNormal = (paylasimlar, simdi) => (paylasimlar || []).filter((p) => !p.gece && !p.ozel && istGun(p.zaman) === istGun(simdi)).length;
