#!/usr/bin/env bash
# Kemal'i (volonte-asistan) Cloudflare'e yükler — YENİ DÜZEN (28 Aralık 2026, kitap kural 101–124): test → paket → yükleme → doğrulama → dakikalık tur.
#  • Gizli anahtarlar (BOT_TOKEN vb.) korunur; bu betik hiçbirini okumaz, yazmaz.
#  • Kişi / grup / kanal kimliği BAĞLANMAZ: yeni Kemal Patron'u tek seferlik eşleşme koduyla, grubu Patron hesabı botu ekleyince tanır.
#  • Dış adresi bu betik AÇMAZ, KAPATMAZ: Kemal Telegram'ı dakikada bir kendisi yoklar. Dış adres sadece mağaza köprüsünün kapısı için
#    açılır (Patron, 29 Aralık 2026 akşam; scripts/kopru-kapisi.sh): pakette köprü kapısı dışındaki HER yol 404'tür (paket testi bakar).
#  • Venom bağlantısı VARDIR (kural 109): her kanal paylaşımı Venom'un kapısına sorulur; Venom cevap vermezse paylaşım yapılmaz.
#    Başka hiçbir bota (Selin, Sami, Pelin) bağlantı yoktur.
#  • Site deposu (SITE) BAĞLIDIR (28 Aralık gece, kural 119): Selin'in site adımı Kemal'in turunda koşar — gruptaki fotoğrafı
#    Telegram'dan sadece gruba üye botun anahtarı indirebilir. Depoda sadece herkese açık site verisi durur.
#  • Kitap ortak kayıtta güncel değilse Kemal işe başlamaz: önce `python3 araclar/kitap-yukle.py`.
set -euo pipefail
cd "$(dirname "$0")/.."
# Testler TEK kez çalışır; biri düşerse adı ve çıktısı yazılır, yükleme yapılmaz (ders 97).
TEST_CIKTI=$(mktemp)
if ! npm test >"$TEST_CIKTI" 2>&1; then grep -E "^# (pass|fail)" "$TEST_CIKTI"; grep -A 30 "^not ok" "$TEST_CIKTI" | cut -c1-240 | head -90; echo "TESTLER GEÇMEDİ, yüklenmedi (tam çıktı: $TEST_CIKTI)"; exit 1; fi
grep -E "^# (pass|fail)" "$TEST_CIKTI"; rm -f "$TEST_CIKTI"
npm run build >/dev/null
npm run build:kemal >/dev/null
sed 's#from "./worker.js"#from "./dist/worker.js"#; s#import("./worker.js")#import("./dist/worker.js")#' test.mjs > test-dist.mjs
node --test test-dist.mjs >/dev/null 2>&1 || { rm -f test-dist.mjs; echo "PAKET TESTİ GEÇMEDİ"; exit 1; }
rm -f test-dist.mjs
# Köprü kapısı paket testi: pakette kapı dışındaki her yol 404; kapı sadece VOLONTE stoğunu anahtarla alır (dış adres açıkken tek yol budur).
sed 's#from "./worker.js"#from "./dist/worker.js"#' test-kapi.mjs > test-kapi-dist.mjs
node --test test-kapi-dist.mjs >/dev/null 2>&1 || { rm -f test-kapi-dist.mjs; echo "KÖPRÜ KAPISI PAKET TESTİ GEÇMEDİ"; exit 1; }
rm -f test-kapi-dist.mjs
HESAP=9b7e7d56c7c591fb6c69d2e372b04e27
KV=cd4cd47b965142c6859bf702510166bb
SITE_KV=497195cb9296440dadfee039f2d12c9d # "volonte-site"
API=https://api.cloudflare.com/client/v4/accounts/$HESAP/workers/scripts/volonte-asistan
# Kitap ortak kayıtta bu paketteki baskıyla aynı mı? Değilse yükleme durur (bot kitapsız işe başlamazdı; sebebi baştan söylenir).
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
# StokDO (Sayım Sami, SQLite) ilk kez eklenirken göç (v1 → v2) bir kez gönderilir.
ETIKET=$(curl -sS "https://api.cloudflare.com/client/v4/accounts/$HESAP/workers/scripts" | python3 -c 'import sys,json;print(next((s.get("migration_tag") or "") for s in json.load(sys.stdin)["result"] if s["id"]=="volonte-asistan"))')
GOC=""
[ "$ETIKET" = "v1" ] && GOC='"migrations":{"old_tag":"v1","new_tag":"v2","new_sqlite_classes":["StokDO"]},'
cat > "$META" <<JSON
{"main_module":"worker.js","compatibility_date":"2026-10-01","keep_bindings":["secret_text"],
 "placement":{"region":"aws:us-east-1"}, $GOC
 "bindings":[{"type":"kv_namespace","name":"KAYIT","namespace_id":"$KV"},
             {"type":"kv_namespace","name":"SITE","namespace_id":"$SITE_KV"},
             {"type":"durable_object_namespace","name":"KATALOG","class_name":"KatalogDO"},
             {"type":"durable_object_namespace","name":"STOK","class_name":"StokDO"},
             {"type":"service","name":"VENOM","service":"volonte-venom","entrypoint":"VenomKapi"},
             {"type":"plain_text","name":"BOT_ADI","text":"kemal"},
             {"type":"plain_text","name":"BOT_KULLANICI","text":"VolonteRoseKemalBot"},
             {"type":"plain_text","name":"KAGIT","text":"1"},
             {"type":"plain_text","name":"DUZEN","text":"yeni"}]}
JSON
for bekle in 0 4 8 16; do
  sleep $bekle
  sonuc=$(curl -sS -X PUT "$API" -F "metadata=@$META;type=application/json" -F "worker.js=@dist/kemal.js;filename=worker.js;type=application/javascript+module" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["success"],d["errors"])')
  echo "yükleme: $sonuc"
  [[ "$sonuc" == True* ]] && break
done
rm -f "$META"
[[ "$sonuc" == True* ]] || { echo "YÜKLENEMEDİ"; exit 1; }
# Doğrulama: yeni düzen bağlı, Venom kapısı bağlı, eski kimlik ve başka bot bağlantısı yok. Tutmazsa dakikalık tur AÇILMAZ.
curl -sS "$API/settings" | python3 -c '
import sys, json
b = {x["name"]: x for x in json.load(sys.stdin)["result"]["bindings"]}
print("bağlantılar:", sorted(b))
sorun = []
if (b.get("DUZEN") or {}).get("text") != "yeni": sorun.append("DUZEN=yeni bağlı değil")
if (b.get("BOT_KULLANICI") or {}).get("text") != "VolonteRoseKemalBot": sorun.append("bot adı bağlı değil")
if "BOT_TOKEN" not in b: sorun.append("bot anahtarı yok")
v = b.get("VENOM") or {}
if not (v.get("type") == "service" and v.get("service") == "volonte-venom" and v.get("entrypoint") == "VenomKapi"): sorun.append("Venom kapısı bağlı değil")
if (b.get("SITE") or {}).get("namespace_id") != "497195cb9296440dadfee039f2d12c9d": sorun.append("site deposu bağlı değil")
yasak = [n for n, x in b.items() if (x["type"] == "service" and n != "VENOM") or n.endswith("_IDS") or n.endswith("_ID") or n.endswith("_SORUMLU")]
if yasak: sorun.append("eski bağlantı duruyor: " + ", ".join(sorted(yasak)))
if sorun: sys.exit("DOĞRULAMA TUTMADI: " + "; ".join(sorun))
print("doğrulama: yeni düzen bağlı; Venom kapısı bağlı; eski kimlik ve başka bot bağlantısı yok")
'
# Dış adres: açıksa sadece mağaza köprüsünün kapısı içindir (yukarıdaki paket testi kapı dışındaki her yolun 404 olduğunu doğruladı).
curl -sS "$API/subdomain" | python3 -c 'import sys,json;d=json.load(sys.stdin)["result"];print("dış adres:", "AÇIK — sadece mağaza köprüsü kapısı (scripts/kopru-kapisi.sh)" if d.get("enabled") else "kapalı (köprü kapısı da kapalı)")'
curl -sS -X PUT "$API/schedules" -H "content-type: application/json" -d '[{"cron":"* * * * *"}]' | python3 -c 'import sys,json;d=json.load(sys.stdin);print("dakikalık tur:", d["success"], [s["cron"] for s in d["result"]["schedules"]])'
# Dış adres açıksa kapı her yüklemeden sonra DIŞARIDAN denenir (ders 103): "açık" Cloudflare'in işaretine bakılarak denmez.
curl -sS "$API/subdomain" | python3 -c 'import sys,json;sys.exit(0 if json.load(sys.stdin)["result"].get("enabled") else 1)' && { sleep 3; scripts/kopru-kapisi.sh dene || true; }
# Durdurma kaydı açık kalmış mı (ders 101): bot "uyandırıldı" sanılıp sessizce durmasın.
scripts/durdurma-kontrol.sh kemal
