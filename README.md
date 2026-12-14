# Studio Kilat — dashboard gratis, tanpa akun

Tiruan alur dashboard kreatorlab.id (`/gaya/` + beranda), dibikin pakai HTML + CSS + JS statis.
Tanpa framework, tanpa build step, tanpa login, tanpa bayar. Bisa jalan dari file lokal atau hosting gratis.
Bahasa antarmuka: Indonesia atau English, bisa diganti kapan saja.

Data gaya disamakan dengan galeri asli: 42 Motion Graphics, 29 Motion 3D, 36 Video Editor,
3 Mesin Sinema, 2 Blender, 1 Ketik. Total 113 gaya, semuanya terbuka.

## Isi folder

```
kreatorlab-clone/
├─ index.html          → redirect cepat ke dashboard
├─ dashboard.html      → shell dashboard (sidebar + semua halaman)
├─ assets/
│  ├─ dash.css         → semua style dashboard
│  └─ dash.js          → routing, filter, favorit, prompt, library, clip, karya
├─ data/
│  ├─ gaya.js          → kategori, 113 gaya, prompt master, tutorial, skill, changelog
│  ├─ fx.js            → spek teknis 113 gaya (lighting, bloom, atmosfer, shadow, blur, grade)
│  ├─ clips.js         → peta id gaya → file klip referensi
│  ├─ i18n.js          → string Indonesia + English
│  └─ library.js       → 239 prompt dari prompt-motion.com
├─ library/thumb/*.webp → poster library, disimpan lokal
└─ videos/
   ├─ *.mp4            → 113 klip referensi 10 detik (540x960, h264)
   └─ thumb/*.jpg      → 113 still poster, dipakai kartu galeri + poster video
```

## Jalanin lokal

```bash
python -m http.server 5173
```

Buka `http://localhost:5173`.

## Prompt: cara kerjanya

Prompt = **master** + **blok skill** + **blok look per gaya** + **blok spek teknis**.

- `master` (di `data/gaya.js`) berisi aturan global: durasi, 9:16, struktur hook/isi/penutup,
  batas kata, subtitle, audio, dan format keluaran (naskah per shot + prompt render + aset + musik + langkah render).
- **Blok skill** disuntik otomatis dari family gaya: nama skill, folder `.agents/skills/...`,
  daftar skill pendukung, dan brief teknis (engine, kontrak render, catatan runtime).
- `look` per gaya berisi arahan visual: palette, kamera, gerak, SFX. Ini yang bikin ARSIP beda dari
  PENDAR walau master-nya sama.
- **Spek teknis** (`data/fx.js`) mengunci 6 sumbu per gaya: lighting (suhu K + arah), bloom
  (threshold/radius), atmosfer, shadow (opasitas/penumbra), blur (mm + f-stop), colorgrade
  (hex + saturasi + kontras + grain). Diambil dari analisis 113 still galeri resmi.
- **Gaya film Lemo** punya **Mode gaya** eksplisit di Racik: `Studio Kilat saja`,
  `Lemo saja`, atau `Campur`. Mode disimpan di browser, jadi pilihan terakhir kebuka lagi.
  - `Studio Kilat saja` — master penuh: skill, look, 6 spek teknis. Referensi: satu klip
    gerak dari galeri resmi Studio Kilat.
  - `Lemo saja` — prompt murni dari gaya film: tanpa skill Studio Kilat, tanpa angka
    lighting Studio Kilat, aturan shot dan penutupnya versi gaya film. Referensi: satu
    video demo film Lemo.
  - `Campur` — gaya Studio Kilat pegang struktur, gaya film jadi lapisan visual
    (`{lemoBlock}`) dengan urutan menang yang tegas. Referensi: dua-duanya tampil
    berdampingan, klip Studio Kilat di kiri, video film Lemo di kanan.
- Modal "Pakai gaya ini" menggabungkan keempatnya, lalu topik + durasi disuntik.

### Bahasa kamera

Panel lipat **Bahasa kamera** di Racik menyuntik blok `{kameraBlock}` di semua mode
(Studio, Lemo, Campur). Isinya dipilih dari `data/kamera.js`:

| Pilihan | Jumlah | Isi |
|---|---|---|
| Angle kamera | 24 | Eye Level, High/Low Angle, Bird's/Worm's Eye, Dutch, OTS, POV, ECU, Cowboy, Flat Lay, Through the Frame, Reflection Shot, dst. |
| Gerak kamera | 12 | Pan, Tilt, Dolly In/Out, Truck, Pedestal, Crane, Orbit, Whip Pan, Rack Focus, Dolly Zoom, Drone Reveal |
| Gaya sutradara | 10 | Wes Anderson, Kubrick, Tarantino, Wong Kar-wai, Nolan, Villeneuve, Michael Bay, Edgar Wright, Zack Snyder, Tim Burton |
| Animasi teks | 20 | Typewriter, Fade-Up, Blur-In, Tracking Expand, Word Stagger, Mask-Reveal, Counter-Up, Scramble, RGB Glitch, Liquid Fill, 3D Extrude, Letter Flip, dst. |

Tiap angle bawa tinggi kamera dalam meter, tiap gerak bawa satu kalimat teknis bahasa Inggris,
tiap sutradara bawa rasio layar dan look-nya. Blok ini menyatakan **menang atas aturan shot
bawaan gaya** kalau bentrok, jadi satu angle dan satu gerak per shot.

Centang **Mode realistis 3D** untuk menambah lima aturan yang bikin render 3D berhenti terlihat
seperti game HP jadul: noise + kotoran + variasi roughness di tiap material, path tracing dengan
satu matahari dan langit yang memantul, kamera 1,6 m sejajar mata dengan lensa 22 mm, tiga variasi
tekstur per permukaan, dan bayangan berwarna plus ambient occlusion tipis.

Pilihan disimpan di `sk_racik_cam` dan dipulihkan saat halaman dibuka lagi.

Placeholder: `{topik}`, `{durasi}`, `{bahasa}`, `{gaya}`, `{deskripsi}`, `{look}`, `{lemoBlock}`,
`{kameraBlock}`, `{skillBlock}`, `{light}`, `{bloom}`, `{atmos}`, `{shadow}`, `{blur}`, `{grade}`.
`{lemoBlock}` dan `{kameraBlock}` diisi string kosong saat tidak ada yang dipilih.

## Racik pakai AI (BYO key)

Di halaman **Racik** ada panel "Rapikan pakai AI". Alurnya: prompt disusun lokal → dikirim ke
layanan pilihan lu → balikannya ditulis ke kotak Hasil, siap disalin.

| Layanan | Endpoint | Model contoh | Biaya |
|---|---|---|---|
| Gratis tanpa key | `text.pollinations.ai/openai` | `openai`, `mistral`, `qwen-coder` | gratis, kuota bareng per IP |
| Gemini | `generativelanguage.googleapis.com/v1beta` | `gemini-2.5-flash`, `-flash-lite`, `gemini-2.0-flash` | free tier harian |
| OpenRouter | `openrouter.ai/api/v1` | `deepseek/deepseek-chat-v3.1:free`, `qwen/qwen3-235b-a22b:free`, `llama-3.3-70b-instruct:free` | model `:free` |
| Custom | `<base>/chat/completions` | apa saja yang OpenAI-compatible | ikut provider |

Cara kerjanya:

- Provider default buat pengunjung baru: **gratis tanpa key**. Orang bisa coba Racik AI tanpa daftar apa pun.
- Request dikirim **langsung dari browser** ke provider. Nggak ada backend, nggak ada proxy,
  nggak ada key yang lewat server kita.
- Key + model + base URL disimpan di `localStorage` browser itu saja (`sk_ai_*`). Logout nggak
  menghapus key; hapus manual lewat DevTools kalau mau bersih.
- Prompt yang dikirim = isi kotak Hasil. Ada instruksi sistem: pertahankan semua detail teknis,
  folder skill, angka; balas hanya prompt final.
- Tanpa AI sekalipun, tombol **Buat prompt** tetap jalan penuh — AI cuma lapisan opsional.

Catatan provider:

- **Gratis (Pollinations)** — nggak perlu key, tapi kuota dihitung per IP dan bisa antre di jam
  ramai. Kalau balasannya 429/lambat, ganti model (`openai` → `mistral`) atau pasang key sendiri.
- **Gemini** — key gratis dari `aistudio.google.com/apikey`. CORS terbuka, aman dipanggil dari
  halaman statis. Kuota free tier dihitung per key; kalau 429, tunggu atau ganti model.
- **OpenRouter** — key dari `openrouter.ai/keys`. Pilih model berakhiran `:free` biar nggak
  kena saldo. Butuh header `HTTP-Referer` + `X-Title`, sudah dikirim otomatis.
- **Custom** — wajib OpenAI-compatible dan **mengizinkan CORS dari origin situs**. Kalau
  `Failed to fetch`, biasanya CORS atau base URL salah (contoh benar: `https://api.openai.com/v1`,
  tanpa `/chat/completions` di belakang).

## Skill yang dipetakan

**5 paket**, 72 folder skill di `.agents/skills/`, 113/113 gaya tercover.
UI Skill sekarang menampilkan 5 kartu paket; 12 family lama ada di dalam `<details>` "Rincian".

| paket | Family | Folder tambahan | Gaya |
|---|---|---|---|
| Motion Graphics | `motion`, `explainer`, `pixelcore` | minimalistic-graphics, graph, map-route, breakdown, stick-figure, captions | 49 |
| Motion 3D | `threejs`, `kacaurus`, `cartoon-3d-short` | zach-d-films, shorts-cartoon-3d, minecraft-story, minecraft-shorts | 28 |
| Video Editor | `editor` | captions | 31 |
| Mesin Sinema | `sinema` | — | 3 |
| Bonus + workflow | `blender`, `ketik`, `superpowers`, `discovery` | 12 skill prinsip animasi (`*-mastery`) | 2 |

Racik juga pakai 5 paket: pilih paket → dropdown gaya otomatis terfilter ke gaya paket itu.

### Family asli (12)

| family | Folder skill | Menutup |
|---|---|---|
| `kacaurus` | `animasi-figur-balok-3d` | VOXELVERSE, KOTAK, HUSH (3) |
| `pixelcore` | `pixelcore` | TERMINAL, PIKSEL, MABAR, CHAT, MISI, INTERFACE, SYSTEM, PIXELSTORY (8) |
| `cartoon-3d-short` | `cartoon-3d-short` | FLATLIFE, PENDAR, LIDI ×2, BABAD, CINÉSTORY 3D, STORYBOOK (7) |
| `motion` | `hyperframes`, `figma`, `motion-art-direction`, `video-motion-graphics`, `after-effects`, `animation-principles`, `color-motion`, `shot-composition`, `logo-animation`, `motion-background`, `motion-effects`, `remotion-video` (12) | 21 gaya tipografi/grafis/horor/dokumenter |
| `explainer` | `explainer-video`, `diagram-animation`, `whiteboard-animation`, `isometric-animation`, `vox-explainer`, `animated-chart` (6) | 20 gaya explainer, cutaway, iso, data |
| `threejs` | `threejs-animation` | 18 gaya dunia 3D prosedural |
| `editor` | `video-editing`, `short-editing`, `beat-sync-editing`, `beat-sync-video-editing` (4) | 31 gaya footage + caption |
| `sinema` | `title-sequence-3d` + 6 `blender-*` (7) | 3 Mesin Sinema |
| `blender` | `blender-modeling`, `-materials`, `-lighting`, `-cameras`, `-animation`, `-rendering` (6) | KALEM |
| `ketik` | `remotion-video`, `beat-sync-video-editing`, `beat-sync-editing` (3, shared) | KETIK |
| `superpowers` | 15 skill workflow | meta, semua gaya |
| `discovery` | `find-skills` | meta |

Sumber & perintah pasang:

```bash
npx skills add heygen-com/hyperframes --agent opencode -y --copy
npx skills add iart-ai/motion-design-skills --skill ... --agent opencode -y --copy
npx skills add iart-ai/explainer-video-skills --skill ... --agent opencode -y --copy
npx skills add iart-ai/webgl-animation-skills@threejs-animation --agent opencode -y --copy
npx skills add affaan-m/ecc@video-editing --agent opencode -y --copy
npx skills add melvynx/video-agent-skills@short-editing --agent opencode -y --copy
npx skills add ecliptic-ai/skills@beat-sync-video-editing --agent opencode -y --copy
npx skills add charlie947/motion-graphics-skills --skill ... --agent opencode -y --copy
npx skills add roble3/cc-blender-skill --skill ... --agent opencode -y --copy
npx skills add dylantarre/animation-principles@video-motion-graphics --agent opencode -y --copy
```

Sumber tambahan (22 skill baru):

```bash
# 4 skill short video + engine Minecraft
gh repo: fahniazz/claude-shorts-skills
#   captions, cartoon-3d-short, minecraft-shorts, minecraft-story

# skill pembuat skill (SKILL.md, scripts/, eval, benchmark)
gh repo: anthropics/skills
#   skill-creator

# 6 skill animasi pendek
gh repo: artemnovitckii/claude-animation-skills
#   breakdown, graph, map-route, minimalistic-graphics, stick-figure, zach-d-films

# 12 prinsip animasi dari 144 (folder 11-by-principle-focus)
gh repo: dylantarre/animation-principles
#   anticipation, staging, timing, slow-in-out, arc, squash-stretch,
#   follow-through-overlapping, secondary-action, exaggeration,
#   solid-drawing, straight-ahead-pose, appeal
```

Catatan: `git clone` diblok di mesin ini (502), jadi file diambil lewat jsDelivr
(`cdn.jsdelivr.net/gh/<repo>@latest/...`, listing dari `data.jsdelivr.com`).

Mesin render per family:

- **HyperFrames** — HTML/CSS/JS → frame → MP4. Ini tulang punggung Motion Design Kit.
- **Pixelcore** — WebGL2 sendiri, tanpa dependency. Piksel/game/HUD.
- **Remotion** — React composition → MP4; dipakai Ketik, Cartoon 3D Short, short-editing.
- **Three.js** — scene 3D prosedural, kamera orbit/dolly, GLTF.
- **Blender** — model/material/light/camera/animation/render Cycles-EEVEE.
  Status: skill terpasang, binary Blender belum ada (di-skip dulu).
- **ffmpeg + whisper.cpp** — editor footage, subtitle per kata, beat-sync.
- **Playwright** — screenshot/render frame dari halaman HTML (Kacaurus, HyperFrames, Pixelcore).

Superpowers bukan gaya video — dipakai sebelum render: brainstorming, rencana, TDD, debug,
review, verifikasi.

## Analisis visual 113 gaya

Hasil bedah 113 still galeri: luminance, saturasi, hue dominan, kontras, grain, plus baca manual
tiap frame. Enam pola yang muncul:

**1. Cahaya.** Tiga mode dominan. *Self-lit* — sumbernya objek itu sendiri, latar nyaris hitam
(TERMINAL 0.13, PENDAR 0.09, PIKTO 0.06, SPOTLIGHT 0.10). *Single practical* — satu lampu nyata
di frame, falloff kelihatan (ARSIP 3200K, HENING desk lamp, PELITA pelita 1900K). *Flat studio* —
tanpa arah, warna solid (GEOMETRIK, SKALA 0.90, BONGKAR 0.82, TIMEForge 0.85).

**2. Bloom.** Cuma dipakai kalau ada sumber cahaya di frame. Paling tebal di PENDAR (radius 30px,
threshold 0.2) dan TERMINAL (40px, 0.35). Nol di gaya print/flat: ARSIP, BLUEPRINT, SKETSA,
GEOMETRIK, BANTIN, PIKTO, PRESS, TINTA.

**3. Atmosfer.** Kabut dipakai di horor dan sinema (SENYAP, SUAR, PELITA, KRAKATAU). Gaya dokumen
dan UI bersih total (PETA, INTERFACE, SKALA, UBIN). Debu di cone cahaya jadi penanda "ruang nyata":
ARSIP, PAPAN, LIDI, HENING.

**4. Shadow.** Hard shadow = bahasa ilustrasi (MABAR, PANELVERSE, CREATOR POP offset 4px,
BONGKAR contact tipis). Soft shadow = bahasa 3D (LEMPUNG blur 30px, PRECISION 20%, CHARACTER FLOW).
Nol shadow di gaya tipografi dan UI flat (LANTANG, PIKTO, GULIR, GRAPHITE).

**5. Blur.** DoF dangkal hanya di gaya yang meniru lensa sungguhan: SENYAP f/1.4, RENUNG f/1.4,
SAYUP f/1.4 defocus 8px, CINÉSTORY f/1.8, EDITORIAL f/1.8. Gaya flat dan pixel wajib tajam
seluruh bidang (f/11, nearest-neighbor).

**6. Colorgrade.** Kontras rendah = horor dan melankoli (SENYAP 0.12, TEMARAM 0.13, TEDUH 0.14,
SPOTLIGHT 0.04). Kontras tinggi = dokumen dan editorial (KRAKATAU 0.99, GULIR 0.95, EDITORIAL 0.94,
BERKAS 0.91). Saturasi tinggi cuma di dua tempat: satir terang (CERDIK 0.85, CHRONICLE 0.92)
dan horror amber (PELITA 0.82). Grain 4–5% di semua yang meniru media lama (KASET, BIDIK, LAWAS,
KLIPING, TEMPEL), nol di UI modern.

Semua angka itu ada di `data/fx.js` dan tampil di modal tiap gaya.

## Tempat Clip

Halaman `#/studio` satu alur untuk dua sumber: link YouTube atau file sendiri.
Tempel link lalu tekan **Muat**, atau taruh file di kotak bawah. Momen yang ketemu
masuk ke satu daftar yang sama, dan rentang mulai/selesai bisa diisi manual.

**File sendiri** — semuanya di browser, tanpa upload, tanpa server.

1. Taruh video (MP4/MOV/MKV, maks 500 MB).
2. Audio didekode pakai Web Audio, dibagi window 0,5 detik, dihitung RMS.
   Skor tiap window = rata-rata RMS di sekitarnya; puncak diambil dengan jarak
   minimum supaya momen nggak numpuk.
3. Momen teratas muncul sebagai daftar, lengkap dengan persentase energi.
4. Klik momen → isi `mulai`/`selesai` otomatis, video lompat ke titik itu.
5. **Unduh klip** merekam rentang terpilih lewat `captureStream()` + `MediaRecorder`,
   hasilnya WebM (VP9/Opus kalau didukung). Perekaman realtime: klip 30 detik butuh
   30 detik, tab harus tetap kebuka.

Batas jujur: hasil rekam adalah encode ulang, bukan potongan lossless. Untuk master
kualitas penuh, pakai ffmpeg di lokal.

**Link YouTube** — analisis pakai Gemini, key dari halaman Racik.

1. Tempel link publik, tekan Muat. Preview muncul di iframe YouTube.
2. Isi fokus momen (opsional), pilih durasi + jumlah momen, pilih model + bahasa
   transkrip, tekan **Cari momen**.
3. Request dikirim ke model pilihan (default `gemini-2.5-flash`) dengan
   `fileData.fileUri` = link YouTube, `responseMimeType: application/json`. Pilihan:
   flash, flash-lite, 2.0 flash, 1.5 flash, 2.5 pro. Bahasa transkrip: otomatis,
   Indonesia, atau English — menentukan bahasa judul + alasan momen.
4. Balikannya daftar momen: judul, mulai–selesai, alasan. Klik momen, iframe lompat
   ke detik itu.
5. **Unduh klip** menyimpan file `.cmd` berisi perintah yt-dlp lengkap dengan rentang
   terpilih. Jalankan file itu di folder kerja, hasilnya MP4:

```bash
yt-dlp -f "bv*+ba/b" --download-sections "*00:12-00:42" "https://youtu.be/..."
```

YouTube nggak bisa diunduh langsung dari browser (CORS + stream terenkripsi),
jadi jalur unduhnya lewat skrip di komputer sendiri.

## Prompt Library

239 prompt nyata dari [prompt-motion.com](https://prompt-motion.com/), diambil per detail page.
Tiap kartu punya poster lokal; video preview tetap remote dan baru dimuat saat diklik.

- Cari berdasarkan judul, kreator, model, tag, atau isi prompt.
- Filter tag: Product UI, Kinetic type, Music, Particles, Shapes, Charts, Diagrams,
  Characters, Photos, Phone, Code.
- Buka kartu → video preview, prompt asli bernomor, tombol salin per prompt.
- **Customize** → isi subjek, aksi, setting, kamera, mood, durasi, rasio, bahasa output.
  Prompt dasar digabung dengan arahan baru, hasilnya bisa disalin atau disimpan ke Karya.

Data dan media milik kreatornya. Tiap entri menyimpan link sumber.

## Lemo Opuscar

99 gaya film dari [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)
(LemoLab × Claude Opus 5.5), diambil dari `styleboard/catalog.json` dan disimpan
lokal di `data/lemo.js`.

- 15 kategori: Edit & Documentary, Painting & Illustration, Sketch & Board,
  Traditional Crafts, Print & Printmaking, Graphic & Type, Line Diagrams, Cartoons,
  Games, Film & Tape, Screens & Interfaces, Light & Lines, 3D & Miniature,
  Instruments & Evidence, Data & Maps.
- Tiap kartu: nomor, kategori, nama gaya (EN + 中文), contoh film, durasi, ringkasan
  visual, dan tiga kata pakai.
- Tiap kartu punya poster dan tombol putar. Buka gaya → pemutar video demo film
  (1280×720, muted, loop, baru dimuat saat modal dibuka), strip empat still, lalu
  isi topik + durasi → prompt siap: struktur 4 bagian, aturan "semua gambar dari
  kode", acuan ke halaman gaya resmi.
- **Kirim ke Racik** mengisi topik, durasi, dan pilihan `Gaya Lemo`, lalu langsung
  memindahkan mode ke `Lemo saja` supaya prompt yang jadi murni dari gaya film itu.
- Gaya Lemo juga bisa dipilih langsung dari halaman Racik; ganti pilihan → prompt
  langsung disusun ulang. Di mode `Campur`, gaya film masuk sebagai lapisan visual;
  di mode `Lemo saja`, gaya film jadi gaya utama.
- Di halaman **Skill**, Lemo jadi paket keenam: unduh satu file markdown berisi peta
  15 kategori, prompt dasar, aturan render, dan 99 blok gaya lengkap dengan tautan
  video, poster, serta halaman resminya.
- Tiga gaya (Text Flash Cuts, Comic History Cartoon, Manga Panels) butuh alat
  pembuat gambar; ditandai di kartu.

Prompt gaya aslinya CC BY-NC 4.0. Situs ini hanya memakai nama, ringkasan, dan
tautan balik ke galeri resmi, bukan menyalin `STYLE.md` penuh.

Media tidak disalin: `data/lemo.js` menyimpan dua basis URL, lalu nama file
disusun per gaya di `dash.js`.

| Aset | URL |
|---|---|
| Video demo | `https://lemomo-ai.github.io/lemo-opuscar-films/<slug>.mp4` |
| Poster | `.../lemo-opuscar/media/films/<slug>/poster-1280.avif` |
| Still 0–3 | `.../lemo-opuscar/media/films/<slug>/still-<n>-640.webp` |
| Thumbnail kartu | `.../lemo-opuscar/media/thumb/<slug>-480.webp` |

Video baru dipasang ke `<video>` saat modal dibuka, jadi halaman Lemo tetap
ringan walau 99 film semuanya tersedia.

## Render MP4 di browser

Halaman `#/render` mengubah zip proyek jadi MP4 tanpa server. Kontrak proyek:

- `index.html` di akar zip, ditambah folder aset di sebelahnya.
- `window.renderAtTime(t)` menggambar frame detik ke-`t`; semua waktu dari `t`.
- Satu kanvas ukuran tetap; WebGL wajib `preserveDrawingBuffer`.
- Audio satu file di akar zip (opsional); durasi video ikut panjang audio.

Jalur render: zip dibaca JSZip, aset relatif diganti blob URL, proyek dipasang di iframe, tiap frame diambil lewat `createImageBitmap(canvas)`, lalu di-encode `VideoEncoder` H.264 dan dimux `mp4-muxer` (AAC kalau ada audio). Tombol **Unduh zip contoh** menghasilkan proyek minimal yang siap render.

Di Racik, centang **Render via web** menambahkan blok PAKET RENDER ke prompt (zip + `renderAtTime`). Kalau dimatikan, blok itu tidak ikut.

## Halaman

| Halaman | Isi |
|---|---|
| Beranda | pilihan bahasa saat pertama masuk, sapaan sesuai jam, progress, 3 langkah, gaya pilihan |
| Gaya | 113 gaya, filter, pencarian, favorit, modal prompt + spek teknis |
| Prompt Library | 239 prompt + preview + customize |
| Lemo Opuscar | 99 gaya film, 15 kategori, prompt + kirim ke Racik |
| Tutorial | 10 alur pakai, langkah bernomor, progres, link ke halaman aslinya |
| Tempat Clip | satu alur: link YouTube atau file sendiri, cari momen, potong, unduh |
| Racik | prompt master dari kategori + topik, klip referensi, rapikan pakai AI |
| Skill | 5 paket (12 family di dalamnya), 72 folder, unduh `.md` per paket |
| Render MP4 | zip proyek → MP4 di browser: WebCodecs + mp4-muxer, preset 9:16 / 16:9, log, batal, zip contoh |
| Update | changelog |
| Karya | karya sendiri: nama, judul, deskripsi, prompt, link, cover. CRUD di localStorage |
| Bantuan | FAQ + kontak |

## Deploy gratis

- **GitHub Pages** — push repo, Settings → Pages → branch `main` / root.
- **Netlify** — drag-and-drop foldernya ke app.netlify.com/drop.
- **Cloudflare Pages** — connect repo, build command kosong, output `/`.
- **Vercel** — import repo, framework "Other".

## Yang belum

- Blender belum terpasang (KALEM + Mesin Sinema ditunda)
- Tempat Clip mode YouTube butuh key Gemini; tanpa itu cuma bisa isi rentang manual
- Render MP4 otomatis dari UI belum ada; Tempat Clip merekam WebM realtime, bukan encode penuh
- Kacaurus butuh Playwright + Chromium; HyperFrames butuh Node + Chrome + ffmpeg
- Pipeline otomatis "pilih gaya → render MP4" belum ada; sekarang prompt + skill siap dipakai agent
