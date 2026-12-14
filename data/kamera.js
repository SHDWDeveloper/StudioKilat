/* Bahasa kamera — kosakata angle, gerak, sutradara, dan animasi teks.
   Disusun dari analisa lima reel referensi (24 angle, 12 gerak kamera,
   10 gaya sutradara, 20 animasi teks, 3 perbaikan 3D realistis).
   Semua entri punya `en` supaya bisa dipakai prompt bahasa Inggris juga. */
(function () {
  'use strict';

  const angles = [
    { id: 'eye-level', n: 'Eye Level', idn: 'Sejajar mata', en: 'Eye level, lens at the subject\'s eyeline', h: 1.6, note: 'netral, penonton jadi saksi' },
    { id: 'high-angle', n: 'High Angle', idn: 'Dari atas', en: 'High angle looking down on the subject', h: 2.4, note: 'subjek terlihat kecil atau kalah' },
    { id: 'low-angle', n: 'Low Angle', idn: 'Dari bawah', en: 'Low angle looking up, subject dominant', h: 0.4, note: 'subjek berkuasa, megah' },
    { id: 'birds-eye', n: "Bird's Eye", idn: 'Mata burung', en: "Bird's eye view straight down", h: 8, note: 'pola, peta, kesunyian' },
    { id: 'worms-eye', n: "Worm's Eye", idn: 'Mata cacing', en: "Worm's eye view from ground level looking up", h: 0.15, note: 'langit jadi latar, dramatis' },
    { id: 'dutch', n: 'Dutch Angle', idn: 'Miring', en: 'Dutch angle, horizon tilted 15-20 degrees', h: 1.5, note: 'gelisah, tidak stabil' },
    { id: 'ots', n: 'Over the Shoulder', idn: 'Lewat bahu', en: 'Over the shoulder framing, foreground shoulder soft', h: 1.55, note: 'percakapan, jarak sosial' },
    { id: 'pov', n: 'POV', idn: 'Sudut tokoh', en: 'Point of view shot, camera as the character\'s eyes', h: 1.6, note: 'penonton masuk ke kepala tokoh' },
    { id: 'ecu', n: 'Extreme Close-Up', idn: 'Close-up ekstrem', en: 'Extreme close-up on eyes or hands, fills frame', h: 1.5, note: 'detail, ketegangan' },
    { id: 'cu', n: 'Close-Up', idn: 'Close-up', en: 'Close-up on face, shoulders cropped out', h: 1.5, note: 'emosi' },
    { id: 'medium', n: 'Medium Shot', idn: 'Medium', en: 'Medium shot, waist up', h: 1.5, note: 'aksi dan ekspresi seimbang' },
    { id: 'cowboy', n: 'Cowboy Shot', idn: 'Cowboy', en: 'Cowboy shot, mid-thigh up', h: 1.4, note: 'siap bergerak, koboi' },
    { id: 'full', n: 'Full Shot', idn: 'Full', en: 'Full shot, whole body head to toe', h: 1.4, note: 'bahasa tubuh utuh' },
    { id: 'wide', n: 'Wide Shot', idn: 'Wide', en: 'Wide shot, subject small in environment', h: 1.5, note: 'konteks tempat' },
    { id: 'extreme-wide', n: 'Extreme Wide', idn: 'Wide ekstrem', en: 'Extreme wide establishing shot, landscape scale', h: 3, note: 'skala, kesepian' },
    { id: 'two-shot', n: 'Two Shot', idn: 'Dua tokoh', en: 'Two shot, both subjects in frame', h: 1.5, note: 'relasi' },
    { id: 'profile', n: 'Profile Shot', idn: 'Profil', en: 'Profile shot, subject side on', h: 1.5, note: 'arah, tujuan' },
    { id: 'back-shot', n: 'Back Shot', idn: 'Punggung', en: 'Back shot, subject facing away', h: 1.5, note: 'misteri, undangan masuk' },
    { id: 'flat-lay', n: 'Top-Down Flat Lay', idn: 'Flat lay', en: 'Top-down flat lay, camera perpendicular to surface', h: 2.5, note: 'benda, resep, tabel' },
    { id: 'ground-level', n: 'Ground Level', idn: 'Level tanah', en: 'Ground level camera resting on the floor', h: 0.2, note: 'debu, kaki, hewan' },
    { id: 'hip-level', n: 'Hip Level', idn: 'Level pinggang', en: 'Hip level camera height', h: 1.0, note: 'santai, netral' },
    { id: 'knee-level', n: 'Knee Level', idn: 'Level lutut', en: 'Knee level camera height', h: 0.5, note: 'anak, hewan, mainan' },
    { id: 'through-frame', n: 'Through the Frame', idn: 'Lewat bingkai', en: 'Through the frame, shooting past a doorway or object in foreground', h: 1.5, note: 'mengintip, lapisan' },
    { id: 'reflection', n: 'Reflection Shot', idn: 'Pantulan', en: 'Reflection shot, subject seen in mirror, glass or water', h: 1.5, note: 'dua diri, rahasia' }
  ];

  const moves = [
    { id: 'pan', n: 'Pan', idn: 'Pan', en: 'Pan, camera pivots horizontally on a fixed point', note: 'memindai ruang' },
    { id: 'tilt', n: 'Tilt', idn: 'Tilt', en: 'Tilt, camera pivots vertically on a fixed point', note: 'dari bawah ke atas' },
    { id: 'dolly-in', n: 'Dolly In', idn: 'Dolly in', en: 'Dolly in, camera physically pushes toward subject', note: 'makin dekat, makin penting' },
    { id: 'dolly-out', n: 'Dolly Out', idn: 'Dolly out', en: 'Dolly out, camera physically retreats from subject', note: 'melepas, mengungkap' },
    { id: 'truck', n: 'Truck', idn: 'Truck', en: 'Truck, camera slides sideways parallel to subject', note: 'mengikuti jalan' },
    { id: 'pedestal', n: 'Pedestal', idn: 'Pedestal', en: 'Pedestal, camera rises or sinks vertically', note: 'naik pelan' },
    { id: 'crane', n: 'Crane', idn: 'Crane', en: 'Crane, camera sweeps up and over on an arc', note: 'pembuka megah' },
    { id: 'orbit', n: 'Orbit', idn: 'Orbit', en: 'Orbit, camera circles the subject at constant radius', note: 'tokoh dipamerkan' },
    { id: 'whip-pan', n: 'Whip Pan', idn: 'Whip pan', en: 'Whip pan, fast blurred horizontal snap to next subject', note: 'transisi cepat' },
    { id: 'rack-focus', n: 'Rack Focus', idn: 'Rack focus', en: 'Rack focus, focus shifts from foreground to background', note: 'pindah perhatian' },
    { id: 'dolly-zoom', n: 'Dolly Zoom', idn: 'Dolly zoom', en: 'Dolly zoom, camera moves while focal length counter-moves', note: 'dunia terasa berubah' },
    { id: 'drone-reveal', n: 'Drone Reveal', idn: 'Drone reveal', en: 'Drone reveal, camera lifts and pulls back to reveal scale', note: 'penutup luas' }
  ];

  const directors = [
    { id: 'wes-anderson', n: 'Wes Anderson', en: 'Wes Anderson: dead-centre symmetry, flat frontal framing, pastel palette, 1.85:1, deadpan staging, centred title cards in geometric sans.',
      look: 'pastel bersih, simetris, frontal datar', ar: '1.85:1' },
    { id: 'kubrick', n: 'Stanley Kubrick', en: 'Stanley Kubrick: one-point perspective, symmetrical corridors, 18-24mm wide lens, cold palette, slow symmetrical dolly, centred subject.',
      look: 'koridor satu titik hilang, dingin, simetris', ar: '1.85:1' },
    { id: 'tarantino', n: 'Quentin Tarantino', en: 'Quentin Tarantino: low angle trunk shots, 2.39:1, warm saturated colour, long static takes, snap zooms, retro title type.',
      look: 'hangat pekat, low angle, take panjang', ar: '2.39:1' },
    { id: 'wong-kar-wai', n: 'Wong Kar-wai', en: 'Wong Kar-wai: step-printed motion blur, saturated red and green, shallow depth of field, neon practicals, handheld intimacy, 1.66:1.',
      look: 'neon merah hijau, blur gerak, handheld', ar: '1.66:1' },
    { id: 'nolan', n: 'Christopher Nolan', en: 'Christopher Nolan: large-format scale, muted teal, practical light, handheld IMAX weight, cross-cut tension, low saturation.',
      look: 'teal pekat, skala besar, cahaya praktis', ar: '2.20:1' },
    { id: 'villeneuve', n: 'Denis Villeneuve', en: 'Denis Villeneuve: monumental negative space, heavy haze, monochrome palette, very slow push-in, 2.39:1, subject dwarfed by architecture.',
      look: 'kabut, ruang negatif, push sangat lambat', ar: '2.39:1' },
    { id: 'michael-bay', n: 'Michael Bay', en: 'Michael Bay: low angle hero framing, 360 orbit, lens flare, teal and orange grade, fast cuts, sun behind subject.',
      look: 'flare, orbit 360, teal-orange', ar: '2.39:1' },
    { id: 'edgar-wright', n: 'Edgar Wright', en: 'Edgar Wright: snap zoom, whip pan, match cut on gesture, cuts locked to music beat, saturated pop colour.',
      look: 'snap zoom, potong di beat, warna pop', ar: '2.39:1' },
    { id: 'zack-snyder', n: 'Zack Snyder', en: 'Zack Snyder: desaturated steel palette, high contrast, speed-ramped slow motion, shallow depth of field, hard backlight rim.',
      look: 'desaturasi, backlight keras, speed ramp', ar: '2.39:1' },
    { id: 'tim-burton', n: 'Tim Burton', en: 'Tim Burton: gothic distortion, spiral and wonky angles, monochrome with one accent colour, elongated shapes, stop-motion texture.',
      look: 'gotik, miring, satu warna aksen', ar: '1.85:1' }
  ];

  const texts = [
    { id: 'simple', n: 'Simple', en: 'static text, hard cut in', note: 'paling tenang' },
    { id: 'typewriter', n: 'Typewriter', en: 'typewriter reveal, one glyph at a time with a live caret', note: 'ketik' },
    { id: 'fade-up', n: 'Fade-Up', en: 'fade up from 24px below with opacity 0 to 1', note: 'standar' },
    { id: 'blur-in', n: 'Blur-In', en: 'blur in from 12px gaussian to sharp', note: 'muncul halus' },
    { id: 'tracking-expand', n: 'Tracking Expand', en: 'letter tracking expands from 0.5em to 0 with opacity in', note: 'mewah' },
    { id: 'word-stagger', n: 'Word Stagger', en: 'word by word stagger, 60ms offset per word', note: 'ritmis' },
    { id: 'mask-reveal', n: 'Mask-Reveal', en: 'mask reveal, text uncovered by a moving clip rectangle', note: 'bersih' },
    { id: 'highlight', n: 'Highlight', en: 'highlight sweep, marker block wipes behind key word', note: 'tekan kata kunci' },
    { id: 'counter-up', n: 'Counter-Up', en: 'counter up, number rolls from 0 to target with easing', note: 'angka' },
    { id: 'scramble-decode', n: 'Scramble / Decode', en: 'scramble decode, random glyphs resolve into final text', note: 'teknis' },
    { id: 'rgb-glitch', n: 'RGB Glitch', en: 'RGB glitch, red and cyan channels offset then snap back', note: 'rusak' },
    { id: 'sine-wave', n: 'Sine Wave', en: 'sine wave, baseline undulates across the word', note: 'cair' },
    { id: 'split-reveal', n: 'Split-Reveal', en: 'split reveal, word halves slide apart to form the line', note: 'tajam' },
    { id: 'liquid-fill', n: 'Liquid Fill', en: 'liquid fill, colour rises inside outlined glyphs', note: 'organik' },
    { id: 'decode-matrix', n: 'Decode Matrix', en: 'decode matrix, column-wise glyph rain settling into text', note: 'matrix' },
    { id: 'zoom-shake', n: 'Zoom Shake', en: 'zoom shake, quick scale punch with 2px camera shake', note: 'benturan' },
    { id: '3d-extrude', n: '3D Extrude', en: '3D extrude, glyphs gain depth and rotate into place', note: 'berat' },
    { id: 'blue-spin', n: 'Blur-Spin', en: 'blur spin, glyphs rotate 90 degrees with radial blur', note: 'cepat' },
    { id: 'outline-expand', n: 'Outline Expand', en: 'outline expand, stroke grows from hairline to bold then fills', note: 'grafis' },
    { id: 'letter-flip', n: 'Letter Flip', en: 'letter flip, each glyph flips on its X axis on a stagger', note: 'mekanis' }
  ];

  /* Tiga jebakan yang bikin render 3D terlihat palsu, plus angka perbaikannya. */
  const real = [
    'Material: tambahkan noise, kotoran, dan variasi roughness di setiap material. Jangan warna polos rata.',
    'Cahaya: render dengan path tracing. Satu matahari, langit asli, biarkan cahaya memantul ke dinding dan lantai.',
    'Kamera: tinggi 1.6 m sejajar mata, lensa 22 mm, melihat menyusuri jalan. Jangan kamera menyamping yang datar.',
    'Setiap permukaan punya tiga variasi: bersih, kusam, dan kotor. Tidak ada satu tekstur untuk semua bidang.',
    'Bayangan lembut dan berwarna, bukan hitam pekat. Ambient occlusion tipis di setiap pertemuan bidang.'
  ];

  function byId(list, id) { return list.find((x) => x.id === id) || null; }

  /* Blok prompt yang ikut ke semua mode: Studio, Lemo, dan Campur. */
  function block(sel) {
    const a = byId(angles, sel.angle);
    const m = byId(moves, sel.move);
    const d = byId(directors, sel.director);
    const t = byId(texts, sel.text);
    const lines = [];
    if (a) lines.push(`- Angle: ${a.n} — ${a.en}. Kamera di ketinggian ${String(a.h).replace('.', ',')} m. Rasa: ${a.note}.`);
    if (m) lines.push(`- Gerak: ${m.n} — ${m.en}. Rasa: ${m.note}.`);
    if (d) lines.push(`- Sutradara acuan: ${d.en} Rasio ${d.ar}. Look: ${d.look}.`);
    if (t) lines.push(`- Animasi teks masuk: ${t.n} — ${t.en}.`);
    if (sel.real) lines.push('- Mode realistis: ' + real.join(' '));
    if (!lines.length) return '';
    return [
      'BAHASA KAMERA (menang atas aturan shot di atas kalau bentrok):',
      ...lines,
      'Satu angle dan satu gerak per shot. Ganti angle hanya saat pindah shot. Jangan campur dua gerak dalam satu shot.'
    ].join('\n');
  }

  window.KAMERA = { angles, moves, directors, texts, real, block, byId };
})();
