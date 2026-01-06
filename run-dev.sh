#!/usr/bin/env bash
set -euo pipefail
MODE=${1:-docker}

if [ "$MODE" = "docker" ]; then
  echo "Starting containers and preparing app (docker mode)..."
  docker-compose up -d
  docker-compose exec app composer install
  docker-compose exec app php artisan key:generate
  docker-compose exec app php artisan migrate --force
  docker-compose exec app php artisan db:seed --force
  echo "Done. Backend should be available at http://localhost:8000"
else
  echo "Preparing local dev (XAMPP / local PHP)..."
  composer install
  php artisan key:generate
  php artisan migrate
  php artisan db:seed
  php artisan serve
fi
