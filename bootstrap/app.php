<?php

$basePath = $_ENV['APP_BASE_PATH'] ?? null;
if (! is_string($basePath) || $basePath === '' || ! is_dir($basePath)) {
    $basePath = dirname(__DIR__);
}

$app = new Illuminate\Foundation\Application($basePath);

$app->singleton(
    Illuminate\Contracts\Http\Kernel::class,
    App\Http\Kernel::class
);

$app->singleton(
    Illuminate\Contracts\Console\Kernel::class,
    App\Console\Kernel::class
);

$app->singleton(
    Illuminate\Contracts\Debug\ExceptionHandler::class,
    App\Exceptions\Handler::class
);

return $app;
