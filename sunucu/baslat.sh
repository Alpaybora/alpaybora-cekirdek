#!/bin/sh
# Barındırmanın bağladığı kalıcı disk çoğu zaman root'a aittir: yazılabilir yap, sunucuyu node kullanıcısıyla başlat.
set -e
D="${VERI_DIZINI:-/veri}"
mkdir -p "$D"
if [ "$(id -u)" = 0 ] && id node >/dev/null 2>&1; then
  chown -R node:node "$D"
  if command -v setpriv >/dev/null 2>&1; then exec setpriv --reuid=node --regid=node --init-groups node sunucu.js; fi
fi
exec node sunucu.js
