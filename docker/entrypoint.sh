#!/bin/sh
set -e

cd /var/www/html

mkdir -p storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache

if [ -f artisan ]; then
  if [ -n "${DB_HOST:-}" ]; then
    php -r '
$host=getenv("DB_HOST") ?: "db";
$db=getenv("DB_DATABASE") ?: "";
$user=getenv("DB_USERNAME") ?: "root";
$pass=getenv("DB_PASSWORD") ?: "";
$timeout=60;
$start=time();
while (true) {
  try {
    $dsn="mysql:host=".$host.";port=3306;dbname=".$db;
    new PDO($dsn, $user, $pass, [PDO::ATTR_TIMEOUT => 2]);
    break;
  } catch (Throwable $e) {
    if (time()-$start > $timeout) {
      fwrite(STDERR, "DB not reachable within timeout\n");
      exit(1);
    }
    usleep(500000);
  }
}
';
  fi

  php artisan migrate --force || true
  php artisan storage:link || true
fi

exec "$@"

