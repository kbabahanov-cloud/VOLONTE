// KANAL YAZISI — YENİ DÜZEN (28 Aralık 2026, Patron — kitap kural 102, 114–117). Saf işlevler: yapay zekâ YOK, ağ YOK, maliyet 0.
//  • grupYazisiCoz : Kamil'in fotoğraf grubuna yazdığı satırı çözer (kod, renk, beden). Eksik varsa neyin eksik olduğunu söyler.
//  • altYaziGrup   : kanal alt yazısını Patron'un kalıbıyla kurar (28 Aralık): "✦ VOLONTE ROSE ✦ · kod" + EN / FR / RU (beden, "Wholesale").
//                    Renk SADECE Kamil yazdıysa eklenir; yazmadıysa renk yoktur, uydurulmaz.
//  • kanalDugmeleri: her paylaşımın altındaki iki düğme ("💬 Order on WhatsApp", "🌐 Website"); albümde düğmeler albümün altındaki kısa satırda.
//  • kanalLint     : kanala gidecek HER yazıyı denetler (Kemal göndermeden önce, Venom onaylamadan önce — iki yerde aynı işlev).
//  • paylasimSirasi / paylasimZamani : günde 4–5 model (üst sınır 12), 09:00–21:00, arası en az 60 dk, hepsi paylaşılmadan tekrar yok.
// Sipariş hattı herkese açık numaradır (sitede ve kanalda yazar); kişi kimliği / özel numara bu dosyada YOKTUR.
export const MARKA = "VOLONTE ROSE";
export const KANAL_ADRESI = "t.me/volonte_official";
export const SIPARIS_WA = "https://wa.me/905362390091", SITE_ADRESI = "https://wearvolonte.com";
export const SIPARIS_SATIRI = "Order: wa.me/905362390091";
// Yazının son satırı sipariş satırı mı olsun? Patron kararı (28 Aralık): sipariş bağlantısı DÜĞMEDE; yazıda sipariş satırı YOK.
export const SIPARIS_SATIRI_VAR = false;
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
  const sayilar = [...kalan.matchAll(/(?<!\d)(\d{2})(?!\d)/g)].map((m) => Number(m[1])).filter((n) => n >= 30 && n <= 60);
  const harfler = [...kalan.matchAll(HARF_BEDEN)].map((m) => m[1].toLocaleUpperCase("en"));
  const bedenler = sayilar.length ? [...new Set(sayilar)].sort((a, b) => a - b).join("-") : harfler.length ? [...new Set(harfler)].join("-") : null;
  kalan = kalan.replace(/(?<!\d)\d{2}(?!\d)/g, " ").replace(HARF_BEDEN, " ");
  const kelimeler = sade(kalan).replace(/[#№:;,.()\[\]{}|/\\+&*_=<>!?"“”«»–—]/g, " ").split(/\s+/).filter(Boolean)
    .flatMap((w) => (sozluk(w) || !w.includes("-") ? [w] : w.split("-"))).map((w) => w.replace(/^'+|'+$/g, "")).filter(Boolean); // "siyah-beyaz" iki renk; "тёмно-синий" tek renk
  const ATLA = new Set(["kod", "kodu", "code", "model", "модель", "арт", "артикул", "art", "renk", "renkler", "color", "colour", "colors", "couleur", "цвет", "цвета", "beden", "bedenler", "size", "sizes", "taille", "tailles", "размер", "размеры", "ve", "and", "et", "и", "yeni", "new", "новый", "новая", "yok", "none", "нет", "sans", "pcs", "adet", "seri", "-"]);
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
  return { kod, kodlar, renkler, bedenler, eksik, bilinmeyen, renkIsaretli };
}

// Kanal alt yazısı (kural 117; Patron'un 28 Aralık kalıbı): kısa, fiyat yok, başka marka yok. Kod ve beden şart; renk varsa eklenir.
const basHarf = (y) => (y ? y.charAt(0).toLocaleUpperCase("ru") + y.slice(1) : y);
export function altYaziGrup({ kod, renkler, bedenler }, { siparisSatiri = SIPARIS_SATIRI_VAR } = {}) {
  const r = (renkler || []).map((x) => (typeof x === "string" ? renkCevir(x) : x));
  if (!kod || !bedenler || r.some((x) => !x)) return null;
  const renk = (dil) => (r.length ? `${basHarf(r.map((x) => x[dil]).join(", "))} · ` : "");
  return [
    `✦ ${MARKA} ✦ · ${kod}`,
    `EN · ${renk("en")}Sizes ${bedenler} · Wholesale`,
    `FR · ${renk("fr")}Tailles ${bedenler} · Vente en gros`,
    `RU · ${renk("ru")}Размеры ${bedenler} · Опт`,
    ...(siparisSatiri ? [SIPARIS_SATIRI] : []),
  ].join("\n");
}
// Düğmeler (eski Kemal'in tarzı: üstte sipariş, altta site; WhatsApp model koduyla hazır yazıyla açılır). Instagram düğmesi YOK (Patron onayına kadar).
export const hazirYazi = (kod) => `Hello / Bonjour, ${kod} ?`;
export const DUGME_SIPARIS = "💬 Order on WhatsApp", DUGME_SITE = "🌐 Website";
export const kanalDugmeleri = (kod) => ({ inline_keyboard: [[{ text: DUGME_SIPARIS, url: kod ? `${SIPARIS_WA}?text=${encodeURIComponent(hazirYazi(kod))}` : SIPARIS_WA }], [{ text: DUGME_SITE, url: SITE_ADRESI }]] });
export const albumNotu = (kod) => `<b>Order ${String(kod).replace(/\D/g, "")}</b>`; // albüme düğme konamaz: albümün hemen altına düğmeli tek kısa satır
// Düğme denetimi: tam bu iki düğme, tam bu iki adres; başka bağlantı (Instagram dahil) yok.
export function dugmeDenetimi(d) {
  const l = ((d && d.inline_keyboard) || []).flat(), sorunlar = [];
  if (l.length !== 2) sorunlar.push(`düğme sayısı 2 değil (${l.length})`);
  const [a, b] = l;
  if (!a || a.text !== DUGME_SIPARIS || !(a.url === SIPARIS_WA || String(a.url).startsWith(`${SIPARIS_WA}?text=`))) sorunlar.push("sipariş düğmesi kurala uymuyor");
  if (!b || b.text !== DUGME_SITE || b.url !== SITE_ADRESI) sorunlar.push("site düğmesi kurala uymuyor");
  return { ok: sorunlar.length === 0, sorunlar };
}

// ---------- Denetim (kural 102, 117) ----------
const ABARTI = [
  /en ucuz/i, /garanti/i, /son f[ıi]rsat/i, /ind[iİ]r[iİ]m/i, /kampanya/i, /bedava/i,
  /cheapest/i, /lowest price/i, /best price/i, /guarantee/i, /last chance/i, /limited offer/i, /only today/i, /hurry/i, /discount/i, /\bsale\b/i, /\d\s?% ?off/i, /\bfree\b/i,
  /moins cher/i, /meilleur prix/i, /derni[eè]re chance/i, /offre limit[ée]e/i, /\bpromo/i, /\bsoldes?\b/i, /gratuit/i,
  /сам(ый|ая|ое|ые) деш[её]в/i, /дешевле/i, /гарант/i, /последн(ий|яя) шанс/i, /только сегодня/i, /скидк/i, /акци[яи]/i, /распродаж/i, /бесплатн/i,
];
const BASKA_MARKA = [/black\s*rose/i, /blackrose/i, /бл[эе]к\s*ро[уз]/i, /volonteroseoffic/i];
const BUYUK_SERBEST = new Set(["VOLONTE", "ROSE"]);
const FIYAT = [/[$€₺₽£]\s?\d/, /\d\s?(?:[$€₺₽£]|usd|eur|euro|tl|try|dolar|dollars?|руб|rub)(?![\p{L}])/iu];
export const emojiSayisi = (s) => (String(s || "").match(/\p{Regional_Indicator}{2}|\p{Extended_Pictographic}/gu) || []).filter((x) => !/^[#*0-9©®™]$/.test(x)).length;
// Dönüş: { ok, sorunlar: [tek satırlık Türkçe sebep] }. kod verilirse yazıda o kod aranır. Renk zorunlu değildir.
export function kanalLint(metin, { kod = null, siparisSatiri = SIPARIS_SATIRI_VAR } = {}) {
  const s = String(metin || ""), sorunlar = [];
  const satirlar = s.split("\n").map((x) => x.trim()).filter(Boolean);
  if (!satirlar.length) return { ok: false, sorunlar: ["yazı boş"] };
  if (siparisSatiri && satirlar[satirlar.length - 1] !== SIPARIS_SATIRI) sorunlar.push(`son satır "${SIPARIS_SATIRI}" değil`);
  if (!s.includes(MARKA)) sorunlar.push(`marka adı (${MARKA}) yok`);
  if (kod ? !new RegExp(`(?<!\\d)${String(kod).replace(/\D/g, "")}(?!\\d)`).test(s) : !/(?<!\d)\d{3,6}(?!\d)/.test(s.split(SIPARIS_SATIRI).join(""))) sorunlar.push("model kodu yok");
  if (!/\bWholesale\b/.test(s)) sorunlar.push("\"Wholesale\" yok");
  if (!/\bSizes?\b[\s:]*\S/.test(s)) sorunlar.push("beden yok (EN)");
  if (!/\bTailles?\b[\s:]*\S/.test(s)) sorunlar.push("Fransızca satır yok");
  if (!/[а-яё]{3,}/i.test(s)) sorunlar.push("Rusça satır yok");
  for (const k of ABARTI) { const m = k.exec(s); if (m) { sorunlar.push(`abartı sözü var ("${m[0]}")`); break; } }
  for (const k of BASKA_MARKA) { const m = k.exec(s); if (m) { sorunlar.push(`başka marka / eski kanal adı var ("${m[0]}")`); break; } }
  const yabanciLink = [...s.matchAll(/(?:t\.me|telegram\.me|wa\.me|instagram\.com|tiktok\.com)\/[^\s)]*/gi)].map((m) => m[0]).filter((l) => l.toLowerCase() !== KANAL_ADRESI && `Order: ${l}` !== SIPARIS_SATIRI);
  if (yabanciLink.length) sorunlar.push(`izinsiz bağlantı var (${yabanciLink[0].slice(0, 40)})`);
  const bagiran = (s.match(/(?<![\p{L}])[\p{Lu}]{4,}(?![\p{L}])/gu) || []).filter((w) => !BUYUK_SERBEST.has(w));
  if (bagiran.length) sorunlar.push(`büyük harfle yazılmış söz var ("${bagiran[0]}")`);
  if (emojiSayisi(s) > 3) sorunlar.push(`emoji 3'ten fazla (${emojiSayisi(s)})`);
  if (FIYAT.some((k) => k.test(s))) sorunlar.push("fiyat var");
  if (s.length > 1024) sorunlar.push(`yazı çok uzun (${s.length} > 1024)`);
  return { ok: sorunlar.length === 0, sorunlar };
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
// Şimdi paylaşılabilir mi: { izin: true } ya da { izin: false, neden }. hedef: günlük model sayısı (1–12; varsayılan 5).
export function paylasimZamani({ simdi, bugun = 0, sonPaylasim = 0, hedef = GUNLUK_HEDEF }) {
  const h = Math.max(1, Math.min(GUNLUK_UST_SINIR, Math.floor(Number(hedef) || GUNLUK_HEDEF)));
  const saat = istSaat(simdi);
  if (saat < SAAT_BAS || saat >= SAAT_BIT) return { izin: false, neden: "saat 09:00–21:00 dışında" };
  if (bugun >= GUNLUK_UST_SINIR) return { izin: false, neden: `günlük üst sınır doldu (${GUNLUK_UST_SINIR})` };
  if (bugun >= h) return { izin: false, neden: `bugünkü ${h} model paylaşıldı` };
  if (sonPaylasim && simdi - sonPaylasim < ARALIK_DK * 60) return { izin: false, neden: `son paylaşımdan beri ${ARALIK_DK} dakika geçmedi` };
  return { izin: true };
}
