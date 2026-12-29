#!/usr/bin/env bash
# Sami'yi (volonte-sami) Cloudflare'e yükler — YENİ DÜZEN (Patron, 29 Aralık 2026 akşam; kitap kural 103): test → paket → yükleme → doğrulama → tur.
#  • Yüklenen kod SADECE sami-yeni.js'tir: eski Sami kodu (eski Telegram botu, eski kişiler, eksik listesi, fabrika / repete, mutabakat,
#    yapay zekâ çağrıları) pakette yoktur. Eski betik (yukle-sami.sh) ÇALIŞTIRILMAZ.
#  • Sami SADECE stok okur: VOLONTE mağazasının köprü kopyasını ortak depodan okur. Pakette Telegram çağrısı, yapay zekâ çağrısı ya da
#    iç depo ("https://stok…") dışında bir adres varsa yükleme DURUR. Vegawin'e giden yol yoktur.
#  • Gizli anahtarlar SİLİNMEZ (keep_bindings): eski Sami'nin anahtarları yerinde durur ama yeni kod hiçbirini okumaz (paket testi bakar).
#  • Kişi kimliği, eski adres, başka bot / site bağlantısı BAĞLANMAZ. Dış adres AÇILMAZ. Stok kilidi (STOK_OKUNUR) BAĞLANMAZ: SOLD OUT kapalı kalır.
#  • Kitap ortak kayıtta güncel değilse Sami işe başlamaz: önce `python3 araclar/kitap-yukle.py`.
set -euo pipefail
cd "$(dirname "$0")/.."
TEST_CIKTI=$(mktemp)
if ! npm test >"$TEST_CIKTI" 2>&1; then grep -E "^# (pass|fail)" "$TEST_CIKTI"; grep -A 30 "^not ok" "$TEST_CIKTI" | cut -c1-240 | head -90; echo "TESTLER GEÇMEDİ, yüklenmedi (tam çıktı: $TEST_CIKTI)"; exit 1; fi
grep -E "^# (pass|fail)" "$TEST_CIKTI"; rm -f "$TEST_CIKTI"
npm run build:sami-yeni >/dev/null
# Paket testi: paket yükleniyor mu, dış istek kapalı mı, yeni düzen bağlı değilken iş yapıyor mu
GECICI=$(mktemp -d)
cp dist/sami-yeni.js "$GECICI/sami-yeni.mjs"
node --input-type=module -e '
const m = await import(process.argv[1]);
if (typeof m.default.scheduled !== "function") throw new Error("tur pakette yok");
if ((await m.default.fetch()).status !== 404) throw new Error("dış istek kapalı değil");
const eski = globalThis.fetch; let cagri = 0; globalThis.fetch = async () => { cagri++; return new Response("{}"); };
await m.default.scheduled({}, { KAYIT: { get: async () => null, put: async () => { cagri++; } }, STOK: { idFromName: () => "x", get: () => ({ fetch: async () => { cagri++; return Response.json({}); } }) } });
globalThis.fetch = eski;
if (cagri) throw new Error("yeni düzen bağlı değilken iş yaptı");
' "$GECICI/sami-yeni.mjs" || { rm -rf "$GECICI"; echo "PAKET TESTİ GEÇMEDİ"; exit 1; }
rm -rf "$GECICI"
# Pakette Telegram, yapay zekâ, Google ya da eski Sami kodu olmamalı; anahtar adı geçmemeli.
if grep -qiE "api\.telegram\.org|api\.anthropic\.com|api\.openai\.com|googleapis|sendMessage|BOT_TOKEN|ANTHROPIC_API_KEY|GOOGLE_SA|WEBHOOK_SECRET|eksikListesi|mutabakat" dist/sami-yeni.js; then echo "PAKETTE TELEGRAM / YAPAY ZEKÂ / ESKİ SAMİ KODU VAR — yüklenmedi"; exit 1; fi
# Depoya giden yollar: okuma TEK ("/magaza-liste"); yazma sadece defter ve sorun kuyruğu. Stok yazan / karar yazan yol olmamalı.
python3 - <<'PY' || { echo "PAKETTE BEKLENMEYEN DEPO YOLU VAR — yüklenmedi"; exit 1; }
import re, sys
k = open("dist/sami-yeni.js", encoding="utf-8").read()
yollar = sorted(set(re.findall(r"https://stok(/[a-z0-9-]+)", k)))
print("depo yolları:", yollar)
# Okunan mağaza koda SABİT yazılıdır ve tektir: depoya giden tek okuma isteği o sabiti gönderir.
tek = k.count('JSON.stringify({magaza:MAGAZA})') == 1 and k.count('MAGAZA="VOLONTE"') == 1 and len(re.findall(r"magaza-liste", k)) == 1
print("okunan mağaza sabit ve tek:", tek)
sys.exit(0 if yollar == ["/isd-yaz", "/kuyruk-ekle", "/magaza-liste"] and tek else 1)
PY
if grep -oE "https://[a-zA-Z0-9.-]+" dist/sami-yeni.js | sort -u | grep -vE "^https://stok$" | grep -q .; then echo "PAKETTE BEKLENMEYEN ADRES VAR — yüklenmedi"; exit 1; fi
# (Ortak kitap okuyucusunun eski botlar için taşıdığı eski marka kararı yazısı pakette durur; Sami onu kullanmaz. Sami'nin kendi kodunda
#  öteki mağazanın adı yoktur — test bakar; okunan mağazanın sabit ve tek olduğuna yukarıda bakıldı.)
HESAP=9b7e7d56c7c591fb6c69d2e372b04e27
KV=cd4cd47b965142c6859bf702510166bb
API=https://api.cloudflare.com/client/v4/accounts/$HESAP/workers/scripts/volonte-sami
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
META=$(mktemp)
cat > "$META" <<JSON
{"main_module":"sami.js","compatibility_date":"2026-10-01","keep_bindings":["secret_text"],
 "placement":{"region":"aws:us-east-1"},
 "bindings":[{"type":"kv_namespace","name":"KAYIT","namespace_id":"$KV"},
             {"type":"durable_object_namespace","name":"STOK","class_name":"StokDO","script_name":"volonte-asistan"},
             {"type":"plain_text","name":"BOT_ADI","text":"sami"},
             {"type":"plain_text","name":"DUZEN","text":"yeni"}]}
JSON
sonuc=""
for bekle in 0 4 8 16; do
  sleep $bekle
  sonuc=$(curl -sS -X PUT "$API" -F "metadata=@$META;type=application/json" -F "sami.js=@dist/sami-yeni.js;filename=sami.js;type=application/javascript+module" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["success"],d["errors"])')
  echo "yükleme: $sonuc"
  [[ "$sonuc" == True* ]] && break
done
rm -f "$META"
[[ "$sonuc" == True* ]] || { echo "YÜKLENEMEDİ"; exit 1; }
# Doğrulama: yeni düzen bağlı; Telegram anahtarı, kişi kimliği, eski adres, başka bot / site bağlantısı ve stok kilidi yok.
curl -sS "$API/settings" | python3 -c '
import sys, json
b = {x["name"]: x for x in json.load(sys.stdin)["result"]["bindings"]}
print("bağlantılar:", sorted(b))
sorun = []
if (b.get("DUZEN") or {}).get("text") != "yeni": sorun.append("DUZEN=yeni bağlı değil")
if (b.get("BOT_ADI") or {}).get("text") != "sami": sorun.append("bot adı bağlı değil")
s = b.get("STOK") or {}
if not (s.get("type") == "durable_object_namespace" and s.get("class_name") == "StokDO" and s.get("script_name") == "volonte-asistan"): sorun.append("ortak depo bağlantısı yok")
yasak = [n for n, x in b.items() if x["type"] == "service" or n in ("BOT_TOKEN", "SELF_URL", "KEMAL_URL", "GITHUB_REPO", "STOK_OKUNUR", "KAGIT") or n.endswith("_IDS") or n.endswith("_ID") or n.endswith("_SORUMLU")]
if yasak: sorun.append("eski bağlantı duruyor: " + ", ".join(sorted(yasak)))
if sorun: sys.exit("DOĞRULAMA TUTMADI: " + "; ".join(sorun))
print("doğrulama: yeni düzen bağlı; ortak depo bağlı; Telegram anahtarı, kişi kimliği, eski adres, başka bot bağlantısı ve stok kilidi yok")
'
curl -sS "$API/subdomain" | python3 -c 'import sys,json;d=json.load(sys.stdin)["result"];print("dış adres açık mı:", d.get("enabled"));sys.exit(1 if d.get("enabled") else 0)' || { echo "DIŞ ADRES AÇIK — tur açılmadı"; exit 1; }
curl -sS -X PUT "$API/schedules" -H "content-type: application/json" -d '[{"cron":"*/10 * * * *"}]' | python3 -c 'import sys,json;d=json.load(sys.stdin);print("10 dakikalık tur:", d["success"], [s["cron"] for s in d["result"]["schedules"]])'
# Durdurma kaydı açık kalmış mı (ders 101): bot "uyandırıldı" sanılıp sessizce durmasın.
scripts/durdurma-kontrol.sh sami
