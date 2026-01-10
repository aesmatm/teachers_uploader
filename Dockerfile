# =========================
# Vendor stage (Composer)
# =========================
FROM composer:2 AS vendor

WORKDIR /app

# انسخ المشروع كامل (artisan لازم يكون موجود)
COPY . .

# تثبيت dependencies
RUN composer install \
  --no-interaction \
  --no-progress \
  --prefer-dist \
  --optimize-autoloader \
  --no-scripts


# =========================
# App stage (PHP + Apache)
# =========================
FROM php:8.2-apache

# System dependencies
RUN apt-get update && apt-get install -y \
  git \
  curl \
  zip \
  unzip \
  libpng-dev \
  libonig-dev \
  libxml2-dev \
  && docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd opcache \
  && apt-get clean && rm -rf /var/lib/apt/lists/*

# Enable Apache rewrite
RUN a2enmod rewrite

# PHP config
RUN echo "upload_max_filesize=200M" > /usr/local/etc/php/conf.d/uploads.ini && \
  echo "post_max_size=200M" >> /usr/local/etc/php/conf.d/uploads.ini && \
  echo "max_execution_time=300" >> /usr/local/etc/php/conf.d/uploads.ini && \
  echo "max_input_time=300" >> /usr/local/etc/php/conf.d/uploads.ini && \
  echo "opcache.enable=1" > /usr/local/etc/php/conf.d/opcache.ini && \
  echo "opcache.memory_consumption=256" >> /usr/local/etc/php/conf.d/opcache.ini && \
  echo "opcache.interned_strings_buffer=16" >> /usr/local/etc/php/conf.d/opcache.ini && \
  echo "opcache.max_accelerated_files=10000" >> /usr/local/etc/php/conf.d/opcache.ini && \
  echo "opcache.validate_timestamps=0" >> /usr/local/etc/php/conf.d/opcache.ini

# Apache DocumentRoot → public
RUN sed -i 's|/var/www/html|/var/www/html/public|g' /etc/apache2/sites-available/000-default.conf && \
  sed -i 's|/var/www/html|/var/www/html/public|g' /etc/apache2/sites-available/default-ssl.conf

WORKDIR /var/www/html

# انسخ المشروع
COPY . .

# انسخ vendor من stage السابقة
COPY --from=vendor /app/vendor /var/www/html/vendor

# Permissions
RUN mkdir -p storage bootstrap/cache && \
  chown -R www-data:www-data storage bootstrap/cache && \
  chmod -R 775 storage bootstrap/cache

EXPOSE 80

COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]
CMD ["apache2-foreground"]
