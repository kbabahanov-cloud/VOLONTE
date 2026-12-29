#!/usr/bin/env bash
# Yükleme sonu kontrolü (ders 101): bot ortak durdurma kaydında ("venom:dur") durdurulmuş mu?
# Bir botu "uyandır" dedikten sonra eski bir durdurma kaydı açık kalırsa bot sessizce "durduruldu" yazar ve hiç iş yapmaz.
# Bu betik sadece OKUR ve yüksek sesle söyler; kaydı değiştirmez (durdurmayı kaldırmak Patron'un sözüyledir).
# Kullanım: scripts/durdurma-kontrol.sh <bot>   (sami | kemal | venom | pelin | selin). Durdurulmuşsa 3 ile çıkar.
set -euo pipefail
BOT="${1:?bot adı gerekli}"
HESAP=9b7e7d56c7c591fb6c69d2e372b04e27
KV=cd4cd47b965142c6859bf702510166bb
python3 - "$BOT" "$(curl -sS "https://api.cloudflare.com/client/v4/accounts/$HESAP/storage/kv/namespaces/$KV/values/venom:dur")" <<'PY'
import sys, json
bot = sys.argv[1]
try: d = json.loads(sys.argv[2])
except Exception: sys.exit("DURDURMA KAYDI OKUNAMADI — elle bakılmalı (venom:dur)")
if not isinstance(d, dict) or d.get("success") is False: d = {}   # kayıt hiç yoksa kimse durdurulmamıştır
if d.get("hepsi") or d.get(bot):
    neden = (d.get("neden") or {}).get(bot) or "sebep yazılmamış"
    print(f"UYARI — DURDURMA KAYDI AÇIK: {bot} yüklendi ama ÇALIŞMAZ ({'bütün botlar durdurulmuş' if d.get('hepsi') else neden}). Kaldırmak Patron'un sözüyle.")
    sys.exit(3)
print(f"durdurma kaydı: {bot} durdurulmamış")
PY
