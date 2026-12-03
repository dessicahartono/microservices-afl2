# Soal 1: Aplikasi Web Login dan Register (Microservices)

Aplikasi web sederhana untuk **register**, **login**, dan **dashboard** yang menampilkan username yang sedang login. Datanya disimpan di database MySQL. Semua bagiannya berjalan sebagai container Docker.

Selain login dengan username dan password, ada fitur tambahan **Masuk dengan Google** memakai Firebase Authentication. Firebase hanya dipakai untuk memastikan akun Google-nya asli. Data user tetap disimpan di MySQL milik aplikasi ini.

- **Web:** Node.js + Express + EJS
- **Auth:** Node.js + Express, mengurus akun dan akses database
- **Database:** MySQL 8
- **Load balancer:** Nginx, membagi request ke 2 container web
- **Login Google (opsional):** Firebase Authentication

## Arsitektur

```
Browser
   |
   v  http://localhost:8080
+------------------+
|  nginx (LB)      |   network: frontend
+------------------+
     |        |
     v        v
+--------+ +--------+
|  web1  | |  web2  |   network: frontend + service
+--------+ +--------+
     |        |
     v        v
+------------------+
|  auth            |   network: service + backend
+------------------+
         |
         v
+------------------+
|  db (MySQL)      |   network: backend
|  volume: db_data |
+------------------+
```

## Struktur folder

```
Microservices AFL 2/
├── docker-compose.yml     # menjalankan semua container
├── .env.example           # contoh konfigurasi (salin jadi .env)
├── web/                   # image 1: web service
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── app.js         # setup Express dan menjalankan server
│       ├── config.js      # membaca environment variable
│       ├── authClient.js  # request ke auth service
│       ├── middleware/
│       │   └── session.js # cookie session
│       ├── routes/
│       │   ├── auth.js    # halaman register, login, logout
│       │   └── dashboard.js
│       ├── views/         # template HTML (EJS)
│       │   ├── layout.ejs
│       │   ├── register.ejs
│       │   ├── login.ejs
│       │   ├── dashboard.ejs
│       │   ├── promo.ejs
│       │   └── voucher.ejs
│       └── public/
│           ├── style.css
│           ├── ui.js      # interaksi tampilan
│           └── img/
├── db/                    # image 2: database
│   ├── Dockerfile
│   └── init.sql           # membuat tabel users (lokal dan Google)
├── nginx/                 # image 3: load balancer
│   ├── Dockerfile
│   └── nginx.conf         # upstream ke web1 dan web2
└── auth/                  # image 4: auth service
    ├── Dockerfile
    ├── package.json
    └── src/
        ├── app.js         # setup Express dan menjalankan server
        ├── config.js      # membaca environment variable
        ├── db.js          # koneksi MySQL
        └── routes.js      # register, login, verifikasi Google, data user
```

## Cara menjalankan

Yang dibutuhkan: **Docker Desktop** (di Mac, termasuk Apple Silicon, bisa langsung dipakai).

1. Buka Docker Desktop dan tunggu sampai statusnya *running*.
2. Buka Terminal, lalu masuk ke folder project:
   ```bash
   cd "Microservices AFL 2"
   ```
3. Salin konfigurasi:
   ```bash
   cp -n .env.example .env
   ```
   Isi `MYSQL_ROOT_PASSWORD`, `DB_PASSWORD`, dan `SESSION_SECRET` di `.env`. Nilai acak untuk `SESSION_SECRET` bisa dibuat dengan `openssl rand -hex 32`.
4. Build image dan jalankan semua container:
   ```bash
   docker compose up --build
   ```
   Aplikasi siap kalau muncul log `Web berjalan di port 3000` dari web1 dan web2.
5. Buka **http://localhost:8080** di browser.
6. Coba alurnya: Register, Login, Dashboard, lalu Logout.

Menjalankan di background: `docker compose up --build -d`
Menghentikan: `docker compose down`
Menghentikan sekaligus menghapus data database: `docker compose down -v`

## Mengaktifkan login Google (opsional)

Tanpa langkah ini aplikasi tetap jalan, hanya saja tombol "Masuk dengan Google" tidak muncul.

1. Buka https://console.firebase.google.com lalu buat project baru.
2. Masuk ke **Build > Authentication > Get started**, buka tab **Sign-in method**, lalu aktifkan **Google**.
3. Buka **Project settings** (ikon gerigi), di bagian **Your apps** klik ikon **Web (</>)** untuk menambah web app.
4. Salin nilai `apiKey`, `authDomain`, dan `projectId` dari config yang muncul.
5. Isi nilai berikut di `.env`:
   ```
   FIREBASE_API_KEY=isi apiKey
   FIREBASE_AUTH_DOMAIN=isi authDomain
   FIREBASE_PROJECT_ID=isi projectId
   ```
6. Jalankan ulang: `docker compose up --build`

`localhost` sudah otomatis diizinkan oleh Firebase, jadi tidak perlu pengaturan domain tambahan.

**Alurnya:** tombol Google membuka popup login Google lewat Firebase di browser. Setelah berhasil, browser mengirim ID token ke `POST /auth/firebase`. Web meneruskan token ke auth service, yang memverifikasinya dengan `firebase-admin`, lalu mencari atau membuat user di tabel `users` MySQL (kolom `provider = 'google'`). Username dibuat otomatis dari bagian depan email, misalnya `budi` dari `budi@example.com`.

File `.env` jangan ikut dikumpulkan atau diunggah ke GitHub (sudah dimasukkan ke `.gitignore`).

## Fitur

| Halaman | Isi |
|---|---|
| `/register` | Form username, password, confirm password. Cek password sama, username belum dipakai, password minimal 6 karakter. Password disimpan dalam bentuk hash (bcrypt). |
| `/login` | Form username dan password, plus tombol "Masuk dengan Google" kalau Firebase sudah diatur. Akun yang dibuat lewat Google tidak bisa login dengan password. |
| `/dashboard` | Beranda dan Profil user, cara login (password atau Google), dan tombol Logout. Kalau belum login, otomatis diarahkan ke halaman login. Acara, promo, dan voucher hanya tampilan. |

Di bagian bawah setiap halaman ada tulisan **"Dilayani oleh container: web1/web2"** untuk menunjukkan load balancer bekerja.

## Kesesuaian dengan ketentuan tugas

| Ketentuan | Skor | Di mana |
|---|---|---|
| Minimal 2 image (web dan database) | 20 | `microservices-web` dan `microservices-db`, plus `microservices-auth` dan `microservices-nginx` |
| Dockerfile untuk build image | 20 | `web/Dockerfile`, `auth/Dockerfile`, `db/Dockerfile`, `nginx/Dockerfile` |
| Docker volume | 15 | Volume `db_data` di-mount ke `/var/lib/mysql`, jadi data user tidak hilang walaupun container dihapus |
| Docker network | 15 | Network `frontend` (nginx dan web), `service` (web dan auth), dan `backend` (auth dan db). Database hanya satu network dengan auth |
| docker-compose.yml | 15 | `docker-compose.yml` menjalankan db, auth, web1, web2, dan nginx |
| Load balancer | 15 | Nginx membagi request ke `web1` dan `web2` secara bergantian (round robin), lihat `nginx/nginx.conf` |

## Cara membuktikan setiap ketentuan (untuk screenshot laporan)

**1. Image yang terbentuk**
```bash
docker images | grep microservices
```

**2. Container yang berjalan**
```bash
docker compose ps
```

**3. Volume**
```bash
docker volume ls
docker volume inspect microservices-afl2_db_data
```
Uji data tetap tersimpan: register satu akun, jalankan `docker compose down` (tanpa `-v`), lalu `docker compose up -d`. Login dengan akun tadi masih bisa.

**4. Network**
```bash
docker network ls
docker network inspect microservices-afl2_backend
docker network inspect microservices-afl2_service
docker network inspect microservices-afl2_frontend
```

**5. Load balancer**
Refresh halaman login beberapa kali dan lihat tulisan "Dilayani oleh container". Untuk melihat pergantian dalam satu koneksi:
```bash
U=http://localhost:8080/health
curl -s $U $U $U $U $U $U | grep -o 'web[12]'
```
Pada koneksi terpisah, hasilnya tidak selalu bergantian karena setiap worker Nginx menghitung giliran sendiri.

Login tetap berlaku walaupun request berikutnya dilayani container yang berbeda. Ini karena session disimpan di cookie yang ditandatangani dengan secret yang sama (`SESSION_SECRET`) di kedua container.

**6. Isi database**
```bash
docker exec microservices-db sh -c 'mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -e "SELECT id, username, provider, created_at FROM users;"'
```
Password disimpan sebagai hash, bukan password asli. User yang masuk lewat Google punya `provider = google` dan tidak punya password.

## Catatan

- `docker compose down -v` menghapus seluruh data akun.
- Password MySQL di `.env` hanya dipakai saat volume pertama kali dibuat. Mengubahnya kemudian tidak mengganti password database yang sudah ada.
- Login Google butuh koneksi internet, karena browser dan container auth perlu terhubung ke server Google/Firebase.
- Kalau port 8080 sudah dipakai aplikasi lain, ganti `"8080:80"` di `docker-compose.yml`, misalnya jadi `"8081:80"`.
- Salin `.env.example` menjadi `.env`, lalu isi `MYSQL_ROOT_PASSWORD`, `DB_PASSWORD`, dan `SESSION_SECRET`. File `.env` tidak ikut diunggah.
