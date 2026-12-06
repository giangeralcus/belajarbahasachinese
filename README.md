# Belajar Bahasa Chinese (Mandarin Pemula + Freight China)

Catatan belajar Mandarin dari nol untuk penutur Bahasa Indonesia, lengkap dengan **web trainer interaktif** (Flashcard + Audio `zh-CN` + Tone Lab + Quiz Cepat) dan modul kosakata **Freight Forwarding & Supplier China**.

Live trainer: **https://giangeralcus.github.io/belajarbahasachinese/**

## Isi Repo

| Path | Isi |
|---|---|
| `index.html`, `app.js`, `styles.css`, `data/vocab.js` | Web trainer tanpa build step — 48 kartu, audio Mandarin normal & pelan (0.65×), simpan progres di `localStorage` |
| `notes/week-01-pinyin-tones.md` | Panduan Pinyin, 4 nada, jebakan bunyi (`q/x/zh/ch/sh/c/z`, `ü`), dan 3 aturan tone sandhi inti |
| `vocab/hsk1-essentials.md` | Sapaan survival, angka (`两`, `百/千/万`), waktu, dan ungkapan chat kerja (`收到`, `确认`, `稍等`) |
| `vocab/freight-china.md` | Istilah shipping Indonesia–China (FCL `整箱`, LCL `拼箱`, B/L `提单`, Packing List `装箱单`, Stuffing `装柜`, ETD/ETA) + kalimat WeChat ke pabrik/agent |
| `practice/daily-drills.md` | Pola latihan harian 20 menit + tabel log |
| `resources/README.md` | Daftar alat belajar gratis yang benar-benar kepakai |

## Jalankan Lokal

Buka langsung lewat server statis (ES module butuh HTTP, bukan `file://`):

```bash
python -m http.server 8000
# buka http://localhost:8000
```

Jalankan validasi dataset:

```bash
node --test tests/vocab.test.mjs
```

## License

MIT
