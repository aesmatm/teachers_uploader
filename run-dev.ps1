param(
    [ValidateSet('docker','local')]
    [string]$Mode = 'docker'
)

function Run-Docker {
    Write-Host "Starting containers and preparing app (docker mode)..."
    docker-compose up -d
    docker-compose exec app composer install
    docker-compose exec app php artisan key:generate
    docker-compose exec app php artisan migrate --force
    docker-compose exec app php artisan db:seed --force
    Write-Host "Done. Backend should be available at http://localhost:8000"
}

function Run-Local {
    Write-Host "Preparing local dev (XAMPP / local PHP)..."
    composer install
    php artisan key:generate
    php artisan migrate
    php artisan db:seed
    php artisan serve
}

if ($Mode -eq 'docker') { Run-Docker } else { Run-Local }
