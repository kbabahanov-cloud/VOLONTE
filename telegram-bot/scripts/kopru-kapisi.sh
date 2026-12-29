#!/usr/bin/env bash
# MAĞAZA KÖPRÜSÜ KAPISI (Patron, 29 Aralık 2026 akşam: "KAPIYI AÇ"): Kemal'in bulut adresini açar / kapatır / durumunu gösterir.
#  • Adres açıkken dışarıdan gelen TEK yol köprü kapısıdır (kopru-kapi.js): sadece VOLONTE mağazasının stok kaydı, anahtarla.
#    Öteki her yol 404'tür; Black Rose, para kayıtları ve mesaj gönderme kapalıdır.
#  • "kapat" kapıyı anında kapatır (mağaza bilgisayarı veri gönderemez; kayıtlara dokunulmaz). Açmak / kapatmak Patron'un kararıdır.
#  • "dene" kapıyı DIŞARIDAN dener (ders 103): tarayıcı cevabı, yanlış anahtar, Black Rose, eski bot yolu. "ac" bunu kendiliğinden yapar.
#    Bu oturumun ağı adrese kapalıysa "DENENEMEDİ" yazar; o zaman "kapı açık" denmez, "açıldı ama denenemedi" denir.
# Kullanım: scripts/kopru-kapisi.sh durum | ac | kapat | dene
set -euo pipefail
HESAP=9b7e7d56c7c591fb6c69d2e372b04e27
KV=cd4cd47b965142c6859bf702510166bb
API=https://api.cloudflare.com/client/v4/accounts/$HESAP/workers/scripts/volonte-asistan
ALT=$(curl -sS "https://api.cloudflare.com/client/v4/accounts/$HESAP/workers/subdomain" | python3 -c 'import sys,json;print((json.load(sys.stdin).get("result") or {}).get("subdomain") or "")')
KAPI="https://volonte-asistan.$ALT.workers.dev"
dene() {
  # Dışarıdan deneme. Sahte anahtar kullanılır; gerçek anahtar bu betikte ve bu oturumda YOKTUR.
  local kod sorun=0
  kod=$(curl -sS -m 20 -o /tmp/kapi-dene.$$ -w "%{http_code}" "$KAPI/kopru" 2>/dev/null || true)
  if [ "$kod" = "000" ] || [ -z "$kod" ]; then rm -f /tmp/kapi-dene.$$; echo "DIŞARIDAN DENEME: DENENEMEDİ (bu oturumun ağı kapı adresine kapalı ya da adres cevap vermiyor). 'Kapı açık' DENMEZ."; return 4; fi
  if [ "$kod" = "200" ] && grep -q "stok kapısı: AÇIK" /tmp/kapi-dene.$$; then echo "  ✓ tarayıcı cevabı: AÇIK"; else echo "  ✗ tarayıcı cevabı beklenen değil (durum $kod)"; sorun=1; fi
  rm -f /tmp/kapi-dene.$$
  bak() { local ad=$1 beklenen=$2 yol=$3; shift 3; kod=$(curl -sS -m 20 -o /dev/null -w "%{http_code}" -X POST "$KAPI$yol" -H "content-type: application/json" "$@" -d '{"urunler":[]}' 2>/dev/null || true)
    if [ "$kod" = "$beklenen" ]; then echo "  ✓ $ad → $kod"; else echo "  ✗ $ad → $kod (beklenen $beklenen)"; sorun=1; fi; }
  bak "yanlış anahtar reddedilir" 401 /kopru -H "X-Magaza: VOLONTE" -H "Authorization: Bearer deneme-yanlis-anahtar"
  bak "anahtarsız istek reddedilir" 401 /kopru -H "X-Magaza: VOLONTE"
  bak "Black Rose reddedilir" 403 /kopru -H "X-Magaza: BLACKROSE" -H "Authorization: Bearer deneme-yanlis-anahtar"
  bak "eski bot yolu kapalı" 404 /telegram
  [ "$sorun" = "0" ] && echo "DIŞARIDAN DENEME: kapı açık ve doğru çalışıyor" || { echo "DIŞARIDAN DENEME: SORUN VAR"; return 5; }
}
case "${1:-durum}" in
  ac|kapat)
    ACIK=$([ "$1" = "ac" ] && echo true || echo false)
    if [ "$1" = "ac" ]; then
      # Kapı açılmadan ÖNCE 18.12 stok kaydının yedeği alınmış olmalı (Kemal'in turu alır); yoksa açılmaz.
      curl -sS "https://api.cloudflare.com/client/v4/accounts/$HESAP/storage/kv/namespaces/$KV/values/yedek:2026-12-29-aksam:stok-volonte-18-12" | python3 -c '
import sys, json
try: d = json.load(sys.stdin)
except Exception: sys.exit("YEDEK YOK — kapı açılmadı")
if not isinstance(d, dict) or not isinstance(d.get("urunler"), list) or not d["urunler"]: sys.exit("YEDEK YOK — kapı açılmadı")
print("yedek var:", len(d["urunler"]), "kart")' || exit 1
    fi
    curl -sS -X POST "$API/subdomain" -H "content-type: application/json" -d "{\"enabled\":$ACIK,\"previews_enabled\":false}" | python3 -c 'import sys,json;d=json.load(sys.stdin);print("işlem:", d["success"], d.get("errors") or "")'
    if [ "$1" = "ac" ]; then sleep 5; dene || true; fi
    ;;
  durum) ;;
  dene) dene; exit $? ;;
  *) echo "Kullanım: $0 durum | ac | kapat | dene"; exit 2 ;;
esac
curl -sS "$API/subdomain" | python3 -c 'import sys,json;d=json.load(sys.stdin)["result"];print("köprü kapısı:", "AÇIK" if d.get("enabled") else "KAPALI", "| önizleme adresi:", "açık" if d.get("previews_enabled") else "kapalı")'
curl -sS "https://api.cloudflare.com/client/v4/accounts/$HESAP/storage/kv/namespaces/$KV/values/kapi:durum" | python3 -c '
import sys, json, time
t = lambda x: time.strftime("%d.%m.%Y %H:%M", time.gmtime(x + 3 * 3600)) if x else "-"
try: d = json.load(sys.stdin)
except Exception: d = {}
if not d or d.get("success") is False: print("kapıya henüz hiç istek gelmedi"); sys.exit(0)
b = d.get("bakis") or {}
if b: print("tarayıcı denemesi:", b.get("n"), "kez | ilk:", t(b.get("ilk")), "| son:", t(b.get("son")), "| ülke:", b.get("ulke") or "-")
if not (d.get("ilkIstek") or d.get("kabul") or d.get("red")): print("köprüden (mağaza bilgisayarından) henüz istek gelmedi"); sys.exit(0)
k = d.get("kabul") or {}
print("ilk istek:", t(d.get("ilkIstek")), "| son kabul:", t(k.get("son")), "| kabul sayısı:", k.get("n", 0), "| anahtar:", k.get("anahtar", "-"))
print("yeni anahtar:", t((d.get("anahtar") or {}).get("yenilendi")), "| köprü sürümü:", d.get("kopruSurum", "-"))
for ad, x in (d.get("red") or {}).items(): print("reddedilen:", ad, "|", x.get("n"), "kez | son:", t(x.get("son")))'
