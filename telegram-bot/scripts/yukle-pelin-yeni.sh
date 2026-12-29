#!/usr/bin/env bash
# Pelin'i (volonte-pelin) Cloudflare'e yükler — YENİ DÜZEN (Patron, 29 Aralık 2026 gece; kitap kural 103): test → paket → yükleme → doğrulama → tur.
#  • Yüklenen kod SADECE pelin-yeni.js'tir: eski Pelin kodu (eski Telegram botu, eski kişiler, eski marka yazıları, eski üretim akışı) pakette yoktur.
#  • Pakette Telegram çağrısı, yapay zekâ çağrısı ya da beklenmeyen bir adres varsa yükleme DURUR.
#  • ÜRETİM (Patron, 29 Aralık sabah): ücretli çağrı pakette TEK yerdedir (fal.ai kuyruğuna gönderme). Birden fazlaysa ya da başka bir
#    adrese yazan çağrı varsa yükleme DURUR. O çağrı kodda üretim kapısının (Patron'un onayı + onaylanan tutar + para sınırları) arkasındadır.
#    (Pelin'in kendi kodunda eski marka adı yoktur — test bakar. Ortak kitap okuyucusunun eski botlar için taşıdığı eski marka kararı
#    yazısı pakette durur; Pelin onu kullanmaz.)
#  • Gizli anahtarlar korunur; bu betik hiçbirini okumaz, yazmaz. Telegram bot anahtarı BAĞLANMAZ: Pelin'in kendi botu yoktur,
#    Venom üzerinden çalışır (durumunu ortak kayda yazar, Venom okur).
#  • Eski depo (PelinDO — eski beyin) SİLİNMEZ: sınıf ve bağlantısı yerinde kalır, yeni kod onu sadece okur.
#  • Kişi kimliği, eski adres ve başka bot bağlantısı BAĞLANMAZ. Dış adres AÇILMAZ.
#  • Kitap ortak kayıtta güncel değilse Pelin işe başlamaz: önce `python3 araclar/kitap-yukle.py`.
set -euo pipefail
cd "$(dirname "$0")/.."
# Testler TEK kez çalışır; biri düşerse adı ve çıktısı yazılır, yükleme yapılmaz (ders 97).
TEST_CIKTI=$(mktemp)
if ! npm test >"$TEST_CIKTI" 2>&1; then grep -E "^# (pass|fail)" "$TEST_CIKTI"; grep -A 30 "^not ok" "$TEST_CIKTI" | cut -c1-240 | head -90; echo "TESTLER GEÇMEDİ, yüklenmedi (tam çıktı: $TEST_CIKTI)"; exit 1; fi
grep -E "^# (pass|fail)" "$TEST_CIKTI"; rm -f "$TEST_CIKTI"
npm run build:pelin-yeni >/dev/null
# Paket testi: paket yükleniyor mu, eski depo sınıfı ve tur dışa açık mı, dış istek kapalı mı, yeni düzen bağlı değilken iş yapıyor mu
GECICI=$(mktemp -d)
cp dist/pelin-yeni.js "$GECICI/pelin-yeni.mjs"
node --input-type=module -e '
const m = await import(process.argv[1]);
if (typeof m.PelinDO !== "function" || typeof m.default.scheduled !== "function") throw new Error("eski depo sınıfı / tur pakette yok");
if ((await m.default.fetch()).status !== 404) throw new Error("dış istek kapalı değil");
const eski = globalThis.fetch; let cagri = 0; globalThis.fetch = async () => { cagri++; return new Response("{}"); };
await m.default.scheduled({}, { KAYIT: { get: async () => null, put: async () => { cagri++; } } });
globalThis.fetch = eski;
if (cagri) throw new Error("yeni düzen bağlı değilken iş yaptı");
' "$GECICI/pelin-yeni.mjs" || { rm -rf "$GECICI"; echo "PAKET TESTİ GEÇMEDİ"; exit 1; }
rm -rf "$GECICI"
# Pakette Telegram ya da yapay zekâ çağrısı olmamalı. Dışarıya yazan (POST) çağrı TEK olmalı: fal.ai kuyruğuna üretim isteği (falGonder).
# Öteki POST'lar ortak depoya (iç bağlantı "https://stok…") defter, sorun ve kayıt yazmaktır. Dış adresler: okunan iki adres + fal.ai kuyruğu.
if grep -qiE "api\.telegram\.org|api\.anthropic\.com|api\.openai\.com|sendMessage|BOT_TOKEN" dist/pelin-yeni.js; then echo "PAKETTE TELEGRAM / YAPAY ZEKÂ ÇAĞRISI VAR — yüklenmedi"; exit 1; fi
python3 - <<'PY' || { echo "PAKETTE BEKLENMEYEN YAZAN ÇAĞRI VAR (ücretli çağrı tek olmalı) — yüklenmedi"; exit 1; }
import re, sys
k = open("dist/pelin-yeni.js", encoding="utf-8").read()
dis = [k[max(0, m.start() - 60):m.start()] for m in re.finditer(r'method:\s*"POST"', k) if "https://stok" not in k[max(0, m.start() - 60):m.start()]]
tamam = len(dis) == 1 and "c.getir(`${FAL_KUYRUK}${uc}`," in dis[0] and k.count("queue.fal.run/") == 1 and len(re.findall(r"falGonder\(", k)) == 2
print("ücretli çağrı:", len(dis), "(tek olmalı)")
sys.exit(0 if tamam else 1)
PY
if grep -oE "https://[a-zA-Z0-9.-]+" dist/pelin-yeni.js | sort -u | grep -vE "^https://(api\.fal\.ai|api\.higgsfield\.ai|queue\.fal\.run|stok|pelin)$" | grep -q .; then echo "PAKETTE BEKLENMEYEN ADRES VAR — yüklenmedi"; exit 1; fi
HESAP=9b7e7d56c7c591fb6c69d2e372b04e27
KV=cd4cd47b965142c6859bf702510166bb
API=https://api.cloudflare.com/client/v4/accounts/$HESAP/workers/scripts/volonte-pelin
# Kitap ortak kayıtta bu paketteki baskıyla aynı mı? Değilse yükleme durur.
python3 - "$(curl -sS "https://api.cloudflare.com/client/v4/accounts/$HESAP/storage/kv/namespaces/$KV/values/kitap:surum")" <<'PY' || { echo "KİTAP ORTAK KAYITTA GÜNCEL DEĞİL — önce: python3 araclar/kitap-yukle.py"; exit 1; }
import json, re, sys
kitap = open("../KURALLAR-PATRON.md", encoding="utf-8").read()
kayit = json.loads(sys.argv[1])
surum = re.search(r"^Sürüm:\s*(\S+)", kitap, re.M).group(1)
kural = len(re.findall(r"^\d+\. ", kitap, re.M))
print("kitap:", surum, kural, "kural | ortak kayıt:", kayit.get("surum"), kayit.get("kural"))
sys.exit(0 if kayit.get("surum") == surum and kayit.get("kural") == kural else 1)
PY
# Eski deponun (eski beyin) kimliği: yüklemeden önce okunur, yüklemeden sonra AYNI olmalı (depo değişmedi / silinmedi).
ESKI_DEPO=$(curl -sS "$API/settings" | python3 -c 'import sys,json;print(next((x.get("namespace_id","") for x in json.load(sys.stdin)["result"]["bindings"] if x["name"]=="PELIN"),""))')
[[ -n "$ESKI_DEPO" ]] || { echo "ESKİ DEPO BAĞLANTISI BULUNAMADI — yüklenmedi"; exit 1; }
META=$(mktemp)
cat > "$META" <<JSON
{"main_module":"pelin.js","compatibility_date":"2026-10-01","keep_bindings":["secret_text"],
 "placement":{"region":"aws:us-east-1"},
 "bindings":[{"type":"kv_namespace","name":"KAYIT","namespace_id":"$KV"},
             {"type":"durable_object_namespace","name":"PELIN","class_name":"PelinDO"},
             {"type":"durable_object_namespace","name":"STOK","class_name":"StokDO","script_name":"volonte-asistan"},
             {"type":"plain_text","name":"BOT_ADI","text":"pelin"},
             {"type":"plain_text","name":"DUZEN","text":"yeni"}]}
JSON
sonuc=""
for bekle in 0 4 8 16; do
  sleep $bekle
  sonuc=$(curl -sS -X PUT "$API" -F "metadata=@$META;type=application/json" -F "pelin.js=@dist/pelin-yeni.js;filename=pelin.js;type=application/javascript+module" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["success"],d["errors"])')
  echo "yükleme: $sonuc"
  [[ "$sonuc" == True* ]] && break
done
rm -f "$META"
[[ "$sonuc" == True* ]] || { echo "YÜKLENEMEDİ"; exit 1; }
# Doğrulama: yeni düzen bağlı; üretim anahtarları yerinde; eski depo AYNI; Telegram anahtarı, kişi kimliği, eski adres ve başka bot bağlantısı yok.
curl -sS "$API/settings" | ESKI_DEPO="$ESKI_DEPO" python3 -c '
import os, sys, json
b = {x["name"]: x for x in json.load(sys.stdin)["result"]["bindings"]}
print("bağlantılar:", sorted(b))
sorun = []
if (b.get("DUZEN") or {}).get("text") != "yeni": sorun.append("DUZEN=yeni bağlı değil")
if (b.get("BOT_ADI") or {}).get("text") != "pelin": sorun.append("bot adı bağlı değil")
for ad in ("FAL_KEY", "HF_API_KEY"):
    if (b.get(ad) or {}).get("type") != "secret_text": sorun.append(ad + " gizli kayıtta yok")
p = b.get("PELIN") or {}
if not (p.get("type") == "durable_object_namespace" and p.get("class_name") == "PelinDO" and p.get("namespace_id") == os.environ["ESKI_DEPO"]): sorun.append("eski depo bağlantısı değişti")
yasak = [n for n, x in b.items() if x["type"] == "service" or n in ("BOT_TOKEN", "SELF_URL", "KEMAL_URL", "IMAGES") or n.endswith("_IDS") or n.endswith("_ID")]
if yasak: sorun.append("eski bağlantı duruyor: " + ", ".join(sorted(yasak)))
if sorun: sys.exit("DOĞRULAMA TUTMADI: " + "; ".join(sorun))
print("doğrulama: yeni düzen bağlı; üretim anahtarları gizli kayıtta; eski depo aynı (silinmedi); Telegram anahtarı, kişi kimliği ve başka bot bağlantısı yok")
'
curl -sS "$API/subdomain" | python3 -c 'import sys,json;d=json.load(sys.stdin)["result"];print("dış adres açık mı:", d.get("enabled"));sys.exit(1 if d.get("enabled") else 0)' || { echo "DIŞ ADRES AÇIK — tur açılmadı"; exit 1; }
curl -sS -X PUT "$API/schedules" -H "content-type: application/json" -d '[{"cron":"*/5 * * * *"}]' | python3 -c 'import sys,json;d=json.load(sys.stdin);print("5 dakikalık tur:", d["success"], [s["cron"] for s in d["result"]["schedules"]])'
# Durdurma kaydı açık kalmış mı (ders 101): bot "uyandırıldı" sanılıp sessizce durmasın.
scripts/durdurma-kontrol.sh pelin
