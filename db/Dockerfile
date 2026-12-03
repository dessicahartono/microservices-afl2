# Image 2: database (MySQL 8) dengan skema awal
FROM mysql:8.0

# Script di folder ini otomatis dijalankan MySQL saat volume database masih kosong
COPY init.sql /docker-entrypoint-initdb.d/init.sql

EXPOSE 3306
