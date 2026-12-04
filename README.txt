SLATE

A. LIHAT HASIL DI KOMPUTER (paling cepat)
   1. Install Node.js 18+. Salin .env.example jadi .env, isi API_KEY.
   2. Jalankan: node server.js  -> buka http://localhost:3000

B. DEPLOY GRATIS (bisa dibuka di HP + jadi backend untuk app)
   1. Upload folder ini ke GitHub, lalu Import di vercel.com.
   2. Di Vercel: Settings > Environment Variables, isi API_KEY (opsional API_URL, MODEL).
   3. Buka URL Vercel kamu di browser HP. Selesai, itu sudah versi jadi.

C. JADI APP
   1. Isi assets/icon.png dengan icon kamu.
   2. Di config.js ubah BACKEND ke URL Vercel kamu.
   3. ZIP hanya: index.html, config.js, manifest.json, assets/  (JANGAN ikut .env, api/, server.js)
   Atau paling mudah: pakai URL Vercel langsung di web-to-app tanpa ZIP.
