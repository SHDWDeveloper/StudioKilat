/* ============================================================
   Studio Kilat — data gaya (daftar asli kreatorlab.id/gaya)
   113 gaya: 42 Motion Graphics, 29 Motion 3D, 36 Video Editor,
   + 3 Mesin Sinema, 2 Blender, 1 Ketik.

   Prompt = MASTER (aturan global) + blok "look" per gaya.
   Ubah look per gaya di bawah. Ubah aturan global di `master`.
   ============================================================ */

window.STUDIO = (function () {
  const cats = [
    { id: 'mg', label: 'Motion Graphics', en: 'Motion Graphics', color: '#ff6b4a',
      desc: 'Video penjelasan 2D/2.5D: sains, duit, sejarah, horor, galau.',
      look: 'Grafis vektor 2D/2.5D, tipografi tebal, blok warna, transisi presisi. Kamera maya pelan (pan/zoom/parallax).' },
    { id: 'm3', label: 'Motion 3D', en: '3D Motion', color: '#8bc400',
      desc: 'Animasi 3D dan stylized: lidi, voxel, kertas, dunia miniatur.',
      look: 'Dunia 3D stylized, material sederhana, satu cahaya utama hangat, kedalaman sinematik. Kamera orbit/dolly pelan.' },
    { id: 've', label: 'Video Editor', en: 'Video Editing', color: '#6a4cf5',
      desc: 'Footage lu sendiri jadi video siap upload: podcast, vlog, konten.',
      look: 'Footage asli sebagai basis, overlay teks dan grafis, grading konsisten, subtitle per frasa.' },
    { id: 'sn', label: 'Mesin Sinema', en: 'Cinema Engine', color: '#171331',
      desc: 'Film 3D sinematik dari naskah lu, set utuh dan kamera film.',
      look: 'Film 3D sinematik: set utuh, kamera film, grading teal-orange, musik orkestra, subtitle per kata.' },
    { id: 'bl', label: 'Blender', en: 'Blender', color: '#3b82f6',
      desc: 'Skill bonus: film cerita 3D tokoh mainan.',
      look: 'Karakter mainan 3D, material kain dan plastik, depth of field, cahaya lembut.' },
    { id: 'kt', label: 'Ketik', en: 'Kinetic Type', color: '#ffb020',
      desc: 'Skill bonus: video lirik yang diketik jadi kode.',
      look: 'Editor 3D gelap, teks diketik huruf demi huruf, kursor, glow.' }
  ];

  /* ---------- MASTER PROMPT ---------- */
  const master = `Kamu sutradara animasi dan motion designer profesional. Bikin video {durasi} detik, format 9:16 (1080x1920), bahasa {bahasa}, gaya "{gaya}" - {deskripsi}.

SKILL WAJIB (baca dulu, jangan ngarang mesin lain):
{skillBlock}

ARAH VISUAL:
{look}
{lemoBlock}

SPESIFIKASI TEKNIS (pakai angka ini, jangan kira-kira):
- Lighting: {light}
- Bloom: {bloom}
- Atmosfer: {atmos}
- Shadow: {shadow}
- Blur / depth of field: {blur}
- Colorgrade: {grade}

{kameraBlock}

TOPIK:
{topik}

ATURAN WAJIB:
1. Hook 1 kalimat, maksimal 8 kata, di 2 detik pertama.
2. Struktur: hook, 3 poin isi, penutup 1 kalimat.
3. Satu ide per shot. Shot 2-4 detik. Tidak ada shot statis; kamera selalu bergerak pelan.
4. Teks layar maksimal 6 kata. Ejaan Indonesia baku. Jangan ada teks bertumpuk.
5. Palette dan cahaya konsisten. Satu sumber cahaya utama.
6. Audio: musik dan efek suara sinkron. Tanpa klip, tanpa suara pecah.
7. Subtitle per frasa (1-4 kata), putih outline gelap, 15% dari bawah.
8. Akhiri dengan kartu judul gelap dan 1 kalimat penutup.

KELUARAN (urut, tanpa basa-basi):
A. Naskah per shot: nomor | detik | visual | teks layar | suara/SFX | ekspresi.
B. Prompt render per shot (English, 40-60 kata): subject, action, setting, camera, lens, lighting, palette, style, negative prompt.
C. Daftar aset: model, tekstur, ikon, font.
D. Musik: BPM, mood, instrumen, referensi.
E. Langkah render: file yang dibuat, perintah/script dari skill, format output, durasi render.

PAKET RENDER (harus bisa di-zip dan langsung jadi MP4):
- Struktur: index.html di akar zip, plus folder aset di sebelahnya. Tanpa server, tanpa build step.
- index.html wajib punya window.renderAtTime(t): satu fungsi yang menggambar frame detik ke-t secara langsung, tanpa menunggu requestAnimationFrame dan tanpa animasi berjalan sendiri.
- Semua waktu dihitung dari t, bukan dari Date.now, performance.now, atau counter internal. Frame ke-n harus identik tiap kali diminta.
- Kanvas tunggal, ukuran tetap sesuai target, preserveDrawingBuffer aktif untuk WebGL.
- Audio satu file di akar zip. Durasi video mengikuti panjang audio.
- Tanpa dependensi CDN wajib; pustaka yang dipakai harus ikut di dalam zip.
- Total durasi tepat {durasi} detik, frame terakhir = detik {durasi}.`;

  /* ---------- helper biar data ringkas ---------- */
  const slug = (s) => s.toLowerCase()
    .replace(/é/g, 'e')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const S = (name, cat, desc, look, art, hp, skill, extra) => ({
    id: slug(name), name, cat, desc, look, art,
    hp: hp !== 0,
    skill: skill || 'mograph',
    ...(extra || {})
  });

  const styles = [

    /* ============ MOTION GRAPHICS (43) ============ */
    S('ARSIP', 'mg', 'Bongkar sejarah kayak detektif yang lagi buka berkas kasus.',
      'Meja kasus: foto hitam-putih, benang merah, cap RAHASIA, peta lipat. Kamera top-down menyusuri dokumen lalu zoom ke detail. SFX kertas, mesin tik.', 1, 1, 'explainer'),
    S('BLUEPRINT', 'mg', 'Bedah cara kerja mesin lewat gambar teknik yang menggambar sendiri.',
      'Gambar teknik biru, garis putih menggambar sendiri, dimensi, panah ukur, grid. Kamera ortografik, pan vertikal. SFX pena, penggaris.', 2, 1, 'explainer'),
    S('SKETSA', 'mg', 'Perasaan dan kebiasaan, dicoret hidup di buku catatan.',
      'Buku catatan, tinta hitam, coretan tangan, kertas krem. Kamera handheld halus, halaman dibalik. SFX pensil, kertas.', 3, 1, 'explainer'),
    S('GEOMETRIK', 'mg', 'Angka raksasa dan blok warna tegas, ala poster Swiss.',
      'Poster Swiss: blok warna primer, angka raksasa, grid ketat, sans-serif tebal. Animasi geser blok, zoom angka. SFX whoosh, klik tegas.', 9, 1, 'motion'),
    S('HIKAYAT', 'mg', 'Legenda Nusantara dimainkan di layar wayang yang menyala.',
      'Wayang kulit: layar kelir hangat, bayangan tokoh, ornamen batik, lampu minyak berkedip. Kamera lambat menyamping. SFX gamelan pelan.', 5, 1, 'motion'),
    S('TERMINAL', 'mg', 'Intip apa yang terjadi di layar sistem, di balik HP-mu.',
      'Layar terminal hijau-hitam, kode berjalan, kursor berkedip, jendela sistem, glitch halus. Kamera zoom ke layar. SFX keyboard, beep.', 1, 1, 'pixelcore'),
    S('CAIR', 'mg', 'Semua yang mengalir, mengisi, dan terkuras, jadi cairan yang hidup.',
      'Cairan 3D: tetesan, aliran, gelombang, kaca bening, warna segar. Kamera makro, slow motion. SFX tetes, tuang.', 2, 1, 'threejs'),
    S('FLATLIFE', 'mg', 'Satu tokoh lucu memerankan perilaku sehari-hari kita.',
      'Kartun flat 2D: tokoh satu warna, latar pastel, bentuk sederhana, gerak lucu. Kamera statis dengan pan kecil, cut cepat. SFX kartun, boing.', 8, 1, 'cartoon-3d-short'),
    S('KLIPING', 'mg', 'Kolase zine yang nyeleneh buat ngulik hoaks dan budaya internet.',
      'Kolase zine: potongan koran, teks gunting, selotip, halftone, sobekan. Kamera top-down, potongan menempel satu per satu. SFX gunting, selotip.', 3, 1, 'explainer'),
    S('LANTANG', 'mg', 'Kata-katanya jadi gambarnya. Tipografi yang menghentak.',
      'Tipografi besar memenuhi layar, kontras hitam-putih, aksen merah, kinetic type. Kamera zoom dan rotasi ringan mengikuti kata. SFX hentakan, bass.', 10, 1, 'motion'),
    S('PETA', 'mg', 'Kamera terbang di atas peta, menjawab "kenapa di sini?".',
      'Peta 2.5D: relief, garis pantai, label tempat, rute menyala. Kamera terbang miring. SFX angin, klik marker.', 7, 1, 'explainer'),
    S('KASET', 'mg', 'Rekaman VHS siaran TV 90-an, lengkap dengan PLAY dan REW.',
      'VHS 90-an: scanline, tracking error, warna pudar, timestamp, ikon PLAY/REW. Kamera handheld, zoom kasar. SFX tape, distorsi.', 5, 1, 'motion'),
    S('LEMPUNG', 'mg', 'Dunia plastisin buatan tangan, hangat kayak film clay.',
      'Plastisin: tekstur jari, warna tanah liat hangat, tokoh bulat, set miniatur. Kamera close-up, gerak stop-motion. SFX tekan, gesek.', 5, 1, 'threejs'),
    S('PIKSEL', 'mg', 'Kebiasaan dan progres hidup jadi quest game RPG 16-bit.',
      'Game RPG 16-bit: tile, sprite, dialog box, HP/EXP bar, font piksel. Kamera geser per layar. SFX 8-bit, koin, langkah.', 7, 1, 'pixelcore'),
    S('TITIK', 'mg', 'Ribuan titik, satu titik satu unit. Statistik jadi kerasa.',
      'Data viz titik: ribuan titik membentuk peta dan grafik, satu titik menyala. Kamera zoom out dari satu titik. SFX tetes digital, pad.', 2, 1, 'explainer'),
    S('MABAR', 'mg', 'Hidup sebagai game online, dengan avatar kotak dan UI game.',
      'Game online: avatar kotak, UI lobby, chat, ping, kursor. Kamera POV layar, zoom ke avatar. SFX klik, notif, voice chat.', 6, 1, 'pixelcore'),
    S('BABAD', 'mg', 'Sejarah beneran, diperankan tokoh chibi berkostum dengan kocak.',
      'Tokoh chibi berkostum daerah, latar diorama, warna hangat, narasi kocak. Kamera medium, cut komedi. SFX genderang, komedi.', 5, 1, 'cartoon-3d-short'),
    S('SEMESTA', 'mg', 'Langit dan antariksa, seindah buku sains bergambar yang hidup.',
      'Buku sains hidup: planet, nebula, garis orbit, biru-ungu. Kamera dolly melewati planet. SFX pad, gemuruh.', 2, 1, 'threejs'),
    S('TUBUH', 'mg', 'Sel, saraf, dan kuman lucu beraksi di dalam tubuhmu.',
      'Micro-world: sel, saraf, kuman kartun, dinding jaringan, merah-pink. Kamera jelajah seperti endoskop. SFX detak, bubble.', 8, 1, 'threejs'),
    S('CHAT', 'mg', 'Ceritanya terjadi di layar HP, pesan demi pesan.',
      'Layar HP: bubble chat, typing indicator, notifikasi, foto profil. Kamera close-up layar, scroll chat. SFX ketik, notif.', 4, 1, 'pixelcore'),
    S('ANGKA', 'mg', 'Matematika diperagakan: angka berat dan tokoh garis yang nekat.',
      'Angka raksasa 3D dan tokoh garis: hitung, tumpuk, pecah, warna tegas. Kamera orbit, angka jatuh. SFX hitung, thud.', 9, 1, 'explainer'),
    S('PAPAN', 'mg', 'Kelas yang hangat, kapur menulis sendiri, murid bertanya "kenapa?".',
      'Kelas: papan tulis, kapur menulis sendiri, bangku, cahaya jendela, debu. Kamera statis hangat, zoom ke tulisan. SFX kapur, kelas.', 3, 1, 'explainer'),
    S('MIDNIGHT', 'mg', 'Simulasi "kalau besok..." yang gelap, tegang, dan bikin mikir.',
      'Simulasi gelap: lampu jalan, hujan, refleksi, teks "kalau besok...". Kamera handheld tegang, slow push. SFX hujan, drone rendah.', 10, 1, 'motion'),
    S('MINIATUR', 'mg', 'Kota mini isometrik yang berubah karena satu "kalau besok...".',
      'Kota isometrik: gedung kecil, mobil, orang, satu perubahan besar. Kamera orbit 45 derajat, tilt-shift. SFX kota, horn.', 7, 1, 'explainer'),
    S('ORBIT', 'mg', 'Satu kamera meluncur dari sofa sampai orbit Bumi.',
      'Kamera menyambung: ruang tamu, atap, awan, orbit Bumi. Zoom-out kontinu, transisi mulus. SFX whoosh, angkasa.', 2, 1, 'threejs'),
    S('TAJUK', 'mg', 'Video esai ala majalah berita: klaim, grafik, dan sumbernya.',
      'Esai majalah: klaim besar, grafik batang, kutipan, sumber kecil, layout koran. Kamera pan halaman, highlight. SFX ketik, stab.', 4, 1, 'explainer'),
    S('CUAN', 'mg', 'Urusan uang dengan lelucon datar dan maskot kapibara.',
      'Uang: maskot kapibara, koin, grafik untung, lelucon datar, hijau-kuning. Kamera flat, cut cepat. SFX koin, kasir.', 7, 1, 'motion'),
    S('KONGLO', 'mg', 'Naik-turunnya kerajaan bisnis, dokumenter bercahaya senja.',
      'Dokumenter bisnis: gedung, grafik naik-turun, senja emas, wawancara siluet. Kamera drone pelan, arsip. SFX pad hangat, piano.', 5, 1, 'motion'),
    S('BATIN', 'mg', 'Psikologi digambar tinta, di satu kanvas yang terus berjalan.',
      'Tinta psikologi: satu kanvas, tinta menyebar membentuk metafora, hitam-putih plus satu warna. Kamera top-down kontinu. SFX pena, ambient.', 10, 1, 'motion'),
    S('SENYAP', 'mg', 'Horor kota yang dingin: siluet tanpa wajah dan kaca yang berbohong.',
      'Horor kota: gang basah, neon mati, siluet tanpa wajah, kaca memantul salah. Kamera handheld, sudut miring. SFX angin, langkah, drone.', 1, 1, 'motion'),
    S('PELITA', 'mg', 'Horor kampung dalam cahaya pelita, bayangan raksasa di dinding.',
      'Rumah kayu, lampu pelita, bayangan raksasa, kain, tanah. Kamera lambat, bayangan bergerak sendiri. SFX jangkrik, api, kayu.', 5, 1, 'motion'),
    S('MERINDING', 'mg', 'Horor remaja versi kartun: grup chat, HP, dan pesan yang tidak mungkin.',
      'Horor remaja kartun: grup chat, HP menyala, wajah pucat, kamar malam. Kamera POV HP, cut tegang. SFX notif, getar, napas.', 10, 1, 'motion'),
    S('PENDAR', 'mg', 'Tokoh lidi yang berpendar di malam gelap, hangat begitu lampu menyala.',
      'Lidi berpendar: tokoh stik, latar malam biru, garis cahaya hangat, glow. Kamera orbit pelan. SFX ambient, lampu nyala.', 10, 1, 'cartoon-3d-short'),
    S('TEDUH', 'mg', 'Renungan malam di ruang yang tenang, dengan satu lampu yang hangat.',
      'Ruang tenang, satu lampu hangat, hujan di jendela, kopi. Kamera statis lembut, rack focus. SFX hujan, jam.', 5, 1, 'motion'),
    S('HENING', 'mg', 'Dua pilihan dibandingkan di panggung hitam, satu warna merah untuk yang menyakitkan.',
      'Panggung hitam: dua pilihan bersebelahan, satu disorot merah, tipografi tegas. Kamera cut simetris. SFX hening, bass.', 10, 1, 'motion'),
    S('LIDI', 'mg', 'Kartun stik di senja kota, lalu sorot panggung untuk isi kepalanya.',
      'Kartun stik: senja kota, tokoh garis, sorot panggung ke isi kepala. Kamera medium, pan ke panggung. SFX gitar, ambient.', 5, 1, 'cartoon-3d-short'),
    S('TEMARAM', 'mg', 'Siluet bergaris emas dan kata-kata besar tentang beban yang dipikul.',
      'Siluet gelap bergaris emas, kata besar tentang beban. Kamera slow dolly. SFX pad gelap, strings.', 1, 1, 'motion'),
    S('PIKTO', 'mg', 'Satu gagasan per layar, digambar sebagai piktogram putih di atas hitam.',
      'Piktogram putih di hitam: satu ide per layar, ikon geometris, gerak presisi. Kamera statis, morph antar ikon. SFX klik, swoosh.', 1, 1, 'motion'),
    S('LAWAS', 'mg', 'Horor kampung tempo dulu dengan boneka kertas dan lampu teplok.',
      'Boneka kertas, lampu teplok, rumah panggung, sepia. Kamera handheld, grain. SFX angin, gamelan sumbang.', 5, 1, 'motion'),
    S('SUAR', 'mg', 'Horor jalan malam: hutan pinus, kabut, dan lampu yang mengikuti dari belakang.',
      'Hutan pinus, kabut, lampu belakang mengikuti. Kamera POV berjalan, goyang. SFX langkah, napas, drone.', 10, 1, 'motion'),
    S('LILIN', 'mg', 'Horor kampung dari tanah liat: tokoh anak, satu aturan, dan sumur di belakang rumah.',
      'Tanah liat: tokoh anak, rumah, sumur belakang, lilin. Stop-motion, kamera rendah. SFX lilin, tanah, bisikan.', 5, 1, 'motion'),
    S('JELAGA', 'mg', 'Horor peringatan darurat: semua HP berbunyi, semua lampu harus padam.',
      'Peringatan darurat: HP serentak berbunyi, lampu padam, ruang gelap, teks alarm. Kamera cepat, cut panic. SFX alarm, getar.', 1, 1, 'motion'),

    /* ============ MOTION 3D (28) ============ */
    S('VOXELVERSE', 'm3', 'Dunia miniatur 3D dari balok voxel, hidup seperti film.',
      'Dunia voxel: blok kecil warna cerah, karakter balok, diorama hidup. Kamera orbit makro, depth of field. SFX klik blok, ambient ceria.', 7, 1, 'kacaurus'),
    S('PIXELSTORY', 'mg', 'Kisah pixel art berlapis, nyala dari cahaya 2D yang dihitung.',
      'Pixel art berlapis dari mesin pixelcore: depth plane dengan parallax, tiap permukaan punya shape, form, dan material sendiri, cahaya 2D dihitung lalu dikunci ke palet bertingkat. Sprite digambar dari kode, tanpa sprite sheet, tanpa balok 3D. Kamera geser per lapisan, close-up di tokoh. SFX 8-bit lembut, piano.', 6, 1, 'pixelcore'),
    S('PAPERWORLD', 'm3', 'Diorama kertas buatan tangan yang bergerak seperti film pendek.',
      'Diorama kertas: lipatan, tekstur serat, bayangan lembut, miniatur. Kamera orbit pelan, makro. SFX kertas, gunting.', 3, 1, 'threejs'),
    S('CHARACTER FLOW', 'm3', 'Tokoh 3D ekspresif memerankan voice-over kamu.',
      'Tokoh 3D ekspresif: wajah jelas, gestur besar, latar netral, lip-sync. Kamera medium close-up. SFX voice, ambient.', 6, 1, 'threejs'),
    S('CINÉSTORY 3D', 'm3', 'Voice-over jadi film pendek 3D sinematik di lokasi khusus.',
      'Film pendek 3D: lokasi nyata (pasar, sawah, kota), grading sinematik, tokoh stylized. Kamera anamorphic. SFX score.', 5, 1, 'cartoon-3d-short'),
    S('PANELVERSE', 'm3', 'Komik pop retro yang hidup: panel membanting, halftone, efek suara.',
      'Komik pop retro: panel meledak, halftone, onomatope, warna CMYK. Kamera snap antar panel. SFX komik, impact.', 8, 1, 'motion'),
    S('STORYBOOK', 'm3', 'Dongeng jadi buku cerita kertas sungguhan yang dibalik halamannya.',
      'Buku cerita: halaman kertas dibalik, ilustrasi pop-up, meja kayu. Kamera top-down, page turn. SFX kertas, musik kotak.', 3, 1, 'cartoon-3d-short'),
    S('CHRONICLE', 'm3', 'Dokumenter sejarah 3D dengan tokoh siluet dan peta relief.',
      'Dokumenter sejarah: peta relief, siluet tokoh, debu, cahaya emas. Kamera drone lambat, tilt. SFX pad epik, drum.', 5, 1, 'threejs'),
    S('BEDAH', 'm3', 'Gimana dibikinnya dan kenapa begitu, dengan tanah yang dibelah.',
      'Bumi dibelah: lapisan tanah, objek tersembunyi, label. Kamera orbit cutaway. SFX geser batu, klik label.', 5, 1, 'explainer'),
    S('CERDIK', 'm3', 'Diketawain dulu, terbukti benar: trik cerdik dalam cerita singkat.',
      'Komedi trik: masalah lucu, solusi cerdik, tokoh ekspresif, warna cerah. Kamera cepat, cut punchline. SFX boing, tawa.', 9, 1, 'threejs'),
    S('PALUNG', 'm3', 'Misteri laut dalam, diceritakan lewat satu penyelaman panjang.',
      'Laut dalam: penyelaman kontinu, cahaya menyusut, bioluminesensi, tekanan. Kamera POV turun. SFX sonar, gelembung.', 2, 1, 'threejs'),
    S('SKALA', 'm3', 'Perbandingan ukuran 3D: seberapa besar, kalau ditumpuk setinggi apa.',
      'Perbandingan ukuran: objek ditumpuk, figur manusia pembanding, angka. Kamera zoom out bertahap. SFX whoosh, thud.', 2, 1, 'threejs'),
    S('ULIK', 'm3', 'Ngulik benda sehari-hari: dibelah, dilihat dalamnya, kenapa bisa begitu.',
      'Benda dibelah: bagian dalam, label, panah, potongan melintang. Kamera orbit, exploded view. SFX klik, mekanik.', 4, 1, 'explainer'),
    S('INFRASTRUKTUR', 'm3', 'Bangunan besar dijelaskan di tempatnya: tanahnya dipotong, lapisannya diberi nama.',
      'Bangunan dipotong: tanah, lapisan, label, orang kecil. Kamera orbit lebar. SFX konstruksi, ambient.', 4, 1, 'explainer'),
    S('RANCANG', 'm3', 'Sesuatu dirancang di depan mata: tiap masalah muncul, dijelaskan, lalu diperbaiki.',
      'Desain di depan mata: sketsa, model, uji, perbaikan, masalah muncul. Kamera meja, cut cepat. SFX pensil, klik.', 9, 1, 'explainer'),
    S('PUSAKA', 'm3', 'Satu tempat bersejarah dan satu kejadian yang menimpanya, dibangun utuh lalu dibaca seperti gambar kerja.',
      'Situs bersejarah 3D: candi atau rumah adat dibangun utuh, wireframe reveal. Kamera orbit. SFX gamelan, batu.', 5, 1, 'threejs'),
    S('LIDI', 'm3', 'Cerita pendek yang diperankan orang lidi di dunia 3D, kameranya tidak pernah diam.',
      'Orang lidi di dunia 3D: kepala bulat, badan garis, kamera terus bergerak. Komedi. SFX langkah, ambient.', 5, 1, 'cartoon-3d-short'),
    S('RINTIS', 'm3', 'Usaha kecil dibangun di depan mata, lalu dihitung: modal, omzet, sampai balik modal.',
      'Usaha kecil: warung dibangun, modal, omzet, balik modal. Kamera isometrik, angka muncul. SFX kasir, ambient.', 7, 1, 'explainer'),
    S('TARKAM', 'm3', 'Parodi siaran bola: klub besar melawan sebelas benda yang tidak bisa main.',
      'Parodi bola: stadion, komentator, klub besar vs benda mati. Kamera siaran, replay. SFX komentar, peluit.', 7, 1, 'threejs'),
    S('NEGERI', 'm3', 'Serial harian bikin negara dari nol, follower jadi warga.',
      'Bikin negara: peta, bendera, warga, bangunan bertambah. Kamera isometrik, time-lapse. SFX konstruksi, anthem.', 7, 1, 'explainer'),
    S('TIPIKAL', 'm3', 'Komedi tipe-tipe orang yang bikin penonton nge-tag temannya.',
      'Komedi tipe orang: karakter berlabel, situasi relatable, cut cepat. Kamera medium, mockumentary. SFX komentar, tawa.', 8, 1, 'threejs'),
    S('NEKAT', 'm3', 'Tantangan bersambung: tiap dicoba, hewannya malah nambah.',
      'Tantangan bersambung: satu tokoh, hewan makin banyak, skala naik. Kamera lebar, zoom out. SFX hitung, hewan.', 9, 1, 'threejs'),
    S('BONGKAR', 'm3', 'Benda sehari-hari membongkar dirinya jadi part berlabel.',
      'Benda membongkar diri: part berlabel, panah, urutan lepas. Kamera orbit, exploded view. SFX klik, logam.', 4, 1, 'explainer'),
    S('WORLDFORGE', 'm3', 'Jelajahi dunia 3D utuh, dari kota kuno sampai koloni di Mars.',
      'Dunia 3D utuh: kota kuno, gurun, Mars, jelajah kontinu. Kamera drone, transisi lokasi. SFX angin, pad.', 6, 1, 'threejs'),
    S('TIMEFORGE', 'm3', 'Satu benda berevolusi dari zaman ke zaman, langsung di depan kamera.',
      'Evolusi benda: zaman batu, modern, futur, satu objek berubah. Kamera orbit, morph. SFX whoosh, sejarah.', 5, 1, 'threejs'),
    S('BUILDFORGE', 'm3', 'Bangunan dirakit tahap demi tahap dari tanah kosong sampai jadi.',
      'Rakit bangunan: tanah kosong, pondasi, rangka, jadi. Kamera isometrik, time-lapse. SFX konstruksi, klik.', 7, 1, 'explainer'),
    S('PRECISION', 'm3', 'Iklan produk 3D premium dengan close-up dan exploded view.',
      'Iklan produk: close-up material, exploded view, studio gelap, refleksi. Kamera makro, slider. SFX klik presisi, bass.', 1, 1, 'threejs'),
    S('INNERWORKS', 'm3', 'Bedah cara kerja benda: casing terbuka, mesin bergerak di dalamnya.',
      'Casing terbuka: mesin bergerak, gear, cairan, label. Kamera close-up, cutaway. SFX mekanik, hiss.', 1, 1, 'explainer'),
    S('KOTAK', 'm3', 'Cerita "Di kota ini..." dengan tokoh kotak ala game.',
      'Tokoh kotak ala game: kota cerah, blok, cerita "Di kota ini...". Kamera medium, orbit. SFX klik, ceria.', 9, 1, 'kacaurus'),

    /* ============ VIDEO EDITOR (36) ============ */
    S('MISI', 've', 'Kamu jadi hero game RPG 16-bit, tiap langkah naik level.',
      'RPG 16-bit: overlay HUD, XP bar, quest text, font piksel, footage digambar seperti game. Cut per langkah. SFX 8-bit.', 7, 1, 'pixelcore'),
    S('BERKAS', 've', 'Ceritamu jadi berkas kasus di meja bawah lampu.',
      'Berkas kasus: meja lampu, folder, cap, foto, narasi detektif, footage dalam bingkai foto. SFX kertas, ketik.', 1, 1, 'editor'),
    S('SURAU', 've', 'Nasihat yang hangat di serambi masjid saat senja.',
      'Serambi masjid senja: cahaya hangat, kaligrafi halus, subtitle tenang, ambient adzan jauh.', 5, 1, 'editor'),
    S('GULIR', 've', 'Feed hitam-putih, tiap kata diketik dengan kursor.',
      'Feed hitam-putih: kata diketik dengan kursor, layout vertikal, tipografi bersih, cut lambat.', 10, 1, 'editor'),
    S('BIDIK', 've', 'Kenanganmu diputar ulang dari kaset handycam 90-an.',
      'Handycam 90-an: timestamp, grain, zoom kasar, warna pudar, bingkai 4:3 di 9:16.', 5, 1, 'editor'),
    S('TEMPEL', 've', 'Rant-mu jadi zine guntingan yang ditempel tangan.',
      'Zine guntingan: kertas sobek, selotip, marker, teks ditempel tangan, gerak stop-motion.', 3, 1, 'editor'),
    S('LIPUTAN', 've', 'Ceritamu dipotong seperti dokumenter pendek.',
      'Dokumenter pendek: lower third, arsip, wawancara, warna desaturasi, cut tenang.', 4, 1, 'editor'),
    S('MANIS', 've', 'Motivasi lembut berwarna pastel, manis seperti permen.',
      'Pastel lembut: gradien pink, stiker lucu, subtitle bulat, musik lo-fi, cut pelan.', 8, 1, 'editor'),
    S('UBIN', 've', 'Ide-idemu tersusun rapi di papan bento.',
      'Bento grid: klip dalam kotak rapi, label kecil, gerak presisi, layout bersih.', 4, 1, 'editor'),
    S('GORES', 've', 'Satu garis kapur yang berubah bentuk mengikuti isi hatimu.',
      'Garis kapur: satu garis mengikuti emosi, latar gelap, teks kapur, cut lembut.', 1, 1, 'editor'),
    S('RENUNG', 've', 'Klip podcast jadi film pendek malam yang bikin merenung.',
      'Film malam: grading biru, slow cut, subtitle serif, ambient, close-up wajah.', 2, 1, 'editor'),
    S('TINTA', 've', 'Frasa kunci ditulis tinta merah, kalimat terkuat jadi halaman kutipan.',
      'Tinta merah: frasa kunci ditulis, halaman kutipan, kertas tua, gerak tangan.', 10, 1, 'editor'),
    S('PIJAR', 've', 'Obrolan malam dengan kata yang menyala seperti lampu neon.',
      'Neon malam: kata menyala, glow ungu-biru, refleksi basah, cut pelan.', 10, 1, 'editor'),
    S('KUPAS', 've', 'Highlight podcast dengan klaim tebal, label merah, dan kertas tua.',
      'Podcast highlight: klaim tebal, label merah, kertas tua, stabilo, cut cepat.', 4, 1, 'editor'),
    S('KENANG', 've', 'Cerita masa lalu dalam warna amber dan grain film.',
      'Amber dan grain: foto lama, vignette, transisi dissolve, musik piano.', 5, 1, 'editor'),
    S('SAYUP', 've', 'Lembut dan dreamy, kata muncul pelan dari blur.',
      'Dreamy: blur, soft focus, kata muncul pelan, warna pudar, ambient.', 8, 1, 'editor'),
    S('GRAPHITE', 've', 'Angka yang menghitung sendiri, bukti yang langsung kebaca.',
      'Angka menghitung sendiri: grafik pensil, grid, bukti cepat, teks tebal.', 4, 1, 'explainer'),
    S('INTERFACE', 've', 'Ceritamu jadi chat, notifikasi, dan pencarian di layar aplikasi.',
      'UI aplikasi: chat, notifikasi, search bar, kursor, layar bersih, zoom.', 4, 1, 'pixelcore'),
    S('MARKER', 've', 'Lugas dan gelap, kata pentingnya distabilo kuning.',
      'Gelap lugas: stabilo kuning, teks tebal, cut tegas, kontras tinggi.', 9, 1, 'editor'),
    S('PRESS', 've', 'Gambarmu ternyata foto di halaman koran. Hangat dan tenang.',
      'Koran: foto jadi halaman koran, headline, kertas hangat, gerak halaman.', 4, 1, 'editor'),
    S('TYPESET', 've', 'Editan tipografi: kata kecil, satu kata serif miring yang besar.',
      'Tipografi editorial: kata kecil rapi, satu kata serif italic besar, ruang kosong.', 4, 1, 'editor'),
    S('CLEAN', 've', 'Simpel dan elegan ala Reels edukasi, warna video tetap asli.',
      'Reels edukasi: subtitle bersih, warna asli, zoom halus, tanpa efek berlebih.', 4, 1, 'editor'),
    S('SPOTLIGHT', 've', 'Satu angka menyala lembut di halaman gelap. Fokus dan jelas.',
      'Halaman gelap: satu angka menyala, sorot lembut, fokus, teks minimal.', 10, 1, 'editor'),
    S('BOLD', 've', 'Tegas dan padat. Kata kunci kuning, kotak merah, halaman kuning.',
      'Kuning-merah: kata kunci kotak, halaman kuning, tempo padat, teks besar.', 9, 1, 'editor'),
    S('CALM', 've', 'Tenang dan hangat, untuk hal yang diucapkan pelan-pelan.',
      'Tenang hangat: beige, cut pelan, subtitle tipis, napas, ambient.', 8, 1, 'editor'),
    S('PODCAST', 've', 'Rasanya kayak klip dari podcast beneran.',
      'Klip podcast: dua kamera, subtitle, cut natural, waveform, lower third.', 4, 1, 'editor'),
    S('NOTED', 've', 'Simpel tapi informatif, kayak catatan di sekitar kepala.',
      'Catatan sekitar kepala: doodle, panah, sticky note, tipografi tangan.', 4, 1, 'editor'),
    S('POSTER', 've', 'Tiap momen penting jadi poster, kayak thumbnail yang hidup.',
      'Poster: freeze frame, judul besar, warna tebal, komposisi thumbnail.', 5, 1, 'editor'),
    S('LUMEN', 've', 'Sinematik dan bercahaya, judul gradient yang menyala.',
      'Sinematik bercahaya: judul gradient, flare, grading film, cut lambat.', 6, 1, 'editor'),
    S('DEPTH', 've', 'Teks raksasa di belakang badan, ala Reels buatan motion designer.',
      'Teks raksasa di belakang badan: parallax, blur, motion designer, cut presisi.', 6, 1, 'editor'),
    S('STORYTELLER', 've', 'Mood dan warna berubah ikut emosi tiap kalimatmu.',
      'Mood berubah ikut emosi: grading bergeser, musik naik turun, cut adaptif.', 8, 1, 'editor'),
    S('MOGRAPH MIX', 've', 'Wajahmu dan motion graphic bergantian, ala Reels motion designer.',
      'Wajah dan motion graphic bergantian: potongan 1-2 detik, grafis tebal, warna konsisten.', 6, 1, 'motion'),
    S('IMPACT', 've', 'Bikin orang berhenti scroll di detik pertama, lalu menjual poinnya.',
      'Hook 1 detik: teks besar, zoom punch, cut cepat, jual poin, CTA jelas.', 9, 1, 'editor'),
    S('SYSTEM', 've', 'Nuansa tech dan AI, kerjaanmu terasa seperti software yang jalan.',
      'Tech/AI: grid, terminal, HUD, biru-cyan, glitch halus, mono font.', 2, 1, 'pixelcore'),
    S('CREATOR POP', 've', 'Energi stiker: subtitle outline tebal dan stiker die-cut.',
      'Stiker: subtitle outline tebal, die-cut, warna cerah, bounce, SFX pop.', 8, 1, 'editor'),
    S('EDITORIAL', 've', 'Sinematik ala majalah: letterbox, grading film, judul serif.',
      'Majalah sinematik: letterbox, serif, grading film, slow cut, whitespace.', 1, 1, 'editor'),

    /* ============ MESIN SINEMA (3) ============ */
    S('KRAKATAU 1883', 'sn', 'Letusan Krakatau 1883.',
      'Film 3D sejarah: kapal layar, laut tenang lalu letusan, abu, gelombang. Grading teal-orange, kamera sinematik lebar, skala epik. Musik orkestra gelap.', 2, 1, 'sinema'),
    S('KERETA SALJU 1952', 'sn', 'Kereta terjebak salju.',
      'Kereta uap terjebak salju: gerbong, uap, malam biru, lampu kuning, penumpang. Kamera handheld intim, close-up wajah. Musik piano tegang.', 2, 1, 'sinema'),
    S('NATAL 1914', 'sn', 'Gencatan senjata Natal 1914.',
      'Parit Perang Dunia I: salju, tentara, lampu, gencatan senjata, tangan berjabat. Grading hangat dingin, kamera intim, pad choir.', 5, 1, 'sinema'),

    /* ============ BLENDER (2) ============ */
    S('KALEM', 'bl', 'Serial keluarga bersambung, tokoh mainan, gambar sinematik lembut.',
      'Serial keluarga mainan: rumah, tokoh mainan, cahaya lembut, close-up, depth of field, gerak halus. SFX rumah, ambient.', 5, 0, 'blender'),
    S('HUSH', 'bl', 'Di kota ini semua orang begitu, kecuali aku. Tokoh balok di kota cerah.',
      'Kota cerah, tokoh balok, semua seragam kecuali satu, warna pastel, kamera medium, ironi visual.', 9, 0, 'kacaurus'),

    /* ============ KETIK (1) ============ */
    S('KETIK', 'kt', 'Lirik atau kata-kata diketik jadi kode di editor 3D.',
      'Editor 3D gelap: kata diketik huruf demi huruf, kursor, glow, kamera orbit pelan, sinkron irama.', 10, 1, 'ketik')
  ];

  /* Dua gaya bisa punya nama sama (LIDI ada di MG dan M3). id harus unik. */
  {
    const used = new Set();
    styles.forEach((s) => {
      let id = s.id, n = 2;
      while (used.has(id)) id = `${s.id}-${n++}`;
      used.add(id);
      s.id = id;
    });
  }

  /* ---------- 5 paket besar (pengelompokan sederhana dari 12 family) ---------- */
  const packs = [
    {
      id: 'mg', name: 'Motion Graphics', cat: 'mg',
      desc: 'Video penjelasan 2D/2.5D: teks, chart, diagram, papan tulis, piksel, lirik. Semua yang tidak butuh kamera 3D.',
      families: ['motion', 'explainer', 'pixelcore'],
      extra: ['minimalistic-graphics', 'graph', 'map-route', 'breakdown', 'stick-figure', 'captions']
    },
    {
      id: 'm3', name: 'Motion 3D', cat: 'm3',
      desc: 'Animasi 3D dan stylized: voxel, kertas, dunia miniatur, figur balok, karakter kartun di dunia 3D.',
      families: ['threejs', 'kacaurus', 'cartoon-3d-short'],
      extra: ['zach-d-films', 'shorts-cartoon-3d', 'minecraft-story', 'minecraft-shorts']
    },
    {
      id: 've', name: 'Video Editor', cat: 've',
      desc: 'Footage lu sendiri jadi video siap upload: podcast, vlog, klip motivasi, tipografi gerak di atas rekaman.',
      families: ['editor'],
      extra: ['captions']
    },
    {
      id: 'sn', name: 'Mesin Sinema', cat: 'sn',
      desc: 'Film 3D sinematik dari naskah: title sequence Three.js, set Blender, render Cycles/EEVEE.',
      families: ['sinema'],
      extra: []
    },
    {
      id: 'bonus', name: 'Bonus + workflow', cat: 'kt',
      desc: 'Di luar empat paket utama: Blender karakter mainan, video lirik yang diketik, dan alur kerja agent.',
      families: ['blender', 'ketik', 'superpowers', 'discovery'],
      extra: ['skill-creator', 'anticipation-mastery', 'staging-mastery', 'timing-principle-mastery',
        'slow-in-out-mastery', 'arc-mastery', 'squash-stretch-mastery',
        'follow-through-overlapping', 'secondary-action-mastery', 'exaggeration-mastery',
        'solid-drawing-mastery', 'straight-ahead-pose-mastery', 'appeal-mastery'],
      note: '12 skill prinsip animasi + Blender. Blender belum terpasang di mesin ini, jadi render-nya masih naskah.'
    }
  ];

  /* Tutorial pakai situs ini. Tiap kartu = satu alur yang bisa diselesaikan
     sekali duduk. `steps` sengaja nyebut nama tombol dan field asli. */
  const tutorials = [
    {
      n: 1, id: 'masuk', tag: 'dasar', t: 'Masuk dan baca beranda', time: '2 menit',
      route: '#/beranda', routeLabel: 'Buka beranda',
      desc: 'Pilih bahasa, isi nama di Karya, lalu pahami tiga blok di beranda sebelum mulai bikin.',
      steps: [
        'Buka dashboard. Saat pertama masuk, pilih bahasa: Indonesia atau English. Bisa diganti kapan saja lewat tombol ID/EN di menu kiri atau topbar.',
        'Di beranda, lihat kartu sambutan: sapaan, persentase progres tutorial, dan dua tutorial berikutnya. Nama sapaan diambil dari nama yang kamu isi di halaman Karya.',
        'Gulir ke galeri mini. Tiap kotak punya klip 10 detik asli dari galeri resmi — arahkan kursor buat lihat gerakannya.',
        'Buka menu kiri buat lihat semua halaman: Beranda, Gaya, Prompt Library, Tutorial, Tempat Clip, Racik, Skill, Update, Karya, Bantuan.'
      ],
      tip: 'Nggak ada akun dan nggak ada server. Nama, karya, favorit, dan progres disimpan di browser ini. Kalau data situs dibersihkan, isinya ikut hilang.'
    },
    {
      n: 2, id: 'pilih-gaya', tag: 'dasar', t: 'Cari gaya yang cocok', time: '4 menit',
      route: '#/gaya', routeLabel: 'Buka galeri gaya',
      desc: '113 gaya, 6 kategori. Filter dulu, baru buka detail.',
      steps: [
        'Buka halaman Gaya. Ada kolom cari dan baris chip kategori di atas.',
        'Ketik kata kunci di kolom cari, misalnya "arsip", "neon", atau "kertas". Daftar menyempit saat itu juga.',
        'Klik chip kategori buat batasi jenis gaya: Motion Graphics, Motion 3D, Video Editor, Mesin Sinema, Blender, Ketik.',
        'Chip Semua menampilkan semua 113 gaya, termasuk tiga gaya Sinema. Nggak ada yang dikunci.',
        'Klik satu kartu buat buka modal detail.'
      ],
      tip: 'Kalau bingung mulai dari mana, urutkan dari yang paling familiar: arsip, blueprint, sketsa, geometrik, hikayat — lima itu yang dipakai di galeri mini beranda.'
    },
    {
      n: 3, id: 'baca-teknis', tag: 'dasar', t: 'Baca spesifikasi teknis di modal gaya', time: '5 menit',
      route: '#/gaya', routeLabel: 'Buka galeri gaya',
      desc: 'Tiap gaya punya angka nyata: cahaya, bloom, atmosfer, shadow, blur, grade.',
      steps: [
        'Di modal gaya, bagian atas ada klip referensi 10 detik. Tekan play buat lihat gerak kamera dan tempo.',
        'Di bawah klip ada enam baris teknis: light, bloom, atmosfer, shadow, blur, grade. Angkanya diukur dari still galeri resmi, bukan karangan.',
        'Baca angka itu sebagai patokan: bloom 0.35 artinya glow tipis, 0.8 artinya benar-benar menyala.',
        'Tombol Salin prompt di modal menyalin prompt gaya itu tanpa perlu ke halaman Racik.',
        'Tombol unduh di kartu gaya menyimpan paket skill keluarga gaya tersebut.'
      ],
      tip: 'Simpan satu gaya favorit per keluarga. Campur enam keluarga dalam satu video biasanya bikin hasilnya nggak konsisten.'
    },
    {
      n: 4, id: 'racik', tag: 'racik', t: 'Racik prompt dari paket', time: '3 menit',
      route: '#/racik', routeLabel: 'Buka Racik',
      desc: 'Pilih paket, pilih gaya, isi topik. Prompt panjang jadi sendiri.',
      steps: [
        'Buka Racik Prompt. Field pertama adalah Paket: Motion Graphics, Motion 3D, Video Editor, Mesin Sinema, atau Bonus + workflow.',
        'Pilih Paket. Daftar Gaya di bawahnya otomatis nyempit ke gaya milik paket itu — 48, 29, 31, 3, dan 2 gaya.',
        'Isi Topik dengan satu kalimat konkret, misalnya "kenapa termos tahan panas 12 jam". Hindari topik abstrak seperti "video keren".',
        'Atur Durasi (15/30/45/60 detik) dan Gaya bahasa (santai/formal/lucu).',
        'Tekan Buat prompt. Hasilnya muncul di kotak kanan, lengkap dengan blok skill, look gaya, dan enam axis teknis.',
        'Di bawah hasil ada klip referensi yang ikut berganti sesuai gaya. Bunyinya di-mute dan loop — cuma buat acuan gerak.'
      ],
      tip: 'Prompt yang jadi itu sudah menyebut folder skill, engine, dan langkah render. Jangan dipotong; tempel utuh ke AI.'
    },
    {
      n: 5, id: 'api-key', tag: 'ai', t: 'Pasang API key AI', time: '5 menit',
      route: '#/racik', routeLabel: 'Buka panel AI',
      desc: 'Empat pilihan layanan, dari yang tanpa key sampai endpoint sendiri.',
      steps: [
        'Buka Racik, lalu buka panel "Rapikan pakai AI".',
        'Pilihan Gratis tanpa key (Pollinations) langsung jalan — nggak perlu isi apa pun.',
        'Pilihan Gemini: ambil key gratis di Google AI Studio, tempel di field API key. Key disimpan di localStorage browser dengan nama sk_ai_key_gemini.',
        'Pilihan OpenRouter: pakai model berakhiran :free. Key disimpan sebagai sk_ai_key_openrouter.',
        'Pilihan Custom: isi Base URL yang kompatibel OpenAI (contoh https://host/v1), key, dan nama model. Base URL disimpan sebagai sk_ai_base.',
        'Key Gemini yang sama dipakai otomatis oleh Tempat Clip mode YouTube.'
      ],
      tip: 'Key cuma ada di browser ini dan dikirim langsung ke layanannya, bukan ke server kita. Kalau browser dipakai bersama, hapus key setelah selesai.'
    },
    {
      n: 6, id: 'rapikan-ai', tag: 'ai', t: 'Rapikan prompt pakai AI', time: '3 menit',
      route: '#/racik', routeLabel: 'Buka Racik',
      desc: 'Prompt racikan bisa dipertajam tanpa kehilangan angka teknisnya.',
      steps: [
        'Racik prompt dulu sampai kotak hasil terisi.',
        'Buka panel AI, pilih layanan, isi key kalau perlu.',
        'Tekan Jalankan ke AI. Prompt dikirim sebagai instruksi penyuntingan, bukan diganti total.',
        'Tunggu hasilnya masuk ke kotak yang sama. Versi gratis biasanya 8–15 detik; Gemini di bawah 5 detik.',
        'Baca ulang. Kalau angka teknis hilang atau gaya bahasa melenceng, tekan Jalankan sekali lagi atau balik ke prompt racikan dengan tombol Buat prompt.'
      ],
      tip: 'Kalau muncul 401 atau 400, itu dari layanannya: key salah, model nggak tersedia, atau kuota habis. Pesan errornya ditampilkan apa adanya, jadi gampang dicek.'
    },
    {
      n: 7, id: 'paket-skill', tag: 'skill', t: 'Unduh dan pasang paket skill', time: '4 menit',
      route: '#/skill', routeLabel: 'Buka Skill',
      desc: 'Lima paket, 72 folder skill. Unduh satu file markdown per paket.',
      steps: [
        'Buka halaman Skill. Lima kartu besar: Motion Graphics, Motion 3D, Video Editor, Mesin Sinema, Bonus + workflow.',
        'Tiap kartu menyebut jumlah gaya dan folder skill yang dipakai.',
        'Tekan tombol unduh di kartu. File tersimpan sebagai studio-kilat-paket-<id>.md, isinya daftar folder, ringkasan tiap skill, dan urutan pemasangan.',
        'Butuh daftar lengkap 12 keluarga? Buka bagian "Rincian" yang terlipat di bawah kartu paket.',
        'Pasang folder skill ke .agents/skills di project kamu, lalu sebut nama skill-nya di prompt.'
      ],
      tip: 'Satu paket cukup buat satu project. Mencampur paket Motion 3D dan Mesin Sinema dalam satu video biasanya bikin render saling tabrak.'
    },
    {
      n: 8, id: 'clip-file', tag: 'clip', t: 'Tempat Clip: file sendiri', time: '6 menit',
      route: '#/studio', routeLabel: 'Buka Tempat Clip',
      desc: 'Video diproses di browser. Nggak ada upload, nggak ada server.',
      steps: [
        'Buka Tempat Clip, tab File sendiri.',
        'Taruh video MP4/MOV/MKV ke kotak unggah, atau klik buat pilih file. Maksimal 500 MB.',
        'Audio langsung didekode pakai Web Audio, dipecah window 0,5 detik, lalu dihitung RMS-nya. Momen paling ramai muncul sebagai daftar.',
        'Klik satu momen. Field Mulai dan Selesai keisi otomatis, video lompat ke titik itu.',
        'Tekan Putar momen buat cek dulu. Kalau perlu, ubah manual di field Mulai/Selesai.',
        'Tekan Unduh klip. Perekaman jalan realtime: klip 30 detik butuh 30 detik, dan tab harus tetap kebuka.'
      ],
      tip: 'Hasilnya WebM (VP9/Opus kalau didukung). Nama file ikut timestamp, contoh arsip-00020-3s.webm. Untuk master lossless, potong pakai ffmpeg lokal.'
    },
    {
      n: 9, id: 'clip-yt', tag: 'clip', t: 'Tempat Clip: link YouTube', time: '5 menit',
      route: '#/studio', routeLabel: 'Buka Tempat Clip',
      desc: 'Gemini nonton videonya, balik jadi daftar momen siap potong.',
      steps: [
        'Pastikan key Gemini sudah tersimpan di halaman Racik. Tanpa key, tab ini cuma menampilkan pengingat, bukan error.',
        'Buka tab Link YouTube, tempel link publik.',
        'Isi Fokus momen kalau mau diarahkan, misalnya "bagian lucu" atau "penjelasan inti".',
        'Atur Durasi klip (15/30/60 detik) dan Jumlah momen (4/6/10).',
        'Tekan Cari momen. Gemini memakai gemini-2.5-flash dengan fileUri link tersebut; prosesnya 20–90 detik.',
        'Tiap baris hasil punya tombol Buka (YouTube di detik itu) dan Cmd (salin perintah potong).',
        'Tekan Salin timestamp buat Premiere/CapCut, atau Salin perintah unduh buat yt-dlp.'
      ],
      tip: 'Browser nggak bisa mengunduh YouTube langsung karena CORS dan stream terenkripsi. Perintah yt-dlp yang disalin sudah lengkap dengan rentang waktunya — jalankan di komputer sendiri.'
    },
    {
      n: 10, id: 'simpan-deploy', tag: 'lanjut', t: 'Simpan favorit dan pasang gratis', time: '5 menit',
      route: '#/karya', routeLabel: 'Buka Karya',
      desc: 'Tandai gaya yang kepakai, lalu naikkan situsnya ke hosting gratis.',
      steps: [
        'Di kartu gaya atau modal, tekan tombol simpan. Gaya masuk ke halaman Karya.',
        'Buka Karya buat lihat daftar simpanan. Klik satu kartu buat balik ke detailnya.',
        'Semua data (email, favorit, progres tutorial, key AI) ada di localStorage. Nggak ada backend, nggak ada biaya.',
        'Buat pasang gratis: taruh folder kreatorlab-clone di GitHub, aktifkan Pages, atau drag foldernya ke Netlify Drop / Cloudflare Pages.',
        'Karena semuanya statis, video 113 klip ikut terunggah. Ukuran totalnya sekitar 72 MB — aman untuk Pages.'
      ],
      tip: 'Kalau cuma mau coba lokal, jalankan python -m http.server 5180 di folder itu. Buka http://127.0.0.1:5180, jangan file:// — video dan modul butuh HTTP.'
    }
  ];

  /* Skill families.
     `installed` = file skill-nya sudah ada di .agents/skills.
     `group`: gaya (bikin video) atau meta (cara kerja). */
  /* Satu family = satu paket skill terpasang di .agents/skills.
     `deps` = folder skill yang dipakai family ini. */
  const skills = [
    { id: 'kacaurus', name: 'Kacaurus — figur balok 3D', cat: 'm3', status: 'installed', group: 'gaya',
      repo: 'kacaurus-claude-gratis.skill',
      deps: ['animasi-figur-balok-3d'],
      brief: "Baca SKILL.md, buka scene_template.html, animasi lewat window.__setTime(t), render MP4 pakai scripts/render.mjs (Playwright). Wajah Kuncup cuma untuk cerita keluarga; gaya lain pakai wajah netral.",
      desc: 'Three.js figur balok, kepala besar, tangan mitten, subtitle per frasa, render MP4.' },
    { id: 'pixelcore', name: 'Pixelcore — mesin piksel', cat: 'mg', status: 'installed', group: 'gaya',
      repo: 'xikhar/pixelcore',
      deps: ['pixelcore'],
      brief: "Pakai assets/engine/pixelcore.js (WebGL2, tanpa dependency). Semua prosedural: depth plane, surface, cahaya 2D dengan shadow/occlusion. Render: node scripts/record.mjs. Jangan pakai sprite sheet.",
      desc: 'Engine WebGL2 zero-dependency: pixel art, game 2D, parallax, cahaya 2D, HUD, loop.' },
    { id: 'cartoon-3d-short', name: 'Cartoon 3D Short', cat: 'm3', status: 'installed', group: 'gaya',
      repo: 'mromidev/claude-animated-shorts',
      deps: ['cartoon-3d-short'],
      brief: "three.js di dalam Remotion. Tokoh kartun 2D ber-outline, dunia 3D dicat, kamera meluncur, narasi + SFX + musik march. 55-70 detik. Render lewat Remotion CLI.",
      desc: 'Tokoh kartun 2D di dunia 3D dicat, three.js di dalam Remotion, ~60 detik, narasi + score.' },
    { id: 'motion', name: 'Motion Design Kit', cat: 'mg', status: 'installed', group: 'gaya',
      repo: 'heygen-com/hyperframes + iart-ai/motion-design-skills',
      deps: ['hyperframes', 'figma', 'motion-art-direction', 'video-motion-graphics', 'after-effects',
        'animation-principles', 'color-motion', 'shot-composition', 'logo-animation',
        'motion-background', 'motion-effects', 'remotion-video'],
      brief: "Patuhi kontrak HyperFrames: index.html, tiap elemen .clip punya data-start/data-duration, timeline di window.__timelines. Warna OKLCH, easing dari animation-principles, framing 9:16 safe area. Render: node .agents/skills/hyperframes/scripts/plugin-cli.mjs.",
      desc: 'HTML→video (HyperFrames), art direction, timing/easing, tipografi gerak, warna/grade, komposisi.' },
    { id: 'explainer', name: 'Explainer Kit', cat: 'mg', status: 'installed', group: 'gaya',
      repo: 'iart-ai/explainer-video-skills + charlie947/motion-graphics-skills',
      deps: ['explainer-video', 'diagram-animation', 'whiteboard-animation', 'isometric-animation',
        'vox-explainer', 'animated-chart'],
      brief: "Pilih satu mesin sesuai look: diagram SVG reveal, papan tulis stroke draw, isometrik CSS/Three OrthographicCamera, vox torn-paper + halftone, chart dengan angka persis. 30-60 detik.",
      desc: 'Diagram reveal, papan tulis, isometrik, vox dokumenter, chart beranimasi, alur explainer.' },
    { id: 'threejs', name: 'Scene 3D prosedural', cat: 'm3', status: 'installed', group: 'gaya',
      repo: 'iart-ai/webgl-animation-skills',
      deps: ['threejs-animation'],
      brief: "Satu file HTML + three.js. Scene, kamera orbit/dolly, GLTF AnimationMixer kalau ada model, InstancedMesh buat objek banyak, dispose geometry/material/texture. Deterministik: window.__setTime(t). Render frame via Playwright.",
      desc: 'Three.js: scene, GLTF, kamera orbit/dolly, instancing, post-processing, dispose aman.' },
    { id: 'editor', name: 'Editor footage', cat: 've', status: 'installed', group: 'gaya',
      repo: 'affaan-m/ecc + melvynx/video-agent-skills + iart-ai/motion-design-skills',
      deps: ['video-editing', 'short-editing', 'beat-sync-editing', 'beat-sync-video-editing'],
      brief: "video-editing + short-editing. Footage user jadi basis. Transkrip whisper.cpp dengan timing per kata, potong jeda, caption per kata, beat-sync kalau ada musik, loudness -14 LUFS. Render ffmpeg + Remotion.",
      desc: 'Potong jeda, subtitle per kata (whisper), beat-sync, montage, render ffmpeg + Remotion.' },
    { id: 'sinema', name: 'Mesin Sinema', cat: 'sn', status: 'installed', group: 'gaya',
      repo: 'charlie947/motion-graphics-skills + roble3/cc-blender-skill',
      deps: ['title-sequence-3d', 'blender-modeling', 'blender-materials', 'blender-lighting',
        'blender-cameras', 'blender-animation', 'blender-rendering'],
      note: 'Butuh Blender terpasang. Di mesin ini belum ada — di-skip dulu.',
      brief: "Shot pembuka Three.js (kamera menyusup set), shot utama sebagai scene Blender (.py) untuk render Cycles/EEVEE. Blender belum terpasang: tulis skrip + instruksi render, jangan klaim sudah render.",
      desc: 'Film 3D sinematik: title sequence Three.js, kamera film, set Blender, render Cycles/EEVEE.' },
    { id: 'blender', name: 'Blender — karakter mainan', cat: 'bl', status: 'installed', group: 'gaya',
      repo: 'roble3/cc-blender-skill',
      deps: ['blender-modeling', 'blender-materials', 'blender-lighting', 'blender-cameras',
        'blender-animation', 'blender-rendering'],
      note: 'Skill siap, tapi Blender belum terpasang. Di-skip dulu sampai nanti.',
      brief: "Tulis skrip Python Blender yang bisa dijalankan headless (blender -b -P). Blender belum terpasang di mesin ini: hasilkan skrip + perintah render, bukan video jadi.",
      desc: 'Model, material PBR, lighting, kamera DOF, animasi keyframe, render final.' },
    { id: 'ketik', name: 'Ketik — video lirik', cat: 'kt', status: 'installed', group: 'gaya',
      repo: 'iart-ai/motion-design-skills + ecliptic-ai/skills',
      deps: ['remotion-video', 'beat-sync-video-editing', 'beat-sync-editing'],
      brief: "Timeline frame-exact di Remotion. Teks diketik per huruf, sinkron BPM, kursor, glow, kamera orbit pelan. Render lewat @remotion/renderer.",
      desc: 'Teks diketik per huruf, sinkron BPM, timeline frame-exact di Remotion.' },
    { id: 'superpowers', name: 'Superpowers — workflow', cat: 'mt', status: 'installed', group: 'meta',
      repo: 'obra/superpowers',
      deps: ['brainstorming', 'writing-plans', 'executing-plans', 'test-driven-development',
        'systematic-debugging', 'requesting-code-review', 'receiving-code-review',
        'verification-before-completion', 'using-superpowers', 'writing-skills',
        'subagent-driven-development', 'dispatching-parallel-agents', 'using-git-worktrees',
        'finishing-a-development-branch', 'diagnosing-superpowers'],
      brief: "Alur kerja: pahami brief, tulis rencana, eksekusi, verifikasi. Bukan gaya video.",
      desc: '15 skill kerja: brainstorming, rencana, TDD, debug sistematis, review, verifikasi.' },
    { id: 'discovery', name: 'Find Skills - pencari skill', cat: 'mt', status: 'installed', group: 'meta',
      repo: 'vercel-labs/skills',
      deps: ['find-skills'],
      brief: "Cari skill baru di skills.sh, nilai install count dan repo, baru pasang.",
      desc: 'Cari, nilai, dan pasang skill baru dari registry skills.sh.' },
    { id: 'skill-creator', name: 'Skill Creator - bikin skill sendiri', cat: 'mt', status: 'installed', group: 'meta',
      repo: 'anthropics/skills',
      deps: ['skill-creator'],
      brief: "Bikin skill dari nol: SKILL.md (nama + description buat trigger), folder scripts/ dan references/, lalu validasi pakai scripts/quick_validate.py dan bungkus pakai scripts/package_skill.py. Ada juga alur eval: bikin test case, bandingkan with/without skill, baca benchmark.",
      desc: 'Bikin, revisi, dan uji skill baru. Termasuk eval + benchmark performa skill.' }
  ];

  const changelog = [
    { date: 'Des 2026', title: 'PIXELSTORY pindah ke mesin pixelcore', body: 'PIXELSTORY bukan lagi voxel 3D. Gaya itu sekarang pakai metode pixelcore: satu frame disusun dari lapisan depth plane yang punya parallax, tiap permukaan punya shape, form, dan material sendiri, lalu cahaya 2D dihitung dari sumber nyata dan dikunci ke palet bertingkat. Tidak ada sprite sheet, tidak ada balok 3D, semua digambar dari kode. Kartunya pindah ke paket Motion Graphics, skill-nya ganti ke family pixelcore dengan brief engine WebGL2, dan spek teknisnya ikut: key jendela 3400K plus satu lampu praktis 2600K, hard pixel shadow 1-2 px, gradasi lewat dither, snap palet 32 warna.' },
    { date: 'Des 2026', title: 'Bahasa kamera masuk Racik', body: 'Hasil analisa lima reel referensi: 24 angle kamera, 12 gerak kamera, 10 gaya sutradara, dan 20 animasi teks sekarang jadi panel Bahasa kamera di Racik. Pilih angle, gerak, sutradara, dan animasi teks, lalu blok kamera ikut ke semua mode — Studio, Lemo, dan Campur — dan menang atas aturan shot bawaan gaya kalau bentrok. Tiap angle bawa tinggi kamera dalam meter, tiap sutradara bawa rasio layar dan look-nya, tiap animasi teks bawa satu kalimat teknis. Ada juga centang Mode realistis 3D berisi lima aturan yang bikin render 3D berhenti terlihat palsu: noise dan kotoran di tiap material, path tracing dengan satu matahari dan langit yang memantul, kamera 1,6 m sejajar mata dengan lensa 22 mm, tiga variasi tekstur per permukaan, dan bayangan berwarna plus ambient occlusion tipis. Pilihan disimpan di browser.' },
    { date: 'Des 2026', title: 'Lemo masuk paket Skill + Racik dirapikan', body: 'Halaman Skill sekarang punya paket keenam: Lemo Opuscar. Sekali klik, satu file markdown berisi 99 gaya film, peta 15 kategori, prompt dasar, aturan render, dan blok arahan visual per gaya lengkap dengan tautan video, poster, dan halaman resmi. Racik juga dirapikan: ada Mode gaya dengan tiga pilihan — Studio Kilat saja, Lemo saja, atau Campur. Di mode Campur, gaya film masuk sebagai blok lapisan visual tepat setelah ARAH VISUAL dengan urutan menang yang tegas: struktur, durasi, dan format tetap ikut gaya Studio Kilat, palet dan tempo ikut gaya film. Di mode Lemo saja, prompt dibangun murni dari gaya film, tanpa skill dan angka lighting Studio Kilat. Panel Referensi gaya ikut mode: Studio Kilat menampilkan klip gerak 10 detik, Lemo menampilkan video demo film, dan Campur menampilkan dua-duanya berdampingan. Pilihan mode disimpan di browser, penanda gaya aktif selalu kelihatan, dan prompt langsung disusun ulang setiap pilihan diganti.' },
    { date: 'Des 2026', title: 'Lemo Opuscar: 99 gaya film', body: 'Halaman Lemo Opuscar berisi 99 gaya film dari lemomo-ai/lemo-opuscar dalam 15 kategori: edit dokumenter, lukis, sketsa, kerajinan, cetak, tipografi, diagram garis, kartun, game, film tape, layar, cahaya, 3D miniatur, instrumen, dan data peta. Tiap kartu membuka rincian gaya, contoh film, durasi, dan prompt siap pakai. Kartu punya poster dan pemutar video demo film 1280×720 yang baru dimuat saat dibuka, plus empat still sebagai acuan visual. Pilih topik, prompt jadi, lalu kirim ke Racik. Di Racik ada pilihan Gaya Lemo yang menambahkan arahan visual ke prompt utama.' },
    { date: 'Des 2026', title: 'Gratis, tanpa akun, dua bahasa', body: 'Login dihapus total. Dashboard langsung terbuka; saat pertama masuk muncul pilihan bahasa Indonesia atau English yang bisa diganti kapan saja. Semua label, tombol, dan form ikut bahasa pilihan. Karya sekarang milikmu sendiri: isi nama, judul, deskripsi, prompt, link video, dan cover, lalu simpan atau hapus. Nama yang diisi dipakai buat sapaan di beranda.' },
    { date: 'Des 2026', title: 'Prompt Library 239 entri', body: 'Halaman Prompt Library baru berisi 239 prompt dari prompt-motion.com: poster lokal, video preview remote, tag, kreator, model, dan prompt asli bernomor. Tiap prompt bisa disalin atau dibuka di Customize: isi subjek, aksi, setting, kamera, mood, durasi, rasio, dan bahasa output, lalu simpan hasilnya ke Karya.' },
    { date: 'Des 2026', title: 'Tempat Clip satu alur', body: 'Link YouTube dan file sendiri digabung dalam satu halaman: satu kolom sumber, satu daftar momen, satu pemutar. File sendiri dideteksi dari energi audio lalu direkam jadi WebM. Link YouTube dianalisis Gemini, preview iframe lompat ke momen, dan tombol Unduh klip menyimpan skrip yt-dlp dengan rentang terpilih. Semua gaya sekarang terbuka, tanpa label khusus.' },
    { date: 'Des 2026', title: 'Kelas jadi Tutorial', body: 'Halaman Kelas diganti jadi 10 tutorial pakai situs ini: buka dashboard, cari gaya, baca spesifikasi teknis, racik prompt, pasang key AI, rapikan prompt, unduh paket skill, Tempat Clip, dan pasang gratis. Tiap kartu berisi langkah bernomor, catatan batasan, link ke halaman aslinya, dan tombol tandai selesai. Progres di beranda ikut menghitung 10 tutorial.' },
    { date: 'Des 2026', title: 'Studio jadi Tempat Clip', body: 'Dua mode: file sendiri dideteksi momennya dari energi audio lalu dipotong dan diunduh langsung di browser; link YouTube dianalisis Gemini untuk cari momen, lengkap dengan salin timestamp dan perintah yt-dlp. Klip referensi gaya tetap ada di modal Gaya.' },
    { date: 'Des 2026', title: 'Skill Creator terpasang', body: 'Skill baru: skill-creator dari anthropics/skills. Bikin SKILL.md dari nol, susun scripts/ dan references/, validasi pakai quick_validate.py, bungkus pakai package_skill.py, plus alur eval dan benchmark. Masuk paket Bonus + workflow. Total sekarang 72 folder, dan 72/72 folder terpetakan ke 5 paket.' },
    { date: 'Des 2026', title: 'Klip referensi di Racik', body: 'Di halaman Racik, begitu gaya dipilih, klip 10 detiknya langsung muncul di bawah kotak hasil. Ganti paket atau gaya, videonya ikut ganti; keluar halaman, video berhenti.' },
    { date: 'Des 2026', title: 'Racik bisa pakai AI sendiri', body: 'Panel "Rapikan pakai AI" di halaman Racik: mode gratis tanpa key, Gemini, OpenRouter, atau endpoint OpenAI-compatible. Key disimpan di browser, request dikirim langsung dari halaman, tanpa backend. Tanpa AI, prompt manual tetap jalan.' },
    { date: 'Des 2026', title: '5 paket skill', body: 'Skill sekarang diringkas jadi 5 paket: Motion Graphics, Motion 3D, Video Editor, Mesin Sinema, Bonus + workflow. Tiap paket punya daftar folder sendiri, contoh prompt, dan tombol unduh .md. Rincian 12 family tetap ada di dalam paket. Racik juga ikut 5 paket: pilih paket, gaya langsung terfilter.' },
    { date: 'Des 2026', title: '22 skill baru', body: 'Tambah 22 skill dari 3 repo: captions, shorts-cartoon-3d, minecraft-shorts, minecraft-story, breakdown, graph, map-route, minimalistic-graphics, stick-figure, zach-d-films, plus 12 prinsip animasi (anticipation, staging, timing, slow-in-out, arc, squash-stretch, follow-through, secondary-action, exaggeration, solid-drawing, straight-ahead, appeal). Total 71 folder skill.' },
    { date: 'Des 2026', title: 'Klip referensi 113 gaya', body: 'Semua cuplikan 10 detik dari galeri resmi sekarang ada di folder videos/ dan diputar langsung di modal gaya. Kartu galeri juga pakai still asli, bukan gradasi placeholder.' },
    { date: 'Des 2026', title: 'Analisis teknis 113 gaya', body: 'Tiap gaya sekarang punya spek lighting (K + arah), bloom (threshold/radius), atmosfer, shadow (opasitas/penumbra), blur (mm + f-stop), dan colorgrade (hex + saturasi + kontras + grain). Diambil dari 113 still galeri resmi.' },
    { date: 'Des 2026', title: 'Prompt pakai skill', body: 'Tiap prompt sekarang bawa blok SKILL WAJIB: nama family, folder .agents/skills, daftar skill pendukung, engine, dan langkah render. Racik juga pilih family, bukan kategori.' },
    { date: 'Des 2026', title: 'Semua gaya tercover', body: '12 family skill, 49 folder di .agents/skills. Tiap 113 gaya sekarang nunjuk ke mesin yang beneran ada: HyperFrames, Remotion, Three.js, Pixelcore, Blender, ffmpeg, whisper.' },
    { date: 'Des 2026', title: '3 skill baru', body: 'Pixelcore (7 gaya piksel/game), Cartoon 3D Short (7 gaya kartun di dunia 3D), dan Superpowers (15 skill workflow) masuk ke halaman Skill.' },
    { date: 'Des 2026', title: 'Prompt 113 gaya', body: 'Semua gaya sekarang punya arahan visual sendiri. Prompt disusun dari master + blok look per gaya.' },
    { date: 'Des 2026', title: 'Daftar gaya asli', body: 'Nama dan deskripsi disamakan dengan galeri resmi: 42 Motion Graphics, 29 Motion 3D, 36 Video Editor, plus bonus.' },
    { date: 'Nov 2026', title: 'Studio Render', body: 'Render di browser, bisa dilanjutkan kalau terputus.' }
  ];

  return { cats, master, styles, tutorials, skills, packs, changelog };
})();
