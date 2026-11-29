// ---------- images ----------
const IMGMAP = typeof IMGS !== 'undefined' ? IMGS : {};
function img(...keys) { for (const k of keys) if (k && IMGMAP[k]) return IMGMAP[k]; return null; }
const MEDIA = {
  'LPF-2026-0148': { poster: 'poster-senja', stills: ['senja-01'], byFlag: { f0: 'senja-02', f1: 'senja-03', f2: 'senja-04', f3: 'senja-02', f4: 'senja-05', f5: 'senja-06', f6: 'senja-07', f7: 'senja-08', f8: 'senja-09' } },
  'LPF-2026-0149': { poster: 'poster-kampung', stills: ['kampung-01'], byCat: { seram: 'kampung-02' } },
  'LPF-2026-0151': { poster: 'poster-kodmerah', stills: ['kodmerah-01'], byCat: { ganas: 'kodmerah-02', bahaya: 'kodmerah-02' } },
  'LPF-2026-0152': { poster: 'poster-bayang', stills: ['bayang-01'], byCat: { seram: 'bayang-02', agama: 'bayang-02', ganas: 'bayang-02' } },
  'LPF-2026-0141': { poster: 'poster-gelora', stills: ['gelora-01', 'gelora-02'], byCat: { ganas: 'gelora-02', bahaya: 'gelora-02' } },
  'LPF-2026-0131': { poster: 'poster-cinta' }, 'LPF-2026-0127': { poster: 'poster-lari' }, 'LPF-2026-0125': { poster: 'poster-hikayat' },
  'LPF-2026-0119': { poster: 'poster-pasarmalam' }, 'LPF-2026-0117': { poster: 'poster-rimba' }, 'LPF-2026-0112': { poster: 'poster-jalanpulang' },
  'LPF-2026-0108': { poster: 'poster-detektif' }, 'LPF-2026-0101': { poster: 'poster-kota' }, 'LPF-2026-0096': { poster: 'poster-layang' }, 'LPF-2026-0090': { poster: 'poster-gelombang' },
};
function media(f) {
  if (MEDIA[f.id]) return MEDIA[f.id];
  if (f.genre === 'Seram') return { poster: null, stills: ['bayang-01'], byCat: { seram: 'bayang-02' } };
  if (f.genre === 'Keluarga / Animasi') return { poster: null, stills: ['kampung-01'], byCat: { seram: 'kampung-02' } };
  if (f.genre === 'Aksi') return { poster: null, stills: ['kodmerah-01', 'gelora-01'], byCat: { ganas: 'kodmerah-02', bahaya: 'gelora-02' } };
  return { poster: null, stills: [] };
}
function hue(t) { return hashStr(t) % 360; }
function posterFb(t) { const h = hue(t); return `background:radial-gradient(120% 80% at 70% 10%,hsl(${(h + 30) % 360} 55% 42% / .9),transparent 60%),linear-gradient(170deg,hsl(${h} 45% 26%),hsl(${(h + 40) % 360} 40% 9%))`; }
function poster(f, cls = '', withTitle = false, rbSize = 0) {
  const u = img(media(f).poster);
  return `<div class="ph-img ${cls}">${u ? `<img src="${u}" alt="Poster ${esc(f.title)}" loading="lazy">` : `<div class="pfb" style="${posterFb(f.title)}"></div>`}${withTitle ? `<span class="ttl">${esc(f.title)}</span>` : ''}${rbSize && f.decision ? badge(f.decision.rating, rbSize) : ''}</div>`;
}
function stillThumb(f) {
  const u = img((media(f).stills || [])[0]) || img(media(f).poster);
  return `<div class="ph-img thumb">${u ? `<img src="${u}" alt="" loading="lazy">` : `<div class="pfb" style="${posterFb(f.title)}"></div>`}</div>`;
}

const TAPIS_MARK = (s = 30) => `<span class="tmark" style="width:${s}px;height:${s}px"><img src="img/${s < 22 ? 'tapis-micro' : 'tapis-icon'}.svg" alt=""></span>`;
const TAPIS_LOCKUP = (h = 28, white = false) => `<img class="tlock" src="img/tapis-lockup${white ? '-white' : ''}.svg" alt="TAPIS" style="height:${h}px">`;
const BRAND = (s = 30, sub = 'Semakan filem berbantu AI') => `<span class="tbrand">${TAPIS_LOCKUP(Math.round(s * .8))}<small>${sub}</small></span>`;

// ---------- icons ----------
const sv = (p, w = 18) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  play: `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"></path></svg>`,
  pause: `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"></rect><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"></rect></svg>`,
  prev: sv('<path d="M15 18l-6-6 6-6"></path>', 16), next: sv('<path d="M9 18l6-6-6-6"></path>', 16),
  check: sv('<path d="M20 6L9 17l-5-5"></path>', 16), x: sv('<path d="M18 6L6 18M6 6l12 12"></path>', 16),
  search: sv('<circle cx="11" cy="11" r="7"></circle><path d="M21 21l-4.5-4.5"></path>', 17),
  home: sv('<path d="M3 11l9-7 9 7"></path><path d="M5 10v10h14V10"></path>'),
  upload: sv('<path d="M12 16V4M7 9l5-5 5 5"></path><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"></path>'),
  screen: sv('<rect x="2" y="4" width="20" height="13" rx="2"></rect><path d="M8 21h8M12 17v4"></path><path d="M10 8.5v5l4-2.5z"></path>'),
  chart: sv('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"></path>'),
  globe: sv('<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path>'),
  shield: sv('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"></path><path d="M9 12l2 2 4-4"></path>'),
  lock: sv('<rect x="4" y="10" width="16" height="11" rx="2"></rect><path d="M8 10V7a4 4 0 0 1 8 0v3"></path>'),
  doc: sv('<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"></path><path d="M14 3v5h5M9 13h6M9 17h6"></path>', 16),
  ai: sv('<path d="M12 3v3M12 18v3M3 12h3M18 12h3"></path><rect x="7" y="7" width="10" height="10" rx="2"></rect><path d="M10 10h4v4h-4z"></path>'),
  user: sv('<circle cx="12" cy="8" r="4"></circle><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"></path>'),
  cert: sv('<circle cx="12" cy="9" r="6"></circle><path d="M9 14.5L8 22l4-2 4 2-1-7.5"></path>'),
  data: sv('<ellipse cx="12" cy="5" rx="8" ry="3"></ellipse><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"></path>'),
  clock: sv('<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>'),
  money: sv('<rect x="2" y="6" width="20" height="12" rx="2"></rect><circle cx="12" cy="12" r="3"></circle>'),
  layers: sv('<path d="M12 3l9 5-9 5-9-5z"></path><path d="M3 13l9 5 9-5"></path>'),
  bolt: sv('<path d="M13 2L4 14h7l-1 8 9-12h-7z"></path>', 14),
  help: sv('<circle cx="12" cy="12" r="9"></circle><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4"></path><path d="M12 17h.01"></path>', 16),
  brain: sv('<path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3z"></path><path d="M15 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3 3 3 0 0 1-3-3"></path>'),
  msg: sv('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>', 17),
  landmark: sv('<path d="M3 21h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 3l8 5H4z"></path>', 13),
  down: sv('<path d="M6 9l6 6 6-6"></path>', 16),
  code: sv('<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"></path>'),
  swap: sv('<path d="M7 4L3 8l4 4"></path><path d="M3 8h14"></path><path d="M17 20l4-4-4-4"></path><path d="M21 16H7"></path>', 15),
  arrow: sv('<path d="M5 12h14M13 6l6 6-6 6"></path>', 16),
};

// ---------- small renderers ----------
function badge(r, size = 56, small = false) {
  return `<span class="rb ${RCLS[r]}${small ? ' sm' : ''}" style="--s:${size}px" role="img" aria-label="Klasifikasi ${r}"><span class="k">KLASIFIKASI</span><span class="n">${r}</span></span>`;
}
function stChip(s) { return `<span class="chip st-${s.split(' ')[0]}"><span class="dot"></span>${s}</span>`; }
function sevChip(s) { return `<span class="chip sev-${s}">${s}</span>`; }
function catDot(k) { const c = CAT[k]; return `<span style="display:inline-flex;align-items:center;gap:7px;font-weight:600;white-space:nowrap"><i style="width:8px;height:8px;border-radius:2px;background:${c.c}"></i>${c.n}</span>`; }
function qr(seedStr, px = 120) {
  const n = 25, r = rng(hashStr(seedStr)); const cell = px / n; let out = '';
  const finder = (x, y) => (x >= 0 && x < 7 && y >= 0 && y < 7) ? ((x === 0 || x === 6 || y === 0 || y === 6) || (x >= 2 && x <= 4 && y >= 2 && y <= 4)) : null;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let on = finder(x, y); if (on === null) on = finder(x - (n - 7), y); if (on === null) on = finder(x, y - (n - 7));
    const inF = (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
    if (on === null) on = inF ? false : r() > 0.52;
    if (on) out += `<rect x="${(x * cell).toFixed(2)}" y="${(y * cell).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" fill="#110F20"></rect>`;
  }
  return `<svg width="${px}" height="${px}" viewBox="0 0 ${px} ${px}" role="img" aria-label="Kod QR pengesahan (contoh)"><rect width="${px}" height="${px}" fill="#ffffff"></rect>${out}</svg>`;
}
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
function today() { const d = new Date(); return `${HARI[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; }


// ---------- shell ----------
const NAV = [['utama', 'Utama', 'home'], ['pengedar', 'Portal Pengedar', 'upload'], ['pegawai', 'Stesen Ketua Panel', 'screen'], ['iklan', 'Iklan & Publisiti', 'ai'], ['ahli', 'Ruang Ahli Panel', 'msg'], ['penyelaras', 'Penyelaras', 'layers'], ['pengerusi', 'Pengerusi', 'cert'], ['pengurusan', 'Papan Pemuka', 'chart'], ['pawagam', 'Portal Pawagam', 'screen'], ['awam', 'Semakan Awam', 'globe']];
const ROLES = {
  pengedar: { name: 'Portal Pengedar', eyebrow: 'Pemilik hak & pengedar (biasanya entiti sama)', user: 'Studio Cahaya Timur Sdn Bhd', sub: 'Pengedar berdaftar', av: 'SC', icon: 'upload', home: 'pengedar', mods: ['utama', 'pengedar', 'awam'], photo: 'cinema-seats', crest: 'tapis', uid: 'SCT-PGD-0192', how: 'Mohon ikut jenis bahan, bayar pertama & baki, jejak status, Perakuan A & B.' },
  pegawai: { name: 'Stesen Ketua Panel', eyebrow: 'Lembaga Penapisan Filem · Panel A', user: OFFICER, sub: 'Ketua Panel, LPF', av: 'AR', icon: 'screen', home: 'pegawai', mods: ['utama', 'pegawai', 'iklan', 'awam'], photo: 'cinema-projector', crest: 'lpf', uid: 'LPF-KP-0417', how: 'Tonton bersama panel, sahkan penanda AI, semak iklan, hantar laporan kepada Pengerusi.' },
  ahli: { name: 'Ruang Ahli Panel', eyebrow: 'Jemputan sahaja · baca & beri pandangan', user: 'En. Kamarul Ariffin', sub: 'Ahli Panel Penapisan', av: 'KA', icon: 'msg', home: 'ahli', mods: ['utama', 'ahli', 'awam'], photo: 'cinema-seats', crest: 'lpf', uid: 'LPF-AP-1093', how: 'Lihat klip yang dikongsi Ketua Panel dan hantar pandangan anda.', note: 'Akses jemputan sahaja: anda hanya melihat klip dan sesi yang dikongsi oleh Ketua Panel.' },
  penyelaras: { name: 'Ruang Penyelaras', eyebrow: 'Urus setia PPF · ikut jenis media', user: 'Cik Farah Nadia', sub: 'Penyelaras Filem Pawagam', av: 'FN', icon: 'layers', home: 'penyelaras', mods: ['utama', 'penyelaras', 'awam'], photo: 'cinema-projector', crest: 'lpf', uid: 'LPF-PY-0230', how: 'Cadangan agihan AI mingguan, jadual tayangan dan pemilihan panel.' },
  pengerusi: { name: 'Peti Kelulusan Pengerusi', eyebrow: 'Kelulusan muktamad', user: 'Dato’ Dr. Rahim Kassim', sub: 'Pengerusi LPF', av: 'RK', icon: 'cert', home: 'pengerusi', mods: ['utama', 'pengerusi', 'pengurusan', 'awam'], photo: 'data-centre', crest: 'lpf', uid: 'LPF-PGR-0001', how: 'Luluskan laporan tapisan dan semakan kedua bersama agensi.' },
  pengurusan: { name: 'Papan Pemuka Pengurusan', eyebrow: 'LPF & Kementerian Dalam Negeri', user: 'En. Hafiz Kamal', sub: 'Pengarah Bahagian', av: 'HK', icon: 'chart', home: 'pengurusan', mods: ['utama', 'pengurusan', 'penyelaras', 'pengerusi', 'pegawai', 'pengedar', 'pawagam', 'awam'], photo: 'data-centre', crest: 'lpf', uid: 'LPF-PG-0021', how: 'Pantau prestasi, ketepatan AI, kutipan, Perakuan B dan sentimen awam.' },
  pawagam: { name: 'Portal Pawagam', eyebrow: 'Peringkat kedua · konsep untuk perbincangan', user: 'Pawagam Cahaya · Kuala Lumpur 1', sub: 'Pengurus pawagam', av: 'PC', icon: 'screen', home: 'pawagam', mods: ['utama', 'pawagam', 'awam'], photo: 'cinema-seats', crest: 'tapis', uid: 'PCY-KL1-0007', how: 'Sahkan Perakuan B sebelum tayangan, lapor sesi, lihat lesen setiap filem.', note: 'Konsep untuk perbincangan: akses pawagam (peringkat kedua) belum dimuktamadkan oleh LPF.' },
  awam: { name: 'Semakan Klasifikasi Awam', eyebrow: 'Orang awam · tanpa log masuk', user: 'Pelawat', sub: 'Orang awam', av: 'OA', icon: 'globe', home: 'awam', mods: ['utama', 'awam'], photo: 'kl-dusk', crest: 'globe', uid: '', how: 'Semak klasifikasi, deskriptor dan imbas QR Perakuan B di pawagam.' },
};
function role() { return ROLES[S.role] || null; }
function clockNow() { const d = new Date(); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(x => String(x).padStart(2, '0')).join(':'); }
function logoPill() { return `<a class="logo-pill" href="#utama"><span class="tbrand">${TAPIS_LOCKUP(24)}<small>Semakan filem berbantu AI</small></span><span class="lsep"></span><img src="${LOGO_DARK}" alt="Logo Lembaga Penapisan Filem"></a>`; }
function crestHTML(R) { return R.crest === 'lpf' ? `<img src="${LOGO_DARK}" alt="">` : R.crest === 'tapis' ? TAPIS_MARK(24) : I.globe; }
function g(n) { return ui.guide && ui.route === 'pegawai' ? `<span class="gnum" title="Langkah ${n} dalam panduan">${n}</span>` : ''; }

function HEAD0() {
  const q = queue(); const R = role();
  switch (ui.route) {
    case 'utama': return { photo: img('hero-studio', 'cinema-projector'), kick: 'Cadangan penyelesaian bersepadu untuk LPF', title: 'Klasifikasi filem yang <em>lebih pantas</em>, konsisten dan telus.', desc: 'Satu platform nasional di atas AWS Region Malaysia: portal pengedar, Otak AI KDN untuk pra-saringan filem dan iklan, stesen panel, kelulusan Pengerusi, Perakuan A & B dan rekod awam.', actions: `<a class="btn btn-w" href="#${R.home}">Buka ${R.name} ${I.arrow}</a><button class="btn btn-gl" data-act="gocara" data-v="otak">Lihat Otak AI KDN</button>`, stats: [[q.length, 'filem dalam baris gilir'], ['8', 'kategori pra-saringan AI'], ['3.1 hari', 'purata keputusan*'], ['88%', 'AI selari pegawai*']] };
    case 'pengedar': { const mine = S.films.filter(f => f.dist === DIST); const need = mine.filter(f => ['Draf', 'Menunggu Bayaran', 'Pindaan Diminta'].includes(f.status) || (f.status === 'Ditolak' && !f.appeal)).length; return { photo: img('cinema-seats', 'cinema-projector'), kick: `Portal Pengedar · ${DIST} · SSM 201901023456 (contoh)`, title: DTAB_T[ui.dtab] || 'Portal Pengedar', desc: 'Serah, bayar dan jejak status dalam talian. Balas permintaan pindaan, failkan rayuan dan muat turun sijil digital.', actions: dtabsHTML(), stats: [[mine.filter(f => isActive(f)).length, 'serahan aktif'], [need, 'perlu tindakan anda']] }; }
    case 'pegawai': { const mt = myTasks(); return { photo: img('cinema-projector'), kick: `Stesen Ketua Panel · ${OFFICER} · Panel A`, title: { tugasan: 'Papan kerja saya', gilir: 'Baris gilir kes', semak: 'Semakan filem berbantu AI', arkib: 'Arkib keputusan' }[ui.otab], desc: { tugasan: 'Tugasan, tarikh akhir SLA, sesi panel dan rayuan dalam satu paparan.', gilir: 'Semua kes aktif dari serahan hingga rayuan. Kes diagihkan oleh Penyelaras; buka tugasan anda.', semak: 'AI menanda setiap adegan mengikut 8 kategori dan mencadangkan klasifikasi. Panel menyemak bukti; Ketua Panel menghantar laporan kepada Pengerusi.', arkib: 'Semua keputusan: lulus, lulus dengan potongan dan tidak diluluskan, dengan sijil dan jejak kes.' }[ui.otab], actions: `${otabsHTML()}${ui.otab === 'semak' ? `<button class="btn btn-gl btn-sm" data-act="guide">${I.help}${ui.guide ? 'Sembunyikan panduan' : 'Panduan'}</button>` : ''}`, stats: [[mt.length, 'tugasan saya'], [mt.filter(f => f.status === 'Menunggu Semakan' && daysLeft(f) < 0).length, 'lewat SLA']] }; }
    case 'pengurusan': return { photo: img('data-centre'), kick: `Papan Pemuka Pengurusan · ${MONTHS[new Date().getMonth()]} ${new Date().getFullYear()}`, title: 'Prestasi penapisan &amp; klasifikasi', desc: 'Dikemas kini serta-merta daripada portal dan stesen kerja. Angka asas adalah rekaan untuk demo; rujukan isi padu: kira-kira 9,600 filem ditapis pada 2025 (angka LPF).', stats: [[q.length + 33, 'dalam baris gilir'], ['3.1 hari', 'purata keputusan']] };
    case 'awam': return { photo: img('kl-dusk', 'cinema-projector'), kick: 'Semakan klasifikasi awam', title: 'Semak klasifikasi sebelum menonton.', desc: 'Klasifikasi dan deskriptor pengguna bagi filem di pawagam dan televisyen, terus daripada rekod LPF.',
      extra: `<label class="psearch">${I.search}<span class="sr">Cari tajuk filem</span><input id="pubq" data-pub="q" placeholder="Cari tajuk filem atau siri…" value="${esc(ui.pub.q)}" autocomplete="off"></label>
      <div class="filters"><button class="fbtn" data-act="pubr" data-r="" aria-pressed="${!ui.pub.r}">Semua</button>${RATINGS.map(r => `<button class="fbtn" data-act="pubr" data-r="${r}" aria-pressed="${ui.pub.r === r}"><span style="width:10px;height:10px;border-radius:50%;background:${RCOL[r]}"></span>${r}</button>`).join('')}
      <label for="pubp" class="sr">Platform</label><select class="fsel" id="pubp" data-pub="p"><option value="">Semua platform</option>${['Pawagam', 'Televisyen'].map(p => `<option ${ui.pub.p === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>` };
  }
  return {};
}
function shell(content) {
  const R = role(); const H = HEAD(); const hp = heroPhoto(); if (hp) H.photo = hp; const qn = myTasks().length;
  const nav = NAV.filter(n => R.mods.includes(n[0]));
  return `<header class="band"><div class="band-photo">${H.photo ? `<img src="${H.photo}" alt="">` : ''}</div><div class="band-scrim"></div>
    <div class="wrap band-in">
      <nav class="topnav" aria-label="Utama">${logoPill()}
        <div class="navpills">${nav.map(([k, n, ic]) => `<a href="#${k}" ${ui.route === k ? 'aria-current="page"' : ''}>${I[ic]}${n}${k === 'pegawai' && qn ? `<span class="cnt">${qn}</span>` : ''}</a>`).join('')}</div>
        <div class="nav-r"><span class="mp-chip" title="Dibangunkan oleh Micropay">${mpLogo(18)}</span><span class="meta">${today()}, <span data-clock>${clockNow()}</span> MYT<br>Data contoh</span>
          <button class="uchip" data-act="logout" title="Tukar peranan / log keluar">${avHTML(R, S.role)}<span><b>${esc(R.user)}</b><small>${R.sub} · Tukar peranan</small></span></button></div>
      </nav>
      <div class="band-hero"><div class="bh-l">${crumbsHTML(heroCtx(H.kick))}<h1>${H.title || ''}</h1>${H.desc ? `<p>${H.desc}</p>` : ''}${H.actions ? `<div class="bh-actions">${H.actions}</div>` : ''}${H.extra || ''}</div>
        ${H.stats ? `<div class="bh-stats">${H.stats.map((s, i) => `<div class="gstat" ${s[2] || statGo(i)}><b class="tnum">${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div>` : ''}</div>
    </div></header>
  <main class="wrap content">${content}</main>
  <footer class="wrap foot"><span class="foot-l">${mpBy()}<span><b class="bline">Kejelasan dalam setiap bingkai.</b> TAPIS untuk Lembaga Penapisan Filem · Data dihoskan di AWS Region Malaysia · PDPA 2010 · Prototaip konsep, semua data adalah rekaan</span></span><span style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-sm" data-act="logout">Tukar peranan</button><button class="btn btn-sm btn-ghost" data-act="askreset">Set semula data demo</button></span></footer>`;
}

// ---------- login (master page) ----------
function roleOpt(k) {
  const R = ROLES[k]; const sel = (ui.loginRole || 'pegawai') === k; const ph = img(R.photo);
  return `<button type="button" class="ropt" role="radio" aria-checked="${sel}" data-act="pickrole" data-r="${k}">
    <span class="th">${ph ? `<img src="${ph}" alt="">` : ''}<span class="crest">${crestHTML(R)}</span></span>
    <span class="grow"><small>${R.eyebrow}</small><b>${R.name}</b><small style="margin-top:2px">${R.how}</small></span>
    <span class="radio">${sel ? I.check : ''}</span></button>`;
}
function viewMasuk() {
  const k = ui.loginRole || 'pegawai'; const R = ROLES[k]; const step = ui.loginStep || 1; const hs = img('lobi-pawagam', 'cinema-projector');
  const strip = Array.from({ length: 28 }, (_, i) => `<span style="${posterFb('s' + (i % 14))}"></span>`).join('');
  let panel;
  if (k === 'awam') panel = `<div class="lg-ph"><span class="ic">${I.globe}</span><span><small>${R.eyebrow}</small><b>${R.name}</b></span></div>
    <p class="lg-note">Orang awam tidak perlu log masuk. Cari mana-mana filem untuk melihat klasifikasi rasmi, nasihat pengguna dan mengesahkan sijil melalui kod QR.</p>
    <button class="btn btn-pri btn-lg" data-act="login" style="width:100%">Teruskan ke Semakan Awam ${I.arrow}</button>`;
  else if (step === 1) panel = `<div class="lg-ph"><span class="ic">${crestHTML(R)}</span><span><small>${R.eyebrow}</small><b>${R.name}</b></span><span class="steppill">Langkah 1 daripada 2</span></div>
    <div class="sample">Akaun contoh: <b>${esc(R.user)}</b>, ${R.sub.toLowerCase()}</div>${R.note ? `<div class="banner i">${I.lock}<span>${R.note}</span></div>` : ''}
    <div class="field"><label for="uid">ID pengguna</label><input class="inp mono" id="uid" value="${R.uid}" readonly></div>
    <button class="btn btn-pri btn-lg" data-act="lstep" style="width:100%">${I.msg}Hantar kod pengesahan</button>
    <button class="btn btn-lg" data-act="lstep" style="width:100%"><span class="mydid">MyD</span>Log masuk dengan MyDigital ID</button>
    <p class="lg-note">Kakitangan LPF dan pengedar log masuk dengan identiti digital nasional (Amazon Cognito + MyDigital ID). Tiada kata laluan disimpan dalam TAPIS.</p>
    <p class="lg-proto">Prototaip: akaun contoh telah diisi dan mana-mana kod 6 digit diterima.</p>`;
  else panel = `<div class="lg-ph"><span class="ic">${crestHTML(R)}</span><span><small>${R.eyebrow}</small><b>${R.name}</b></span><span class="steppill">Langkah 2 daripada 2</span></div>
    <div class="sample">Kod dihantar ke telefon berdaftar bagi <b>${esc(R.user)}</b> (•••• 3391)</div>
    <div class="field"><label for="otp">Kod pengesahan 6 digit</label><input class="inp otp" id="otp" value="482913" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div>
    ${ui.loggingIn ? `<button class="btn btn-pri btn-lg" disabled style="width:100%"><span class="spin"></span>Mengesahkan…</button>` : `<button class="btn btn-pri btn-lg" data-act="login" style="width:100%">${I.check}Sahkan dan masuk</button>`}
    <button class="btn btn-ghost" data-act="lback">← Tukar akaun atau kaedah</button>
    <p class="lg-proto">Prototaip: mana-mana kod 6 digit diterima. Tiada data dihantar.</p>`;
  return `<header class="band lg-band"><div class="band-photo">${hs ? `<img src="${hs}" alt="">` : ''}</div><div class="band-scrim"></div>
    <div class="float-badges" aria-hidden="true"><span style="position:absolute;left:10px;top:40px">${badge('U', 64)}</span><span style="position:absolute;left:110px;top:0;animation-delay:-1s">${badge('P12', 58)}</span><span style="position:absolute;left:200px;top:70px">${badge('13', 60)}</span><span style="position:absolute;left:290px;top:10px">${badge('16', 62)}</span><span style="position:absolute;left:150px;top:130px">${badge('18', 58)}</span></div>
    <div class="filmstrip" aria-hidden="true"><div class="fs">${strip}${strip}</div></div>
    <div class="wrap band-in"><nav class="topnav">${logoPill()}<div class="nav-r"><span class="meta">${today()}, <span data-clock>${clockNow()}</span> MYT<br>Data contoh</span><button class="btn btn-gl btn-sm" data-act="gocara">Cara ia berfungsi</button></div></nav>
      <div class="band-hero"><div class="bh-l"><div class="crumbs"><nav aria-label="Laluan halaman"><ol><li><a href="#utama">TAPIS</a></li><li aria-current="page">Log masuk</li></ol></nav><span class="crumb-ctx">Platform Klasifikasi Filem Nasional</span></div><h1>Log masuk</h1><p>Pilih portal anda. Setiap satu hanya memaparkan apa yang diperlukan oleh peranan itu.</p></div></div></div></header>
  <main class="wrap">
    <div class="lg-main">
      <section aria-label="Portal">
        <div class="glass-card lg-list" role="radiogroup" aria-label="Portal">${roleOpt('pengedar')}
          <div class="lg-gov"><span class="lg-gov-l">${I.landmark}LEMBAGA PENAPISAN FILEM</span>${roleOpt('pegawai')}${roleOpt('ahli')}${roleOpt('penyelaras')}${roleOpt('pengerusi')}${roleOpt('pengurusan')}</div>${roleOpt('awam')}
          ${roleOpt('pawagam')}</div>
        <div class="lg-links"><button class="glass-card lg-link" data-act="pickrole" data-r="pengedar"><span style="flex:1"><b>Daftar syarikat pengedar</b><small>Untuk pemilik hak dan pengedar filem</small></span>${I.next}</button>
          <button class="glass-card lg-link" data-act="quickpublic"><span style="flex:1"><b>Semak klasifikasi tanpa log masuk</b><small>Untuk ibu bapa dan orang awam</small></span>${I.next}</button></div>
      </section>
      <aside class="glass-card lg-panel">${panel}<div class="lg-by">${mpBy()}</div></aside>
    </div>
    ${secExplain()}
  </main>
  <footer class="wrap foot"><span class="foot-l">${mpBy()}<span>TAPIS untuk Lembaga Penapisan Filem · AWS Region Malaysia · PDPA 2010</span></span><span>Prototaip konsep · nama, filem dan angka adalah rekaan</span></footer>`;
}

// ---------- shared explainer sections ----------
function secProcess(bare) {
  const steps = [
    ['upload', 'Pengedar memohon', 'Log masuk dengan MyDigital ID, memohon ikut jenis bahan dan membayar bayaran pertama ikut kategori.', `<div class="mini mini-up"><i></i></div>`],
    ['lock', 'Urus setia PPF terima', 'DCP fizikal, pautan masa terhad atau fail diterima, disahkan dan diberi tera air.', `<div class="mini mini-lock"></div>`],
    ['brain', 'Otak AI pra-saring', 'Filem: skor 8 kategori setiap adegan. Iklan: superlatif, halal, susunan logo & JAKIM.', `<div class="mini mini-ai">${CATS.map((c, i) => `<span style="background:${c.c};animation-delay:${i * .12}s"></span>`).join('')}</div>`],
    ['layers', 'Penyelaras agih', 'Cadangan agihan AI ikut jam tontonan & SLA; penyelaras jadual tayangan dan pilih panel.', `<div class="mini mini-ok"><span class="tick">${I.check}</span>Agihan diluluskan</div>`],
    ['user', 'Panel tonton & lapor', 'Filem: 3 ahli tonton bersama dan capai konsensus. Media lain: Ketua sahaja. Ketua tulis laporan.', `<div class="mini mini-ok"><span class="tick">${I.check}</span>Konsensus 3/3</div>`],
    ['cert', 'Pengerusi lulus', 'Pengerusi meluluskan laporan, atau semakan kedua bersama JAKIM, PDRM atau MCMC.', `<div class="mini mini-cert">${badge('16', 26, true)}</div>`],
    ['money', 'Bayaran baki', 'Baki dikira ikut durasi; keputusan dikeluarkan hanya selepas baki dibayar.', `<div class="mini mini-ok"><span class="tick">${I.check}</span>Baki diterima</div>`],
    ['globe', 'Perakuan A & B', 'Perakuan A untuk filem; Perakuan B berkod QR unik bagi setiap pawagam; rekod awam.', `<div class="mini mini-pub">${I.search}<span>PB-2026-04</span><span class="caret"></span></div>`],
  ];
  return `${bare ? `<p class="exlead">Contoh filem pawagam: Studio Cahaya Timur memohon «Senja di Pelabuhan». Setiap langkah berlaku dalam TAPIS dan direkod dalam jejak audit.</p>` : ''}<div class="sec-h" ${bare ? 'hidden' : ''}><div><span class="eyebrow">Cara ia berfungsi · aliran LPF</span><h2>Dari permohonan hingga Perakuan A &amp; B</h2><p>Contoh: Studio Cahaya Timur memohon «Senja di Pelabuhan». Setiap langkah di bawah berlaku dalam TAPIS dan direkod dalam jejak audit.</p></div></div>
  <div class="proc proc8">
    ${bare ? vidCard('aliran', 'Aliran TAPIS dalam 40 saat', 'Lapan langkah, lima saat setiap satu', 'wide') : ''}
  ${steps.map(([ic, t, d, mini], i) => `<div class="pstep" style="--i:${i}"><span class="pic">${I[ic]}<span class="num">${i + 1}</span></span><b>${t}</b><p>${d}</p>${mini}</div>`).join('')}</div>`;
}
function secBrain() {
  const ins = [['Bingkai video', 'Syot & objek'], ['Audio & dialog', 'Transkripsi BM/EN/ZH/TA'], ['Sari kata & teks', 'Teks pada skrin'], ['Metadata permohonan', 'Jenis media, genre, durasi']];
  const outs = [['Penanda adegan', 'Masa, kotak & bukti'], ['Skor 8 kategori', 'Setiap adegan 0–100'], ['Cadangan klasifikasi', 'U · P12 · 13 · 16 · 18'], ['Nasihat pengguna', 'Dijana automatik']];
  const ys = [170, 260, 350, 440];
  const short = ['Keganasan', 'Seks', 'Bahasa kesat', 'Dadah & alkohol', 'Agama', 'Seram', 'Isu sensitif', 'Bahaya'];
  const topX = [300, 433, 567, 700];
  const chips = CATS.map((c, i) => { const top = i < 4; const x = topX[i % 4], y = top ? 44 : 566; return { c, x, y, top, i, label: short[i] }; });
  const neurons = [[430, 260], [470, 235], [520, 225], [565, 250], [600, 285], [455, 300], [505, 290], [550, 310], [420, 335], [480, 350], [535, 360], [585, 335], [395, 295], [610, 320]];
  const syn = [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6], [6, 7], [8, 9], [9, 10], [10, 11], [0, 5], [6, 2], [7, 11], [12, 8], [4, 13], [5, 9], [12, 0], [7, 3], [9, 6], [11, 13], [10, 7], [1, 6], [8, 5]];
  const LOBE = [['#C084FC', '#7C3AED'], ['#F472B6', '#BE185D'], ['#22D3EE', '#0E7490'], ['#60A5FA', '#1D4ED8'], ['#34D399', '#047857'], ['#FBBF24', '#B45309'], ['#FB7185', '#BE123C'], ['#818CF8', '#4338CA']];
  const NCOL = ['#F0ABFC', '#67E8F9', '#FDE68A', '#A7F3D0', '#FBCFE8', '#BAE6FD', '#FFFFFF', '#FCA5A5', '#C4B5FD', '#86EFAC', '#FDBA74', '#93C5FD', '#F9A8D4', '#5EEAD4'];
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sulci = ['M505 188 C 492 250, 518 320, 500 405', 'M395 280 c 20 -30 50 -10 60 -40 s 40 -20 50 10', 'M410 330 c 30 10 40 -25 70 -15 s 30 30 20 50', 'M530 210 c 25 10 20 40 50 40 s 30 20 20 50', 'M540 300 c 20 -20 50 -5 60 15', 'M455 380 c 20 -15 45 0 60 -10', 'M565 380 c 10 -15 30 -15 45 -5', 'M560 405 c 15 -6 30 -6 50 0'];
  const impulse = (d, col, dur, delay, r = 4) => calm ? '' : `<circle r="${r}" fill="${col}" filter="url(#nglow)" opacity="0"><animateMotion dur="${dur}s" begin="${delay}s" repeatCount="indefinite" path="${d}" keyPoints="0;1;1" keyTimes="0;.55;1" calcMode="linear"></animateMotion><animate attributeName="opacity" dur="${dur}s" begin="${delay}s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;.08;.48;.56;1"></animate></circle>`;
  const node = (x, y, w, t, s, col, al) => `<g><rect x="${x}" y="${y - 28}" width="${w}" height="56" rx="14" fill="rgba(255,255,255,.10)" stroke="${col}" stroke-opacity=".55"></rect><text x="${al === 'r' ? x + w - 14 : x + 14}" y="${y - 4}" font-size="14" font-weight="700" fill="#fff" text-anchor="${al === 'r' ? 'end' : 'start'}">${t}</text><text x="${al === 'r' ? x + w - 14 : x + 14}" y="${y + 15}" font-size="11.5" fill="rgba(255,255,255,.75)" text-anchor="${al === 'r' ? 'end' : 'start'}">${s}</text></g>`;
  const inPaths = ys.map(y => `M215 ${y} C 320 ${y}, 330 320, 405 320`);
  const outPaths = ys.map(y => `M600 320 C 670 320, 680 ${y}, 785 ${y}`);
  const svg = `<svg viewBox="0 0 1000 640" role="img" aria-label="Rajah Otak AI KDN: input video, audio, teks dan metadata dianalisis mengikut 8 kategori untuk menghasilkan penanda adegan, skor, cadangan klasifikasi dan nasihat pengguna, dengan maklum balas pegawai melatih semula model">
    <defs>
      <radialGradient id="bgr" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#9CCBFF"></stop><stop offset=".45" stop-color="#2F7FF0"></stop><stop offset="1" stop-color="#0B2F7A"></stop></radialGradient>
      <radialGradient id="bglow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#22B5F0" stop-opacity=".55"></stop><stop offset="1" stop-color="#22B5F0" stop-opacity="0"></stop></radialGradient>
      <linearGradient id="cer" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A78BFA"></stop><stop offset="1" stop-color="#4C1D95"></stop></linearGradient>
      <linearGradient id="stem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6366F1"></stop><stop offset="1" stop-color="#312E81"></stop></linearGradient>
      <radialGradient id="bglow2" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#EC4899" stop-opacity=".45"></stop><stop offset="1" stop-color="#EC4899" stop-opacity="0"></stop></radialGradient>
      <radialGradient id="bglow3" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#A855F7" stop-opacity=".5"></stop><stop offset="1" stop-color="#A855F7" stop-opacity="0"></stop></radialGradient>
      ${LOBE.map(([a, b], i) => `<radialGradient id="lobe${i}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"></stop><stop offset=".18" stop-color="${a}"></stop><stop offset=".7" stop-color="${b}"></stop><stop offset="1" stop-color="#1E1B4B"></stop></radialGradient>`).join('')}
      <filter id="nglow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.6" result="b"></feGaussianBlur><feMerge><feMergeNode in="b"></feMergeNode><feMergeNode in="b"></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge></filter>
    </defs>
    ${inPaths.map((p, i) => `<path class="flowline" d="${p}" stroke="#D8B4FE" style="animation-delay:${-i * .3}s"></path><circle r="4.5" fill="#F3E8FF"><animateMotion dur="${2.6 + i * .3}s" repeatCount="indefinite" path="${p}"></animateMotion></circle>`).join('')}
    ${outPaths.map((p, i) => `<path class="flowline" d="${p}" stroke="#FDE68A" style="animation-delay:${-i * .3}s"></path><circle r="4.5" fill="#FDE68A"><animateMotion dur="${2.4 + i * .35}s" repeatCount="indefinite" path="${p}"></animateMotion></circle>`).join('')}
    ${chips.map(ch => { const d = `M${ch.x} ${ch.top ? 62 : 548} Q ${(ch.x + 500) / 2} ${ch.top ? 150 : 490} 500 ${ch.top ? 232 : 408}`; return `<path class="flowline" d="${d}" stroke="${ch.c.c}" style="stroke-opacity:.8;animation-duration:2.2s"></path>${impulse(d, ch.c.c, 2.4 + (ch.i % 3) * .4, ch.i * .45, 4)}`; }).join('')}
    <ellipse class="brain-glow" cx="470" cy="300" rx="190" ry="150" fill="url(#bglow)"></ellipse>
    <ellipse class="brain-glow" cx="560" cy="330" rx="180" ry="145" fill="url(#bglow2)" style="animation-delay:-1.3s"></ellipse>
    <ellipse class="brain-glow" cx="505" cy="250" rx="160" ry="110" fill="url(#bglow3)" style="animation-delay:-2.6s"></ellipse>
    <g filter="drop-shadow(0 0 16px rgba(168,85,247,.5))">
      ${[[445, 268, 74], [527, 252, 80], [592, 293, 62], [413, 328, 62], [482, 343, 72], [560, 348, 66], [614, 345, 40], [388, 290, 46]].map(([x, y, r], i) => `<circle class="lobe" cx="${x}" cy="${y}" r="${r}" fill="url(#lobe${i})" style="animation-delay:${-i * .7}s"></circle>`).join('')}
      <ellipse cx="586" cy="398" rx="44" ry="28" fill="url(#cer)"></ellipse>
      <path d="M520 392 C 524 420, 530 440, 534 462" stroke="url(#stem)" stroke-width="20" stroke-linecap="round" fill="none"></path>
    </g>
    <g fill="none" stroke="rgba(255,255,255,.38)" stroke-width="3" stroke-linecap="round">${sulci.map(d => `<path d="${d}"></path>`).join('')}</g>
    <g fill="none" stroke-width="3.5" stroke-linecap="round" filter="url(#nglow)">${sulci.map((d, i) => `<path class="spark" d="${d}" pathLength="100" stroke="${NCOL[(i * 3) % NCOL.length]}" style="animation-delay:${-i * .55}s;animation-duration:${2.2 + (i % 3) * .5}s"></path>`).join('')}</g>
    ${syn.map(([a, b]) => `<line class="synapse" x1="${neurons[a][0]}" y1="${neurons[a][1]}" x2="${neurons[b][0]}" y2="${neurons[b][1]}"></line>`).join('')}
    ${syn.map(([a, b], k) => impulse(`M${neurons[a][0]} ${neurons[a][1]} L ${neurons[b][0]} ${neurons[b][1]}`, NCOL[(a + k) % NCOL.length], 1.6 + (k % 4) * .35, (k * .31) % 2.4)).join('')}
    ${neurons.map(([x, y], i) => `<circle class="nring" cx="${x}" cy="${y}" r="5" stroke="${NCOL[i]}" style="animation-delay:${(i * .37) % 2.6}s"></circle><circle class="neuron" cx="${x}" cy="${y}" r="5" fill="${NCOL[i]}" filter="url(#nglow)" style="animation-delay:${(i * .37) % 2.6}s"></circle>`).join('')}
    <text class="title" x="505" y="506" text-anchor="middle" font-size="20" font-weight="700" fill="#fff" letter-spacing=".06em">Otak AI KDN</text>
    <text x="505" y="526" text-anchor="middle" font-size="11.5" fill="rgba(255,255,255,.8)">Model multimodal · AWS Region Malaysia</text>
    ${chips.map(ch => `<g class="cat8" style="--i:${ch.i}"><rect x="${ch.x - 62}" y="${ch.y - 18}" width="124" height="36" rx="18" fill="${ch.c.c}" stroke="${ch.c.c}" stroke-width="1.5"></rect><text x="${ch.x}" y="${ch.y + 5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">${ch.label}</text></g>`).join('')}
    ${ins.map((t, i) => node(25, ys[i], 190, t[0], t[1], '#D8B4FE', 'l')).join('')}
    ${outs.map((t, i) => node(785, ys[i], 190, t[0], t[1], '#FDE68A', 'r')).join('')}
    <g><rect x="800" y="520" width="175" height="60" rx="16" fill="#FDE68A"></rect><text x="887" y="546" text-anchor="middle" font-size="13.5" font-weight="800" fill="#171342">Panel LPF</text><text x="887" y="565" text-anchor="middle" font-size="11" fill="#171342">membuat keputusan muktamad</text></g>
    <path class="flowline" d="M880 468 L 884 516" stroke="#FDE68A"></path>
    <path id="fb" class="flowline" d="M800 560 C 720 600, 640 560, 600 430" stroke="#F9A8D4" style="animation-direction:reverse"></path>
    <circle r="4.5" fill="#F9A8D4"><animateMotion dur="3.2s" repeatCount="indefinite" path="M800 560 C 720 600, 640 560, 600 430"></animateMotion></circle>
    <text x="760" y="612" text-anchor="middle" font-size="11.5" fill="#F9A8D4" font-weight="700">Sah / tidak sah + sebab → latihan semula</text>
    <text x="120" y="120" text-anchor="middle" font-size="12" font-weight="700" fill="#D8B4FE" letter-spacing=".08em">INPUT</text>
    <text x="880" y="120" text-anchor="middle" font-size="12" font-weight="700" fill="#FDE68A" letter-spacing=".08em">OUTPUT</text>
  </svg>`;
  const mod = [['Amazon Bedrock', 'Model asas multimodal + Knowledge Base garis panduan LPF'], ['Amazon SageMaker', 'Model setempat dilatih keputusan LPF · ucapan BM, Cina & Tamil'], ['Amazon Rekognition', 'Objek, teks dan logo (termasuk logo halal) dalam bingkai'], ['AWS Region Malaysia', 'ap-southeast-5 · kandungan tidak keluar negara']];
  return `<section class="brainsec" style="margin-top:40px"><div class="brain-in">
    <div class="brain-head"><div><span class="eyebrow" style="color:#D8B4FE">Otak AI KDN</span><h2>Bagaimana AI membaca setiap filem</h2><p>Setiap filem dipecahkan kepada adegan. Bingkai, audio, dialog dan teks dianalisis serentak, dan setiap adegan diberi skor 0–100 bagi 8 kategori. Skor tertinggi menentukan cadangan klasifikasi; panel LPF membuat keputusan muktamad dan maklum balas mereka (sah / tidak sah bersama sebab) melatih semula model.</p></div></div>
    <div class="brain-svg">${svg}</div>
    <div class="brain-learn">${vidCard('ai-belajar', 'AI belajar daripada keputusan panel', 'Keputusan panel → data latihan → model dikemas kini', 'dark')}<p>Setiap kali panel mengesahkan atau menolak penanda AI beserta sebab, keputusan itu menjadi data latihan yang disahkan. Model setempat dilatih semula secara berkala dan hanya dikemas kini selepas lulus ujian ketepatan.</p></div>
    <div class="brain-steps">
      <div><span class="n">01 · PECAHAN ADEGAN</span><b>Filem dipecah kepada adegan</b><small>Pengesanan potongan syot dan perubahan lokasi.</small></div>
      <div><span class="n">02 · ANALISIS MULTIMODAL</span><b>Visual, audio & teks serentak</b><small>Objek, tindakan, ucapan, muzik dan sari kata.</small></div>
      <div><span class="n">03 · SKOR 8 KATEGORI</span><b>Setiap adegan 0–100</b><small>Dengan masa, kotak lokasi dan tahap keyakinan.</small></div>
      <div><span class="n">04 · PERATURAN LPF</span><b>Skor → klasifikasi</b><small>&lt;18 U · 18–33 P12 · 34–51 13 · 52–75 16 · ≥76 18</small></div>
      <div><span class="n">05 · PANEL MEMUTUSKAN</span><b>Manusia dalam gelung</b><small>Agama, isu sensitif & LGBT: perlu pertimbangan panel.</small></div>
    </div>
    <div class="model-row">${mod.map(([n, d]) => `<span class="mchip"><span class="lw aws">AWS</span><span><b>${n}</b><small>${d}</small></span></span>`).join('')}</div>
    <p style="margin:12px 0 0;font-size:11.5px;color:rgba(255,255,255,.6)">Data latihan filem diperoleh sendiri secara berlesen (LPF tidak berkongsi kandungan filem atas sebab keselamatan dan hak cipta). LPF membekalkan Akta, garis panduan, manual penapisan, pekeliling dan maklum balas pegawai. Komponen cadangan; nama perkhidmatan milik Amazon Web Services.</p>
  </div></section>`;
}
// ---------- view: utama ----------
function viewHome() {
  const modImg = (k, ic) => { const u = img(...k.split('|')); return `<div class="ph-img">${u ? `<img src="${u}" alt="" loading="lazy">` : `<div class="pfb" style="${posterFb(k)}"></div>`}<span class="mi">${I[ic]}</span></div>`; };
  const R = role();
  const mods = [['pengedar', 'peti-filem|gelora-01', 'upload', 'Portal Pengedar', 'Pemilik hak dan pengedar memohon untuk filem, pita, iklan, poster dan bahan publisiti; bayar pertama & baki; Perakuan A & B.'],
    ['iklan', 'imbas-iklan|hero-studio', 'ai', 'AI Semakan Iklan & Publisiti', 'Dakwaan superlatif, logo halal, susunan logo dan perkara JAKIM disemak AI dalam beberapa saat.'],
    ['pegawai', 'semakan-ai|senja-07', 'screen', 'Stesen Ketua Panel', 'Klik penanda untuk main klip, sahkan dengan sebab, konsensus panel dan laporan tapisan.'],
    ['penyelaras', 'hd-filem|cinema-projector', 'layers', 'Ruang Penyelaras', 'Cadangan agihan AI mingguan ikut jam tontonan, SLA dan ketersediaan; jadual tayangan.'],
    ['pengerusi', 'rundingan-pakar|data-centre', 'cert', 'Peti Kelulusan Pengerusi', 'Luluskan laporan tapisan dan semakan kedua bersama JAKIM, PDRM atau MCMC.'],
    ['pengurusan', 'putrajaya|data-centre', 'chart', 'Papan Pemuka Pengurusan', 'Tunggakan, ketepatan AI, kutipan, pemantauan Perakuan B dan sentimen awam (dalaman).'],
    ['pawagam', 'lobi-pawagam|cinema-seats', 'screen', 'Portal Pawagam', 'Konsep untuk perbincangan: sahkan Perakuan B sebelum tayangan dan lapor sesi; LPF memantau secara masa nyata.'],
    ['awam', 'keluarga-pawagam|kl-dusk', 'globe', 'Semakan Klasifikasi Awam', 'Penonton semak klasifikasi dan deskriptor, dan imbas QR Perakuan B di pawagam.']];
  return `<div class="sec-h" style="margin-top:28px"><div><span class="eyebrow">Modul</span><h2>Lapan ruang kerja, satu sistem</h2><p>Setiap portal hanya memaparkan apa yang diperlukan oleh peranan itu. Data mengalir terus antara portal.</p></div></div>
  <div class="mods">${mods.map(([k, im, ic, t, d]) => { const ok = R.mods.includes(k); return `<a class="card mod" href="${ok ? '#' + k : '#utama'}" ${ok ? '' : 'data-act="needrole" data-r="' + k + '"'}>${modImg(im, ic)}<div class="mb"><span class="t">${t}</span><span class="d">${d}</span><span class="go">${ok ? 'Buka portal →' : 'Log masuk sebagai peranan ini →'}</span></div></a>`; }).join('')}</div>
  ${journeyCard()}
  ${secExplain()}
  <div class="card" style="margin-top:28px"><div class="card-b pillars" style="padding:22px">
    <div class="pillar"><span class="ic">${I.user}</span><div><b>Panel kekal berkuasa</b><p>AI hanya menanda dan mencadangkan. Panel memutuskan dan Pengerusi meluluskan.</p></div></div>
    <div class="pillar"><span class="ic">${I.doc}</span><div><b>Jejak audit penuh</b><p>Siapa menonton, bila, dan mengapa klasifikasi dipinda direkod dalam sistem.</p></div></div>
    <div class="pillar"><span class="ic">${I.data}</span><div><b>Data kekal di Malaysia</b><p>AWS Region Malaysia (ap-southeast-5). Kandungan filem tidak keluar negara.</p></div></div>
    <div class="pillar"><span class="ic">${I.layers}</span><div><b>Konsisten antara panel</b><p>Keputusan lampau didigitalkan sebagai rujukan supaya filem serupa diklasifikasi sama.</p></div></div>
  </div></div>
  <p style="font-size:12px;color:var(--ink3);margin-top:14px">* Angka contoh untuk demonstrasi.</p>`;
}

// ---------- scenes ----------
const CAT_SHORT = { ganas: 'Ganas', seks: 'Seks', bahasa: 'Bahasa', dadah: 'Dadah', agama: 'Agama', seram: 'Seram', sensitif: 'Sensitif', bahaya: 'Bahaya' };
const CAT_INFO = {
  ganas: { what: 'Pergaduhan, senjata, kecederaan, darah, penderaan dan kematian', sig: 'Visual: senjata, darah, hentaman · Audio: tembakan, jeritan', eff: 'Menentukan klasifikasi umur' },
  seks: { what: 'Ciuman, bermesra, kebogelan, pakaian menjolok mata dan rujukan seksual', sig: 'Visual: kulit terdedah, pose · Teks: dialog seksual', eff: 'Menentukan klasifikasi umur' },
  bahasa: { what: 'Carutan, makian dan penghinaan dalam BM, Inggeris, Mandarin dan Tamil', sig: 'Audio: transkripsi ucapan · Teks: sari kata', eff: 'Menentukan klasifikasi umur' },
  dadah: { what: 'Rokok, arak, dadah, alat penagihan dan glamorisasi penggunaan', sig: 'Visual: objek & tingkah laku · Teks: nama bahan', eff: 'Menentukan klasifikasi umur' },
  agama: { what: 'Unsur khurafat, ritual, simbol keagamaan dan isu akidah', sig: 'Visual: simbol, ritual · Audio/teks: bacaan & dialog', eff: 'Tidak menentukan umur; perlu pertimbangan panel' },
  seram: { what: 'Imej ngeri, kejutan mendadak, makhluk ghaib dan suasana menakutkan', sig: 'Visual: imej ngeri · Audio: lonjakan bunyi', eff: 'Menentukan klasifikasi umur' },
  sensitif: { what: 'Isu kaum, agama lain, politik dan institusi negara (3R)', sig: 'Audio & teks: dialog · Visual: simbol, bendera', eff: 'Tidak menentukan umur; perlu pertimbangan panel' },
  bahaya: { what: 'Aksi boleh ditiru, jenayah terperinci dan memandu secara melulu', sig: 'Visual: aksi berisiko · Teks: kaedah jenayah', eff: 'Menentukan klasifikasi umur' },
};
const RANGE = { U: '0–17', P12: '18–33', '13': '34–51', '16': '52–75', '18': '76–100' };
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function scenesOf(f) {
  if (f._scenes) return f._scenes;
  const dur = f.min * 60; const r = rng(hashStr(f.id + 'scenes')); const out = []; let s = 0, i = 0;
  while (s < dur - 30) { const len = Math.min(dur - s, Math.round(200 + r() * 340)); out.push({ i, s, e: s + len }); s += len; i++; }
  const mult = { Tinggi: 1, Sederhana: .78, Rendah: .5 };
  out.forEach(sc => {
    const rr = rng(hashStr(f.id + ':' + sc.i)); sc.name = SCENES[Math.floor(rr() * SCENES.length)];
    sc.flags = f.ai.flags.filter(x => x.s < sc.e && x.e > sc.s);
    sc.scores = {};
    CATS.forEach(c => { const base = f.ai.scores[c.k] || 0; let v = Math.round(rr() * Math.min(10, base * .25));
      sc.flags.filter(x => x.cat === c.k).forEach(x => { v = Math.max(v, Math.round(base * mult[x.sev])); }); sc.scores[c.k] = v; });
    sc.rating = ratingFromScores(sc.scores);
    const keys = ['ganas', 'seks', 'bahasa', 'dadah', 'seram', 'bahaya'];
    sc.top = keys.reduce((a, k) => sc.scores[k] > sc.scores[a] ? k : a, keys[0]);
    sc.panel = sc.scores.agama >= 40 || sc.scores.sensitif >= 40;
  });
  Object.defineProperty(f, '_scenes', { value: out, enumerable: false, configurable: true });
  return out;
}
function sceneAt(f, t) { const sc = scenesOf(f); return sc.find(x => t >= x.s && t < x.e) || sc[sc.length - 1]; }
function sceneDetailHTML(f, sc) {
  const topV = sc.scores[sc.top];
  return `<div class="card-h"><h2>${g(7)}Butiran adegan semasa · Adegan ${sc.i + 1}</h2><span class="chip">${tc(sc.s)} – ${tc(sc.e)} · ${esc(sc.name)}</span></div>
  <div class="card-b" style="display:flex;flex-direction:column;gap:12px">
    <div class="why">${badge(sc.rating, 52)}<div style="min-width:0"><b>Klasifikasi adegan: ${sc.rating}</b><div style="font-size:12.5px;color:var(--ink2);margin-top:2px">${topV >= 18 ? `Skor tertinggi ialah <b>${CAT[sc.top].n} ${topV}</b>, dalam julat ${RANGE[sc.rating]} → <b>${sc.rating}</b>.` : 'Tiada kategori melebihi 17 → <b>U</b>.'} ${sc.flags.length} penanda AI dalam adegan ini.${sc.panel ? ' <b>Perlu pertimbangan panel</b> (agama/isu sensitif ≥40).' : ''}</div></div></div>
    <div class="scd">${CATS.map(c => { const v = sc.scores[c.k]; const fl = sc.flags.filter(x => x.cat === c.k);
      return `<div class="row"><span class="nm"><i style="background:${c.c}"></i>${c.n}</span><span class="v tnum" style="color:${v >= 52 ? c.c : 'var(--ink)'}">${v}</span><div class="bar"><i style="width:${v}%;background:${c.c}"></i></div><small>${fl.length ? fl.map(x => `${tc(x.s)} · ${x.sev} · ${Math.round(x.conf * 100)}% — ${esc(x.d)}`).join('<br>') : 'Tiada pengesanan · skor latar'}</small></div>`; }).join('')}</div>
  </div>`;
}

// ---------- view: pegawai ----------
const AI_STEPS = ['Memecah filem kepada adegan dan syot', 'Transkripsi audio dan sari kata (BM/EN/Cina/Tamil)', 'Analisis visual mengikut 8 kategori', 'Analisis dialog dan bahasa', 'Menjana skor adegan, cadangan klasifikasi dan nasihat pengguna'];
function stepsHTML(p) {
  return AI_STEPS.map((s, i) => { const a = i * 20, b = a + 20; const cls = p >= b ? 'done' : p >= a ? 'now' : '';
    return `<li class="${cls}">${p >= b ? I.check : p >= a ? '<span class="spin"></span>' : '<span style="width:16px;display:inline-block;text-align:center">·</span>'}${s}</li>`; }).join('');
}
const GUIDE = [
  ['Tugasan', 'Bahan yang diagihkan oleh Penyelaras. Lencana menunjukkan cadangan AI.'],
  ['Pemain semakan', 'Salinan bertera air nama anda. Kotak AI menandakan kawasan dan kategori yang dikesan.'],
  ['Kawalan main', 'Main/jeda dan langkau ±10 saat untuk menonton semula adegan.'],
  ['Lompat penanda', 'Terus ke penanda AI seterusnya atau sebelumnya tanpa menonton keseluruhan filem.'],
  ['Kelajuan', '1× untuk semakan teliti; 4×–60× untuk mengimbas bahagian tanpa penanda.'],
  ['Jalur adegan & 8 lorong', 'Jalur atas: klasifikasi setiap adegan. Lorong: penanda mengikut kategori. Klik untuk melompat.'],
  ['Butiran adegan semasa', 'Skor 0–100 bagi 8 kategori untuk adegan yang sedang ditonton, sebab klasifikasi dan bukti.'],
  ['Analisis adegan', 'Semua adegan dengan skor 8 kategori dan klasifikasi adegan. Klik baris untuk melompat.'],
  ['Penanda AI', 'Klik masa untuk main klip. Sahkan atau Tidak sahkan dengan sebab (melatih semula AI). Minta pendapat ahli panel.'],
  ['Cadangan AI', 'Klasifikasi keseluruhan = adegan dengan skor tertinggi. Keyakinan dan faktor utama dipaparkan.'],
  ['Laporan Ketua Panel', 'Pilih klasifikasi dan deskriptor. Pindaan daripada AI memerlukan alasan. Hantar kepada Pengerusi atau cadang semakan kedua.'],
  ['Rubrik 8 kategori', 'Apa yang dikesan bagi setiap kategori, isyarat model dan julat skor kepada klasifikasi.'],
];
function studioView() {
  const q = myTasks();
  if (!ui.sel || !film(ui.sel)) { const pick = q.find(f => f.ai.done) || q[0]; if (pick) selectFilm(pick.id, false); else ui.sel = null; }
  const f = ui.sel ? film(ui.sel) : null;
  if (f && f.ai.done && !ui.dec[f.id]) ui.dec[f.id] = newDec(f);
  const guide = ui.guide ? `<div class="card full"><div class="card-h"><h2>${I.help}Panduan Stesen Kerja · cara menggunakan setiap kawalan</h2><button class="btn btn-sm" data-act="guide">Sembunyikan</button></div><div class="card-b guidev">${vidCard('semakan', 'Semakan berbantu AI dalam 18 saat', 'Penanda muncul, adegan dipilih, panel mengesahkan, rekod dikemas kini')}<div class="guide">${GUIDE.map((s, i) => `<div><span class="gnum">${i + 1}</span><span><b>${s[0]}</b><small>${s[1]}</small></span></div>`).join('')}</div></div></div>` : '';
  const qHTML = studioBar(f);
  if (!f) return `<div class="studio">${guide}${qHTML}<div class="card full empty">Tiada filem dipilih. Pilih kes daripada baris gilir.</div></div>`;
  const fh = `<div class="card"><div class="card-b" style="display:flex;flex-direction:column;gap:12px"><div class="fhead"><div style="min-width:0"><span class="eyebrow">${f.id} · ${MT[mtypeOf(f)].n} · ${f.type} · ${f.genre}</span><h1>${esc(f.title)}</h1><div class="meta2">${f.lang} · ${f.min} minit · ${f.platform} · ${esc(f.dist)}</div></div>
    <div style="display:flex;flex-wrap:wrap;gap:6px">${f.express ? `<span class="chip tag-x">${I.bolt}Ekspres · 48 jam</span>` : ''}${stChip(f.status)}<span class="chip">Diterima ${fmtDate(f.submitted)}</span></div></div>
    ${f.ai.done && f.ai.panel ? `<div class="banner w">${I.shield}<span><b>Perlu pertimbangan panel.</b> AI mengesan unsur agama/kepercayaan, isu sensitif atau LGBT. AI tidak mencadangkan keputusan bagi unsur ini; panel menilai.</span></div>` : ''}
    ${secondBanner(f)}
    ${f.status === 'Rayuan' && f.appeal ? `<div class="banner v">${I.shield}<span><b>Rayuan pemohon</b> (difailkan ${fmtDate(f.appeal.at)}, pendengaran ${fmtDate(f.appeal.hearing)}): «${esc(f.appeal.grounds)}» Keputusan asal: tidak lulus, Kod ${f.decision ? f.decision.code : ''}.</span></div>` : ''}
    ${f.resubmitted ? `<div class="banner i">${I.upload}<span><b>Versi disunting diterima</b> ${fmtDate(f.resubmittedAt)}. Sahkan ${f.request.cuts.length} potongan yang diminta sebelum meluluskan ${f.request.rating}.</span></div>` : ''}
    ${f.status === 'Pindaan Diminta' ? `<div class="banner w">${I.clock}<span><b>Pindaan diminta</b> oleh ${esc(f.request.by)} pada ${fmtDate(f.request.at)}. Menunggu versi disunting daripada pengedar.</span></div>` : ''}
    <div class="fmeta">${asg(f.assignee)}${slaChip(f)}<span class="chip">Tarikh akhir ${fmtDate(dueOf(f))}</span><button class="btn btn-sm btn-ghost" data-act="rec" data-id="${f.id}">${I.doc}Jejak kes</button><button class="btn btn-sm btn-ghost" data-act="acclog" data-id="${f.id}">${I.lock}Akses &amp; tera air</button></div></div></div>`;
  if (!f.ai.done) {
    const p = Math.round(f.ai.progress); const u = img((media(f).stills || [])[0]);
    return `<div class="studio">${guide}${qHTML}<div class="col">${fh}
      <div class="card"><div class="card-h"><h2>${I.brain}Pra-saringan Otak AI KDN</h2><span class="chip st-Pra-saringan">8 kategori</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:16px">
        <div class="scan">${u ? `<img src="${u}" alt="">` : `<div class="pfb" style="${posterFb(f.title)};opacity:.6"></div>`}</div>
        ${f.ai.running ? `<div class="prog"><i data-prog="${f.id}" style="width:${p}%"></i></div><div style="font-weight:700"><span data-progtxt="${f.id}">${p}</span>% selesai · anggaran siap ${aiEta(f)} · Ketua Panel boleh menyemak bahan lain sementara menunggu</div><ul class="stepl" data-steps="${f.id}">${stepsHTML(p)}</ul>`
        : `<p style="margin:0;color:var(--ink2);max-width:62ch">Filem ini sudah berada dalam peti simpanan selamat. Jalankan pra-saringan untuk memecah filem kepada adegan, memberi skor 8 kategori bagi setiap adegan dan menjana cadangan klasifikasi.</p><p style="margin:0;font-size:13px" class="muted">Anggaran masa pemprosesan: <b>${aiEta(f)}</b> bagi ${f.min} minit (sasaran: kurang daripada tempoh tayangan; tertakluk ujian dalaman).</p><div><button class="btn btn-pri" data-act="runai" data-id="${f.id}">${I.brain}Mulakan pra-saringan AI</button></div>`}
      </div></div></div>
      <div class="insp"><div class="card"><div class="card-h"><h2>Maklumat serahan</h2></div><div class="card-b" style="display:flex;flex-direction:column;gap:12px;font-size:13.5px"><p style="margin:0;color:var(--ink2)">${esc(f.synopsis)}</p>
        <div class="sum"><span class="muted">Pemohon</span><b>${esc(f.dist)}</b><span class="muted">Bahasa</span><b>${f.lang}</b><span class="muted">Durasi</span><b>${f.min} minit</b><span class="muted">Jenis bahan</span><b>${MT[mtypeOf(f)].n}</b></div></div></div></div></div>`;
  }
  const dur = f.min * 60; const fl = [...f.ai.flags].sort((a, b) => a.s - b.s); const scs = scenesOf(f); const cur = sceneAt(f, ui.time);
  const nOk = fl.filter(x => x.v === 'sah').length, nNo = fl.filter(x => x.v === 'tolak').length, nPend = fl.length - nOk - nNo;
  const ticks = [0, .25, .5, .75, 1].map(p => `<span>${tc(dur * p).slice(0, 5)}</span>`).join('');
  const player = `<div style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px">${g(2)}${I.screen}Pemain semakan <span class="muted" style="font-weight:500;font-size:12.5px">· salinan bertera air · ${fl.length} penanda AI · ${scs.length} adegan</span></div>
  <div class="player"><div class="clipbar" id="clipbar">${clipbarHTML(f)}</div><div class="frame" id="frame"></div>
    <div class="ctrls">${g(3)}<button class="btn play" data-act="play" id="playbtn" aria-label="Main atau jeda">${ui.playing ? I.pause : I.play}</button>
      <button class="btn" data-act="skip" data-d="-10">−10s</button><button class="btn" data-act="skip" data-d="10">+10s</button>
      ${g(4)}<button class="btn" data-act="jump" data-d="-1">${I.prev}Penanda</button><button class="btn" data-act="jump" data-d="1">Penanda${I.next}</button>
      <span class="grow"></span>${g(5)}
      <span class="seg" role="group" aria-label="Kelajuan">${[1, 4, 16, 60].map(s => `<button class="${ui.speed === s ? 'on' : ''}" data-act="speed" data-v="${s}" aria-pressed="${ui.speed === s}">${s}×</button>`).join('')}</span>
      <span class="mono tnum" id="tcl" style="font-size:12.5px;padding-left:6px"></span></div>
    <div class="lanes">${ui.guide ? `<div style="position:absolute;right:14px;top:-11px">${g(6)}</div>` : ''}
      <div class="scenebar"><span class="sl">Adegan (klasifikasi)</span><span class="st">${scs.map(sc => `<span data-act="seekscene" data-s="${sc.s}" title="Adegan ${sc.i + 1} · ${sc.rating}" style="left:${(sc.s / dur * 100).toFixed(3)}%;width:${((sc.e - sc.s) / dur * 100).toFixed(3)}%;background:${RCOL[sc.rating]};opacity:${sc.rating === 'U' ? .45 : .9}"></span>`).join('')}</span></div>
      ${CATS.map(c => `<div class="lane"><span class="ln" title="${c.n}"><i style="background:${c.c}"></i>${c.n}</span><div class="tr" data-act="seekbar">${fl.filter(x => x.cat === c.k).map(x => `<button class="mk ${x.v === 'sah' ? 'rev' : ''} ${x.v === 'tolak' ? 'rej' : ''}" style="left:${(x.s / dur * 100).toFixed(3)}%;width:${Math.max(0.6, (x.e - x.s) / dur * 100).toFixed(3)}%;background:${c.c}" data-act="seekflag" data-fid="${x.id}" aria-label="${c.n}, ${tc(x.s)}"></button>`).join('')}</div></div>`).join('')}
      <div class="ticks"><span></span><div class="tt">${ticks}</div></div><div class="ph-wrap"><div class="ph" id="ph"></div></div></div></div>`;
  const slMin = ui.slmin || SL_MIN; const slCat = ui.slcat || '';
  const slCard = `<div class="card" id="slCard"><div class="card-h" style="flex-wrap:wrap;gap:10px"><h2>${I.layers}Senarai pendek adegan · kategori diukur & skor</h2>
    <span class="seg lt" role="group" aria-label="Ambang skor">${SL_LEVELS.map(([v, t]) => `<button class="${slMin === v ? 'on' : ''}" data-act="slmin" data-v="${v}" aria-pressed="${slMin === v}" title="${t}">≥${v}</button>`).join('')}</span></div>
    <div class="card-b" style="padding-top:8px"><p class="muted" style="margin:0 0 12px;font-size:12.5px">Hanya adegan yang mencetuskan sekurang-kurangnya satu daripada 8 kategori disenaraikan. Klik kategori untuk menapis; klik <b>Tonton</b> untuk melompat ke adegan.</p>
    ${shortlistHTML(f, { seek: true, pick: true, min: slMin, cat: slCat })}</div></div>`;
  const sceneTbl = `<div class="card"><div class="card-h"><h2>${g(8)}Analisis adegan · ${scs.length} adegan × 8 kategori</h2><span style="font-size:12px;color:var(--ink3)">Skor 0–100 · klik baris untuk melompat</span></div>
    <div class="tbl-box" style="margin-top:8px;max-height:520px;overflow:auto"><table class="tbl stbl"><thead><tr><th>#</th><th>Masa</th><th>Adegan</th>${CATS.map(c => `<th class="cat" title="${c.n}"><span style="display:inline-flex;flex-direction:column;align-items:center;gap:3px"><i style="width:8px;height:8px;border-radius:2px;background:${c.c}"></i>${CAT_SHORT[c.k]}</span></th>`).join('')}<th>Klasifikasi</th><th>Pengesanan</th></tr></thead><tbody>
    ${scs.map(sc => `<tr class="click ${sc === cur ? 'scene-on' : ''}" data-act="seekscene" data-s="${sc.s}" data-scene="${sc.i}"><td class="tnum muted">${sc.i + 1}</td><td class="mono" style="font-size:12px;white-space:nowrap">${tc(sc.s).slice(0, 5)}–${tc(sc.e).slice(0, 5)}</td><td style="white-space:nowrap">${esc(sc.name)}</td>
      ${CATS.map(c => { const v = sc.scores[c.k]; return `<td style="text-align:center"><span class="heat" style="background:${hexA(c.c, .07 + v / 100 * .85)};color:${v > 50 ? '#fff' : 'var(--ink)'}">${v}</span></td>`; }).join('')}
      <td>${badge(sc.rating, 28, true)}</td><td style="font-size:12px;min-width:170px">${sc.flags.length ? `${sc.flags.length} penanda · ${[...new Set(sc.flags.map(x => CAT[x.cat].n))].join(', ')}` : '<span class="muted">Tiada</span>'}${sc.panel ? ' · <b style="color:var(--violet)">pertimbangan panel</b>' : ''}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="card-b" style="padding-top:10px"><div class="thr"><b style="font-size:12px;color:var(--ink3)">Julat skor → klasifikasi:</b>${RATINGS.map(r => `<span>${badge(r, 22, true)}${RANGE[r]}</span>`).join('')}<small class="muted">Klasifikasi adegan = kategori dengan skor tertinggi (tidak termasuk agama & isu sensitif).</small></div></div></div>`;
  const flagTbl = `<div class="card"><div class="card-h"><h2>${g(9)}Penanda AI (${fl.length})</h2><span style="display:flex;flex-wrap:wrap;gap:6px"><span class="chip st-Diluluskan">${nOk} disahkan</span><span class="chip">${nNo} ditolak</span><span class="chip st-Menunggu">${nPend} belum disemak</span><span class="chip st-Pra-saringan" title="Penanda tidak disahkan bersama sebab menjadi data latihan semula">${I.brain}${retrainN()} untuk latihan semula</span></span></div>
    <div class="tbl-box" style="margin-top:8px"><table class="tbl ftbl"><thead><tr><th>Masa (main klip)</th><th>Adegan</th><th>Kategori · tahap</th><th>Huraian AI</th><th>Sahkan / sebab</th><th>Potong</th></tr></thead><tbody>
    ${fl.map(x => { const sc = sceneAt(f, x.s); return `<tr data-row="${x.id}"><td><button class="btn btn-sm mono" data-act="seekflag" data-fid="${x.id}">${tc(x.s)}</button></td><td style="white-space:nowrap">#${sc.i + 1} ${badge(sc.rating, 22, true)}</td><td><div style="display:flex;flex-direction:column;gap:5px;align-items:flex-start">${catDot(x.cat)}<span style="white-space:nowrap">${sevChip(x.sev)} <span class="tnum" style="font-size:12px;color:var(--ink3)">AI ${Math.round(x.conf * 100)}%</span></span></div></td><td style="min-width:180px;color:var(--ink2)">${esc(x.d)}${panelFlagChip(x)}</td>
      <td>${vCell(f, x)}</td><td><button class="btn btn-sm cutb ${ui.dec[f.id] && ui.dec[f.id].cuts.includes(x.id) ? 'on' : ''}" data-act="cutflag" data-fid="${x.id}" title="Tandakan adegan ini untuk dipotong">✂ ${ui.dec[f.id] && ui.dec[f.id].cuts.includes(x.id) ? 'Dipotong' : 'Potong'}</button></td></tr>`; }).join('')}
    </tbody></table></div></div>`;
  const rubric = `<details class="card rubric"${ui.guide ? ' open' : ''}><summary><span style="display:flex;align-items:center;gap:8px">${g(12)}Rubrik 8 kategori · bagaimana AI menilai</span><span class="chev">${I.down}</span></summary>
    <div class="tbl-box"><table class="tbl rub"><thead><tr><th>Kategori</th><th>Apa yang dikesan</th><th>Isyarat model</th><th>Kesan kepada klasifikasi</th><th>Skor filem ini</th></tr></thead><tbody>
    ${CATS.map(c => `<tr><td>${catDot(c.k)}</td><td>${CAT_INFO[c.k].what}</td><td class="muted">${CAT_INFO[c.k].sig}</td><td>${CAT_INFO[c.k].eff}</td><td><b class="tnum">${f.ai.scores[c.k] || 0}</b></td></tr>`).join('')}</tbody></table></div>
    <div class="card-b"><div class="thr"><b style="font-size:12px;color:var(--ink3)">Julat:</b>${RATINGS.map(r => `<span>${badge(r, 22, true)}${RANGE[r]} · ${RATING_DESC[r]}</span>`).join('')}</div></div></details>`;
  const top = CATS.map(c => [c, f.ai.scores[c.k] || 0]).sort((a, b) => b[1] - a[1]);
  const worst = scs.reduce((a, s) => RATINGS.indexOf(s.rating) > RATINGS.indexOf(a.rating) ? s : a, scs[0]);
  const dist = RATINGS.map(r => [r, scs.filter(s => s.rating === r).length]);
  const aiCard = `<div class="card"><div class="card-h"><h2>${g(10)}Cadangan AI</h2><span class="chip st-Pra-saringan">${I.brain}Otak AI KDN</span></div>
    <div class="card-b" style="display:flex;gap:16px;align-items:center">${badge(f.ai.rating, 84)}<div style="min-width:0;flex:1"><b style="font-size:17px">Klasifikasi ${f.ai.rating}</b><div style="color:var(--ink3);font-size:13px">${RATING_DESC[f.ai.rating]}</div>
      <div style="font-size:12.5px;margin-top:6px;color:var(--ink2)">Adegan paling tinggi: <b>#${worst.i + 1} (${tc(worst.s)})</b> · ${CAT[worst.top].n} ${worst.scores[worst.top]}</div></div>
      <div class="ring" style="--p:${Math.round(f.ai.conf * 100)}" title="Keyakinan"><span>${Math.round(f.ai.conf * 100)}%</span></div></div>
    <div class="card-b" style="border-top:1px solid var(--line);display:flex;flex-direction:column;gap:10px">
      <div class="lbl">Taburan klasifikasi adegan</div>
      <div style="display:flex;height:12px;border-radius:6px;overflow:hidden">${dist.filter(d => d[1]).map(([r, n]) => `<span title="${r}: ${n} adegan" style="flex:${n};background:${RCOL[r]}"></span>`).join('')}</div>
      <div class="thr">${dist.map(([r, n]) => `<span>${badge(r, 20, true)}${n}</span>`).join('')}</div>
    </div>
    <div class="card-b" style="border-top:1px solid var(--line);display:flex;flex-direction:column;gap:10px">
      <div class="lbl">Skor keseluruhan 8 kategori</div>
      ${CATS.map(c => { const v = f.ai.scores[c.k] || 0; return `<div class="catrow"><span class="nm"><i style="background:${c.c}"></i>${c.n}</span><span class="v tnum">${v}</span><div class="bar"><i style="width:${v}%;background:${c.c}"></i></div></div>`; }).join('')}
      <p style="margin:4px 0 0;font-size:12px;color:var(--ink3)">Faktor utama: ${top.slice(0, 2).filter(t => t[1] > 15).map(t => t[0].n).join(', ') || 'tiada'}. AI hanya mencadangkan; keputusan dibuat oleh panel dan diluluskan Pengerusi.</p>
    </div></div>`;
  const decCard = decCardHTML(f, fl);
  syncCuts(f);
  return `<div class="studio">${guide}${qHTML}<div class="col">${fh}${player}${sceneReview(f)}<div class="card" id="sceneDetail" data-scene="${cur.i}">${sceneDetailHTML(f, cur)}</div>${slCard}${sceneTbl}<details class="card rubric"><summary><span style="display:flex;align-items:center;gap:8px">${I.layers}Jadual semua penanda AI (${fl.length})</span><span class="chev">${I.down}</span></summary>${flagTbl}</details>${rubric}${actLogCard(f)}</div><div class="insp">${aiCard}${panelCard(f)}${decCard}</div></div>`;
}
function frameInner(f, sc, act) {
  const a = act[0]; const m = media(f);
  let key = null;
  if (a) key = (m.byFlag && m.byFlag[a.id]) || (m.byCat && m.byCat[a.cat]) || null;
  if (!key && m.stills && m.stills.length) key = m.stills[sc.i % m.stills.length];
  const u = img(key);
  let box = '';
  if (a) { const br = rng(hashStr(a.id + f.id)); box = `<div class="box" style="--fc:${CAT[a.cat].c};--bx:${(14 + br() * 30).toFixed(1)}%;--by:${(26 + br() * 12).toFixed(1)}%;--bw:${(30 + br() * 22).toFixed(1)}%;--bh:${(36 + br() * 16).toFixed(1)}%"><span>AI · ${CAT[a.cat].n} · ${Math.round(a.conf * 100)}% · ${a.sev}</span></div>`; }
  return `${u ? `<img class="still" src="${u}" alt="">` : '<div class="fbk"></div>'}<div class="vign"></div>
    <div class="hud"><span class="rec"><i></i><span id="ftc" style="background:none;border:0;padding:0;backdrop-filter:none"></span></span><span>Adegan ${sc.i + 1} · ${sc.rating}</span></div>
    <span class="sim">Pratonton simulasi</span>${box}
    ${act.some(x => x.cat === 'bahasa') ? '<div class="sub">[Dialog disembunyikan dalam demo · dikesan melalui analisis audio]</div>' : ''}
    <div class="scene"><small>ADEGAN ${sc.i + 1}</small><b>${esc(sc.name)}</b></div>
    <div class="wm">SALINAN SEMAKAN · ${OFFICER}<br>${f.id} · tera air forensik</div>`;
}
function updatePlayer() {
  const f = ui.sel && film(ui.sel); if (!f || !f.ai.done) return;
  const fr = document.getElementById('frame'); if (!fr) return;
  const dur = f.min * 60; const sc = sceneAt(f, ui.time);
  const act = f.ai.flags.filter(x => x.s <= ui.time && ui.time <= x.e);
  const key = sc.i + '|' + act.map(a => a.id).join(',');
  if (fr.dataset.key !== key) { fr.dataset.key = key; fr.innerHTML = frameInner(f, sc, act); }
  const t = document.getElementById('ftc'); if (t) t.textContent = tc(ui.time);
  const ph = document.getElementById('ph'); if (ph) ph.style.left = (ui.time / dur * 100) + '%';
  const tl = document.getElementById('tcl'); if (tl) tl.textContent = tc(ui.time) + ' / ' + tc(dur);
  const pb = document.getElementById('playbtn'); if (pb) pb.innerHTML = ui.playing ? I.pause : I.play;
  document.querySelectorAll('[data-row]').forEach(r => r.classList.toggle('flag-on', act.some(a => a.id === r.dataset.row)));
  const sd = document.getElementById('sceneDetail');
  if (sd && sd.dataset.scene !== String(sc.i)) { sd.dataset.scene = sc.i; sd.innerHTML = sceneDetailHTML(f, sc); document.querySelectorAll('tr[data-scene]').forEach(r => r.classList.toggle('scene-on', r.dataset.scene === String(sc.i))); }
}


// ---------- view: pengurusan ----------
function viewPengurusan() {
  const now = new Date(); const m = now.getMonth();
  const months = Array.from({ length: 6 }, (_, i) => MONTHS[(m - 5 + i + 12) % 12]);
  const base = { 'Filem pawagam': [62, 58, 71, 66, 74, 69], 'Iklan & publisiti': [148, 162, 171, 189, 203, 214], 'Pita (TV)': [88, 84, 91, 87, 95, 92] };
  S.films.filter(f => f.user).forEach(f => { base[mtypeOf(f) === 'pita' ? 'Pita (TV)' : 'Filem pawagam'][5] += 1; }); S.ads.filter(a => a.user).forEach(() => { base['Iklan & publisiti'][5] += 1; });
  const subsMonth = Object.values(base).reduce((s, a) => s + a[5], 0);
  const q = queue();
  const decided = S.films.filter(f => f.decision && f.decision.by === OFFICER);
  const agreeN = 412 + decided.filter(f => f.decision.agreed).length, agreeD = 468 + decided.length;
  const dist = { U: 61, P12: 48, '13': 72, '16': 64, '18': 39 }; decided.forEach(f => { if (f.decision.rating) dist[f.decision.rating]++; });
  const distTot = Object.values(dist).reduce((a, b) => a + b, 0);
  let accP = 0; const conic = RATINGS.map(r => { const a = accP; accP += dist[r] / distTot * 100; return `${RCOL[r]} ${a.toFixed(2)}% ${accP.toFixed(2)}%`; }).join(',');
  const rev = { 'Filem pawagam (pertama + baki)': 284200, 'Pita (TV)': 98400, 'Iklan': 121500, 'Poster & publisiti': 46300, 'Perakuan B (pelekat)': 18500 };
  S.payments.forEach(p => { const k = p.mt === 'pita' ? 'Pita (TV)' : p.mt === 'iklan' ? 'Iklan' : ['poster', 'publisiti'].includes(p.mt) ? 'Poster & publisiti' : p.mt === 'pb' ? 'Perakuan B (pelekat)' : 'Filem pawagam (pertama + baki)'; rev[k] += p.amount || 0; });
  const revTot = Object.values(rev).reduce((a, b) => a + b, 0); const revMax = Math.max(...Object.values(rev));
  const acc = { ganas: 93, seks: 89, bahasa: 95, dadah: 91, agama: 78, seram: 90, sensitif: 74, bahaya: 86 };
  const W = 640, H = 250, pl = 40, pb = 30, pt = 18, cw = (W - pl - 10) / 6;
  const tot = months.map((_, i) => Object.values(base).reduce((s, a) => s + a[i], 0));
  const ymax = Math.ceil(Math.max(...tot) / 100) * 100; const ys = v => pt + (H - pt - pb) * (1 - v / ymax);
  const ser = [['Iklan & publisiti', '#7C3AED'], ['Pita (TV)', '#D8B4FE'], ['Filem pawagam', '#171342']];
  let bars = '';
  months.forEach((mo, i) => { let a0 = 0; const x = pl + i * cw + cw * 0.24, w = cw * 0.52;
    ser.forEach(([k, c], si) => { const v = base[k][i]; const y1 = ys(a0 + v), h = ys(a0) - ys(a0 + v); bars += `<rect x="${x.toFixed(1)}" y="${y1.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, h - 2).toFixed(1)}" rx="${si === 2 ? 6 : 3}" fill="${c}"${i === 5 ? '' : ' opacity=".82"'}></rect>`; a0 += v; });
    bars += `<text x="${(x + w / 2).toFixed(1)}" y="${(ys(a0) - 8).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#232239">${a0}</text><text x="${(x + w / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="${i === 5 ? 800 : 500}" fill="#67657C">${mo}</text>`; });
  let grid = ''; for (let v = 0; v <= ymax; v += 100) grid += `<line x1="${pl}" x2="${W - 10}" y1="${ys(v)}" y2="${ys(v)}" stroke="#E6E5F0" stroke-dasharray="${v ? '3 4' : '0'}"></line><text x="${pl - 10}" y="${ys(v) + 4}" text-anchor="end" font-size="11" fill="#8D8AA4">${v}</text>`;
  const chart = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Permohonan bulanan mengikut jenis media">${grid}${bars}</svg>`;
  const spark = [9.4, 8.7, 6.2, 4.8, 3.6, 3.1]; const sx = i => 4 + i * 18, sy = v => 4 + 26 * (1 - (v - 2) / 8);
  const sparkSvg = `<svg width="98" height="34" viewBox="0 0 98 34" aria-hidden="true"><polyline points="${spark.map((v, i) => sx(i) + ',' + sy(v)).join(' ')}" fill="none" stroke="#6D28D9" stroke-width="2.2" stroke-linejoin="round"></polyline><circle cx="${sx(5)}" cy="${sy(3.1)}" r="3.5" fill="#6D28D9"></circle></svg>`;
  const logIc = w => w === 'Sistem' ? ['brain', '#F3EEFE', '#6D28D9'] : w === CHAIR ? ['cert', '#FFF4D6', '#8A5A00'] : OFFICERS.includes(w) || AHLI.includes(w) || w === PENYELARAS ? ['user', '#E2F8EE', '#047857'] : ['upload', '#EFEBFD', '#5B3FC0'];
  return `<div class="kpis">
      <div class="card kpi"><div class="top"><small>Permohonan bulan ini</small><span class="ki">${I.layers}</span></div><b class="tnum">${num(subsMonth)}</b><span class="dl"><span class="up">▲ ${Math.max(1, Math.round((subsMonth / 372 - 1) * 100))}%</span> berbanding ${months[4]}</span></div>
      <div class="card kpi"><div class="top"><small>Dalam baris gilir</small><span class="ki">${I.clock}</span></div><b class="tnum">${q.length + 33}</b><span class="dl">${q.filter(f => f.status === 'Kelulusan Pengerusi').length + 4} di Pengerusi · ${q.filter(f => f.status === 'Semakan Kedua').length + 2} semakan kedua</span></div>
      <div class="card kpi"><div class="top"><small>Purata masa keputusan</small>${sparkSvg}</div><b class="tnum">3.1 hari</b><span class="dl">Turun daripada 9.4 hari pada ${months[0]}</span></div>
      <div class="card kpi"><div class="top"><small>Persetujuan AI–panel</small><span class="ki">${I.ai}</span></div><b class="tnum">${(agreeN / agreeD * 100).toFixed(1)}%</b><span class="dl">${num(agreeN)} daripada ${num(agreeD)} keputusan</span></div>
      <div class="card kpi"><div class="top"><small>Kutipan fi bulan ini</small><span class="ki">${I.money}</span></div><b class="tnum">${rm(revTot)}</b><span class="dl">Bayaran pertama + baki + Perakuan B</span></div>
    </div>
    <div class="dgrid">
      <div class="card span-7"><div class="card-h"><h2>Permohonan bulanan mengikut jenis media</h2><div class="legend">${ser.map(([k, c]) => `<span><i style="background:${c}"></i>${k}</span>`).join('')}</div></div><div class="card-b" style="overflow-x:auto">${chart}</div></div>
      <div class="card span-5"><div class="card-h"><h2>Taburan klasifikasi · ${MONTHS[m]}</h2></div><div class="card-b" style="display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:center">
        <div class="donut" style="background:conic-gradient(${conic})"><span><b class="tnum">${distTot}</b><small>keputusan</small></span></div>
        <div style="display:flex;flex-direction:column;gap:10px;min-width:150px">${RATINGS.map(r => `<div style="display:flex;align-items:center;gap:10px">${badge(r, 28, true)}<span style="flex:1;font-size:13px" class="muted">${Math.round(dist[r] / distTot * 100)}%</span><b class="tnum">${dist[r]}</b></div>`).join('')}</div>
      </div></div>
      <div class="card span-6"><div class="card-h"><h2>Ketepatan AI mengikut kategori</h2><span style="font-size:12px" class="muted">% penanda disahkan panel · ${retrainN()} maklum balas latihan semula</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:11px">
        ${CATS.map(c => `<div class="catrow"><span class="nm"><i style="background:${c.c}"></i>${c.n}${acc[c.k] < 80 ? ' <span class="chip sev-Sederhana" style="padding:1px 8px;font-size:11px">Latih semula</span>' : ''}</span><span class="v tnum">${acc[c.k]}%</span><div class="bar"><i style="width:${acc[c.k]}%;background:${acc[c.k] < 80 ? '#E08A2C' : '#6D28D9'}"></i></div></div>`).join('')}
      </div></div>
      ${sentimenCard()}${pubopCard()}
      <div class="card span-6"><div class="card-h"><h2>Konsistensi panel</h2><span style="font-size:12px" class="muted">90 hari terakhir</span></div><div class="tbl-box" style="margin-top:8px"><table class="tbl"><thead><tr><th>Panel</th><th>Keputusan</th><th>Selari AI</th><th>Rayuan</th><th>Skor</th></tr></thead><tbody>
        ${[['Panel A', 128, 91, 2, 0.94], ['Panel B', 117, 87, 4, 0.89], ['Panel C', 109, 84, 6, 0.82], ['Panel D', 114, 90, 1, 0.93]].map(p => `<tr><td><b>${p[0]}</b></td><td class="tnum">${p[1]}</td><td class="tnum">${p[2]}%</td><td class="tnum">${p[3]}</td><td>${p[4] < 0.85 ? `<span class="chip sev-Sederhana">${p[4].toFixed(2)} · perlu kalibrasi</span>` : `<span class="chip st-Diluluskan">${p[4].toFixed(2)}</span>`}</td></tr>`).join('')}
      </tbody></table></div></div>
      <div class="card span-6"><div class="card-h"><h2>Kutipan mengikut sumber</h2><b class="tnum">${rm(revTot)}</b></div><div class="card-b">
        ${Object.entries(rev).map(([k, v]) => `<div class="hb"><span style="font-size:13px">${k}</span><div class="bar"><i style="width:${v / revMax * 100}%;background:linear-gradient(90deg,#6D28D9,#C026D3)"></i></div><b class="tnum" style="text-align:right;font-size:13px">${rm(v)}</b></div>`).join('')}
      </div></div>
      ${mgmtExtra()}
      ${mgmtNew()}
      ${complaintsCard()}
      <div class="card span-12"><div class="card-h"><h2>Jejak audit terkini</h2><span style="font-size:12px" class="muted">Setiap tindakan direkod</span></div><div class="card-b"><ul class="log">
        ${S.log.slice(0, 10).map(l => { const [ic, bg, fg] = logIc(l.who); return `<li><span class="lic" style="background:${bg};color:${fg}">${I[ic]}</span><time datetime="${l.at}">${fmtDate(l.at).replace(/ \d{4}$/, '')} · ${fmtTime(l.at)}</time><span><b>${esc(l.who)}</b> · ${esc(l.what)}</span></li>`; }).join('')}
      </ul></div></div>
    </div>`;
}

// ---------- certificate ----------
function showCert(id) {
  const f = film(id); const d = f.decision;
  openModal('Perakuan A · sijil klasifikasi digital', `<div class="cert">
    <div class="cert-h"><img src="${LOGO_DARK}" alt="Logo LPF"><div style="text-align:right"><div class="eyebrow" style="color:var(--maroon);margin:0">Perakuan A · Klasifikasi Filem</div><div class="mono" style="font-size:13px;font-weight:700">${f.cert}</div></div></div>
    <div style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start">
      <div style="flex:1 1 300px;min-width:0"><h2 style="font-size:24px;font-weight:800;margin-bottom:14px">${esc(f.title)}</h2>
      <dl><dt>Jenis</dt><dd>${f.type}</dd><dt>Bahasa</dt><dd>${f.lang}</dd><dt>Durasi</dt><dd>${f.min} minit</dd><dt>Jenis bahan</dt><dd>${MT[mtypeOf(f)].n}</dd><dt>Pemohon</dt><dd>${esc(f.dist)}</dd><dt>No. rujukan</dt><dd class="mono">${f.id}</dd><dt>Tarikh keputusan</dt><dd>${fmtDate(d.at)}</dd><dt>Ketua Panel</dt><dd>${esc(d.by)}</dd><dt>Diluluskan oleh</dt><dd>${esc(d.chairBy || CHAIR)}, Pengerusi</dd><dt>Deskriptor</dt><dd>${d.advice.length ? d.advice.join(', ') : 'Tiada'}</dd></dl></div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:14px">${badge(d.rating, 112)}${qr(f.cert, 108)}<span style="font-size:11.5px;text-align:center" class="muted">Imbas untuk sahkan<br>di TAPIS</span>${S.role === 'pengedar' && f.dist === DIST ? `<button class="btn btn-sm" data-act="symkit" data-id="${f.id}">${I.doc}Kit simbol</button>` : ''}</div>
    </div>
    <div style="font-size:11.5px;border-top:1px dashed var(--line-2);padding-top:12px" class="muted">Contoh Perakuan A dalam prototaip TAPIS (dibangunkan oleh Micropay). Bukan dokumen rasmi.</div>
  </div>`);
}

// ---------- modal & toast ----------
function openModal(title, body) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `<div class="ov" data-act="ovclose"><div class="modal" role="dialog" aria-modal="true" aria-label="${title.replace(/<[^>]+>/g, '')}"><div class="modal-h"><h2>${title}</h2><button class="btn btn-sm btn-ghost" data-act="close" aria-label="Tutup">${I.x}</button></div><div class="modal-b">${body}</div></div></div>`;
  const b = root.querySelector('[data-act="close"]'); if (b) b.focus();
}
function closeModal() { document.getElementById('modalRoot').innerHTML = ''; }
function toast(msg, label, fn) {
  const box = document.getElementById('toasts'); const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status');
  el.innerHTML = `<span class="ti">${I.check}</span><span style="flex:1">${msg}</span>${label ? `<button class="btn">${label}</button>` : ''}`;
  if (label) el.querySelector('button').addEventListener('click', () => { el.remove(); fn && fn(); });
  box.appendChild(el); setTimeout(() => el.remove(), 7000);
}
