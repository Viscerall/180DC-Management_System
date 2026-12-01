#!/bin/sh
set -e

# Render/Back4App memberi port lewat $PORT; Apache default-nya 80.
PORT="${PORT:-80}"
sed -i "s/^Listen 80$/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/:80>/:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Jika memakai file .env (opsi saat ini), pindahkan nilainya ke env yang terbaca PHP.
if [ -f /var/www/html/.env ]; then
  while IFS='=' read -r key value; do
    case "$key" in
      ''|\#*) continue ;;
    esac
    export "$key"="$value"
  done < /var/www/html/.env
fi

echo "[entrypoint] Apache listening on port ${PORT}"
exec "$@"
