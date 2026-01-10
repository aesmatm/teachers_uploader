#!/bin/sh
set -e

# تأكد إن APP_KEY موجود
if [ -z "$APP_KEY" ]; then
  php artisan key:generate --force
fi

# Cache clear + rebuild
php artisan package:discover --ansi || true
php artisan config:clear
php artisan route:clear
php artisan view:clear

php artisan config:cache
php artisan route:cache

exec "$@"
