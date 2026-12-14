/* ============================================================
   Studio Kilat — dashboard app
   Vanilla JS, tanpa build step. Semua state di localStorage.
   ============================================================ */

(function () {
  'use strict';

  const D = window.STUDIO || { cats: [], styles: [], tutorials: [], skills: [], changelog: [], basePrompts: {} };
  const PM = window.PM_LIBRARY || [];
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const LS = {
    lang: 'sk_lang',
    name: 'sk_name',
    favs: 'sk_favs',
    lessons: 'sk_lessons',
    works: 'sk_works'
  };

  /* ---------------- utils ---------------- */
  const store = {
    get(key, fallback) {
      try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
      catch { return fallback; }
    },
    set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  };

  /* ---------------- bahasa ---------------- */
  const I18N = window.I18N || { id: {}, en: {} };
  let lang = localStorage.getItem(LS.lang) || '';

  function T(key, vars) {
    const dict = I18N[lang] || I18N.id || {};
    let out = dict[key] ?? (I18N.id || {})[key] ?? key;
    if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
    return out;
  }

  function userName() {
    return localStorage.getItem(LS.name) || T('beranda.friend');
  }

  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      const txt = T(key);
      if (txt !== key) el.textContent = txt;
    });
    $$('[data-i18n-html]').forEach((el) => {
      const key = el.dataset.i18nHtml;
      const txt = T(key);
      if (txt !== key) el.innerHTML = txt;
    });
    $$('[data-i18n-ph]').forEach((el) => { el.placeholder = T(el.dataset.i18nPh); });
    $$('.lang-switch button').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
    document.title = T('app.title');
  }

  function setLang(next, silent) {
    lang = next === 'en' ? 'en' : 'id';
    localStorage.setItem(LS.lang, lang);
    applyLang();
    renderChips();
    if (currentRoute() === 'beranda') renderBeranda();
    if (currentRoute() === 'kelas') renderKelas();
    if (currentRoute() === 'library') renderLibrary();
if (currentRoute() === 'lemo') renderLemo();
if (currentRoute() === 'skill') renderSkills();
if (currentRoute() === 'racik') { applyRacikMode(); fillCameraSelects(true); }
    if (currentRoute() === 'karya') renderKarya();
    if (currentRoute() === 'render') renderRender();
    if ($('#crumb')) $('#crumb').textContent = routeTitle(currentRoute());
    if (!silent) toast(T('lang.switched'));
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]');
    if (b && b.closest('.lang-switch')) { setLang(b.dataset.lang); return; }
    const pick = e.target.closest('[data-pick-lang]');
    if (pick) {
      $$('.lang-option').forEach((x) => x.classList.toggle('active', x === pick));
      setLang(pick.dataset.pickLang, true);
    }
  });

  $('#langStart').addEventListener('click', () => {
    const chosen = ($('.lang-option.active') || {}).dataset;
    setLang(chosen && chosen.pickLang ? chosen.pickLang : (lang || 'id'), true);
    $('#langModal').hidden = true;
    toast(T('lang.switched'));
  });

  if (!lang) {
    lang = 'id';
    $$('.lang-option').forEach((x) => x.classList.toggle('active', x.dataset.pickLang === lang));
    $('#langModal').hidden = false;
  }

  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast('Tersalin. Tempel di chat AI lu.'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast('Tersalin.'); }
      catch { toast('Gagal nyalin. Pilih manual aja.'); }
      ta.remove();
    }
  }

  const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));

  const clipOf = (id) => (window.STUDIO_CLIPS || {})[id] || null;

  function skillBlock(fam) {
    if (!fam) return 'Tidak ada skill khusus. Pakai pendekatan umum, tulis engine dan langkah render sendiri.';
    const deps = fam.deps || [];
    const main = deps[0] ? `.agents/skills/${deps[0]}` : '(belum ada folder)';
    return [
      `Nama: ${fam.name}`,
      `Folder utama: ${main}${deps.length > 1 ? ` (+${deps.length - 1} skill pendukung)` : ''}`,
      deps.length ? `Skill dipakai: ${deps.join(', ')}` : '',
      fam.brief || '',
      fam.note ? `Catatan runtime: ${fam.note}` : ''
    ].filter(Boolean).join('\n');
  }

  const FX_DEFAULT = {
    light: 'satu sumber utama, arah jelas, falloff lembut',
    bloom: 'tipis, hanya di highlight',
    atmos: 'bersih, tanpa kabut',
    shadow: 'soft shadow 30%, penumbra 20px',
    blur: 'f/2.8, latar turun 30%',
    grade: 'netral, kontras 1.0, grain 1%'
  };

  function buildPrompt(style, topik, durasi, bahasa) {
    const fam = D.skills.find((k) => k.id === style.skill);
    const fx = Object.assign({}, FX_DEFAULT, (window.STUDIO_FX || {})[style.id] || {});
    return fill(D.master, {
      topik: topik || 'isi topik di sini',
      durasi: durasi || 30,
      bahasa: bahasa || 'santai',
      gaya: style.name,
      deskripsi: String(style.desc || '').replace(/\.\s*$/, ''),
      look: style.look || '',
      lemoBlock: '',
      kameraBlock: '',
      skillBlock: skillBlock(fam),
      light: fx.light,
      bloom: fx.bloom,
      atmos: fx.atmos,
      shadow: fx.shadow,
      blur: fx.blur,
      grade: fx.grade
    });
  }

  const catById = (id) => D.cats.find((c) => c.id === id) || { id, label: id, color: '#6a4cf5' };

  /* ---------------- routing ---------------- */
  const routes = ['beranda', 'gaya', 'library', 'lemo', 'kelas', 'studio', 'racik', 'skill', 'render', 'update', 'karya', 'bantuan'];

  function routeTitle(r) {
    const map = {
      beranda: 'nav.beranda', gaya: 'nav.gaya', library: 'nav.library', lemo: 'nav.lemo', kelas: 'nav.tutorial',
      studio: 'nav.clip', racik: 'nav.racik', skill: 'nav.skill', render: 'nav.render', update: 'nav.update',
      karya: 'nav.karya', bantuan: 'nav.bantuan'
    };
    return T(map[r] || 'nav.beranda');
  }

  function currentRoute() {
    const r = (location.hash || '#/beranda').replace(/^#\/?/, '');
    return routes.includes(r) ? r : 'beranda';
  }

  function renderRoute() {
    const route = currentRoute();

    $$('.view').forEach((v) => { v.hidden = v.dataset.view !== route; });
    $$('.nav-item').forEach((a) => a.classList.toggle('active', a.dataset.route === route));
    $('#crumb').textContent = routeTitle(route);

    if (route !== 'racik') {
      const refVid = $('#rcVideo');
      if (refVid) { try { refVid.pause(); } catch {} }
      const refLemo = $('#rcLemoVideo');
      if (refLemo) { try { refLemo.pause(); } catch {} }
    }
    if (route !== 'lemo' && !$('#lemoModal').hidden) closeLemo();

    if (route === 'beranda') renderBeranda();
    if (route === 'gaya') renderGaya();
    if (route === 'library') renderLibrary();
    if (route === 'lemo') renderLemo();
    if (route === 'kelas') renderKelas();
    if (route === 'skill') renderSkills();
    if (route === 'render') renderRender();
    if (route === 'update') renderUpdate();
    if (route === 'studio') renderStudioStatic();
    if (route === 'racik') renderRacik();
    if (route === 'karya') renderKarya();

    window.scrollTo({ top: 0, behavior: 'instant' });
    closeSide();
  }

  window.addEventListener('hashchange', renderRoute);

  /* ---------------- mobile sidebar ---------------- */
  const side = $('#side');
  const scrim = $('#scrim');

  function openSide() {
    side.classList.add('open');
    scrim.hidden = false;
    $('#burger').setAttribute('aria-expanded', 'true');
  }
  function closeSide() {
    side.classList.remove('open');
    scrim.hidden = true;
    $('#burger').setAttribute('aria-expanded', 'false');
  }
  $('#burger').addEventListener('click', openSide);
  $('#sideClose').addEventListener('click', closeSide);
  scrim.addEventListener('click', closeSide);
  side.addEventListener('click', (e) => { if (e.target.closest('a')) closeSide(); });

  window.addEventListener('scroll', () => {
    $('.topbar').classList.toggle('scrolled', window.scrollY > 4);
  }, { passive: true });

  /* ---------------- greeting ---------------- */
  function greeting() {
    const h = new Date().getHours();
    if (lang === 'en') {
      if (h < 12) return 'Morning';
      if (h < 18) return 'Afternoon';
      return 'Evening';
    }
    if (h < 11) return 'Pagi';
    if (h < 15) return 'Siang';
    if (h < 19) return 'Sore';
    return 'Malam';
  }

  /* ============================================================
     BERANDA
     ============================================================ */
  function lessonDone() {
    return new Set(store.get(LS.lessons, []));
  }

  function renderBeranda() {
    const done = lessonDone();
    const greet = $('#greet');
    greet.innerHTML = `${greeting()}, <span>${userName()}.</span>`;

    const total = D.tutorials.length || 1;
    const count = D.tutorials.filter((t) => done.has(t.id)).length;
    $('#doneSmall').textContent = T('beranda.progress', { done: count, total });
    $('#welcomeBar').style.setProperty('--p', Math.round((count / total) * 100) + '%');
    $('#seeAllTut').textContent = T('beranda.seeAll', { total });
    $('#seeAllStyles').textContent = T('beranda.seeAllStyles', { total: D.styles.length });

    const next = D.tutorials.filter((t) => !done.has(t.id)).slice(0, 2);
    $('#nextLessons').innerHTML = next.map((t) => `
      <li><b>${String(t.n).padStart(2, '0')}</b><span>${t.t}</span><time>${t.time}</time></li>
    `).join('') || `<li><b>✓</b><span>${T('beranda.allDone')}</span></li>`;

    const picks = ['arsip', 'blueprint', 'sketsa', 'geometrik', 'hikayat']
      .map((id) => D.styles.find((s) => s.id === id))
      .filter(Boolean);

    $('#miniGallery').innerHTML = picks.map((s) => {
      const clip = clipOf(s.id);
      return `
      <a class="thumb art-${s.art}${clip ? ' has-img' : ''}" href="#/gaya" data-style="${s.id}">
        ${clip ? `<img class="thumb-img" src="videos/thumb/${s.id}.jpg" alt="Cuplikan gaya ${s.name}" loading="lazy" decoding="async">` : ''}
        ${clip ? '<span class="thumb-play" aria-hidden="true"></span>' : ''}
        <span class="thumb-name">${s.name}</span>
        <span class="thumb-time">${clip ? '0:10' : '0:30'}</span>
      </a>
    `;
    }).join('');
  }

  /* ============================================================
     GAYA
     ============================================================ */
  const state = {
    filter: 'all',
    query: '',
    favs: new Set(store.get(LS.favs, []))
  };

  function saveFavs() { store.set(LS.favs, [...state.favs]); }

  function counts() {
    const c = { all: D.styles.length, fav: state.favs.size, hp: D.styles.filter((s) => s.hp).length };
    D.cats.forEach((cat) => { c[cat.id] = D.styles.filter((s) => s.cat === cat.id).length; });
    return c;
  }

  function renderChips() {
    const c = counts();
    const chips = [
      { id: 'all', label: T('gaya.all'), n: c.all },
      ...D.cats.map((cat) => ({ id: cat.id, label: lang === 'en' && cat.en ? cat.en : cat.label, n: c[cat.id], color: cat.color })),
      { id: 'fav', label: T('gaya.fav'), n: c.fav, ghost: true },
      { id: 'hp', label: T('gaya.hp'), n: c.hp, ghost: true }
    ];
    $('#chips').innerHTML = chips.map((ch) => `
      <button class="chip ${ch.ghost ? 'ghost' : ''} ${state.filter === ch.id ? 'active' : ''}" data-filter="${ch.id}">
        <i style="background:${ch.color || 'var(--purple)'}"></i>${ch.label}<small>${ch.n}</small>
      </button>
    `).join('');
  }

  function visibleStyles() {
    let list = D.styles;
    if (state.filter === 'fav') list = list.filter((s) => state.favs.has(s.id));
    else if (state.filter === 'hp') list = list.filter((s) => s.hp);
    else if (state.filter !== 'all') list = list.filter((s) => s.cat === state.filter);

    const q = state.query.trim().toLowerCase();
    if (q) list = list.filter((s) => (s.name + ' ' + s.desc).toLowerCase().includes(q));
    return list;
  }

  function styleCard(s) {
    const cat = catById(s.cat);
    const fav = state.favs.has(s.id);
    const clip = clipOf(s.id);
    return `
      <article class="style-card" data-style="${s.id}">
        <div class="thumb art-${s.art}${clip ? ' has-img' : ''}">
          ${clip ? `<img class="thumb-img" src="videos/thumb/${s.id}.jpg" alt="Cuplikan gaya ${s.name}" loading="lazy" decoding="async">` : ''}
          ${clip ? '<span class="thumb-play" aria-hidden="true"></span>' : ''}
          <button class="fav ${fav ? 'on' : ''}" data-fav="${s.id}" aria-label="${fav ? 'Hapus dari' : 'Tambah ke'} favorit" aria-pressed="${fav}">
            <svg><use href="#i-star"/></svg>
          </button>
          <span class="thumb-name">${s.name}</span>
          <span class="thumb-time">${clip ? '0:10' : '0:30'}</span>
        </div>
        <div class="style-name"><i style="background:${cat.color}"></i>${s.name}</div>
        <p class="style-desc">${s.desc}</p>
        <button class="btn btn-outline btn-sm" data-use="${s.id}">✦ Pakai gaya ini</button>
      </article>
    `;
  }

  function renderGaya() {
    renderChips();

    const list = visibleStyles();
    $('#emptyState').hidden = list.length > 0;

    let groups;
    if (state.filter === 'fav') groups = [{ label: 'Favorit', color: '#6a4cf5', items: list }];
    else if (state.filter === 'hp') groups = [{ label: 'Bisa dari HP', color: '#3ecf6e', items: list }];
    else if (state.filter !== 'all') {
      const cat = catById(state.filter);
      groups = [{ label: cat.label, color: cat.color, items: list }];
    } else {
      groups = D.cats.map((cat) => ({
        label: cat.label,
        color: cat.color,
        items: list.filter((s) => s.cat === cat.id)
      }));
    }

    $('#styleSections').innerHTML = groups
      .filter((g) => g.items.length)
      .map((g) => `
        <section>
          <h2 class="section-label"><i style="--dot:${g.color}"></i>${g.label} <small>${g.items.length}</small></h2>
          <div class="style-grid">${g.items.map(styleCard).join('')}</div>
        </section>
      `).join('');
  }

  $('#chips').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter]');
    if (!chip) return;
    state.filter = chip.dataset.filter;
    renderGaya();
  });

  $('#search').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderGaya();
  });

  // favorit + buka modal (event delegation di seluruh dokumen)
  document.addEventListener('click', (e) => {
    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) {
      e.preventDefault();
      e.stopPropagation();
      const id = favBtn.dataset.fav;
      if (state.favs.has(id)) { state.favs.delete(id); toast('Dihapus dari favorit.'); }
      else { state.favs.add(id); toast('Masuk favorit.'); }
      saveFavs();
      renderGaya();
      return;
    }

    const useBtn = e.target.closest('[data-use]');
    if (useBtn) {
      e.preventDefault();
      openStyle(useBtn.dataset.use);
      return;
    }

    const thumbLink = e.target.closest('[data-style]');
    if (thumbLink && !e.target.closest('button')) {
      e.preventDefault();
      openStyle(thumbLink.dataset.style);
    }
  });

  /* ---------------- modal gaya ---------------- */
  const modal = $('#styleModal');
  let activeStyle = null;

  const FX_LABELS = {
    light: 'Lighting', bloom: 'Bloom', atmos: 'Atmosfer',
    shadow: 'Shadow', blur: 'Blur', grade: 'Colorgrade'
  };

  function renderFx(style) {
    const fx = Object.assign({}, FX_DEFAULT, (window.STUDIO_FX || {})[style.id] || {});
    $('#mFx').innerHTML = Object.keys(FX_LABELS).map((k) => `
      <div class="fx-cell">
        <span class="fx-key">${FX_LABELS[k]}</span>
        <span class="fx-val">${fx[k]}</span>
      </div>
    `).join('');
  }

  function openStyle(id) {
    const s = D.styles.find((x) => x.id === id);
    if (!s) return;
    activeStyle = s;
    const cat = catById(s.cat);

    $('#mArt').className = `thumb big art-${s.art}${clipOf(s.id) ? ' has-video' : ''}`;
    $('#mArtName').textContent = s.name;
    $('#mArtTime').textContent = clipOf(s.id) ? '0:10' : '0:30';
    const clip = clipOf(s.id);
    const vid = $('#mVideo');
    if (clip) {
      vid.src = `videos/${clip}.mp4`;
      vid.poster = `videos/thumb/${s.id}.jpg`;
      vid.hidden = false;
      try { vid.load(); } catch {}
    } else {
      vid.pause();
      vid.removeAttribute('src');
      vid.hidden = true;
    }
    $('#mCat').textContent = cat.label;
    $('#mCat').style.background = cat.color + '1a';
    $('#mCat').style.color = cat.color;
    $('#mTitle').textContent = s.name;
    $('#mDesc').textContent = s.desc;
    $('#mDevice').textContent = s.hp ? 'Bisa dari HP' : 'Butuh laptop';
    $('#mDevice').className = 'pill ' + (s.hp ? 'hp' : 'no');
    const fam = D.skills.find((k) => k.id === s.skill);
    $('#mCount').textContent = fam ? `${fam.deps ? fam.deps.length : 0} folder skill` : 'Prompt siap';
    $('#mSkill').textContent = fam
      ? `Skill: ${fam.name}${fam.deps && fam.deps[0] ? ` · .agents/skills/${fam.deps[0]}` : ''}`
      : '';
    renderFx(s);
    $('#mTopik').value = '';
    $('#mPrompt').value = buildPrompt(s, '', $('#mDurasi').value);

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#mTopik').focus(), 40);
  }

  function closeModal() {
    const vid = $('#mVideo');
    if (vid) { try { vid.pause(); } catch {} }
    modal.hidden = true;
    document.body.style.overflow = '';
    activeStyle = null;
  }

  $('#modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  function rebuildModalPrompt() {
    if (!activeStyle) return;
    $('#mPrompt').value = buildPrompt(
      activeStyle,
      $('#mTopik').value.trim(),
      $('#mDurasi').value
    );
  }

  $('#mMake').addEventListener('click', rebuildModalPrompt);
  $('#mTopik').addEventListener('input', rebuildModalPrompt);
  $('#mDurasi').addEventListener('change', rebuildModalPrompt);
  $('#mCopy').addEventListener('click', () => copyText($('#mPrompt').value));

  /* ============================================================
     TUTORIAL
     ============================================================ */
  let kelasSec = 'semua';

  function tutorialStats() {
    const done = lessonDone();
    return {
      done,
      count: D.tutorials.filter((t) => done.has(t.id)).length,
      total: D.tutorials.length
    };
  }

  function renderKelasProgress() {
    const { count, total } = tutorialStats();
    const label = $('#kelasLabel');
    if (label) label.textContent = T('tut.done', { done: count, total });
    $('#kelasBar').style.setProperty('--p', (total ? Math.round((count / total) * 100) : 0) + '%');
  }

  function tutorialCard(t, done) {
    const isDone = done.has(t.id);
    return `
      <details class="tut${isDone ? ' done' : ''}" data-tut="${t.id}">
        <summary class="tut-head">
          <span class="tut-num">${isDone ? '✓' : String(t.n).padStart(2, '0')}</span>
          <span class="tut-title">
            <b>${t.t}</b>
            <span>${t.desc}</span>
          </span>
          <span class="tut-tag ${t.tag}">${T('tut.tag.' + t.tag)}</span>
          <time>${t.time}</time>
        </summary>
        <div class="tut-body">
          <ol class="tut-steps">
            ${t.steps.map((s) => `<li>${s}</li>`).join('')}
          </ol>
          <p class="tut-tip"><b>${T('tut.note')}</b> ${t.tip}</p>
          <div class="tut-foot">
            <a class="btn btn-outline btn-sm" href="${t.route}">${t.routeLabel}</a>
            <button class="btn btn-ghost btn-sm" data-tut-check="${t.id}">${isDone ? T('tut.unmark') : T('tut.mark')}</button>
          </div>
        </div>
      </details>`;
  }

  function renderKelas() {
    const { done } = tutorialStats();
    renderKelasProgress();

    $$('#kelasTabs .seg').forEach((b) => b.classList.toggle('active', b.dataset.sec === kelasSec));

    const list = D.tutorials.filter((t) => kelasSec === 'semua' || t.tag === kelasSec);
    $('#lessonList').innerHTML = list.map((t) => tutorialCard(t, done)).join('')
      || `<p class="hint">${T('tut.empty')}</p>`;
  }

  $('#kelasTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sec]');
    if (!b) return;
    kelasSec = b.dataset.sec;
    renderKelas();
  });

  $('#lessonList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tut-check]');
    if (!b) return;
    e.preventDefault();
    const id = b.dataset.tutCheck;
    const done = lessonDone();
    const card = b.closest('.tut');
    if (done.has(id)) {
      done.delete(id);
      toast(T('tut.unmarked'));
      if (card) {
        card.classList.remove('done');
        const num = card.querySelector('.tut-num');
        const tut = D.tutorials.find((t) => t.id === id);
        if (num && tut) num.textContent = String(tut.n).padStart(2, '0');
      }
      b.textContent = T('tut.mark');
    } else {
      done.add(id);
      toast(T('tut.marked'));
      if (card) {
        card.classList.add('done');
        const num = card.querySelector('.tut-num');
        if (num) num.textContent = '✓';
      }
      b.textContent = T('tut.unmark');
    }
    store.set(LS.lessons, [...done]);
    renderKelasProgress();
    if (currentRoute() === 'beranda') renderBeranda();
  });

  /* ============================================================
     TEMPAT CLIP
     Satu alur: link YouTube atau file sendiri.
     ============================================================ */
  const clip = {
    mode: 'file',      // 'file' | 'yt'
    file: null,
    url: '',
    yt: '',
    dur: 0,
    moments: [],
    busy: false
  };

  const pad = (n) => String(n).padStart(2, '0');
  const fmtTime = (sec) => {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const rest = s - m * 60;
    return `${pad(m)}:${rest < 10 ? '0' : ''}${rest.toFixed(1)}`;
  };
  const parseTime = (text) => {
    const t = String(text || '').trim();
    if (!t) return null;
    if (/^\d+(\.\d+)?$/.test(t)) return Number(t);
    const m = t.match(/^(\d+):(\d+(?:\.\d+)?)$/);
    if (m) return Number(m[1]) * 60 + Number(m[2]);
    const h = t.match(/^(\d+):(\d+):(\d+(?:\.\d+)?)$/);
    if (h) return Number(h[1]) * 3600 + Number(h[2]) * 60 + Number(h[3]);
    return null;
  };
  const clipStatus = (msg) => {
    const el = $('#clStatus');
    if (el) el.textContent = msg;
  };
  const clipSeconds = () => Number($('#clDur').value) || 30;

  function widgetMode(mode) {
    clip.mode = mode;
    const isYt = mode === 'yt';
    $('#clVideo').hidden = isYt || !clip.file;
    $('#clFrameWrap').hidden = !isYt || !clip.yt;
    $('#clEmpty').hidden = isYt ? !!clip.yt : !!clip.file;
    $('#clPlay').disabled = isYt ? !clip.yt : !clip.file;
    $('#clSave').disabled = isYt ? !clip.yt : !clip.file;
  }

  function renderStudioStatic() {
    const hasKey = !!localStorage.getItem('sk_ai_key_gemini');
    clipStatus(hasKey
      ? T('clip.keyReady')
      : T('clip.keyMissing'));
    widgetMode(clip.mode);
  }

  /* ---------- sumber: link YouTube ---------- */
  function ytId(url) {
    const m = String(url).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/);
    return m ? m[1] : null;
  }

  $('#clLoad').addEventListener('click', () => {
    const raw = $('#clUrl').value.trim();
    const id = ytId(raw);
    if (!id) { clipStatus(T('clip.badUrl')); return; }
    clip.mode = 'yt';
    clip.yt = id;
    clip.file = null;
    if (clip.url) { URL.revokeObjectURL(clip.url); clip.url = ''; }
    clip.moments = [];
    $('#clMoments').innerHTML = `<p class="hint">${T('clip.loaded')}</p>`;
    $('#clCount').textContent = '0';
    $('#clIn').value = fmtTime(0);
    $('#clOut').value = fmtTime(clipSeconds());
    updateLen();
    $('#clFrame').src = `https://www.youtube.com/embed/${id}?rel=0`;
    widgetMode('yt');
    clipStatus(T('clip.loadedHint'));
  });

  /* ---------- sumber: file sendiri ---------- */
  const drop = $('#drop');
  const fileInput = $('#file');
  const video = $('#clVideo');

  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.classList.remove('over');
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) pickClipFile(f);
  });
  fileInput.addEventListener('change', () => {
    if (fileInput.files[0]) pickClipFile(fileInput.files[0]);
  });

  function pickClipFile(f) {
    if (!f.type.startsWith('video/')) { clipStatus(T('clip.notVideo')); return; }
    if (f.size > 500 * 1024 * 1024) { clipStatus(T('clip.tooBig')); return; }
    if (clip.url) URL.revokeObjectURL(clip.url);
    clip.mode = 'file';
    clip.yt = '';
    clip.file = f;
    clip.url = URL.createObjectURL(f);
    clip.moments = [];
    $('#clFrame').removeAttribute('src');
    $('#clMoments').innerHTML = `<p class="hint">${T('clip.reading')}</p>`;
    $('#clCount').textContent = '0';
    drop.classList.add('picked');
    drop.querySelector('strong').textContent = f.name;
    drop.querySelector('small').textContent = `${(f.size / 1024 / 1024).toFixed(1)} MB · ${f.type || 'video'}`;

    video.src = clip.url;
    $('#clIn').value = fmtTime(0);
    $('#clOut').value = fmtTime(clipSeconds());
    widgetMode('file');
    video.onloadedmetadata = () => {
      clip.dur = video.duration || 0;
      $('#clOut').value = fmtTime(Math.min(clip.dur, clipSeconds()));
      updateLen();
      clipStatus(T('clip.ready', { dur: fmtTime(clip.dur) }));
    };
    detectMoments(f);
  }

  function updateLen() {
    const a = parseTime($('#clIn').value);
    const b = parseTime($('#clOut').value);
    const len = (a != null && b != null) ? Math.max(0, b - a) : 0;
    $('#clLen').value = len.toFixed(1) + ' s';
  }
  $('#clIn').addEventListener('input', updateLen);
  $('#clOut').addEventListener('input', updateLen);
  $('#clDur').addEventListener('change', () => {
    if (clip.mode === 'file' && clip.file) return;
    const d = clipSeconds();
    const start = parseTime($('#clIn').value) ?? 0;
    $('#clOut').value = fmtTime(start + d);
    updateLen();
  });

  /* ---------- deteksi momen ---------- */
  async function detectMoments(f) {
    clipStatus(T('clip.analyzing'));
    $('#clMoments').innerHTML = `<p class="hint">${T('clip.analyzing')}</p>`;
    try {
      const buf = await f.arrayBuffer();
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const audio = await ctx.decodeAudioData(buf.slice(0));
      try { ctx.close(); } catch {}
      const ch = audio.getChannelData(0);
      const win = Math.max(1, Math.floor(audio.sampleRate * 0.5));
      const frames = Math.floor(ch.length / win);
      if (!frames) throw new Error('audio kosong');
      const rms = new Float32Array(frames);
      for (let i = 0; i < frames; i++) {
        let sum = 0, n = 0;
        const off = i * win;
        for (let j = 0; j < win; j += 4) { const v = ch[off + j]; sum += v * v; n++; }
        rms[i] = Math.sqrt(sum / Math.max(1, n));
      }
      const sorted = Array.from(rms).sort((a, b) => a - b);
      const p95 = sorted[Math.floor(frames * 0.95)] || sorted[frames - 1] || 1;
      const clipLen = Math.min(clipSeconds(), Math.max(3, clip.dur || clipSeconds()));
      const half = Math.max(1, Math.round(clipLen / 2 / 0.5));
      const scored = [];
      for (let i = 0; i < frames; i++) {
        let sum = 0, c = 0;
        const a = Math.max(0, i - half), b = Math.min(frames, i + half + 1);
        for (let k = a; k < b; k++) { sum += rms[k]; c++; }
        scored.push({ t: i * 0.5, score: sum / Math.max(1, c) });
      }
      scored.sort((a, b) => b.score - a.score);
      const want = Number($('#clN').value) || 6;
      const gap = Math.max(2, Math.min(clipLen * 0.9, (clip.dur || 30) / 4));
      const picked = [];
      for (const s of scored) {
        if (picked.every((p) => Math.abs(p.t - s.t) >= gap)) {
          picked.push(s);
          if (picked.length >= want) break;
        }
      }
      picked.sort((a, b) => a.t - b.t);
      clip.moments = picked.map((p) => ({
        start: Math.max(0, Math.min((clip.dur || 30) - 1, p.t - 1)),
        end: Math.min(clip.dur || 30, Math.max(0, p.t - 1) + clipLen),
        score: p.score / (p95 || 1),
        title: T('clip.moment', { n: picked.indexOf(p) + 1 }),
        reason: T('clip.energy', { n: Math.round((p.score / (p95 || 1)) * 100) })
      }));
      renderMoments();
      clipStatus(T('clip.found', { n: clip.moments.length }));
      if (clip.moments[0]) pickMoment(0);
    } catch (err) {
      $('#clMoments').innerHTML = `<p class="hint">${T('clip.noAudio')}</p>`;
      clipStatus(T('clip.failed') + ' ' + String(err.message || err).slice(0, 90));
    }
  }

  function renderMoments() {
    $('#clCount').textContent = String(clip.moments.length);
    if (!clip.moments.length) {
      $('#clMoments').innerHTML = `<p class="hint">${T('clip.noPeaks')}</p>`;
      return;
    }
    $('#clMoments').innerHTML = clip.moments.map((m, i) => `
      <button class="clip-item" data-clip-i="${i}">
        <span class="clip-rank">${pad(i + 1)}</span>
        <span class="clip-body">
          <b>${fmtTime(m.start)} – ${fmtTime(m.end)}</b>
          <span>${m.title ? esc(m.title) : T('clip.moment', { n: i + 1 })}${m.reason ? ' · ' + esc(m.reason) : ''}</span>
        </span>
        <span class="clip-bar" style="--w:${Math.min(100, (m.score || 0.6) * 100).toFixed(0)}%"></span>
      </button>
    `).join('');
    if (clip.moments[0]) pickMoment(0);
  }

  function pickMoment(index) {
    const m = clip.moments[index];
    if (!m) return;
    clip.pick = index;
    $('#clIn').value = fmtTime(m.start);
    $('#clOut').value = fmtTime(m.end);
    updateLen();
    $$('#clMoments .clip-item').forEach((x, i) => x.classList.toggle('active', i === index));
    renderDetail();
    if (clip.mode === 'file' && clip.file) {
      try { video.currentTime = m.start; } catch {}
    }
    if (clip.mode === 'yt' && clip.yt) {
      $('#clFrame').src = `https://www.youtube.com/embed/${clip.yt}?rel=0&start=${Math.floor(m.start)}&autoplay=1`;
    }
    clipStatus(`${fmtTime(m.start)} – ${fmtTime(m.end)}`);
  }

  /* ---------- kartu rincian momen ---------- */
  function momentCopy(kind) {
    const m = clip.moments[clip.pick || 0];
    if (!m) return '';
    const span = `${fmtTime(m.start)} – ${fmtTime(m.end)}`;
    if (kind === 'ts') return span;
    if (kind === 'title') return m.title || '';
    if (kind === 'desc') return m.description || '';
    if (kind === 'transcript') return m.transcript || '';
    return [
      m.title ? `${T('clip.detailTitle')}: ${m.title}` : '',
      m.description ? `${T('clip.detailDesc')}: ${m.description}` : '',
      span
    ].filter(Boolean).join('\n');
  }

  function renderDetail() {
    const box = $('#clDetail');
    const m = clip.moments[clip.pick || 0];
    if (!m || !box) { if (box) box.hidden = true; return; }
    const span = `${fmtTime(m.start)} – ${fmtTime(m.end)}`;
    const nice = (v) => fmtTime(v).replace(/\.\d$/, '');
    const len = Math.max(0, m.end - m.start);
    const hooks = (m.hooks || []).filter(Boolean).slice(0, 3);
    const hasText = Boolean(m.title || m.description || hooks.length);
    const hookTime = m.hook != null ? m.hook : m.start;
    const score = Math.round(m.viral || (m.score ? m.score * 100 : 0));
    box.hidden = false;
    box.innerHTML = `
      <div class="cd-head">
        <b class="cd-name">${esc(m.title || T('clip.moment', { n: (clip.pick || 0) + 1 }))}</b>
        ${hasText ? `<button class="cd-copy" data-copy-part="all" title="${T('clip.copyAll')}">⧉</button>` : ''}
      </div>
      <div class="cd-chips">
        <span class="cd-chip">${nice(m.start)} – ${nice(m.end)}</span>
        <span class="cd-chip">${T('clip.duration')}: ${len.toFixed(0)} s</span>
        ${m.title ? `<span class="cd-chip hook">${T('clip.hook')}: ${nice(hookTime)}</span>` : ''}
        ${score ? `<span class="cd-viral">🔥 ${score}% ${T('clip.viral')}</span>` : ''}
      </div>
      ${hooks.length ? `<blockquote class="cd-quotes">${hooks.map((h) => `<p>“${esc(h)}”</p>`).join('')}</blockquote>` : ''}
      ${m.title ? `
      <div class="cd-field">
        <b>${T('clip.detailTitle')}</b>
        <span>${esc(m.title)}</span>
        <button class="cd-copy" data-copy-part="title" title="${T('clip.copy')}">⧉</button>
      </div>` : ''}
      ${m.description ? `
      <div class="cd-field">
        <b>${T('clip.detailDesc')}</b>
        <span class="cd-desc">${esc(m.description)}</span>
        <button class="cd-copy" data-copy-part="desc" title="${T('clip.copy')}">⧉</button>
      </div>` : ''}
      <div class="cd-actions">
        <button class="btn btn-purple btn-sm" id="cdPlay">⚡ ${T('clip.play')}</button>
        <button class="btn btn-outline btn-sm" data-copy-part="ts">${T('clip.copyTs')}</button>
        <button class="btn btn-outline btn-sm" data-copy-part="all">${T('clip.copyAll')}</button>
        ${m.transcript ? `<button class="cd-link" id="cdTx">${T('clip.transcriptShow')} ▾</button>` : ''}
      </div>
      ${m.transcript ? `<div class="cd-transcript" id="cdTxBody" hidden>${esc(m.transcript)}</div>` : ''}
    `;
    const play = $('#cdPlay');
    if (play) play.addEventListener('click', () => $('#clPlay').click());
    const tx = $('#cdTx');
    if (tx) tx.addEventListener('click', () => {
      const body = $('#cdTxBody');
      if (!body) return;
      body.hidden = !body.hidden;
      tx.textContent = (body.hidden ? T('clip.transcriptShow') : T('clip.transcriptHide')) + (body.hidden ? ' ▾' : ' ▴');
    });
  }

  document.addEventListener('click', (e) => {
    const copy = e.target.closest('[data-copy-part]');
    if (copy) {
      const text = momentCopy(copy.dataset.copyPart);
      if (text) {
        navigator.clipboard?.writeText(text).then(() => toast(T('clip.copied'))).catch(() => {});
      }
      return;
    }
    const item = e.target.closest('[data-clip-i]');
    if (!item) return;
    pickMoment(Number(item.dataset.clipI) || 0);
  });

  function clipRange() {
    const start = Math.max(0, parseTime($('#clIn').value) ?? 0);
    const limit = clip.mode === 'file' ? (clip.dur || Infinity) : Infinity;
    const fallback = start + clipSeconds();
    const end = Math.min(limit, parseTime($('#clOut').value) ?? fallback);
    return { start, end };
  }

  /* ---------- cari momen ---------- */
  $('#clDetect').addEventListener('click', () => {
    if (clip.mode === 'file') {
      if (clip.file) detectMoments(clip.file);
      else clipStatus(T('clip.pickFirstShort'));
      return;
    }
    analyzeYt();
  });

  async function analyzeYt() {
    const url = $('#clUrl').value.trim();
    const id = ytId(url);
    if (!id) { clipStatus(T('clip.badUrl')); return; }
    const key = localStorage.getItem('sk_ai_key_gemini');
    if (!key) { clipStatus(T('clip.needKey')); return; }

    clip.mode = 'yt';
    clip.yt = id;
    clip.moments = [];
    const btn = $('#clDetect');
    const dur = clipSeconds();
    const n = Number($('#clN').value) || 6;
    const topic = $('#clTopic').value.trim();
    const model = ($('#clModel')?.value || 'gemini-2.5-flash').trim();
    const lang = ($('#clLang')?.value || 'auto').trim();
    const langLine = lang === 'id'
      ? 'Tulis title dan reason dalam bahasa Indonesia.'
      : lang === 'en'
        ? 'Write title and reason in English.'
        : 'Tulis title dan reason dalam bahasa yang dipakai di video.';
    btn.disabled = true;
    btn.textContent = T('clip.watching');
    $('#clMoments').innerHTML = `<p class="hint">${T('clip.geminiWait')}</p>`;
    clipStatus(`${model} · ${n} × ${dur}s`);

    const instruction = [
      'Kamu editor short video. Tonton video YouTube ini dan cari momen paling layak jadi klip pendek.',
      'Balas JSON valid saja, bentuknya: {"moments":[{"start":"mm:ss","end":"mm:ss","title":"...","description":"...","hooks":["...","..."],"hook":"mm:ss","viral":82,"transcript":"..."}]}',
      `Aturan: ${n} momen, tiap klip ${dur} detik, start dan end harus berada di dalam durasi video.`,
      'title = judul klip maksimal 7 kata. description = caption siap posting 2-3 kalimat plus 3 hashtag relevan.',
      'hooks = 2 kutipan kalimat pembuka yang bikin orang berhenti scroll, ambil dari ucapan asli di video.',
      'hook = detik kutipan pertama diucapkan. viral = angka 60-99, perkiraan potensi ramai.',
      'transcript = 1-2 kalimat isi pembicaraan di rentang itu, apa adanya, buat cadangan caption.',
      langLine,
      topic ? `Fokus ke: ${topic}` : 'Pilih momen dengan hook paling kuat: konflik, angka, reaksi, atau punchline.',
      'reason = alasan singkat maksimal 10 kata. Urutkan dari yang paling kuat. Tanpa teks lain di luar JSON.'
    ].join(' ');

    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [
              { text: instruction },
              { fileData: { fileUri: `https://www.youtube.com/watch?v=${id}` } }
            ]
          }],
          generationConfig: { temperature: 0.4, responseMimeType: 'application/json', maxOutputTokens: 4096 }
        })
      });
      const text = await res.text();
      let json = null;
      try { json = JSON.parse(text); } catch {}
      if (!res.ok) throw new Error(`${res.status} · ${json?.error?.message || text.slice(0, 140)}`);
      const raw = (json.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
      const parsed = JSON.parse(raw.replace(/^```[a-z]*\n?/i, '').replace(/```$/, '').trim());
      clip.moments = (parsed.moments || []).filter((m) => m && m.start).slice(0, 12).map((m) => ({
        start: parseTime(m.start) ?? 0,
        end: parseTime(m.end) ?? ((parseTime(m.start) ?? 0) + dur),
        title: m.title || '',
        reason: m.reason || '',
        description: m.description || '',
        hooks: Array.isArray(m.hooks) ? m.hooks.filter(Boolean).slice(0, 3) : [],
        hook: parseTime(m.hook) ?? null,
        viral: Number(m.viral) || 0,
        transcript: m.transcript || ''
      }));
      clip.pick = 0;
      renderMoments();
      $('#clFrame').src = `https://www.youtube.com/embed/${id}?rel=0`;
      widgetMode('yt');
      clipStatus(T('clip.found', { n: clip.moments.length }));
    } catch (err) {
      $('#clMoments').innerHTML = `<p class="hint">${T('clip.failedHint')}</p>`;
      clipStatus(String(err.message || err).slice(0, 180));
    } finally {
      btn.disabled = false;
      btn.textContent = T('clip.find');
    }
  }

  /* ---------- putar ---------- */
  $('#clPlay').addEventListener('click', async () => {
    const { start, end } = clipRange();
    if (end <= start + 0.2) { clipStatus(T('clip.badRange')); return; }
    if (clip.mode === 'yt') {
      if (!clip.yt) return;
      $('#clFrame').src = `https://www.youtube.com/embed/${clip.yt}?rel=0&start=${Math.floor(start)}&autoplay=1`;
      clipStatus(`${fmtTime(start)} – ${fmtTime(end)}`);
      return;
    }
    if (!clip.file) return;
    video.currentTime = start;
    try { await video.play(); } catch {}
    const watch = () => {
      if (video.currentTime >= end || video.ended) { video.pause(); return; }
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  });

  /* ---------- unduh ---------- */
  function pickMime() {
    const list = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
    return list.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  function ytDlpRange(start, end) {
    const url = $('#clUrl').value.trim();
    const name = `clip-${Math.floor(start)}-${Math.floor(end)}`;
    // `%` must be doubled inside a .cmd batch file or cmd eats the template.
    const out = `${name}.%(ext)s`.replace(/%/g, '%%');
    return `yt-dlp -f "bv*+ba/b" --force-keyframes-at-cuts --download-sections "*${fmtTime(start)}-${fmtTime(end)}" -o "${out}" "${url}"`;
  }

  $('#clSave').addEventListener('click', async () => {
    const { start, end } = clipRange();
    if (end <= start + 0.2) { clipStatus(T('clip.badRange')); return; }

    if (clip.mode === 'yt') {
      if (!clip.yt) return;
      const lines = [
        ':: Simpan file ini, lalu jalankan di folder yang sama dengan hasil unduhan.',
        ':: Butuh yt-dlp dan ffmpeg terpasang. Windows: winget install yt-dlp ffmpeg',
        `:: ${T('clip.source')}: ${$('#clUrl').value.trim()}`,
        ytDlpRange(start, end),
        'pause'
      ];
      downloadBlob(new Blob([lines.join('\r\n')], { type: 'text/plain;charset=utf-8' }), `klip-${Math.floor(start)}s.cmd`);
      clipStatus(T('clip.cmdSaved'));
      toast(T('clip.cmdSaved'));
      return;
    }

    if (!clip.file || clip.busy) return;
    const stream = video.captureStream ? video.captureStream() : (video.mozCaptureStream ? video.mozCaptureStream() : null);
    if (!stream || !window.MediaRecorder) { clipStatus(T('clip.noRecorder')); return; }

    clip.busy = true;
    const btn = $('#clSave');
    btn.disabled = true;
    const mime = pickMime();
    let rec;
    try {
      rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 6000000 } : undefined);
    } catch {
      rec = new MediaRecorder(stream);
    }
    const chunks = [];
    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
    const done = new Promise((res) => { rec.onstop = res; });

    video.pause();
    video.currentTime = start;
    await new Promise((res) => { video.onseeked = res; setTimeout(res, 1200); });
    rec.start(200);
    try { await video.play(); } catch {}

    const total = Math.max(0.2, end - start);
    const tick = () => {
      const left = Math.max(0, end - video.currentTime);
      btn.textContent = T('clip.recording', { s: left.toFixed(0) });
      clipStatus(T('clip.recordingHint', { now: fmtTime(video.currentTime), end: fmtTime(end) }));
      if (video.currentTime >= end - 0.05 || video.ended) {
        video.pause();
        try { rec.stop(); } catch {}
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    await done;
    try { stream.getTracks().forEach((t) => t.stop()); } catch {}

    const blob = new Blob(chunks, { type: mime || 'video/webm' });
    const ext = (mime || '').includes('mp4') ? 'mp4' : 'webm';
    const name = (clip.file.name || 'video').replace(/\.[^.]+$/, '');
    downloadBlob(blob, `${name}-${fmtTime(start).replace(/[:.]/g, '')}-${Math.round(total)}s.${ext}`);

    clip.busy = false;
    btn.disabled = false;
    btn.textContent = T('clip.download');
    clipStatus(T('clip.done', { mb: (blob.size / 1024 / 1024).toFixed(1), s: total.toFixed(0) }));
    toast(T('clip.downloaded'));
  });

  /* ============================================================
     PROMPT LIBRARY
     ============================================================ */
  const lib = { q: '', tag: 'all', active: null };

  function libTags() {
    const counts = {};
    PM.forEach((e) => e.tags.forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }

  function libVisible() {
    const q = lib.q.trim().toLowerCase();
    return PM.filter((e) => {
      if (lib.tag !== 'all' && !e.tags.includes(lib.tag)) return false;
      if (!q) return true;
      const hay = [e.title, e.author, e.handle, e.model, ...(e.tags || []), ...(e.prompts || [])]
        .join(' ').toLowerCase();
      return hay.includes(q);
    });
  }

  function renderLibrary() {
    if (!PM.length) return;
    $('#libSub').textContent = T('lib.sub', { n: PM.length });
    $('#libTags').innerHTML = [
      `<button class="chip ${lib.tag === 'all' ? 'active' : ''}" data-lib-tag="all">${T('gaya.all')}<small>${PM.length}</small></button>`,
      ...libTags().map(([t, n]) => `<button class="chip ${lib.tag === t ? 'active' : ''}" data-lib-tag="${t}">${t}<small>${n}</small></button>`)
    ].join('');

    const list = libVisible();
    $('#libEmpty').hidden = list.length > 0;
    $('#libGrid').innerHTML = list.map((e, i) => `
      <article class="lib-card" data-lib="${e.id}" tabindex="0">
        <div class="lib-thumb">
          <img src="${e.poster}" alt="Preview ${esc(e.title)}" loading="${i < 8 ? 'eager' : 'lazy'}" decoding="async">
          <span class="lib-play" aria-hidden="true">▶</span>
          <span class="lib-count">${T(e.prompts.length === 1 ? 'lib.countOne' : 'lib.count', { n: e.prompts.length })}</span>
        </div>
        <div class="lib-meta">
          <b>${esc(e.title)}</b>
          <span>@${esc(e.handle || e.author)}</span>
          <div class="pill-row">${e.tags.slice(0, 3).map((t) => `<span class="pill">${t}</span>`).join('')}</div>
        </div>
      </article>
    `).join('');
  }

  $('#libSearch').addEventListener('input', (e) => { lib.q = e.target.value; renderLibrary(); });
  $('#libTags').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lib-tag]');
    if (!b) return;
    lib.tag = b.dataset.libTag;
    renderLibrary();
  });

  document.addEventListener('click', (e) => {
    const card = e.target.closest('[data-lib]');
    if (card) { openLib(card.dataset.lib); return; }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const card = document.activeElement && document.activeElement.closest('[data-lib]');
    if (card) openLib(card.dataset.lib);
  });

  const libModal = $('#libModal');
  const libVideo = $('#libVideo');

  function openLib(id) {
    const e = PM.find((x) => x.id === id);
    if (!e) return;
    lib.active = e;
    $('#libTitle').textContent = e.title;
    $('#libAuthor').textContent = e.author || e.handle;
    const handle = $('#libHandle');
    handle.textContent = '@' + (e.handle || e.author);
    handle.href = e.url;
    $('#libPills').innerHTML = e.tags.map((t) => `<span class="pill">${t}</span>`).join('');
    $('#libStats').textContent = [e.model, e.iterations, e.posted].filter(Boolean).join(' · ');
    $('#libSource').href = e.url;

    $('#libVideoFallback').hidden = true;
    if (e.video) {
      libVideo.hidden = false;
      libVideo.src = e.video;
      libVideo.poster = e.poster;
      const p = libVideo.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      libVideo.hidden = true;
      libVideo.removeAttribute('src');
      $('#libVideoFallback').hidden = false;
    }

    $('#libPrompts').innerHTML = e.prompts.map((text, i) => `
      <div class="lib-prompt">
        <div class="lib-prompt-head">
          <span>${T('lib.promptN', { n: i + 1 })}</span>
          <span class="lib-prompt-actions">
            <button class="btn btn-ghost btn-sm" data-copy="${i}">${T('common.copy')}</button>
            <button class="btn btn-neon btn-sm" data-cus="${i}">${T('lib.customize')}</button>
          </span>
        </div>
        <pre class="lib-prompt-text" data-prompt="${i}"></pre>
      </div>
    `).join('');
    $$('#libPrompts .lib-prompt-text').forEach((pre) => {
      pre.textContent = e.prompts[Number(pre.dataset.prompt)] || '';
    });

    libModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLib() {
    try { libVideo.pause(); } catch {}
    libVideo.removeAttribute('src');
    libModal.hidden = true;
    document.body.style.overflow = '';
    lib.active = null;
  }

  $$('[data-lib-close]').forEach((b) => b.addEventListener('click', closeLib));
  libModal.addEventListener('click', (e) => { if (e.target === libModal) closeLib(); });

  libVideo.addEventListener('error', () => {
    $('#libVideoFallback').hidden = false;
  });

  libModal.addEventListener('click', (e) => {
    const copy = e.target.closest('[data-copy]');
    if (copy && lib.active) {
      copyText(lib.active.prompts[Number(copy.dataset.copy)] || '');
      return;
    }
    const cusBtn = e.target.closest('[data-cus]');
    if (cusBtn && lib.active) {
      openCustomize(lib.active, Number(cusBtn.dataset.cus));
    }
  });

  $('#libCopyAll').addEventListener('click', () => {
    if (!lib.active) return;
    copyText(lib.active.prompts.map((t, i) => T('lib.promptN', { n: i + 1 }) + ':\n' + t).join('\n\n'));
  });

  $('#libCustomize').addEventListener('click', () => {
    if (lib.active) openCustomize(lib.active, 0);
  });

  /* ============================================================
     CUSTOMIZE
     ============================================================ */
  const cus = { entry: null, base: '' };
  const cusModal = $('#cusModal');

  function openCustomize(entry, index) {
    cus.entry = entry;
    cus.base = entry.prompts[index] || entry.prompts[0] || '';
    $('#cusCredit').textContent = T('cus.credit', { title: entry.title, handle: entry.handle || entry.author });
    $('#cusSubject').value = '';
    $('#cusAction').value = '';
    $('#cusSetting').value = '';
    $('#cusCamera').value = '';
    $('#cusMood').value = '';
    $('#cusLang').value = lang;
    buildCustomize();
    cusModal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#cusSubject').focus(), 60);
  }

  function buildCustomize() {
    const subject = $('#cusSubject').value.trim();
    const action = $('#cusAction').value.trim();
    const setting = $('#cusSetting').value.trim();
    const camera = $('#cusCamera').value.trim();
    const mood = $('#cusMood').value.trim();
    const dur = $('#cusDur').value;
    const ratio = $('#cusRatio').value;
    const outLang = $('#cusLang').value;

    const base = cus.base.trim();
    const lines = outLang === 'en'
      ? [
          subject ? `Subject: ${subject}` : 'Subject: keep the base prompt subject',
          action ? `Action: ${action}` : '',
          setting ? `Setting: ${setting}` : '',
          camera ? `Camera: ${camera}` : '',
          mood ? `Mood: ${mood}` : '',
          `Duration: ${dur} seconds`,
          `Aspect ratio: ${ratio}`,
          'Keep the original style, pacing, transitions and sound design of the base prompt. Swap the subject and details for the ones above. Output the final prompt only, ready to paste.'
        ]
      : [
          subject ? `Subjek: ${subject}` : 'Subjek: pakai subjek dari prompt dasar',
          action ? `Aksi: ${action}` : '',
          setting ? `Setting: ${setting}` : '',
          camera ? `Kamera: ${camera}` : '',
          mood ? `Mood: ${mood}` : '',
          `Durasi: ${dur} detik`,
          `Rasio: ${ratio}`,
          'Pertahankan gaya, tempo, transisi, dan desain suara dari prompt dasar. Ganti subjek dan detailnya sesuai poin di atas. Balas hanya prompt final yang siap ditempel.'
        ];
    const clean = lines.filter(Boolean).join('\n');
    $('#cusOut').value = (base ? base + '\n\n---\n\n' : '') + clean;
  }

  ['#cusSubject', '#cusAction', '#cusSetting', '#cusCamera', '#cusMood'].forEach((sel) => {
    $(sel).addEventListener('input', buildCustomize);
  });
  ['#cusDur', '#cusRatio', '#cusLang'].forEach((sel) => {
    $(sel).addEventListener('change', buildCustomize);
  });

  function closeCustomize() {
    cusModal.hidden = true;
    document.body.style.overflow = '';
    cus.entry = null;
    cus.base = '';
  }
  $$('[data-cus-close]').forEach((b) => b.addEventListener('click', closeCustomize));
  cusModal.addEventListener('click', (e) => { if (e.target === cusModal) closeCustomize(); });

  $('#cusCopy').addEventListener('click', () => copyText($('#cusOut').value));
  $('#cusReset').addEventListener('click', () => {
    $('#cusSubject').value = '';
    $('#cusAction').value = '';
    $('#cusSetting').value = '';
    $('#cusCamera').value = '';
    $('#cusMood').value = '';
    buildCustomize();
  });

  $('#cusSaveKarya').addEventListener('click', () => {
    const subject = $('#cusSubject').value.trim();
    if (!subject) { toast(T('cus.needSubject')); $('#cusSubject').focus(); return; }
    if (!cus.entry) return;
    const works = store.get(LS.works, []);
    works.unshift({
      id: 'w' + Date.now(),
      name: userName(),
      title: subject,
      desc: 'Customize dari prompt library: ' + cus.entry.title,
      prompt: $('#cusOut').value,
      link: '',
      cover: cus.entry.poster,
      created: new Date().toISOString()
    });
    store.set(LS.works, works);
    closeCustomize();
    closeLib();
    toast(T('cus.saved'));
    if (currentRoute() === 'karya') renderKarya();
    if (currentRoute() === 'render') renderRender();
  });

  /* ============================================================
     KARYA
     ============================================================ */
  const karyaForm = $('#karyaForm');

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderKarya() {
    const works = store.get(LS.works, []);
    $('#karyaCount').textContent = T(works.length === 1 ? 'karya.countOne' : 'karya.count', { n: works.length });
    $('#karyaEmpty').hidden = works.length > 0;
    $('#karyaGrid').innerHTML = works.map((w) => `
      <article class="karya-card">
        ${w.cover ? `<div class="karya-cover"><img src="${esc(w.cover)}" alt="" loading="lazy" decoding="async"></div>` : ''}
        <div class="karya-body">
          <h3>${esc(w.title)}</h3>
          <p class="karya-by">${esc(w.name)}</p>
          ${w.desc ? `<p class="karya-desc">${esc(w.desc)}</p>` : ''}
          ${w.prompt ? `<details class="karya-prompt"><summary>${T('karya.showPrompt')}</summary><pre>${esc(w.prompt)}</pre></details>` : `<p class="hint">${T('karya.noPrompt')}</p>`}
          <div class="karya-actions">
            ${w.link ? `<a class="btn btn-outline btn-sm" href="${esc(w.link)}" target="_blank" rel="noopener">${T('common.open')}</a>` : ''}
            <button class="btn btn-ghost btn-sm" data-work-del="${w.id}">${T('common.delete')}</button>
          </div>
        </div>
      </article>
    `).join('');
  }

  $('#karyaAdd').addEventListener('click', () => {
    karyaForm.hidden = !karyaForm.hidden;
    if (!karyaForm.hidden) {
      $('#karyaNama').value = localStorage.getItem(LS.name) || '';
      $('#karyaJudul').focus();
    }
  });
  $('#karyaCancel').addEventListener('click', () => { karyaForm.hidden = true; });

  karyaForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#karyaNama').value.trim();
    const title = $('#karyaJudul').value.trim();
    if (!name || !title) { toast(T('karya.required')); return; }
    localStorage.setItem(LS.name, name);
    const works = store.get(LS.works, []);
    works.unshift({
      id: 'w' + Date.now(),
      name,
      title,
      desc: $('#karyaDesc').value.trim(),
      prompt: $('#karyaPrompt').value.trim(),
      link: $('#karyaLink').value.trim(),
      cover: $('#karyaCover').value.trim(),
      created: new Date().toISOString()
    });
    store.set(LS.works, works);
    karyaForm.reset();
    karyaForm.hidden = true;
    toast(T('karya.saved'));
    renderKarya();
    renderBeranda();
  });

  $('#karyaGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-work-del]');
    if (!b) return;
    if (!confirm(T('karya.confirm'))) return;
    const works = store.get(LS.works, []).filter((w) => w.id !== b.dataset.workDel);
    store.set(LS.works, works);
    toast(T('karya.deleted'));
    renderKarya();
  });

  /* ============================================================
     LEMO OPUSCAR — 99 film styles
     Source: lemomo-ai/lemo-opuscar (LemoLab x Claude Opus 5.5)
     Style prompts CC BY-NC 4.0, credited + linked back.
     ============================================================ */
  const LEMO = window.LEMO || { cats: [], styles: [], gallery: '', media: '', films: '' };
  const lemoState = { cat: 'all', q: '' };

  function lemoThumb(s) { return `${LEMO.media}thumb/${s.slug}-480.webp`; }
  function lemoPoster(s) { return `${LEMO.media}films/${s.slug}/poster-1280.avif`; }
  function lemoStill(s, n) { return `${LEMO.media}films/${s.slug}/still-${n}-640.webp`; }
  function lemoVideoSrc(s) { return `${LEMO.films}${s.slug}.mp4`; }

  function lemoStyleBlock(s) {
    return [
      `Gaya visual: ${s.name}${s.cn ? ' (' + s.cn + ')' : ''}.`,
      `Ciri gaya: ${s.line}`,
      `Cocok untuk: ${(s.uses || []).join(', ')}.`,
      `Acuan gerak dan warna: ${LEMO.gallery}styles/${s.slug}/`,
      'Aturan: semua gambar dibuat dari kode (canvas/WebGL, SVG, three.js, atau Remotion). Tanpa model video, tanpa footage stok.',
      'Ikuti palet, tekstur, tempo, dan cara kamera bergerak dari ciri gaya di atas. Jangan campur gaya lain.'
    ].join('\n');
  }

  /* Blok yang masuk ke MASTER di Racik. Ditulis sebagai lapisan visual di atas
     gaya Studio Kilat, lengkap dengan aturan siapa menang kalau bentrok. */
  function lemoRacikBlock(s) {
    return [
      'GAYA FILM TAMBAHAN (Lemo-Opuscar) — lapisan visual, prioritas di atas ARAH VISUAL:',
      `Nama gaya film: ${s.name}${s.cn ? ' · ' + s.cn : ''}`,
      `Film contoh: ${s.film} (${fmtDur(s.dur)}) — ${LEMO.gallery}styles/${s.slug}/`,
      `Ciri visual: ${s.line}`,
      `Cocok untuk: ${(s.uses || []).join(', ')}.`,
      '',
      'CARA GABUNG (pakai urutan ini):',
      '1. Struktur, durasi, jumlah shot, bahasa, dan format keluaran tetap ikut aturan utama di atas.',
      '2. Palet, tekstur, tempo potongan, dan gerak kamera ikut gaya film ini.',
      '3. Kalau butir 2 bentrok dengan ARAH VISUAL, gaya film yang menang.',
      '4. Kalau butir 1 bentrok dengan kebiasaan gaya film, aturan utama yang menang.',
      '5. Semua gambar dibuat dari kode: canvas/WebGL, SVG, three.js, atau Remotion. Tanpa model video, tanpa footage stok.',
      '6. Penutup berhenti di frame terakhir dengan bahasa visual gaya film, bukan fade ke hitam.',
      '7. Jangan campur gaya film lain. Satu gaya film per video.'
    ].join('\n');
  }

  function lemoCard(s, idx) {
    return `
      <article class="lemo-card" data-lemo="${s.slug}" tabindex="0">
        <div class="lemo-thumb">
          <img src="${lemoThumb(s)}" alt="" loading="${idx < 8 ? 'eager' : 'lazy'}" decoding="async" width="480" height="270">
          <span class="lemo-play" aria-hidden="true">▶</span>
          <span class="lemo-time">${fmtDur(s.dur)}</span>
        </div>
        <div class="lemo-body">
          <div class="lemo-top">
            <span class="lemo-num">${pad(s.i)}</span>
            <span class="lemo-cat">${esc(catLabel(s.cat))}</span>
          </div>
          <h3>${esc(s.name)}</h3>
          <p class="lemo-cn">${esc(s.cn)}</p>
          <p class="lemo-film">${esc(s.film)}</p>
          <p class="lemo-line">${esc(s.line)}</p>
          <div class="lemo-uses">${(s.uses || []).slice(0, 3).map((u) => `<span>${esc(u)}</span>`).join('')}</div>
          ${s.img ? '<span class="lemo-flag">butuh image tool</span>' : ''}
        </div>
      </article>`;
  }

  function catLabel(id) {
    const c = (LEMO.cats || []).find((x) => x.id === id);
    return c ? c.label : id;
  }

  function fmtDur(d) {
    const n = Math.round(Number(d) || 0);
    return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  }

  function lemoVisible() {
    const q = lemoState.q.toLowerCase();
    return (LEMO.styles || []).filter((s) => {
      if (lemoState.cat !== 'all' && s.cat !== lemoState.cat) return false;
      if (!q) return true;
      return [s.name, s.cn, s.film, s.line, s.cat, catLabel(s.cat), ...(s.uses || []), ...(s.aka || [])]
        .join(' ').toLowerCase().includes(q);
    });
  }

  function renderLemo() {
    const cats = [{ id: 'all', label: T('lemo.all'), n: (LEMO.styles || []).length }].concat(LEMO.cats || []);
    $('#lemoCats').innerHTML = cats.map((c) => `
      <button class="chip ${lemoState.cat === c.id ? 'active' : ''}" data-lemo-cat="${c.id}">
        ${esc(c.label)}<b>${c.n}</b>
      </button>`).join('');
    const list = lemoVisible();
    $('#lemoEmpty').hidden = list.length > 0;
    $('#lemoGrid').innerHTML = list.map((s, i) => lemoCard(s, i)).join('');
  }

  let lemoOpen = null;

  function lemoLoadVideo(s) {
    const vid = $('#lemoVideo');
    if (!vid) return;
    $('#lemoVideoFallback').hidden = true;
    $('#lemoVideoLink').href = lemoVideoSrc(s);
    vid.hidden = false;
    vid.poster = lemoPoster(s);
    if (vid.dataset.slug !== s.slug) {
      vid.dataset.slug = s.slug;
      vid.src = lemoVideoSrc(s);
      vid.load();
    }
    const p = vid.play();
    if (p && p.catch) p.catch(() => {});
  }

  function lemoVideoFailed() {
    const vid = $('#lemoVideo');
    vid.hidden = true;
    vid.removeAttribute('src');
    vid.dataset.slug = '';
    $('#lemoVideoFallback').hidden = false;
  }

  function openLemo(slug) {
    const s = (LEMO.styles || []).find((x) => x.slug === slug);
    if (!s) return;
    lemoOpen = s;
    $('#lemoCat').textContent = catLabel(s.cat);
    $('#lemoNum').textContent = '#' + pad(s.i);
    $('#lemoTitle').textContent = s.name;
    $('#lemoFilm').textContent = `${s.film} · ${s.cn}`;
    $('#lemoLine').textContent = s.line;
    $('#lemoPills').innerHTML = [
      `<span class="pill">${esc(catLabel(s.cat))}</span>`,
      `<span class="pill">${fmtDur(s.dur)}</span>`,
      s.img ? '<span class="pill hp">butuh image tool</span>' : '',
      s.by ? `<span class="pill">${T('lemo.by')} ${esc(s.by)}</span>` : ''
    ].join('');
    $('#lemoUses').textContent = (s.uses || []).length ? `${T('lemo.uses')} ${s.uses.join(' · ')}` : '';
    $('#lemoStills').innerHTML = [0, 1, 2, 3].map((n) => `
      <a class="lemo-still" href="${LEMO.gallery}styles/${s.slug}/" target="_blank" rel="noopener">
        <img src="${lemoStill(s, n)}" alt="Still ${n + 1} ${esc(s.film)}" loading="lazy" decoding="async">
      </a>`).join('');
    lemoLoadVideo(s);
    $('#lemoTopic').value = '';
    $('#lemoPrompt').value = lemoPrompt(s);
    $('#lemoSource').href = `${LEMO.gallery}styles/${s.slug}/`;
    $('#lemoModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function lemoPrompt(s) {
    const topic = $('#lemoTopic').value.trim() || 'topik video lu';
    const dur = $('#lemoDur').value;
    return [
      `Buat film pendek ${dur} detik bergaya "${s.name}" tentang: ${topic}.`,
      '',
      lemoStyleBlock(s),
      '',
      'Struktur:',
      '1. Hook 3 detik pertama yang langsung kelihatan.',
      '2. Isi: tiga sampai lima beat, satu ide per beat.',
      '3. Bukti atau demo di bagian tengah, bukan di akhir.',
      '4. Penutup yang berhenti di frame terakhir, bukan fade ke hitam.',
      '',
      `Render 30 fps, rasio 9:16, durasi persis ${dur} detik, 1080 × 1920.`,
      'Balas dengan kode lengkap yang langsung jalan, plus teks layar dan narasi.'
    ].join('\n');
  }

  function closeLemo() {
    const vid = $('#lemoVideo');
    if (vid) {
      try { vid.pause(); } catch {}
      vid.removeAttribute('src');
      vid.dataset.slug = '';
      vid.hidden = true;
    }
    $('#lemoModal').hidden = true;
    document.body.style.overflow = '';
    lemoOpen = null;
  }

  const lemoModalEl = $('#lemoModal');
  if (lemoModalEl) lemoModalEl.addEventListener('click', (e) => {
    if (e.target === lemoModalEl) closeLemo();
  });
  const lemoVidEl = $('#lemoVideo');
  if (lemoVidEl) lemoVidEl.addEventListener('error', lemoVideoFailed);

  document.addEventListener('click', (e) => {
    const cat = e.target.closest('[data-lemo-cat]');
    if (cat) {
      lemoState.cat = cat.dataset.lemoCat;
      renderLemo();
      return;
    }
    const card = e.target.closest('[data-lemo]');
    if (card) {
      openLemo(card.dataset.lemo);
      return;
    }
    if (e.target.closest('[data-lemo-close]')) closeLemo();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches?.('[data-lemo]')) {
      e.preventDefault();
      openLemo(e.target.dataset.lemo);
    }
  });

  const lemoSearch = $('#lemoSearch');
  if (lemoSearch) lemoSearch.addEventListener('input', () => {
    lemoState.q = lemoSearch.value.trim();
    renderLemo();
  });

  const lemoTopic = $('#lemoTopic');
  if (lemoTopic) lemoTopic.addEventListener('input', () => {
    if (lemoOpen) $('#lemoPrompt').value = lemoPrompt(lemoOpen);
  });
  const lemoDur = $('#lemoDur');
  if (lemoDur) lemoDur.addEventListener('change', () => {
    if (lemoOpen) $('#lemoPrompt').value = lemoPrompt(lemoOpen);
  });

  const lemoCopyBtn = $('#lemoCopy');
  if (lemoCopyBtn) lemoCopyBtn.addEventListener('click', () => {
    copyText($('#lemoPrompt').value);
    toast(T('lemo.copied'));
  });

  const lemoRacikBtn = $('#lemoRacik');
  if (lemoRacikBtn) lemoRacikBtn.addEventListener('click', () => {
    if (!lemoOpen) return;
    const topic = $('#lemoTopic').value.trim();
    $('#rcLemo').value = lemoOpen.slug;
    if ($('#rcMode')) $('#rcMode').value = 'lemo';
    if (topic) $('#rcTopik').value = topic;
    if (lemoDur) $('#rcDurasi').value = $('#lemoDur').value;
    closeLemo();
    location.hash = '#/racik';
    setTimeout(() => { applyRacikMode(); buildRacik(); }, 80);
  });

  const lemoSelect = $('#rcLemo');
  if (lemoSelect) {
    const groups = (LEMO.cats || []).map((c) => {
      const opts = (LEMO.styles || []).filter((s) => s.cat === c.id)
        .map((s) => `<option value="${s.slug}">${esc(s.name)}</option>`).join('');
      return `<optgroup label="${esc(c.label)}">${opts}</optgroup>`;
    }).join('');
    lemoSelect.insertAdjacentHTML('beforeend', groups);
  }

  function lemoPackMd() {
    const styles = LEMO.styles || [];
    const catLabelOf = (id) => catLabel(id);
    const byCat = (LEMO.cats || []).map((c) => {
      const list = styles.filter((s) => s.cat === c.id);
      return `${catLabelOf(c.id)} (${list.length}): ${list.map((s) => s.name).join(' · ')}`;
    });
    const head = [
      '# Studio Kilat × Lemo-Opuscar — paket 99 gaya film',
      '',
      `Sumber: ${LEMO.gallery}`,
      `Repo: ${LEMO.source}`,
      'Pembuat: LemoLab × Claude Opus 5.5.',
      '',
      'Isi paket: 99 gaya film dalam 15 kategori, satu blok arahan visual per gaya,',
      'dan mesin prompt siap tempel. Semua film dibuat dari kode, tanpa model video.',
      '',
      'Lisensi prompt gaya: CC BY-NC 4.0. Paket ini cara pakai + tautan balik,',
      'bukan salinan penuh file STYLE.md dari repo aslinya.',
      '',
      '## Cara pakai',
      '',
      '1. Pilih gaya dari daftar di bawah, catat nomornya.',
      '2. Ganti `topik`, `durasi`, dan `bahasa` di prompt dasar.',
      '3. Tempel blok arahan visual gaya pilihan tepat di bawah prompt dasar.',
      '4. Minta agent menulis kode render lengkap: canvas/WebGL, SVG, three.js, atau Remotion.',
      '5. Render 30 fps, 1080 × 1920 untuk vertikal, atau 1920 × 1080 untuk lebar.',
      '',
      '## Aturan dasar untuk semua gaya',
      '',
      '- Semua gambar dibuat dari kode. Tanpa model video, tanpa footage stok, tanpa stok foto.',
      '- Satu gaya per video. Jangan campur palet atau tekstur dari gaya lain.',
      '- Durasi mengikuti angka, bukan perkiraan. Hook tiga detik pertama harus kelihatan.',
      '- Kamera bergerak dengan alasan: dorong, geser, atau orbit. Bukan gerak acak.',
      '- Teks layar minimal, satu ide per beat.',
      '- Berhenti di frame terakhir, bukan fade ke hitam.',
      '',
      '## Prompt dasar',
      '',
      '```text',
      'Buat film pendek {durasi} detik bergaya "{nama gaya}" tentang: {topik}.',
      '',
      '{blok arahan visual gaya}',
      '',
      'Struktur:',
      '1. Hook 3 detik pertama yang langsung kelihatan.',
      '2. Isi: tiga sampai lima beat, satu ide per beat.',
      '3. Bukti atau demo di bagian tengah, bukan di akhir.',
      '4. Penutup yang berhenti di frame terakhir, bukan fade ke hitam.',
      '',
      'Render 30 fps, rasio {9:16 atau 16:9}, durasi persis {durasi} detik, {1080×1920 atau 1920×1080}.',
      'Balas dengan kode lengkap yang langsung jalan, plus teks layar dan narasi.',
      '```',
      '',
      '## Peta kategori',
      '',
      ...byCat.map((l) => `- ${l}`),
      '',
      '## 99 gaya',
      ''
    ];
    const body = styles.map((s) => [
      `### ${String(s.i).padStart(2, '0')}. ${s.name}${s.cn ? ` · ${s.cn}` : ''}`,
      '',
      `- Kategori: ${catLabelOf(s.cat)}`,
      `- Demo: ${s.film} · ${fmtDur(s.dur)}`,
      `- Ringkasan: ${s.line}`,
      `- Cocok untuk: ${(s.uses || []).join(', ') || '-'}`,
      s.img ? '- Catatan: butuh alat pembuat gambar untuk sebagian aset.' : '',
      s.by ? `- Kontributor: ${s.by}` : '',
      `- Halaman gaya: ${LEMO.gallery}styles/${s.slug}/`,
      `- Video: ${lemoVideoSrc(s)}`,
      `- Poster: ${lemoPoster(s)}`,
      '',
      '```text',
      lemoStyleBlock(s),
      '```',
      ''
    ].filter((l) => l !== '').join('\n'));
    const tail = [
      '',
      '## Acuan',
      '',
      '- Galeri resmi: ' + LEMO.gallery,
      '- Repo: ' + LEMO.source,
      '- Tiap gaya punya file STYLE.md di repo; paket ini tidak menyalinnya.',
      ''
    ];
    return [...head, ...body, ...tail].join('\n');
  }

  function lemoPackCard() {
    const n = (LEMO.styles || []).length;
    const c = (LEMO.cats || []).length;
    return `
      <article class="pack-card" style="--tint:#6a4cf51f">
        <div class="pill-row">
          <span class="pill hp">${n} gaya film</span>
          <span class="pill">${c} kategori</span>
          <span class="pill">1 file markdown</span>
        </div>
        <h3>Lemo Opuscar</h3>
        <p>99 gaya film dari LemoLab × Claude Opus 5.5: caption news, berita 1920-an, montase, kartun krayon, neon, diorama 3D, peta data. Semua dibuat dari kode.</p>
        <p class="pack-fams">Mesin prompt + blok arahan visual per gaya</p>
        <p class="skill-cover">${(LEMO.styles || []).slice(0, 34).map((s) => s.name).join(' · ')} · dan 65 lainnya</p>
        <p class="skill-deps">Setiap gaya: ringkasan visual, kata pakai, durasi, halaman gaya, video demo, poster, plus blok prompt siap tempel.</p>
        <p class="skill-note">Prompt gaya CC BY-NC 4.0. Paket berisi cara pakai dan tautan balik, bukan salinan STYLE.md.</p>
        <button class="btn btn-purple btn-sm" data-lemo-pack>${T('skill.download')}</button>
      </article>
    `;
  }

  /* ============================================================
     RACIK
     ============================================================ */
  const CAM = window.KAMERA || { angles: [], moves: [], directors: [], texts: [], block: () => '' };

  function fillCameraSelects(force) {
    const opt = (v, label) => `<option value="${v}">${label}</option>`;
    const keep = (sel) => (document.querySelector(sel) ? document.querySelector(sel).value : '');
    const vals = { a: keep('#rcAngle'), m: keep('#rcMove'), d: keep('#rcDirector'), t: keep('#rcText') };
    if ($('#rcAngle') && (force || $('#rcAngle').options.length <= 1)) {
      $('#rcAngle').innerHTML = opt('', T('racik.camAuto'))
        + CAM.angles.map((a) => opt(a.id, `${a.n} · ${a.idn}`)).join('');
      $('#rcAngle').value = vals.a;
    }
    if ($('#rcMove') && (force || $('#rcMove').options.length <= 1)) {
      $('#rcMove').innerHTML = opt('', T('racik.camAuto'))
        + CAM.moves.map((m) => opt(m.id, `${m.n} · ${m.idn}`)).join('');
      $('#rcMove').value = vals.m;
    }
    if ($('#rcDirector') && (force || $('#rcDirector').options.length <= 1)) {
      $('#rcDirector').innerHTML = opt('', T('racik.camNone'))
        + CAM.directors.map((d) => opt(d.id, `${d.n} · ${d.ar}`)).join('');
      $('#rcDirector').value = vals.d;
    }
    if ($('#rcText') && (force || $('#rcText').options.length <= 1)) {
      $('#rcText').innerHTML = opt('', T('racik.camNone'))
        + CAM.texts.map((t) => opt(t.id, `${t.n} · ${t.note}`)).join('');
      $('#rcText').value = vals.t;
    }
  }

  function camSel() {
    return {
      angle: $('#rcAngle') ? $('#rcAngle').value : '',
      move: $('#rcMove') ? $('#rcMove').value : '',
      director: $('#rcDirector') ? $('#rcDirector').value : '',
      text: $('#rcText') ? $('#rcText').value : '',
      real: $('#rcReal') ? $('#rcReal').checked : false
    };
  }

  function camBlock() {
    const sel = camSel();
    if (!sel.angle && !sel.move && !sel.director && !sel.text && !sel.real) return '';
    try { localStorage.setItem('sk_racik_cam', JSON.stringify(sel)); } catch {}
    return CAM.block(sel);
  }

  function restoreCam() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('sk_racik_cam') || 'null'); } catch {}
    if (!saved) return;
    if ($('#rcAngle') && CAM.byId(CAM.angles, saved.angle)) $('#rcAngle').value = saved.angle;
    if ($('#rcMove') && CAM.byId(CAM.moves, saved.move)) $('#rcMove').value = saved.move;
    if ($('#rcDirector') && CAM.byId(CAM.directors, saved.director)) $('#rcDirector').value = saved.director;
    if ($('#rcText') && CAM.byId(CAM.texts, saved.text)) $('#rcText').value = saved.text;
    if ($('#rcReal')) $('#rcReal').checked = !!saved.real;
  }

  function fillRacikStyles() {
    const pack = D.packs.find((p) => p.id === $('#rcCat').value) || D.packs[0];
    const list = packStyles(pack);
    $('#rcGaya').innerHTML = list
      .map((s) => `<option value="${s.id}">${s.name}</option>`).join('');
    updateRacikRef();
  }

  function renderRacik() {
    const sel = $('#rcCat');
    if (sel.options.length === 0) {
      sel.innerHTML = D.packs
        .map((p) => `<option value="${p.id}">${p.name}</option>`).join('');
    }
    if ($('#rcGaya').options.length === 0) fillRacikStyles();
    fillCameraSelects();
    restoreCam();
    if ($('#rcMode')) {
      let saved = 'studio';
      try { saved = localStorage.getItem('sk_racik_mode') || 'studio'; } catch {}
      if (['studio', 'lemo', 'mix'].includes(saved)) $('#rcMode').value = saved;
    }
    if ($('#rcWeb')) {
      let web = true;
      try { web = localStorage.getItem('sk_racik_web') !== '0'; } catch {}
      $('#rcWeb').checked = web;
    }
    updateRacikRef();
    applyRacikMode();
  }

  function racikStyle() {
    const pack = D.packs.find((p) => p.id === $('#rcCat').value) || D.packs[0];
    return packStyles(pack).find((s) => s.id === $('#rcGaya').value)
      || packStyles(pack)[0]
      || D.styles[0];
  }

  function updateRacikRef() {
    const mode = racikMode();
    const ref = $('#rcRef');
    const studioSlot = $('#rcRefStudio');
    const lemoSlot = $('#rcRefLemo');
    const showStudio = mode !== 'lemo';
    const showLemo = mode !== 'studio';
    if (!ref) return;

    if ($('#rcRefMode')) {
      $('#rcRefMode').textContent = T(mode === 'lemo' ? 'racik.refModeLemo' : mode === 'mix' ? 'racik.refModeMix' : 'racik.refModeStudio');
    }
    if (studioSlot) studioSlot.hidden = !showStudio;
    if (lemoSlot) lemoSlot.hidden = !showLemo;
    ref.hidden = !showStudio && !showLemo;

    const style = racikStyle();
    const vid = $('#rcVideo');
    const empty = $('#rcRefEmpty');
    const clip = showStudio && style ? clipOf(style.id) : null;

    if (showStudio && style) {
      $('#rcRefName').textContent = style.name;
      if (clip) {
        const src = `videos/${clip}.mp4`;
        if (vid.getAttribute('src') !== src) {
          vid.src = src;
          vid.poster = `videos/thumb/${style.id}.jpg`;
          try { vid.load(); } catch {}
        }
        vid.hidden = false;
        empty.hidden = true;
        const play = vid.play();
        if (play && play.catch) play.catch(() => {});
        $('#rcRefHint').textContent = T('racik.refHintStudio');
      } else {
        try { vid.pause(); } catch {}
        vid.removeAttribute('src');
        vid.hidden = true;
        empty.hidden = false;
        $('#rcRefHint').textContent = T('racik.refNoClip');
      }
    } else {
      try { vid.pause(); } catch {}
      vid.removeAttribute('src');
      try { vid.load(); } catch {}
      vid.hidden = true;
    }

    if (showLemo) updateLemoRef();
    else {
      const lv = $('#rcLemoVideo');
      if (lv) {
        try { lv.pause(); } catch {}
        lv.removeAttribute('src');
        try { lv.load(); } catch {}
        lv.hidden = true;
      }
    }
  }

  function updateLemoRef() {
    const slot = $('#rcRefLemo');
    const vid = $('#rcLemoVideo');
    const nameEl = $('#rcLemoRefName');
    const emptyEl = $('#rcLemoRefEmpty');
    const hintEl = $('#rcLemoRefHint');
    if (!slot || !vid) return;
    slot.hidden = false;
    const s = currentLemo();
    if (!s) {
      try { vid.pause(); } catch {}
      vid.removeAttribute('src');
      vid.hidden = true;
      emptyEl.hidden = false;
      nameEl.textContent = '—';
      hintEl.textContent = '';
      return;
    }
    nameEl.textContent = s.name;
    const src = lemoVideoSrc(s);
    if (vid.getAttribute('src') !== src) {
      vid.src = src;
      vid.poster = lemoPoster(s);
      try { vid.load(); } catch {}
    }
    vid.hidden = false;
    emptyEl.hidden = true;
    const play = vid.play();
    if (play && play.catch) play.catch(() => {});
    hintEl.textContent = T('racik.refHintLemo', { film: s.film, dur: fmtDur(s.dur) });
  }

  function racikWeb() {
    return $('#rcWeb') ? $('#rcWeb').checked : true;
  }

  /* Blok kontrak zip. Kalau toggle "render via web" mati, blok ini tidak dikirim. */
  function renderBlockText(dur) {
    return [
      'PAKET RENDER (harus bisa di-zip dan langsung jadi MP4):',
      '- Struktur: index.html di akar zip, plus folder aset di sebelahnya. Tanpa server, tanpa build step.',
      '- index.html wajib punya window.renderAtTime(t): satu fungsi yang menggambar frame detik ke-t secara langsung, tanpa menunggu requestAnimationFrame dan tanpa animasi berjalan sendiri.',
      '- Semua waktu dihitung dari t, bukan dari Date.now, performance.now, atau counter internal. Frame ke-n harus identik tiap kali diminta.',
      '- Kanvas tunggal, ukuran tetap sesuai target, preserveDrawingBuffer aktif untuk WebGL.',
      '- Audio satu file di akar zip. Durasi video mengikuti panjang audio.',
      '- Tanpa dependensi CDN wajib; pustaka yang dipakai harus ikut di dalam zip.',
      `- Total durasi tepat ${dur} detik, frame terakhir = detik ${dur}.`,
      '',
      'Hasil akhir: satu zip yang bisa langsung diunggah ke halaman Render Studio Kilat dan keluar sebagai MP4.'
    ].join('\n');
  }

  function buildRacik() {
    const mode = racikMode();
    if (mode === 'lemo') {
      let lemo = currentLemo();
      if (!lemo) {
        const first = (LEMO.styles || [])[0];
        if ($('#rcLemo') && first) { $('#rcLemo').value = first.slug; lemo = first; updateLemoHint(); }
      }
      if (!lemo) { toast(T('racik.pickLemo')); return; }
      $('#rcOut').value = lemoOnlyPrompt(lemo);
      toast(T('racik.ready', { name: lemo.name }));
      return;
    }
    const style = racikStyle();
    const fam = D.skills.find((k) => k.id === style.skill);
    const fx = Object.assign({}, FX_DEFAULT, (window.STUDIO_FX || {})[style.id] || {});
    const lemo = mode === 'mix' ? currentLemo() : null;
    const out = fill(D.master, {
      gaya: style.name,
      deskripsi: String(style.desc || '').replace(/\.\s*$/, ''),
      look: style.look,
      lemoBlock: lemo ? lemoRacikBlock(lemo) : '',
      kameraBlock: camBlock(),
      renderBlock: racikWeb() ? renderBlockText($('#rcDurasi').value) : '',
      skillBlock: skillBlock(fam),
      topik: $('#rcTopik').value.trim() || T('racik.topicFallback'),
      durasi: $('#rcDurasi').value,
      bahasa: $('#rcBahasa').value,
      light: fx.light,
      bloom: fx.bloom,
      atmos: fx.atmos,
      shadow: fx.shadow,
      blur: fx.blur,
      grade: fx.grade
    });
    $('#rcOut').value = out.replace(/\n{3,}/g, '\n\n').trimEnd();
    toast(T(lemo ? 'racik.readyLemo' : 'racik.ready', { name: lemo ? lemo.name : style.name }));
  }

  /* Mode murni Lemo: master Studio Kilat tidak dipakai, karena angka lighting
     dan aturan shot-nya milik gaya Studio Kilat, bukan gaya film. */
  function lemoOnlyPrompt(s) {
    const dur = $('#rcDurasi').value;
    const bahasa = $('#rcBahasa').value;
    const topik = $('#rcTopik').value.trim() || T('racik.topicFallback');
    const cam = camBlock();
    return [
      `Kamu sutradara animasi dan motion designer profesional. Bikin video ${dur} detik, format 9:16 (1080x1920), 30 fps, bahasa ${bahasa}, gaya film "${s.name}"${s.cn ? ' (' + s.cn + ')' : ''} — ${s.line}`,
      '',
      'GAYA FILM (Lemo-Opuscar):',
      `Film contoh: ${s.film} (${fmtDur(s.dur)}).`,
      `Halaman gaya: ${LEMO.gallery}styles/${s.slug}/`,
      `Cocok untuk: ${(s.uses || []).join(', ')}.`,
      'Palet, tekstur, tempo potongan, dan gerak kamera mengikuti frame acuan di halaman gaya: poster, empat still, dan video demo.',
      'Satu gaya film per video. Jangan campur gaya film lain.',
      '',
      'MESIN:',
      '- Semua gambar dibuat dari kode: canvas/WebGL, SVG, three.js, atau Remotion.',
      '- Tanpa model video, tanpa footage stok, tanpa stok foto.',
      '- Aset yang butuh raster digambar ulang secara prosedural, bukan ditempel.',
      '',
      ...(cam ? [cam, ''] : []),
      'TOPIK:',
      topik,
      '',
      'ATURAN WAJIB:',
      '1. Hook 3 detik pertama langsung kelihatan, tanpa intro logo.',
      '2. Isi tiga sampai lima beat, satu ide per beat.',
      '3. Bukti atau demo di tengah, bukan di akhir.',
      '4. Teks layar maksimal 6 kata, satu bahasa, tidak bertumpuk.',
      '5. Kamera bergerak dengan alasan: dorong, geser, atau orbit pelan.',
      '6. Palet dan tekstur konsisten sepanjang video.',
      '7. Penutup berhenti di frame terakhir, bukan fade ke hitam.',
      '8. Musik dan SFX sinkron dengan potongan; tanpa suara pecah.',
      '9. Total durasi tepat ' + dur + ' detik.',
      '',
      'KELUARAN (urut, tanpa basa-basi):',
      'A. Papan cerita per shot: nomor | detik | visual | teks layar | gerak kamera | SFX.',
      `B. Kode render lengkap, langsung jalan, output ${dur} detik 1080x1920 30 fps.`,
      'C. Daftar aset yang digambar dari kode: bentuk, tekstur, font.',
      'D. Musik: BPM, mood, instrumen, referensi.',
      'E. Langkah render: file yang dibuat, perintah, format output.',
      ...(racikWeb() ? ['', renderBlockText(dur)] : [])
    ].join('\n');
  }

  function racikMode() {
    const el = $('#rcMode');
    return el ? el.value : 'studio';
  }

  function currentLemo() {
    const id = $('#rcLemo') ? $('#rcLemo').value : '';
    return id ? (LEMO.styles || []).find((s) => s.slug === id) || null : null;
  }

  function applyRacikMode() {
    const mode = racikMode();
    if ($('#rcPackField')) $('#rcPackField').hidden = mode === 'lemo';
    if ($('#rcGayaField')) $('#rcGayaField').hidden = mode === 'lemo';
    if ($('#rcLemoField')) $('#rcLemoField').hidden = mode === 'studio';
    if (mode !== 'studio' && $('#rcLemo') && !$('#rcLemo').value) {
      const first = (LEMO.styles || [])[0];
      if (first) $('#rcLemo').value = first.slug;
    }
    const note = $('#rcModeNote');
    if (note) {
      note.textContent = T('racik.modeNote' + mode.charAt(0).toUpperCase() + mode.slice(1));
    }
    updateLemoHint();
    updateRacikRef();
    try { localStorage.setItem('sk_racik_mode', mode); } catch {}
  }

  function updateLemoHint() {
    const sel = $('#rcLemo');
    const hint = $('#rcLemoOn');
    if (!sel || !hint) return;
    const s = currentLemo();
    hint.hidden = !s;
    if (s) hint.textContent = T(racikMode() === 'lemo' ? 'racik.lemoOnly' : 'racik.lemoOn', { name: s.name });
  }

  $('#rcCat').addEventListener('change', fillRacikStyles);
  $('#rcGaya').addEventListener('change', updateRacikRef);
  if ($('#rcLemo')) $('#rcLemo').addEventListener('change', () => {
    updateLemoHint();
    updateRacikRef();
    if ($('#rcOut').value.trim()) buildRacik();
  });
  if ($('#rcMode')) $('#rcMode').addEventListener('change', () => {
    applyRacikMode();
    if ($('#rcOut').value.trim()) buildRacik();
  });
  ['#rcAngle', '#rcMove', '#rcDirector', '#rcText'].forEach((sel) => {
    const el = $(sel);
    if (el) el.addEventListener('change', () => { if ($('#rcOut').value.trim()) buildRacik(); });
  });
  if ($('#rcReal')) $('#rcReal').addEventListener('change', () => { if ($('#rcOut').value.trim()) buildRacik(); });
  if ($('#rcWeb')) $('#rcWeb').addEventListener('change', () => {
    try { localStorage.setItem('sk_racik_web', $('#rcWeb').checked ? '1' : '0'); } catch {}
    if ($('#rcOut').value.trim()) buildRacik();
  });

  $('#rcBuild').addEventListener('click', buildRacik);
  $('#rcCopy').addEventListener('click', () => {
    if (!$('#rcOut').value) buildRacik();
    copyText($('#rcOut').value);
  });

  /* ============================================================
     RACIK — rapikan pakai AI (BYO key, browser only)
     ============================================================ */
  const AI = {
    provider: 'sk_ai_provider',
    key: (p) => `sk_ai_key_${p}`,
    model: (p) => `sk_ai_model_${p}`,
    base: 'sk_ai_base'
  };

  const AI_PRESETS = {
    gratis: {
      models: ['openai', 'mistral', 'qwen-coder'],
      label: 'Pollinations'
    },
    gemini: {
      models: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'],
      label: 'Gemini'
    },
    openrouter: {
      models: [
        'deepseek/deepseek-chat-v3.1:free',
        'qwen/qwen3-235b-a22b:free',
        'meta-llama/llama-3.3-70b-instruct:free',
        'mistralai/mistral-small-3.2-24b-instruct:free',
        'google/gemini-2.0-flash-exp:free'
      ],
      label: 'OpenRouter'
    },
    custom: {
      models: ['gpt-4o-mini', 'llama-3.3-70b-instruct', 'qwen2.5-72b-instruct'],
      label: 'Custom'
    }
  };

  const AI_SYSTEM = [
    'Kamu prompt engineer untuk produksi video pendek vertikal.',
    'User mengirim draf prompt yang sudah lengkap: gaya, blok skill wajib, spek teknis, dan struktur.',
    'Tugasmu: rapikan bahasanya jadi prompt final yang siap ditempel ke agent pembuat video.',
    'Pertahankan semua detail teknis, nama folder skill, angka, dan urutan bagian. Jangan menambah tool baru.',
    'Balas HANYA isi prompt final. Tanpa pembuka, tanpa penjelasan, tanpa blok kode markdown.'
  ].join(' ');

  function aiHint(text, kind) {
    const el = $('#aiHint');
    el.textContent = text;
    el.className = 'hint' + (kind ? ' ' + kind : '');
  }

  function aiLoad() {
    const provider = localStorage.getItem(AI.provider) || 'gratis';
    $('#aiProvider').value = provider;
    $('#aiKey').value = localStorage.getItem(AI.key(provider)) || '';
    $('#aiModel').value = localStorage.getItem(AI.model(provider)) || '';
    $('#aiBase').value = localStorage.getItem(AI.base) || '';
    aiSyncProvider();
  }

  function aiSyncProvider() {
    const provider = $('#aiProvider').value;
    const preset = AI_PRESETS[provider] || AI_PRESETS.gratis;
    $('#aiModels').innerHTML = preset.models.map((m) => `<option value="${m}">`).join('');
    $('#aiModel').placeholder = preset.models[0];
    $('#aiModel').value = localStorage.getItem(AI.model(provider)) || preset.models[0];
    $('#aiKey').value = localStorage.getItem(AI.key(provider)) || '';
    $('#aiKeyWrap').hidden = provider === 'gratis';
    $('#aiBaseWrap').hidden = provider !== 'custom';
    if (provider === 'gratis') {
      $('#aiKey').placeholder = 'nggak butuh key';
    } else if (provider === 'gemini') {
      $('#aiKey').placeholder = 'AIza… dari aistudio.google.com/apikey';
    } else if (provider === 'openrouter') {
      $('#aiKey').placeholder = 'sk-or-v1-… dari openrouter.ai/keys';
    } else {
      $('#aiKey').placeholder = 'key dari provider lu';
    }
    aiHint(provider === 'gratis'
      ? 'Mode gratis: tanpa key, kuota bareng per IP. Kalau kena limit, ganti model atau pasang key sendiri.'
      : 'Key cuma disimpan di browser ini, nggak dikirim ke mana-mana selain ke layanannya.');
  }

  function aiEndpoint(provider, model, key) {
    if (provider === 'gratis') {
      return {
        url: 'https://text.pollinations.ai/openai',
        headers: { 'Content-Type': 'application/json' },
        body: {
          model: model || 'openai',
          temperature: 0.8,
          max_tokens: 4096,
          messages: [
            { role: 'system', content: AI_SYSTEM },
            { role: 'user', content: $('#rcOut').value }
          ]
        },
        pick: (j) => j.choices?.[0]?.message?.content || ''
      };
    }
    if (provider === 'gemini') {
      return {
        url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
        headers: { 'Content-Type': 'application/json' },
        body: {
          systemInstruction: { parts: [{ text: AI_SYSTEM }] },
          contents: [{ role: 'user', parts: [{ text: $('#rcOut').value }] }],
          generationConfig: { temperature: 0.8, maxOutputTokens: 4096 }
        },
        pick: (j) => (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('')
      };
    }
    const base = provider === 'openrouter'
      ? 'https://openrouter.ai/api/v1'
      : ($('#aiBase').value.trim() || '').replace(/\/+$/, '');
    return {
      url: base + '/chat/completions',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
        ...(provider === 'openrouter'
          ? { 'HTTP-Referer': location.origin, 'X-Title': 'Studio Kilat' }
          : {})
      },
      body: {
        model,
        temperature: 0.8,
        max_tokens: 4096,
        messages: [
          { role: 'system', content: AI_SYSTEM },
          { role: 'user', content: $('#rcOut').value }
        ]
      },
      pick: (j) => j.choices?.[0]?.message?.content || ''
    };
  }

  async function aiRun() {
    const btn = $('#aiRun');
    if (btn.disabled) return;
    if (!$('#rcOut').value.trim()) buildRacik();

    const provider = $('#aiProvider').value;
    const key = $('#aiKey').value.trim();
    const model = $('#aiModel').value.trim() || AI_PRESETS[provider].models[0];

    localStorage.setItem(AI.provider, provider);
    localStorage.setItem(AI.key(provider), key);
    localStorage.setItem(AI.model(provider), model);
    if (provider === 'custom') localStorage.setItem(AI.base, $('#aiBase').value.trim());

    if (provider !== 'gratis' && !key) {
      aiHint('API key masih kosong. Ambil dulu di ' + AI_PRESETS[provider].label + '.', 'err');
      return;
    }
    if (provider === 'custom' && !$('#aiBase').value.trim()) {
      aiHint('Base URL kosong. Contoh: https://api.openai.com/v1', 'err'); return;
    }

    const req = aiEndpoint(provider, model, key);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 90000);

    btn.disabled = true;
    btn.textContent = 'Mikir…';
    aiHint(`Kirim ke ${AI_PRESETS[provider].label} · ${model}`);
    try {
      const res = await fetch(req.url, {
        method: 'POST',
        headers: req.headers,
        body: JSON.stringify(req.body),
        signal: ctrl.signal
      });
      const text = await res.text();
      let json = null;
      try { json = JSON.parse(text); } catch {}
      if (!res.ok) {
        const msg = json?.error?.message || text.slice(0, 180) || `HTTP ${res.status}`;
        throw new Error(`${res.status} · ${msg}`);
      }
      const out = (req.pick(json || {}) || '').trim().replace(/^```[a-z]*\n?/i, '').replace(/```$/, '').trim();
      if (!out) throw new Error('Balasan kosong. Coba model lain.');
      $('#rcOut').value = out;
      aiHint(`Beres. ${out.length} karakter dari ${AI_PRESETS[provider].label}.`, 'ok');
      toast('Prompt sudah dirapikan.');
    } catch (err) {
      const raw = String(err && err.message ? err.message : err);
      const msg = raw.includes('aborted') || raw.includes('AbortError')
        ? 'Timeout 90 detik. Coba lagi atau ganti model.'
        : raw.includes('Failed to fetch')
          ? 'Koneksi ditolak. Cek key, kuota, atau CORS layanannya (custom harus izinkan browser).'
          : raw;
      aiHint(msg.slice(0, 220), 'err');
    } finally {
      clearTimeout(timer);
      btn.disabled = false;
      btn.textContent = 'Jalankan ke AI';
    }
  }

  $('#aiProvider').addEventListener('change', aiSyncProvider);
  $('#aiRun').addEventListener('click', aiRun);
  aiLoad();

  /* ============================================================
     SKILL
     ============================================================ */
  function skillPack(skill) {
    const list = D.styles.filter((s) => s.skill === skill.id);
    const head = [
      `# ${skill.name} — paket skill Studio Kilat`,
      '',
      skill.repo ? `Sumber: ${skill.repo}` : null,
      'Cara pakai: tempel prompt di bawah ke chat AI, isi {topik} sesuai video lu.',
      skill.group === 'meta'
        ? 'Ini skill kerja, bukan gaya video: pakai alurnya sebelum menyusun prompt/render.'
        : 'Blok "look" per gaya ada di bagian daftar; pakai salah satu sesuai gaya yang dipilih.',
      ''
    ].filter((x) => x !== null);
    const depBlock = skill.deps && skill.deps.length
      ? ['## Folder skill terpasang', '', ...skill.deps.map((d) => `- .agents/skills/${d}`), '']
      : [];
    const sample = list[0]
      ? buildPrompt(list[0], 'contoh topik video', 30, 'santai')
      : fill(D.master, {
          topik: 'contoh topik video', durasi: 30, bahasa: 'santai',
          gaya: '(pilih gaya)', deskripsi: 'gaya pilihan lu', look: '(blok look gaya)',
          lemoBlock: '',
          kameraBlock: '',
          skillBlock: skillBlock(skill)
        });
    return [
      ...head,
      ...depBlock,
      ...(skill.note ? ['## Catatan runtime', '', skill.note, ''] : []),
      '## Contoh prompt siap pakai',
      '',
      sample,
      '',
      skill.group === 'meta' ? '## Cakupan' : '## Gaya di paket ini',
      '',
      skill.group === 'meta'
        ? `Dipakai untuk ke-${D.styles.length} gaya: brainstorming, rencana, eksekusi, verifikasi.`
        : list.map((s) => `### ${s.name}\n${s.desc}\nLook: ${s.look}\n`).join('\n'),
      '## Catatan',
      '',
      'Status paket: ' + (skill.status === 'installed' ? 'terpasang.' : 'belum dibikin, prompt masih blueprint.')
    ].join('\n');
  }

  /* ---------- 5 paket besar ---------- */
  const packOfFamily = (famId) => (D.packs || []).find((p) => p.families.includes(famId));
  const packStyles = (pack) => D.styles.filter((s) => pack.families.includes(s.skill));
  const packFolders = (pack) => {
    const set = new Set();
    pack.families.forEach((id) => {
      const fam = D.skills.find((k) => k.id === id);
      if (fam && fam.deps) fam.deps.forEach((d) => set.add(d));
    });
    (pack.extra || []).forEach((d) => set.add(d));
    return [...set];
  };

  function packPack(pack) {
    const list = packStyles(pack);
    const folders = packFolders(pack);
    const fams = pack.families.map((id) => D.skills.find((k) => k.id === id)).filter(Boolean);
    const head = [
      `# ${pack.name} — paket skill Studio Kilat`,
      '',
      pack.desc,
      '',
      `Isi: ${fams.length} family · ${folders.length} folder skill · ${list.length} gaya.`,
      ''
    ];
    const folderBlock = ['## Folder skill terpasang', '', ...folders.map((d) => `- .agents/skills/${d}`), ''];
    const famBlock = ['## Family di paket ini', ''];
    fams.forEach((f) => {
      famBlock.push(`### ${f.name}`);
      famBlock.push(f.desc);
      if (f.brief) famBlock.push(`Brief: ${f.brief}`);
      if (f.note) famBlock.push(`Catatan runtime: ${f.note}`);
      famBlock.push(`Folder: ${(f.deps || []).map((d) => '.agents/skills/' + d).join(', ')}`);
      famBlock.push('');
    });
    const sample = list[0]
      ? buildPrompt(list[0], 'contoh topik video', 30, 'santai')
      : fill(D.master, {
          topik: 'contoh topik video', durasi: 30, bahasa: 'santai',
          gaya: pack.name, deskripsi: pack.desc, look: catById(pack.cat).look,
          lemoBlock: '',
          kameraBlock: '',
          skillBlock: skillBlock(fams[0])
        });
    return [
      ...head,
      ...folderBlock,
      ...famBlock,
      ...(pack.note ? ['## Catatan runtime', '', pack.note, ''] : []),
      '## Contoh prompt siap pakai',
      '',
      sample,
      '',
      '## Gaya di paket ini',
      '',
      list.map((s) => `### ${s.name}\n${s.desc}\nLook: ${s.look}\n`).join('\n')
    ].join('\n');
  }

  function packCard(p) {
    const cat = catById(p.cat);
    const list = packStyles(p);
    const folders = packFolders(p);
    const fams = p.families.map((id) => D.skills.find((k) => k.id === id)).filter(Boolean);
    const names = list.map((s) => s.name).join(' · ');
    return `
      <article class="pack-card" style="--tint:${cat.color}1f">
        <div class="pill-row">
          <span class="pill hp">${list.length} gaya</span>
          <span class="pill">${folders.length} folder skill</span>
          <span class="pill">${fams.length} family</span>
        </div>
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <p class="pack-fams">${fams.map((f) => f.name).join(' · ')}</p>
        <p class="skill-cover">${names}</p>
        <p class="skill-deps">${folders.join(' · ')}</p>
        ${p.note ? `<p class="skill-note">${p.note}</p>` : ''}
        <button class="btn btn-purple btn-sm" data-pack="${p.id}">${T('skill.download')}</button>
      </article>
    `;
  }

  function skillCard(s) {
    const cat = catById(s.cat);
    const list = D.styles.filter((x) => x.skill === s.id);
    const names = list.map((x) => x.name).join(', ');
    const badge = s.status === 'installed'
      ? '<span class="pill hp">Terpasang</span>'
      : '<span class="pill no">Belum dibikin</span>';
    const scope = s.group === 'meta'
      ? '<span class="pill">semua gaya</span>'
      : `<span class="pill">${list.length} gaya</span>`;
    const deps = s.deps ? `<span class="pill">${s.deps.length} skill</span>` : '';
    const repo = s.repo ? `<p class="skill-repo">${s.repo}</p>` : '';
    const note = s.note ? `<p class="skill-note">${s.note}</p>` : '';
    const depLine = s.deps && s.deps.length
      ? `<p class="skill-deps">${s.deps.join(' · ')}</p>`
      : '';
    return `
      <article class="skill-card" style="--tint:${cat.color}22">
        <div class="pill-row">${badge}${scope}${deps}</div>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
        <p class="skill-cover">${s.group === 'meta' ? 'dipakai sebelum render, bukan gaya video' : (names || '-')}</p>
        ${depLine}
        ${note}
        ${repo}
        <button class="btn btn-purple btn-sm" data-download="${s.id}">${T('skill.download')}</button>
      </article>
    `;
  }

  function renderSkills() {
    const packs = D.packs || [];
    const deps = new Set();
    packs.forEach((p) => packFolders(p).forEach((d) => deps.add(d)));
    const covered = D.styles.filter((s) => {
      const fam = D.skills.find((k) => k.id === s.skill);
      return fam && fam.status === 'installed';
    }).length;
    const lemoCount = (LEMO.styles || []).length;
    const gaya = D.skills.filter((s) => s.group !== 'meta');
    const meta = D.skills.filter((s) => s.group === 'meta');
    $('#skillGrid').innerHTML = `
      <div class="skill-summary">
        <b>${T('skill.summary', { p: packs.length + 1, f: deps.size, c: covered, t: D.styles.length, l: lemoCount })}</b>
        ${T('skill.summaryHint').replace('.agents/skills/', '<code>.agents/skills/</code>')}
      </div>
      <div class="pack-row">${packs.map(packCard).join('')}${lemoPackCard()}</div>
      <details class="skill-detail">
        <summary>Rincian ${gaya.length} family di dalam ${packs.length} paket</summary>
        <div class="skill-row">${gaya.map(skillCard).join('')}</div>
        <h2 class="section-label"><i style="--dot:#6a4cf5"></i>Skill meta <small>${meta.length}</small></h2>
        <div class="skill-row">${meta.map(skillCard).join('')}</div>
      </details>
    `;
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-lemo-pack]')) {
      const blob = new Blob([lemoPackMd()], { type: 'text/markdown;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'studio-kilat-lemo-opuscar.md';
      a.click();
      URL.revokeObjectURL(a.href);
      toast('Paket Lemo Opuscar diunduh.');
      return;
    }
    const p = e.target.closest('[data-pack]');
    if (p) {
      const pack = D.packs.find((x) => x.id === p.dataset.pack);
      if (!pack) return;
      const blob = new Blob([packPack(pack)], { type: 'text/markdown;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `studio-kilat-paket-${pack.id}.md`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast(`Paket ${pack.name} diunduh.`);
      return;
    }
    const b = e.target.closest('[data-download]');
    if (!b) return;
    const skill = D.skills.find((s) => s.id === b.dataset.download);
    if (!skill) return;
    const blob = new Blob([skillPack(skill)], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `studio-kilat-${skill.id}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Paket diunduh.');
  });

  /* ============================================================
     UPDATE
     ============================================================ */
  function renderUpdate() {
    $('#timeline').innerHTML = D.changelog.map((c) => `
      <article class="tl-item">
        <time>${c.date}</time>
        <div><h3>${c.title}</h3><p>${c.body}</p></div>
      </article>
    `).join('');
  }

  /* ============================================================
     RENDER MP4 (browser)
     ============================================================ */
  let rnBound = false;

  function rnLog(msg) { if (window.RENDERER) RENDERER.logLine($('#rnLog'), msg); }

  function rnStatus(text) { if ($('#rnStatus')) $('#rnStatus').textContent = text; }

  function rnBar(pct) { if ($('#rnBar')) $('#rnBar').style.width = `${Math.max(0, Math.min(100, pct))}%`; }

  function rnFacts(text) { if ($('#rnFacts')) $('#rnFacts').textContent = text; }

  function rnReadForm() {
    const [w, h] = ($('#rnRes').value || '1080x1920').split('x').map(Number);
    const start = Math.max(0, Number($('#rnStart').value) || 0);
    const end = Math.max(start + 0.2, Number($('#rnEnd').value) || start + 5);
    return {
      width: w, height: h,
      fps: Number($('#rnFps').value) || 30,
      bitrate: Number($('#rnBitrate').value) || 6000000,
      start, end
    };
  }

  function rnLoadFile(file) {
    if (!window.RENDERER) { rnStatus(T('render.noLib')); return; }
    if (!file) return;
    $('#rnFileName').textContent = file.name;
    $('#rnRender').disabled = true;
    rnStatus(T('render.loading'));
    rnBar(0);

    RENDERER.openZip(file, rnLog).then(async (info) => {
      const mount = await RENDERER.mount($('#rnFrame'), rnLog);
      const total = RENDERER.state.duration || 5;
      if ($('#rnEnd')) $('#rnEnd').value = Math.max(0.5, Math.round(total * 10) / 10);
      if ($('#rnBadge')) $('#rnBadge').textContent = mount.scrub ? `${mount.width || '?'}×${mount.height || '?'}` : T('render.noScrub');
      const canRender = mount.canvas && mount.scrub;
      $('#rnRender').disabled = !canRender;
      rnFacts(T('render.factsReady', {
        files: info.count,
        canvas: mount.canvas ? `${mount.width}×${mount.height}` : '—',
        audio: info.audio || '—',
        scrub: mount.scrub ? 'renderAtTime' : '—'
      }));
      rnStatus(canRender ? T('render.ready') : T('render.cantRender'));
      if (!mount.scrub) rnLog('renderAtTime tidak ditemukan — proyek ini tidak bisa di-scrub per frame.');
    }).catch((err) => {
      rnLog(`Gagal: ${err.message}`);
      rnStatus(err.message);
    });
  }

  async function rnStartRender() {
    if (!window.RENDERER) return;
    const form = rnReadForm();
    const btn = $('#rnRender');
    const cancel = $('#rnCancel');
    RENDERER.state.cancel = false;
    btn.disabled = true;
    if (cancel) cancel.hidden = false;
    rnBar(0);
    rnStatus(T('render.working'));
    try {
      const { blob, frames } = await RENDERER.renderMp4(form, {
        onLog: rnLog,
        onProgress: (pct, label) => { rnBar(pct); rnStatus(label); }
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const base = ($('#rnFileName').textContent || 'studio-kilat').replace(/\.zip$/i, '');
      a.href = url;
      a.download = `${base}-${form.width}x${form.height}.mp4`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 8000);
      rnBar(100);
      rnStatus(T('render.done', { frames, mb: (blob.size / 1e6).toFixed(2) }));
      toast(T('render.done', { frames, mb: (blob.size / 1e6).toFixed(2) }));
    } catch (err) {
      rnLog(`Gagal: ${err.message}`);
      rnStatus(err.message);
    } finally {
      btn.disabled = false;
      if (cancel) cancel.hidden = true;
      RENDERER.state.cancel = false;
    }
  }

  function renderRender() {
    if (rnBound || !$('#rnFile')) return;
    rnBound = true;
    $('#rnFile').addEventListener('change', (e) => rnLoadFile(e.target.files && e.target.files[0]));
    const drop = $('#rnDrop');
    if (drop) {
      ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => {
        e.preventDefault();
        drop.classList.add('over');
      }));
      ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => {
        e.preventDefault();
        drop.classList.remove('over');
      }));
      drop.addEventListener('drop', (e) => {
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) rnLoadFile(f);
      });
    }
    if ($('#rnPreset')) $('#rnPreset').addEventListener('change', () => {
      const v = $('#rnPreset').value;
      if (!v || v === 'manual') return;
      const [size, fps] = v.split(':');
      const [w, h] = size.split('x');
      $('#rnRes').innerHTML = [...$('#rnRes').options].map((o) => o.outerHTML).join('');
      const opt = [...$('#rnRes').options].find((o) => o.value === `${w}x${h}`);
      if (opt) $('#rnRes').value = opt.value;
      else {
        const made = new Option(`${w}×${h}`, `${w}x${h}`, true, true);
        $('#rnRes').appendChild(made);
      }
      $('#rnFps').value = fps;
    });
    if ($('#rnRender')) $('#rnRender').addEventListener('click', rnStartRender);
    if ($('#rnCancel')) $('#rnCancel').addEventListener('click', () => {
      if (window.RENDERER) RENDERER.state.cancel = true;
      rnStatus(T('render.cancelling'));
    });
    if ($('#rnStarter')) $('#rnStarter').addEventListener('click', () => {
      if (!window.RENDERER) return;
      RENDERER.downloadStarter().catch((err) => rnLog(`Gagal: ${err.message}`));
    });
  }

  /* ---------------- start ---------------- */
  if (!location.hash) location.hash = '#/beranda';
  applyLang();
  renderRoute();
})();


