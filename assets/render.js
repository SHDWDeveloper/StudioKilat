/* Render MP4 di browser — zip proyek HTML/kanvas jadi video, tanpa server.
   Kontrak proyek: index.html di akar zip, punya window.renderAtTime(t),
   satu kanvas, audio satu file. Encode pakai WebCodecs + mp4-muxer. */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const state = {
    zip: null,
    entry: null,
    files: new Map(),
    rootPath: '',
    frameURL: null,
    win: null,
    doc: null,
    canvas: null,
    hasScrub: false,
    audioBlob: null,
    audioName: '',
    audioBuffer: null,
    duration: 0,
    blocks: 0,
    active: null,
    cancel: false
  };

  const LOG_MAX = 400;

  function logLine(host, msg) {
    if (!host) return;
    const row = document.createElement('div');
    row.textContent = `${new Date().toLocaleTimeString('id-ID')}  ${msg}`;
    host.appendChild(row);
    while (host.children.length > LOG_MAX) host.removeChild(host.firstChild);
    host.scrollTop = host.scrollHeight;
  }

  function mimeOf(name) {
    const ext = name.split('.').pop().toLowerCase();
    return ({
      html: 'text/html', htm: 'text/html', js: 'text/javascript', mjs: 'text/javascript',
      css: 'text/css', json: 'application/json', svg: 'image/svg+xml',
      png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
      avif: 'image/avif', gif: 'image/gif', mp4: 'video/mp4', webm: 'video/webm',
      mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4',
      woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf'
    })[ext] || 'application/octet-stream';
  }

  function norm(p) {
    return String(p).replace(/\\/g, '/').replace(/^\.\//, '');
  }

  /* Ambil semua entri zip, tandai mana index.html-nya dan mana folder akar. */
  async function openZip(file, onLog) {
    if (!window.JSZip) throw new Error('JSZip belum termuat. Cek koneksi ke CDN.');
    const zip = await window.JSZip.loadAsync(file);
    const entries = Object.values(zip.files).filter((e) => !e.dir);
    const htmlEntry = entries.filter((e) => /(^|\/)index\.html?$/i.test(e.name))
      .sort((a, b) => a.name.split('/').length - b.name.split('/').length)[0];
    if (!htmlEntry) throw new Error('Zip harus berisi index.html.');

    const root = htmlEntry.name.includes('/') ? htmlEntry.name.slice(0, htmlEntry.name.lastIndexOf('/') + 1) : '';
    const files = new Map();
    let audio = null;
    for (const e of entries) {
      const rel = e.name.startsWith(root) ? e.name.slice(root.length) : e.name;
      if (rel === htmlEntry.name.slice(root.length)) continue;
      if (/\.(mp3|wav|ogg|m4a)$/i.test(rel) && !audio) audio = { entry: e, rel };
      files.set(rel, e);
    }

    state.zip = zip;
    state.entry = htmlEntry;
    state.rootPath = root;
    state.files = files;
    state.audioBlob = null;
    state.audioBuffer = null;
    state.audioName = '';
    state.duration = 0;

    if (audio) {
      state.audioBlob = new Blob([await audio.entry.async('arraybuffer')], { type: mimeOf(audio.rel) });
      state.audioName = audio.rel;
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        state.audioBuffer = await ctx.decodeAudioData(await state.audioBlob.arrayBuffer());
        state.duration = state.audioBuffer.duration;
        ctx.close();
      } catch (err) {
        if (typeof onLog === 'function') onLog(`Audio ${audio.rel} gagal didekode: ${err.message}`);
      }
    }
    if (onLog) onLog(`Zip dibaca: ${entries.length} file, akar "${root || '/'}"`);
    return { htmlEntry, root, count: entries.length, audio: state.audioName };
  }

  /* Ganti semua path relatif di HTML jadi blob URL dari isi zip. */
  async function buildHTML(onLog) {
    let html = await state.entry.async('string');
    const urls = new Map();
    for (const [rel, entry] of state.files) {
      if (/\.(html?|css)$/i.test(rel)) continue;
      const blob = new Blob([await entry.async('arraybuffer')], { type: mimeOf(rel) });
      urls.set(rel, URL.createObjectURL(blob));
    }
    state.urls = [...urls.values()];

    const cssInline = new Map();
    for (const [rel, entry] of state.files) {
      if (/\.css$/i.test(rel)) cssInline.set(rel, await entry.async('string'));
    }
    const inlineCss = (text) => String(text).replace(/url\((['"]?)([^'")]+)\1\)/g,
      (m, q, p) => (urls.has(norm(p)) ? `url("${urls.get(norm(p))}")` : m));

    html = html.replace(/(src|href|poster)=("|')([^"']+)\2/g, (m, attr, q, p) => {
      const key = norm(p);
      if (/^(https?:|data:|blob:|#|javascript:)/i.test(p)) return m;
      if (cssInline.has(key)) return m;
      if (/\.css$/i.test(key)) return m;
      return urls.has(key) ? `${attr}=${q}${urls.get(key)}${q}` : m;
    });
    html = html.replace(/<link[^>]+href=("|')([^"']+\.css)\1[^>]*>/gi, (m, q, p) => {
      const key = norm(p);
      return cssInline.has(key) ? `<style>${inlineCss(cssInline.get(key))}</style>` : m;
    });
    html = html.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (m, body) => `<style>${inlineCss(body)}</style>`);

    if (onLog) onLog(`Aset ditautkan: ${urls.size} file${cssInline.size ? `, ${cssInline.size} CSS di-inline` : ''}`);
    return html;
  }

  function teardown() {
    if (state.frameURL) { URL.revokeObjectURL(state.frameURL); state.frameURL = null; }
    if (state.urls) { state.urls.forEach((u) => { try { URL.revokeObjectURL(u); } catch {} }); state.urls = null; }
    state.win = null; state.doc = null; state.canvas = null; state.hasScrub = false;
  }

  /* Pasang proyek ke iframe, tunggu siap, deteksi kanvas + renderAtTime. */
  async function mount(iframeHost, onLog, timeoutMs = 15000) {
    teardown();
    const html = await buildHTML(onLog);
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    state.frameURL = url;
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups');
    iframe.style.cssText = 'width:100%;height:100%;border:0;display:block;background:#0b0b10';
    iframeHost.innerHTML = '';
    iframeHost.appendChild(iframe);

    const loaded = new Promise((res, rej) => {
      iframe.addEventListener('load', res, { once: true });
      setTimeout(() => rej(new Error('iframe tidak selesai memuat')), timeoutMs);
    });
    iframe.src = url;
    await loaded;
    await sleep(400);

    state.win = iframe.contentWindow;
    state.doc = iframe.contentDocument;
    state.canvas = state.doc.querySelector('canvas');
    state.hasScrub = typeof state.win.renderAtTime === 'function';
    const w = state.canvas ? state.canvas.width : 0;
    const h = state.canvas ? state.canvas.height : 0;
    if (onLog) onLog(`Proyek siap. Kanvas: ${w ? w + '×' + h : 'TIDAK ADA'}. renderAtTime: ${state.hasScrub ? 'ada' : 'tidak ada'}`);
    return { canvas: !!state.canvas, width: w, height: h, scrub: state.hasScrub };
  }

  /* Satu frame: gambar di waktu t lalu ambil bitmap dari kanvas.
     Tanpa requestAnimationFrame — tab yang tidak fokus tetap bisa render. */
  async function grab(t) {
    if (!state.doc) throw new Error('Proyek belum dipasang.');
    if (state.hasScrub) {
      state.win.renderAtTime(t);
      await sleep(0);
    } else {
      await sleep(1000 / 30);
    }
    const c = state.doc.querySelector('canvas');
    if (!c) throw new Error('Kanvas tidak ditemukan di proyek.');
    if (typeof c.toDataURL !== 'function') throw new Error('Kanvas tidak bisa dibaca.');
    return await createImageBitmap(c);
  }

  function pickCodec(w, h, fps) {
    const level = w * h > 1280 * 720 ? '28' : '1f';
    return [`avc1.4d00${level}`, `avc1.4200${level}`, 'avc1.4d0028', 'avc1.42001f'];
  }

  /* Encode video (dan audio kalau ada) jadi MP4. */
  async function renderMp4(opts, hooks = {}) {
    const o = opts || {};
    const pick = (name) => [o[name], hooks && hooks[name]].find((f) => typeof f === 'function');
    const onLog = pick('onLog') || (() => {});
    const onProgress = pick('onProgress') || (() => {});
    const { start, end, fps, width, height, bitrate } = o;
    const total = Math.max(1, Math.round((end - start) * fps));
    if (!('VideoEncoder' in window)) throw new Error('Browser ini tidak punya WebCodecs. Pakai Chrome atau Edge terbaru.');
    if (!window.Mp4Muxer) throw new Error('mp4-muxer belum termuat. Cek koneksi ke CDN.');

    const { Muxer, ArrayBufferTarget } = window.Mp4Muxer;
    const withAudio = !!(state.audioBuffer && 'AudioEncoder' in window);
    const target = new ArrayBufferTarget();
    const muxerOpts = {
      target,
      video: { codec: 'avc', width, height, frameRate: fps },
      fastStart: 'in-memory'
    };
    if (withAudio) {
      muxerOpts.audio = {
        codec: 'aac',
        numberOfChannels: state.audioBuffer.numberOfChannels,
        sampleRate: state.audioBuffer.sampleRate
      };
    }
    const muxer = new Muxer(muxerOpts);

    let encErr = null;
    const venc = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (e) => { encErr = e; }
    });
    let chosen = null;
    for (const codec of pickCodec(width, height, fps)) {
      try {
        const cfg = { codec, width, height, bitrate, framerate: fps, latencyMode: 'quality' };
        const support = await VideoEncoder.isConfigSupported(cfg);
        if (support.supported) { chosen = cfg; break; }
      } catch {}
    }
    if (!chosen) throw new Error('Tidak ada codec H.264 yang didukung browser ini.');
    venc.configure(chosen);
    onLog(`Encoder: ${chosen.codec} ${width}×${height} @ ${fps} fps, ${Math.round(bitrate / 1e6)} Mbps${withAudio ? ' + AAC' : ' (tanpa audio)'}`);

    const frameDurUs = Math.round(1e6 / fps);
    const t0 = performance.now();
    for (let i = 0; i < total; i++) {
      if (state.cancel) throw new Error('Render dibatalkan.');
      if (encErr) throw encErr;
      const t = start + i / fps;
      const bitmap = await grab(t);
      const frame = new VideoFrame(bitmap, { timestamp: Math.round(i * frameDurUs), duration: frameDurUs });
      venc.encode(frame, { keyFrame: i % (fps * 2) === 0 });
      frame.close();
      bitmap.close();
      if (venc.encodeQueueSize > 8) await sleep(4);
      if (i % 5 === 0 || i === total - 1) {
        const pct = Math.round(((i + 1) / total) * 100);
        const rate = (i + 1) / ((performance.now() - t0) / 1000);
        const left = Math.max(0, Math.round((total - i - 1) / rate));
        onProgress(pct, `Frame ${i + 1} / ${total} · sisa ~${left} dtk`);
        await sleep(0);
      }
    }
    await venc.flush();
    venc.close();

    if (withAudio) {
      const buf = state.audioBuffer;
      const frameSize = 1024;
      const aenc = new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: (e) => { encErr = e; }
      });
      aenc.configure({
        codec: 'mp4a.40.2',
        sampleRate: buf.sampleRate,
        numberOfChannels: buf.numberOfChannels,
        bitrate: 128000
      });
      const chans = [];
      for (let c = 0; c < buf.numberOfChannels; c++) chans.push(buf.getChannelData(c));
      const from = Math.round(start * buf.sampleRate);
      const to = Math.min(buf.length, Math.round(end * buf.sampleRate));
      for (let pos = from; pos < to; pos += frameSize) {
        const n = Math.min(frameSize, to - pos);
        const data = new Float32Array(n * buf.numberOfChannels);
        for (let c = 0; c < buf.numberOfChannels; c++) {
          data.set(chans[c].subarray(pos, pos + n), c * n);
        }
        const ad = new AudioData({
          format: 'f32-planar',
          sampleRate: buf.sampleRate,
          numberOfFrames: n,
          numberOfChannels: buf.numberOfChannels,
          timestamp: Math.round(((pos - from) / buf.sampleRate) * 1e6),
          data
        });
        aenc.encode(ad);
        ad.close();
        if (aenc.encodeQueueSize > 16) await sleep(2);
      }
      await aenc.flush();
      aenc.close();
      if (encErr) throw encErr;
    }

    muxer.finalize();
    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    onLog(`MP4 jadi: ${(blob.size / 1e6).toFixed(2)} MB, ${total} frame, ${(end - start).toFixed(2)} dtk`);
    return { blob, frames: total };
  }

  /* Proyek contoh: satu kanvas + renderAtTime, tanpa dependensi. */
  function starterHtml() {
    return `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8">
<style>html,body{margin:0;background:#0d0d12;overflow:hidden}canvas{display:block}</style></head>
<body><canvas id="stage" width="1080" height="1920"></canvas>
<script>
const c = document.getElementById('stage');
const x = c.getContext('2d');
/* Semua waktu dari t. Jangan pakai Date.now atau requestAnimationFrame. */
window.renderAtTime = function (t) {
  const W = c.width, H = c.height;
  const p = Math.min(1, Math.max(0, t / 30));
  x.fillStyle = '#0d0d12'; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, H * 0.2, 0, H);
  g.addColorStop(0, '#ff6b4a'); g.addColorStop(1, '#2b1b3d');
  x.fillStyle = g;
  x.fillRect(W * 0.12, H * 0.28 + p * H * 0.3, W * 0.76, H * 0.42);
  x.strokeStyle = '#f4f4f5'; x.lineWidth = 10;
  x.strokeRect(W * 0.12, H * 0.28 + p * H * 0.3, W * 0.76, H * 0.42);
  x.fillStyle = '#f4f4f5';
  x.textAlign = 'center';
  x.font = 'bold 92px monospace';
  x.fillText('STUDIO KILAT', W / 2, H * 0.2);
  x.font = '44px monospace';
  x.fillText('renderAtTime(' + t.toFixed(2) + ')', W / 2, H * 0.82);
  x.fillStyle = '#ff6b4a';
  x.fillRect(W * 0.12, H * 0.86, W * 0.76 * p, 14);
};
window.renderAtTime(0);
<\/script>
</body></html>`;
  }

  async function downloadStarter() {
    if (!window.JSZip) throw new Error('JSZip belum termuat.');
    const zip = new window.JSZip();
    zip.file('index.html', starterHtml());
    zip.file('README.txt', [
      'Paket contoh Studio Kilat.',
      '',
      'Isi: index.html dengan window.renderAtTime(t) dan satu kanvas 1080x1920.',
      'Cara pakai: buka halaman Render, unggah zip ini, atur durasi, klik Render.',
      '',
      'Untuk proyek sendiri, patuhi ini:',
      '- index.html di akar zip',
      '- window.renderAtTime(t) menggambar frame detik ke-t',
      '- semua waktu dihitung dari t',
      '- satu kanvas ukuran tetap',
      '- audio satu file di akar zip (opsional)'
    ].join('\n'));
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'studio-kilat-contoh.zip';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  window.RENDERER = {
    state, openZip, mount, grab, renderMp4, teardown, downloadStarter,
    starterHtml, logLine, sleep
  };
})();
