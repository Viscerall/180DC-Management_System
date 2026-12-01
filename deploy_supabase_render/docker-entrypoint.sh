#!/bin/sh
set -e

# Render/Railway memberi port lewat $PORT; Apache default-nya 80.
PORT="${PORT:-80}"
sed -i "s/^Listen 80$/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/:80>/:${PORT}>/" /etc/apache2/sites-available/000-default.conf

echo "[entrypoint] Apache listening on port ${PORT}"
exec "$@"
