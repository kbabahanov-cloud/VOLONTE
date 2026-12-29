#!/usr/bin/env bash
# Venom'u (volonte-venom) Cloudflare'e yükler — YENİ DÜZEN (28 Aralık 2026, kitap kural 101–125): test → paket → yükleme → doğrulama → dakikalık tur.
#  • Yüklenen kod SADECE venom-yeni.js'tir: eski Venom kodu (fabrika, repete, eksik listesi, SOLD OUT, silme, eski kişiler) pakette yoktur.
#  • Gizli anahtarlar (BOT_TOKEN vb.) korunur; bu betik hiçbirini okumaz, yazmaz.
#  • Kişi / grup / kanal kimliği BAĞLANMAZ: yeni Venom Patron'u tek seferlik eşleşme koduyla tanır (en fazla 2 hesap).
#  • Sami / Pelin / Selin / eski Kemal kapısı bağlantısı YOKTUR. Tek servis bağlantısı: yapay zekâ anahtar köprüsü (anahtar Kemal'in
#    worker'ında durur, oradan çıkmaz; harcama Venom'un hesabına yazılır — kural 74).
#  • Dış adres AÇILMAZ: Venom Telegram'ı kendisi yoklar. Kemal bu worker'a iç bağlantıyla (VenomKapi.isKapisi) sorar.
#  • ÖNCE Kemal yüklenmiş olmalı (köprü ondadır): bash scripts/yukle-kemal.sh
#  • Kitap ortak kayıtta güncel değilse Venom işe başlamaz: önce `python3 araclar/kitap-yukle.py`.
set -euo pipefail
cd "$(dirname "$0")/.."
# Testler TEK kez çalışır; biri düşerse adı ve çıktısı yazılır, yükleme yapılmaz (ders 97).
TEST_CIKTI=$(mktemp)
if ! npm test >"$TEST_CIKTI" 2>&1; then grep -E "^# (pass|fail)" "$TEST_CIKTI"; grep -A 30 "^not ok" "$TEST_CIKTI" | cut -c1-240 | head -90; echo "TESTLER GEÇMEDİ, yüklenmedi (tam çıktı: $TEST_CIKTI)"; exit 1; fi
grep -E "^# (pass|fail)" "$TEST_CIKTI"; rm -f "$TEST_CIKTI"
npm run build:venom-yeni >/dev/null
# Paket testi: paket yükleniyor mu, kapı ve tur dışa açık mı, eski Venom kodu pakete girmiş mi
GECICI=$(mktemp -d)
sed 's#from"cloudflare:workers"#from"./cf-taklit.mjs"#; s#from "cloudflare:workers"#from "./cf-taklit.mjs"#' dist/venom-yeni.js > "$GECICI/venom-yeni.mjs"
echo 'export class WorkerEntrypoint { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }' > "$GECICI/cf-taklit.mjs"
node --input-type=module -e '
const m = await import(process.argv[1]);
const yollar = Object.getOwnPropertyNames(m.VenomKapi.prototype);
if (!yollar.includes("isKapisi") || typeof m.default.scheduled !== "function") throw new Error("kapı / tur pakette yok");
const r = await new m.VenomKapi({}, {}).isKapisi({ bot: "kemal", is: "kanal_paylasimi", kod: "5068" });
if (r.izin !== false) throw new Error("yeni düzen bağlı değilken kapı onay verdi");
if ((await m.default.fetch()).status !== 404) throw new Error("dış istek kapalı değil");
' "$GECICI/venom-yeni.mjs" || { rm -rf "$GECICI"; echo "PAKET TESTİ GEÇMEDİ"; exit 1; }
rm -rf "$GECICI"
if grep -qE "venomFabrikaKontrol|aktarilanGonder|venomSoldOutKontrol|venomElemanCagri|venomSesYazi" dist/venom-yeni.js; then echo "PAKETTE ESKİ VENOM KODU VAR — yüklenmedi"; exit 1; fi
HESAP=9b7e7d56c7c591fb6c69d2e372b04e27
KV=cd4cd47b965142c6859bf702510166bb
API=https://api.cloudflare.com/client/v4/accounts/$HESAP/workers/scripts/volonte-venom
KEMAL=https://api.cloudflare.com/client/v4/accounts/$HESAP/workers/scripts/volonte-asistan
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
# Köprünün durduğu worker'da (Kemal) yapay zekâ anahtarı ve yeni düzen bağlı mı?
curl -sS "$KEMAL/settings" | python3 -c '
import sys, json
b = {x["name"]: x for x in json.load(sys.stdin)["result"]["bindings"]}
sorun = []
if "ANTHROPIC_API_KEY" not in b: sorun.append("Kemalin workerında yapay zekâ anahtarı yok")
if (b.get("DUZEN") or {}).get("text") != "yeni": sorun.append("Kemal yeni düzende değil")
if sorun: sys.exit("KÖPRÜ HAZIR DEĞİL: " + "; ".join(sorun))
print("köprü: Kemalin workerında yapay zekâ anahtarı bağlı")
'
META=$(mktemp)
cat > "$META" <<JSON
{"main_module":"venom.js","compatibility_date":"2026-10-01","keep_bindings":["secret_text"],
 "placement":{"region":"aws:us-east-1"},
 "bindings":[{"type":"kv_namespace","name":"KAYIT","namespace_id":"$KV"},
             {"type":"durable_object_namespace","name":"STOK","class_name":"StokDO","script_name":"volonte-asistan"},
             {"type":"service","name":"ANAHTAR","service":"volonte-asistan","entrypoint":"AnahtarKopru"},
             {"type":"plain_text","name":"BOT_ADI","text":"venom"},
             {"type":"plain_text","name":"BOT_KULLANICI","text":"VolonteRoseVenomBot"},
             {"type":"plain_text","name":"YOKLAMA_SN","text":"50"},
             {"type":"plain_text","name":"DUZEN","text":"yeni"}]}
JSON
sonuc=""
for bekle in 0 4 8 16; do
  sleep $bekle
  sonuc=$(curl -sS -X PUT "$API" -F "metadata=@$META;type=application/json" -F "venom.js=@dist/venom-yeni.js;filename=venom.js;type=application/javascript+module" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["success"],d["errors"])')
  echo "yükleme: $sonuc"
  [[ "$sonuc" == True* ]] && break
done
rm -f "$META"
[[ "$sonuc" == True* ]] || { echo "YÜKLENEMEDİ"; exit 1; }
# Doğrulama: yeni düzen bağlı, tek servis bağlantısı köprü, eski kimlik ve eski bot bağlantısı yok, dış adres kapalı. Tutmazsa dakikalık tur AÇILMAZ.
curl -sS "$API/settings" | python3 -c '
import sys, json
b = {x["name"]: x for x in json.load(sys.stdin)["result"]["bindings"]}
print("bağlantılar:", sorted(b))
sorun = []
if (b.get("DUZEN") or {}).get("text") != "yeni": sorun.append("DUZEN=yeni bağlı değil")
if (b.get("BOT_KULLANICI") or {}).get("text") != "VolonteRoseVenomBot": sorun.append("bot adı bağlı değil")
if (b.get("BOT_ADI") or {}).get("text") != "venom": sorun.append("harcama adı bağlı değil")
if "BOT_TOKEN" not in b: sorun.append("bot anahtarı yok")
a = b.get("ANAHTAR") or {}
if not (a.get("type") == "service" and a.get("service") == "volonte-asistan" and a.get("entrypoint") == "AnahtarKopru"): sorun.append("yapay zekâ köprüsü bağlı değil")
yasak = [n for n, x in b.items() if (x["type"] == "service" and n != "ANAHTAR") or n.endswith("_IDS") or n.endswith("_ID") or n.endswith("_SORUMLU") or n == "SELF_URL"]
if yasak: sorun.append("eski bağlantı duruyor: " + ", ".join(sorted(yasak)))
if sorun: sys.exit("DOĞRULAMA TUTMADI: " + "; ".join(sorun))
print("doğrulama: yeni düzen bağlı; tek servis bağlantısı yapay zekâ köprüsü; eski kimlik ve eski bot bağlantısı yok")
'
curl -sS "$API/subdomain" | python3 -c 'import sys,json;d=json.load(sys.stdin)["result"];print("dış adres açık mı:", d.get("enabled"));sys.exit(1 if d.get("enabled") else 0)' || { echo "DIŞ ADRES AÇIK — dakikalık tur açılmadı"; exit 1; }
curl -sS -X PUT "$API/schedules" -H "content-type: application/json" -d '[{"cron":"* * * * *"}]' | python3 -c 'import sys,json;d=json.load(sys.stdin);print("dakikalık tur:", d["success"], [s["cron"] for s in d["result"]["schedules"]])'
# Durdurma kaydı açık kalmış mı (ders 101): bot "uyandırıldı" sanılıp sessizce durmasın.
scripts/durdurma-kontrol.sh venom
