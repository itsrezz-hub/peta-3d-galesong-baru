# Peta 3D Interaktif — Kawasan Balla Lompoa & Foodcourt, Desa Galesong Baru

Visualisasi peta 3D interaktif berbasis **Three.js** untuk kawasan **Balla Lompoa Galesong**, **tu Galesong Fest**, **Foodcourt & Live Music**, **Lapangan Galesong**, **Polsek Galesong Selatan**, **Monumen Patung A. Hamzah Tuppu**, dan sekitarnya di **Desa Galesong Baru, Kab. Takalar, Sulawesi Selatan** (`5°19'03.8"S 119°22'01.6"E`).

- **Live Demo (Netlify):** https://peta-3d-galesong-baru.netlify.app

## Fitur Utama
- **Bangunan Berkarakter Unik:** Balla Lompoa (rumah panggung kayu ulin, *dego-dego*, *timpalaja*, *ulu tedong*, dua gerbang kiri-kanan), kompleks Polsek Galesong Selatan berpagar dengan halaman parkir mobil patroli & motor, Alfamart, Kantor Desa Galesong Baru, KOMUD Cafe, SMA Negeri 1 Galesong Selatan, SMPN 2 Galsel, dan rumah/ruko bervariasi.
- **tu Galesong Fest:** Mainstage skala konser menghadap jalan raya lengkap dengan *rigging truss*, layar LED, *line array PA*, barikade penonton, 10 tenda kerucut kuliner, dan menara FOH teknisi suara & *lighting* yang lebih tinggi di belakang.
- **Foodcourt & Live Music:** 12 stand kuliner mengelilingi area, meja payung di tengah dengan lampu gantung (*festoon lights*), panggung akustik, serta area parkir berpagar di selatannya.
- **Keramaian Hidup (Ringan via `InstancedMesh`):** Pengunjung konser, musisi, pengunjung foodcourt, pemain sepak bola di Lapangan Galesong, pejalan kaki, dan kendaraan lalu-lalang di Jl. Poros (dengan tombol toggle `Keramaian`).
- **Kontrol Kamera Lengkap & Responsif:** Putar/geser/zoom mouse, D-Pad on-screen, preset kamera, putar otomatis 360° per bangunan (arah Kiri/Kanan), isolasi tag saat lokasi diklik, ukur jarak (meter), dan siklus waktu Pagi–Senja–Malam.

## Menjalankan Secara Lokal
```bash
npm install
node server.js
# Buka http://127.0.0.1:4173
```
