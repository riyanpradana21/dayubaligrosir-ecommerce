<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## Login dengan Google

Login Google bersifat opsional dan aktif hanya jika `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`, dan `GOOGLE_REDIRECT_URI` diisi untuk deployment yang
sedang digunakan. Buat OAuth client dan kredensial Google yang berbeda untuk
local dan production. Jangan menyalin kredensial production ke `.env` lokal
atau menyimpan secret di repository.

1. Di [Google Cloud Console](https://console.cloud.google.com/), atur OAuth
   consent screen lalu buat OAuth client ID dengan tipe **Web application**.
   Saat consent screen masih berstatus Testing, tambahkan akun uji ke daftar
   **Test users**; sebelum dibuka untuk end user, selesaikan persyaratan dan
   publikasikan consent screen sesuai ketentuan Google.
2. Daftarkan callback URL yang tepat pada masing-masing client:
   - Local: `http://localhost:8000/auth/google/callback`
   - Production: `https://domain-production-anda/auth/google/callback`
3. Simpan client ID dan secret **local** di `.env` lokal:

   ```dotenv
   GOOGLE_CLIENT_ID=your-local-client-id
   GOOGLE_CLIENT_SECRET=your-local-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:8000/auth/google/callback
   ```

4. Simpan client ID, secret, dan callback HTTPS **production** di pengaturan
   secret environment production:

   ```dotenv
   GOOGLE_CLIENT_ID=your-production-client-id
   GOOGLE_CLIENT_SECRET=your-production-client-secret
   GOOGLE_REDIRECT_URI=https://your-production-domain/auth/google/callback
   ```

   Jangan masukkan nilai production ke `.env.example` atau commit file `.env`.
5. Setelah mengubah environment variable production, perbarui cache konfigurasi
   Laravel dengan `php artisan config:cache`. Pastikan `GOOGLE_REDIRECT_URI`
   sama persis dengan callback di Google Cloud Console, termasuk skema, domain,
   port, dan path.

Callback URI sengaja tidak diturunkan dari `APP_URL`. Jika konfigurasi Google
belum lengkap, tombol Google tetap terlihat tetapi nonaktif dengan petunjuk
konfigurasi; endpoint juga menampilkan error, bukan mengarahkan pengguna ke URL
default atau local. Login Google hanya menerima email terverifikasi; akun
customer lama dengan email yang sama akan ditautkan, sedangkan akun admin atau
nonaktif ditolak.

## Setup data wilayah Indonesia

Form alamat pelanggan menggunakan data provinsi, kota/kabupaten, kecamatan,
dan desa/kelurahan dari package Laravolt Indonesia. Jalankan migrasi di setiap
environment:

```bash
php artisan migrate --no-interaction
```

Isi dataset wilayah satu kali setelah migrasi pertama:

```bash
php artisan laravolt:indonesia:seed --no-interaction
```

Untuk production, jalankan migrasi dengan `--force`:

```bash
php artisan migrate --force
```

Seed command Laravolt mengosongkan lalu mengisi ulang tabel wilayah. Jangan
jalankan seed pada setiap deployment atau setelah data wilayah diubah manual;
jika memang perlu memperbarui dataset, lakukan saat tabel aman untuk di-reset.
Kode wilayah dan nama resmi disimpan pada alamat pelanggan, sedangkan order dan
alamat lama tetap kompatibel. Saat alamat lama diedit, pilih ulang hierarki
wilayah; kode pos tetap diisi terpisah.

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

In addition, [Laracasts](https://laracasts.com) contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

You can also watch bite-sized lessons with real-world projects on [Laravel Learn](https://laravel.com/learn), where you will be guided through building a Laravel application from scratch while learning PHP fundamentals.

## Agentic Development

Laravel's predictable structure and conventions make it ideal for AI coding agents like Claude Code, Cursor, and GitHub Copilot. Install [Laravel Boost](https://laravel.com/docs/ai) to supercharge your AI workflow:

```bash
composer require laravel/boost --dev

php artisan boost:install
```

Boost provides your agent 15+ tools and skills that help agents build Laravel applications while following best practices.

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
