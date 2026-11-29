// ---------- v13: navigation, journeys & international benchmark ----------
// Breadcrumb trail for hero banners (replaces the pill kicker)
const NAVN = Object.fromEntries(NAV.map(n => [n[0], n[1]]));
function crumbTrail() {
  const r = ui.route; const out = [['Utama', r === 'utama' ? null : 'utama']];
  if (r === 'utama') return out;
  out.push([NAVN[r] || r, `crumb|${r}`]);
  if (r === 'pegawai') {
    const t = (OTABS.find(x => x[0] === ui.otab) || OTABS[0]);
    if (ui.otab === 'semak' && ui.sel && film(ui.sel)) { out.push([t[1], 'tab|pegawai|gilir']); out.push([film(ui.sel).title]); }
    else out.push([t[1]]);
  } else if (r === 'pengedar') out.push([DTAB_T[ui.dtab] || 'Ringkasan syarikat']);
  else if (r === 'iklan') {
    const a = ui.adSel && adById(ui.adSel); const f = (ADF.find(x => x[0] === (ui.adFilt || '')) || ADF[0])[1];
    if (a) { out.push([f === 'Semua' ? 'Semua bahan' : f, 'tab|iklan|']); out.push([a.title]); } else out.push([f === 'Semua' ? 'Semua bahan' : f]);
  } else if (r === 'penyelaras') out.push([MT[ui.pyMt || 'filem'].n]);
  return out;
}
function crumbsHTML(ctx) {
  const t = crumbTrail(); const last = t.length - 1;
  const item = ([n, go], i) => {
    if (i === last || !go) return `<li aria-current="page">${esc(n)}</li>`;
    if (go === 'utama') return `<li><a href="#utama">${esc(n)}</a></li>`;
    const p = go.split('|'); return `<li><button data-act="crumb" data-k="${p[0]}" data-r="${p[1]}" data-v="${p[2] ?? ''}">${esc(n)}</button></li>`;
  };
  return `<div class="crumbs"><nav aria-label="Laluan halaman"><ol>${t.map(item).join('')}</ol></nav>${ctx ? `<span class="crumb-ctx">${ctx}</span>` : ''}</div>`;
}
// context line = kicker without the portal name that the trail already shows
function heroCtx(kick) {
  if (!kick) return ''; const parts = String(kick).split(' · ');
  const nm = (NAVN[ui.route] || '').toLowerCase();
  if (parts.length > 1 && (parts[0].toLowerCase().includes(nm.split(' ')[0]) || /Portal|Stesen|Ruang|Papan|Pengerusi|Penyelaras|AI Semakan/.test(parts[0]))) parts.shift();
  return parts.join(' · ');
}

// ---------- generic navigation helpers ----------
// goAttr: makes any tile/row a link to a route + ui state, e.g. goAttr('pegawai', { otab: 'gilir', ofilt: 'lewat' })
function goAttr(r, st, label) { return `data-act="go" data-r="${r}" data-ui='${esc(JSON.stringify(st || {}))}' role="link" tabindex="0"${label ? ` aria-label="${esc(label)}"` : ''}`; }
function goTo(r, st) {
  closeModal(); Object.assign(ui, st || {});
  const R = role(); const own = { pengedar: 'pengedar', pegawai: 'pegawai', iklan: 'pegawai', ahli: 'ahli', penyelaras: 'penyelaras', pengerusi: 'pengerusi', pengurusan: 'pengurusan', pawagam: 'pawagam', awam: R ? S.role : 'awam', utama: R ? S.role : 'pengedar' }[r];
  if (!R || !R.mods.includes(r)) { switchRole(own, r); return; }
  if (location.hash === '#' + r) render(); else location.hash = r;
  window.scrollTo(0, 0);
}

// hero stat tiles: where each one leads (route -> index -> [route, ui])
const STAT_GO = {
  utama: [['pegawai', { otab: 'gilir', ofilt: 'aktif' }], ['utama', { exTab: 'otak', _scroll: '#cara' }], ['pengurusan', {}], ['pengurusan', { _find: 'Ketepatan AI' }]],
  pengedar: [['pengedar', { dtab: 'serahan', dfilt: 'proses' }], ['pengedar', { dtab: 'serahan', dfilt: 'tindakan' }]],
  pegawai: [['pegawai', { otab: 'tugasan', _find: 'Tugasan saya' }], ['pegawai', { otab: 'gilir', ofilt: 'lewat' }]],
  pengurusan: [['pegawai', { otab: 'gilir', ofilt: 'aktif' }], ['pengurusan', { _find: 'Risiko SLA' }]],
  iklan: [['iklan', { adFilt: '', adSel: null }], ['utama', { exTab: 'otak', _scroll: '#cara' }]],
  ahli: [['ahli', { _find: 'Klip dikongsi' }]],
  penyelaras: [['penyelaras', { _find: 'Cadangan agihan' }], ['penyelaras', { _find: 'Panel ·' }]],
  pawagam: [['pawagam', { _find: 'Filem berlesen' }], ['pawagam', { _find: 'Tayangan dilapor' }]],
  pengerusi: [['pengerusi', { _find: 'Laporan tapisan menunggu' }], ['pengerusi', { _find: 'Semakan kedua' }]],
};
function statGo(i) { const g = (STAT_GO[ui.route] || [])[i]; return g ? goAttr(g[0], g[1]) : ''; }

// KPI tiles inside pages, keyed by their label (optionally "route|label")
const KPI_GO = {
  'Serahan aktif': ['pengedar', { dtab: 'serahan', dfilt: 'proses' }], 'Perlu tindakan anda': ['pengedar', { dtab: 'serahan', dfilt: 'tindakan' }],
  'Diluluskan 2026': ['pengedar', { dtab: 'sijil' }], 'Jumlah bayaran 2026': ['pengedar', { dtab: 'bayaran' }],
  'pengedar|Purata masa keputusan': ['pengedar', { dtab: 'serahan', dfilt: 'lulus' }], 'pengurusan|Purata masa keputusan': ['pengurusan', { _find: 'Beban kerja Ketua Panel' }],
  'Dibayar (dalam senarai)': ['pengedar', { dtab: 'bayaran', _find: 'Invois' }], 'Belum dibayar': ['pengedar', { dtab: 'serahan', dfilt: 'draf' }], 'Struktur fi': '!feecalc',
  'Tugasan aktif saya': ['pegawai', { otab: 'tugasan', _find: 'Tugasan saya' }], 'Lewat SLA': ['pegawai', { otab: 'gilir', ofilt: 'lewat' }],
  'Keputusan perlu dalam 24 jam': ['pegawai', { otab: 'gilir', ofilt: 'saya' }], 'Diputuskan bulan ini': ['pegawai', { otab: 'arkib', afilt: 'saya' }],
  'Selari dengan AI': ['pegawai', { otab: 'arkib', afilt: 'pinda' }],
  'Diluluskan': ['pegawai', { otab: 'arkib', afilt: 'lulus' }], 'Dengan potongan': ['pegawai', { otab: 'arkib', afilt: 'potong' }],
  'Tidak diluluskan': ['pegawai', { otab: 'arkib', afilt: 'tolak' }], 'Dipinda daripada AI': ['pegawai', { otab: 'arkib', afilt: 'pinda' }],
  'Klip menunggu pandangan': ['ahli', { _find: 'Klip dikongsi' }], 'Pandangan dihantar': ['ahli', { _find: 'Klip dikongsi' }], 'Sesi tontonan bersama': ['ahli', { _find: 'Sesi panel saya' }],
  'Bahan minggu ini': ['penyelaras', { _find: 'Cadangan agihan' }], 'Jam tontonan (berpemberat)': ['penyelaras', { _find: 'Panel ·' }],
  'Menunggu agihan': ['penyelaras', { _find: 'Cadangan agihan' }], 'Risiko SLA': ['penyelaras', { _find: 'Cadangan agihan' }],
  'Laporan menunggu kelulusan': ['pengerusi', { _find: 'Laporan tapisan menunggu' }], 'Semakan kedua': ['pengerusi', { _find: 'Semakan kedua' }],
  'Purata masa kelulusan': ['pengerusi', { _find: 'Diluluskan baru-baru ini' }], 'Diluluskan bulan ini': ['pengerusi', { _find: 'Diluluskan baru-baru ini' }],
  'Permohonan bulan ini': ['pengurusan', { _find: 'Permohonan bulanan' }], 'Dalam baris gilir': ['pengurusan', { _find: 'Saluran kes aktif' }],
  'Persetujuan AI–panel': ['pengurusan', { _find: 'Ketepatan AI' }], 'Kutipan fi bulan ini': ['pengurusan', { _find: 'Kutipan mengikut sumber' }],
  'Filem berlesen di cawangan ini': ['pawagam', { _find: 'Filem berlesen' }], 'Tayangan dilapor (7 hari)': ['pawagam', { _find: 'Tayangan dilapor' }],
  'Tamat dalam 30 hari': ['pawagam', { _find: 'Filem berlesen' }], 'Imbasan ditolak': ['pawagam', { _find: 'Sahkan Perakuan B' }],
  'Aduan terbuka': ['pengurusan', { _find: 'Aduan awam' }], 'Nasihat menunggu jawapan': ['pegawai', { otab: 'tugasan', _find: 'Permintaan nasihat awal' }],
};
function setGo(el, g) {
  if (typeof g === 'string') { el.dataset.act = g.slice(1); } else { el.dataset.act = 'go'; el.dataset.r = g[0]; el.dataset.ui = JSON.stringify(g[1] || {}); }
  el.setAttribute('role', 'link'); el.tabIndex = 0;
}

// After every render: link KPI tiles, film/ad titles, people and table rows so nothing is a dead end.
const LINK_SKIP = 'a,button,input,select,option,textarea,label,summary,svg,[data-act],.crumbs,.band,.frame,.toast,.tlink,.pd-m h1';
let TITLE_RE = null, TITLE_KEY = '';
function titleIndex() {
  const items = [...S.films.filter(f => f.status !== 'Draf' || f.dist === DIST).map(f => [f.title, f.id]), ...(S.ads || []).map(a => [a.title, a.id])].filter(x => x[0] && x[0].length > 4);
  const key = items.map(x => x[1]).join(','); if (key === TITLE_KEY && TITLE_RE) return TITLE_RE;
  items.sort((a, b) => b[0].length - a[0].length);
  const map = new Map(items); const re = new RegExp(items.map(x => x[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  TITLE_RE = { re, map }; TITLE_KEY = key; return TITLE_RE;
}
function enhance() {
  const app = document.getElementById('app'); if (!app || !S || !S.films) return;
  // 1. KPI tiles
  app.querySelectorAll('.kpi').forEach(k => {
    if (k.matches('[data-act]') || k.closest('[data-act]')) return;
    const lb = ((k.querySelector('small') || {}).textContent || '').trim(); const g = KPI_GO[ui.route + '|' + lb] || KPI_GO[lb];
    if (g) setGo(k, g);
  });
  // 2. film & ad titles in plain text
  const { re, map } = titleIndex(); const walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT); const nodes = [];
  while (walker.nextNode()) { const n = walker.currentNode; if (n.nodeValue.length < 5) continue; const pe = n.parentElement; if (!pe || pe.closest(LINK_SKIP)) continue; re.lastIndex = 0; if (re.test(n.nodeValue)) nodes.push(n); }
  nodes.forEach(n => {
    const frag = document.createDocumentFragment(); let last = 0; const t = n.nodeValue; re.lastIndex = 0; let m;
    while ((m = re.exec(t))) { frag.appendChild(document.createTextNode(t.slice(last, m.index))); const s = document.createElement('span'); s.className = 'tlink'; s.dataset.act = 'openany'; s.dataset.id = map.get(m[0]); s.setAttribute('role', 'link'); s.tabIndex = 0; s.textContent = m[0]; frag.appendChild(s); last = m.index + m[0].length; }
    frag.appendChild(document.createTextNode(t.slice(last))); n.parentNode.replaceChild(frag, n);
  });
  // 3. dead table rows: people, panels, categories, single-title rows
  app.querySelectorAll('tbody tr').forEach(tr => {
    if (tr.matches('[data-act]') || tr.querySelector('button,a,input,select,[data-act]:not(.tlink)')) return;
    const first = (tr.cells[0] || {}).textContent || ''; const links = tr.querySelectorAll('.tlink');
    const off = OFFICERS.find(o => first.includes(o)); const usr = DIST_USERS.find(u => first.includes(u[0])); const cat = CATS.find(c => first.trim().startsWith(c.n));
    if (off) { tr.dataset.act = 'officer'; tr.dataset.n = off; }
    else if (/^Panel [A-D]/.test(first.trim())) { tr.dataset.act = 'panelinfo'; tr.dataset.n = first.trim().slice(0, 7); }
    else if (usr) { tr.dataset.act = 'duser'; tr.dataset.n = usr[0]; }
    else if (cat && ui.route === 'pegawai') { tr.dataset.act = 'slcatgo'; tr.dataset.v = cat.k; }
    else if (links.length) { tr.dataset.act = 'openany'; tr.dataset.id = links[0].dataset.id; }
    else tr.dataset.act = 'rowinfo';
    tr.classList.add('rowlink'); tr.setAttribute('role', 'link'); tr.tabIndex = 0;
  });
  // 4. scroll / highlight target requested by goTo
  if (ui._find || ui._scroll) {
    const f = ui._find, sc = ui._scroll; ui._find = null; ui._scroll = null;
    const el = sc ? document.querySelector(sc) : [...app.querySelectorAll('.card h2, .card h3, .sec-h h2')].find(h => h.textContent.includes(f));
    const box = el && (el.closest('.card') || el);
    if (box) setTimeout(() => { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); box.classList.add('flash'); setTimeout(() => box.classList.remove('flash'), 1600); }, 60);
  }
}
const DIST_USERS = [['Encik Firdaus Hamid', 'Pentadbir syarikat', 'Hari ini, 09:12'], ['Cik Nurul Izzah', 'Penyerah filem', 'Semalam, 16:40'], ['Encik Daniel Wong', 'Kewangan (invois sahaja)', '3 hari lalu']];

// open any film or ad in the view that suits the current role
function openAny(id) {
  const a = adById(id); if (a) return adRecord(a.id);
  const f = film(id); if (!f) return;
  const r = S.role;
  if (ui.route === 'awam') return f.status === 'Diluluskan' ? A.pubfilm({ dataset: { id } }) : toast('Klasifikasi filem ini belum diterbitkan.');
  if (r === 'pengedar') return f.dist === DIST ? distDetail(id) : f.status === 'Diluluskan' ? A.pubfilm({ dataset: { id } }) : toast('Rekod permohonan syarikat lain adalah sulit.');
  if (r === 'pawagam' || r === 'awam') return f.status === 'Diluluskan' ? A.pubfilm({ dataset: { id } }) : toast('Klasifikasi filem ini belum diterbitkan.');
  return recordModal(id);
}
function adRecord(id) {
  const a = adById(id); const d = a.decision || a.pending; const staff = !['pengedar', 'pawagam', 'awam'].includes(S.role); const own = a.dist === DIST;
  if (!staff && !own) return toast('Rekod bahan syarikat lain adalah sulit.');
  const cl = adClear(a);
  openModal(`${esc(a.title)} <span class="muted" style="font-weight:500;font-size:13px">· ${a.id}</span>`, `<div class="rec"><div class="rec-l">${adThumb(a).replace('class="adthumb', 'style="width:100%;height:auto;aspect-ratio:16/10" class="adthumb')}
      <div class="sum" style="margin-top:14px;font-size:13px"><span class="muted">Jenis</span><b>${MT[a.mtype].n}</b><span class="muted">Subjenis</span><b>${esc(a.sub)}</b>${a.dur ? `<span class="muted">Durasi</span><b>${a.dur} saat</b>` : ''}<span class="muted">Pemohon</span><b>${esc(a.dist)}</b><span class="muted">Diterima</span><b>${fmtDate(a.submitted)}</b>${a.film && film(a.film) ? `<span class="muted">Filem berkaitan</span><b>${esc(film(a.film).title)}</b>` : ''}</div></div>
    <div class="rec-r"><div style="display:flex;gap:8px;flex-wrap:wrap">${stChip(a.status)}${a.cert ? `<span class="chip mono">${a.cert}</span>` : ''}</div>
      <div class="secbox"><div class="lbl" style="margin-bottom:8px">Rujukan & sekatan siaran</div><div class="sum" style="font-size:13px"><span class="muted">No. rujukan bahan</span><b class="mono">${cl.clock}</b>${a.mtype === 'iklan' ? `<span class="muted">Sekatan masa</span><b>${cl.codes.length ? cl.codes.map(c => `<span class="chip trc" title="${esc(TRC[c].d)}">${c}</span>`).join(' ') : 'Tiada sekatan'}</b>` : ''}<span class="muted">Bukti tuntutan</span><b>${cl.subst.length ? cl.subst.map(x => `${esc(x.n)}: ${x.st}`).join('<br>') : 'Tidak diperlukan'}</b></div></div>
      ${d ? `<div class="sum" style="font-size:13px"><span class="muted">${a.decision ? 'Keputusan' : 'Cadangan Ketua Panel'}</span><b>${ADKN[d.kind]}</b><span class="muted">Ketua Panel</span><b>${esc(d.by)}</b>${d.chairBy ? `<span class="muted">Diluluskan Pengerusi</span><b>${esc(d.chairBy)}</b>` : ''}</div>${d.changes && d.changes.length ? `<div><div class="lbl" style="margin-bottom:6px">Pindaan diwajibkan</div><ol class="cuts">${d.changes.map((c, i) => `<li><span class="cn">${i + 1}</span><span>${esc(c)}</span></li>`).join('')}</ol></div>` : ''}` : `<div class="banner i">${I.clock}<span>Dalam semakan LPF.</span></div>`}
      <div style="display:flex;gap:8px;flex-wrap:wrap">${staff ? `<button class="btn btn-pri" data-act="adopen" data-id="${a.id}">${I.screen}Buka dalam semakan iklan</button>` : ''}${a.film && film(a.film) ? `<button class="btn" data-act="openany" data-id="${a.film}">${I.doc}Filem berkaitan</button>` : ''}</div></div></div>`);
}
function officerModal(n) {
  const act = S.films.filter(f => f.assignee === n && isActive(f)); const ads = (S.ads || []).filter(a => a.assignee === n && !['Diluluskan', 'Ditolak'].includes(a.status));
  const dec = S.films.filter(f => f.decision && f.decision.by === n).sort((a, b) => new Date(b.decision.at) - new Date(a.decision.at)).slice(0, 5);
  const av = (typeof AVAIL !== 'undefined' && AVAIL[n]) || ['Isn–Jum', 24];
  const row = (id, t, sub, chip) => `<button class="mini-row mrow" data-act="openany" data-id="${id}"><span style="flex:1;min-width:0;text-align:left"><b>${esc(t)}</b><small>${sub}</small></span>${chip}</button>`;
  openModal(`${esc(n)} <span class="muted" style="font-weight:500;font-size:13px">· Ketua Panel</span>`, `<div style="display:flex;flex-direction:column;gap:16px">
    <div class="kmini"><span><b class="tnum">${act.length + ads.length}</b><small>tugasan aktif</small></span><span><b class="tnum">${act.filter(f => f.status === 'Menunggu Semakan' && daysLeft(f) < 0).length}</b><small>lewat SLA</small></span><span><b>${av[0]}</b><small>ketersediaan</small></span><span><b class="tnum">${av[1]} j</b><small>kapasiti seminggu</small></span></div>
    <div><div class="lbl" style="margin-bottom:8px">Tugasan aktif</div><div style="display:flex;flex-direction:column;gap:8px">${[...act.map(f => row(f.id, f.title, `${f.id} · ${MT[mtypeOf(f)].s} · ${f.min} min`, stChipX(f))), ...ads.map(a => row(a.id, a.title, `${a.id} · ${MT[a.mtype].s}`, stChip(a.status)))].join('') || '<span class="muted">Tiada tugasan aktif.</span>'}</div></div>
    <div><div class="lbl" style="margin-bottom:8px">Keputusan terkini</div><div style="display:flex;flex-direction:column;gap:8px">${dec.map(f => row(f.id, f.title, `${fmtDate(f.decision.at)} · ${f.decision.kind === 'tolak' ? 'Tidak lulus' : 'Lulus ' + f.decision.rating}`, resultCell(f))).join('') || '<span class="muted">Belum ada keputusan direkod.</span>'}</div></div>
    ${['pengurusan', 'penyelaras'].includes(S.role) ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="go" data-r="penyelaras" data-ui='{"_find":"Cadangan agihan"}'>${I.layers}Agih semula di ruang Penyelaras</button></div>` : ''}</div>`);
}
function panelInfo(n) {
  const k = n.slice(-1); const idx = 'ABCD'.indexOf(k); const kp = OFFICERS[idx] || OFFICERS[0]; const mem = [AHLI[(idx * 2) % AHLI.length], AHLI[(idx * 2 + 1) % AHLI.length]];
  openModal(`${esc(n)} <span class="muted" style="font-weight:500;font-size:13px">· konsistensi & keahlian</span>`, `<div style="display:flex;flex-direction:column;gap:14px">
    <div class="lrep">${[kp, ...mem].map((p, i) => `<span class="asg"><span class="av2">${initials(p)}</span><span>${esc(p)}<small>${i ? 'Ahli panel' : 'Ketua Panel'}</small></span></span>`).join('')}</div>
    <p class="muted" style="margin:0;font-size:13px">Konsistensi diukur dengan membandingkan keputusan panel ini dengan keputusan lampau bagi filem serupa dan dengan cadangan AI. Panel bawah 0.85 dijadualkan untuk sesi kalibrasi bersama rujukan keputusan lampau.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-pri" data-act="officer" data-n="${esc(kp)}">${I.user}Lihat beban kerja Ketua Panel</button><button class="btn" data-act="calib" data-n="${esc(n)}">${I.clock}Jadualkan sesi kalibrasi</button></div></div>`);
}
function duserModal(n) {
  const u = DIST_USERS.find(x => x[0] === n) || [n, 'Pengguna', '—'];
  openModal(`${esc(u[0])} <span class="muted" style="font-weight:500;font-size:13px">· pengguna syarikat</span>`, `<div style="display:flex;flex-direction:column;gap:14px;max-width:560px">
    <div class="sum" style="font-size:13.5px"><span class="muted">Peranan</span><b>${esc(u[1])}</b><span class="muted">MyDigital ID</span><b>Dipautkan · disahkan</b><span class="muted">Log masuk terakhir</span><b>${esc(u[2])}</b></div>
    <div class="field"><label for="durole">Tukar peranan</label><select class="inp" id="durole">${['Pentadbir syarikat', 'Penyerah filem', 'Kewangan (invois sahaja)', 'Lihat sahaja'].map(r => `<option ${r === u[1] ? 'selected' : ''}>${r}</option>`).join('')}</select><span class="hint">Peranan menentukan siapa boleh menyerah, membayar dan memuat turun Perakuan.</span></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-pri" data-act="dusersave" data-n="${esc(u[0])}">${I.check}Simpan</button><button class="btn" data-act="dusersave" data-n="${esc(u[0])}" data-off="1">Gantung akses</button><button class="btn btn-ghost" data-act="close">Batal</button></div></div>`);
}

// ---------- end-to-end journey map (Utama) ----------
const JOURNEY = [
  ['lock', 'Pengedar', 'Log masuk MyDigital ID', 'Identiti dan syarikat disahkan sebelum permohonan.', () => { stopPlay(); ui.loginRole = 'pengedar'; ui.loginStep = 1; S.role = null; save(); location.hash = 'masuk'; route(); }],
  ['upload', 'Pengedar', 'Mohon & muat naik', 'Pilih jenis bahan, isi maklumat dan hantar.', () => goTo('pengedar', { dtab: 'baru' })],
  ['money', 'Pengedar', 'Bayaran pertama', 'Bayar ikut kategori; resit dijana serta-merta.', () => pickGo('pengedar', { dtab: 'serahan', dfilt: 'draf' }, f => f.status === 'Menunggu Bayaran' && f.dist === DIST, f => distDetail(f.id))],
  ['brain', 'Otak AI KDN', 'Pra-saringan AI', 'Adegan dipecah dan diberi skor 8 kategori.', () => pickGo('pegawai', { otab: 'semak' }, f => f.status === 'Pra-saringan AI' && f.assignee === OFFICER, f => A.openfilm({ dataset: { id: f.id } }))],
  ['layers', 'Penyelaras', 'Agihan & jadual', 'Cadangan agihan AI ikut jam tontonan dan SLA.', () => goTo('penyelaras', { pyMt: 'filem' })],
  ['screen', 'Ketua Panel', 'Tontonan panel & laporan', 'Sahkan penanda, senarai pendek adegan, laporan.', () => pickGo('pegawai', { otab: 'semak' }, f => f.status === 'Menunggu Semakan' && f.assignee === OFFICER && f.ai.done, f => A.openfilm({ dataset: { id: f.id } }))],
  ['cert', 'Pengerusi', 'Kelulusan Pengerusi', 'Luluskan laporan atau mulakan semakan kedua.', () => goTo('pengerusi', { _find: 'Laporan tapisan menunggu' })],
  ['money', 'Pengedar', 'Bayaran baki', 'Keputusan dikeluarkan selepas baki dibayar.', () => pickGo('pengedar', { dtab: 'serahan', dfilt: 'baki' }, f => f.status === 'Menunggu Baki' && f.dist === DIST, f => distDetail(f.id))],
  ['doc', 'Pengedar', 'Perakuan A & B', 'Perakuan A filem; Perakuan B berkod QR setiap pawagam.', () => goTo('pengedar', { dtab: 'perakuanb' })],
  ['screen', 'Pawagam', 'Sahkan sebelum tayangan', 'Imbas QR Perakuan B dan lapor sesi.', () => goTo('pawagam', {})],
  ['globe', 'Orang awam', 'Semak, nilai & adu', 'Klasifikasi, butiran kandungan, aduan berjejak.', () => goTo('awam', { pubFilm: null })],
  ['chart', 'KDN & pengurusan', 'Pantau & kuatkuasa', 'SLA, kutipan, aduan dan kes pematuhan.', () => goTo('pengurusan', {})],
];
function pickGo(r, st, pred, then) { goTo(r, st); const f = S.films.find(pred); if (f) setTimeout(() => then(f), 80); }
function journeyCount(i) {
  const n = st => S.films.filter(f => (Array.isArray(st) ? st : [st]).includes(f.status)).length;
  return [null, n('Draf'), n('Menunggu Bayaran'), n(['Diserahkan', 'Pra-saringan AI']), S.films.filter(f => f.status === 'Menunggu Semakan' && !f.assignee).length, n('Menunggu Semakan'), chairItems().length, n('Menunggu Baki'), (S.pb || []).length, (S.pw && S.pw.screens || []).length, (S.complaints || []).length, (S.cases || []).filter(c => c.status !== 'Selesai').length][i];
}
function journeyCard() {
  return `<section class="journey" id="perjalanan"><div class="sec-h" style="margin-top:28px"><div><span class="eyebrow">Perjalanan pengguna</span><h2>Ikuti satu permohonan dari mula hingga akhir</h2><p>Setiap langkah membuka skrin sebenar dalam peranan yang betul, dengan contoh kes yang berada di peringkat itu. Selepas setiap tindakan, TAPIS menunjukkan langkah seterusnya.</p></div></div>
  <ol class="jmap">${JOURNEY.map(([ic, who, t, d], i) => { const c = journeyCount(i); return `<li><button data-act="journey" data-i="${i}"><span class="jn">${i + 1}</span><span class="ji">${I[ic] || I.doc}</span><span class="jt"><small>${JOURNEY_AV[who] && img(JOURNEY_AV[who]) ? `<img class="jav" src="${img(JOURNEY_AV[who])}" alt="">` : ''}${who}</small><b>${t}</b><span>${d}</span></span>${c != null ? `<span class="jc tnum" title="Item pada peringkat ini sekarang">${c}</span>` : ''}<span class="jgo">Buka ${I.arrow}</span></button></li>`; }).join('')}</ol></section>`;
}

// ---------- state for the new features ----------
function ensureIntl() {
  if (!S.adv) S.adv = [
    { id: 'NSW-2026-0031', title: 'Puaka Rumah Pusaka: Pulang', stage: 'Skrip', target: '13', q: 'Adakah adegan rasukan di babak 14 (2 halaman) akan menaikkan klasifikasi ke 16?', at: daysAgo(6, 11), status: 'Dijawab', reply: { by: OFFICER, at: daysAgo(4, 15), rating: '13', text: 'Rasukan yang tidak berpanjangan dan tanpa imej ngeri dalam syot dekat lazimnya kekal 13. Elakkan bacaan jampi yang lengkap; ia dinilai di bawah Agama & kepercayaan.' } },
    { id: 'NSW-2026-0034', title: 'Laut Bercerita (potongan kasar)', stage: 'Potongan kasar', target: '13', q: 'Adegan pergaduhan dengan lanun (01:12–01:16) ada darah ringan. Adakah ini kekal 13?', at: daysAgo(1, 10), status: 'Dihantar' },
  ];
  if (!S.complaints) S.complaints = [
    { ref: 'ADU-2026-4127', at: daysAgo(2, 21), type: 'Tayangan versi tidak diluluskan', film: 'LPF-2026-0141', where: 'Bintang Sinema · Ipoh 1, 2 Dis, 21:30', text: 'Adegan tikaman nampak lebih panjang daripada yang saya tonton di pawagam lain.', status: 'Dalam siasatan', log: [[daysAgo(2, 21), 'Aduan diterima'], [daysAgo(1, 10), 'Dirujuk kepada Unit Penguatkuasaan']] },
    { ref: 'ADU-2026-4119', at: daysAgo(4, 9), type: 'Klasifikasi tidak sesuai', film: 'LPF-2026-0131', where: '', text: 'P12 terlalu longgar; ada bahasa kasar yang kerap.', status: 'Baharu', log: [[daysAgo(4, 9), 'Aduan diterima']] },
    { ref: 'ADU-2026-4102', at: daysAgo(9, 14), type: 'Perakuan palsu atau tiada Perakuan B', film: 'LPF-2026-0117', where: 'Pawagam Mini · Kuantan, 24 Nov', text: 'Tiada kod QR dipaparkan di kaunter.', status: 'Selesai', outcome: 'Pemeriksaan mendapati Perakuan B sah tetapi tidak dipamerkan. Notis amaran dikeluarkan.', log: [[daysAgo(9, 14), 'Aduan diterima'], [daysAgo(7, 11), 'Pemeriksaan di premis'], [daysAgo(6, 16), 'Selesai: notis amaran']] },
  ];
  if (!S.cases) S.cases = [{ ref: 'PGK-2026-112', at: daysAgo(3, 11), cinema: 'Layar Emas Cinemas · Shah Alam 3', film: 'LPF-2026-0127', issue: 'Tayangan dilapor tanpa imbasan Perakuan B', status: 'Pemeriksaan dijadualkan' }];
  if (!S.consult) S.consult = { n: 1284, mine: null };
  (S.ads || []).forEach(a => { if (!a.clear) a.clear = { codes: adSuggest(a), subst: {} }; });
}

// ---------- Clearcast-style clearance for ads: reference number, timing restrictions, claim evidence ----------
const TRC = {
  XK: { n: 'Ex-kanak', d: 'Tidak disiarkan semasa, sebelum atau selepas rancangan kanak-kanak' },
  M9: { n: 'Selepas 9 malam', d: 'Hanya disiarkan selepas jam 9.00 malam' },
  M10: { n: 'Selepas 10 malam', d: 'Hanya disiarkan selepas jam 10.00 malam' },
  XA: { n: 'Ex-agama', d: 'Tidak disiarkan sekitar rancangan keagamaan' },
  BK: { n: 'Bukan rancangan remaja', d: 'Tidak disiarkan dalam rancangan yang disasarkan kepada penonton bawah 16 tahun' },
};
function adSuggest(a) {
  const t = (a.ai.flags || a.ai.plan || []).map(x => x.type || x[0]); const out = [];
  if (a.mtype !== 'iklan') return out;
  if (a.frame && /tenaga|energy/i.test(a.frame.head + a.title)) out.push('XK');
  if (t.includes('jakim')) out.push('XA');
  return out;
}
function adClear(a) {
  const ag = (a.dist.match(/[A-Z]/g) || ['X', 'X', 'X']).join('').slice(0, 3).padEnd(3, 'X');
  const prod = (a.frame && a.frame.head || a.title).normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 4);
  const clock = `${ag}/${prod}${a.id.slice(-3)}/${a.dur ? String(a.dur).padStart(3, '0') : a.mtype === 'poster' ? 'CTK' : 'PUB'}`;
  const claims = (a.ai.flags || []).filter(x => x.type === 'superlatif' || x.type === 'jakim');
  const subst = claims.map(x => ({ id: x.id, n: x.type === 'superlatif' ? 'Bukti dakwaan "' + ((x.d.match(/"([^"]+)"/) || [])[1] || 'superlatif') + '"' : 'Kelulusan JAKIM bagi unsur keagamaan', st: { diminta: 'Diminta daripada pemohon', diterima: 'Diterima · disemak', '': 'Belum diminta' }[(a.clear && a.clear.subst[x.id]) || ''] }));
  return { clock, codes: (a.clear && a.clear.codes) || [], subst };
}
function adClearCard(a) {
  if (!a.ai.done) return '';
  const cl = adClear(a); const live = a.status === 'Menunggu Semakan'; const sug = adSuggest(a);
  return `<div class="card"><div class="card-h"><h2>${I.shield}Rujukan, sekatan &amp; bukti</h2><span class="chip" title="Model rujukan: Clearcast (UK)">Gaya Clearcast</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:14px">
    <div class="sum" style="font-size:13px"><span class="muted">No. rujukan bahan</span><b class="mono">${cl.clock}</b></div>
    <p class="muted" style="margin:-6px 0 0;font-size:12px">Nombor unik yang dibawa dari permohonan hingga siaran dan laporan pasca-siaran. Dikunci selepas kelulusan; versi dipinda mendapat nombor baharu.</p>
    ${a.mtype === 'iklan' ? `<div><div class="lbl" style="margin-bottom:8px">Kod sekatan masa siaran</div><div class="cks">${Object.entries(TRC).map(([k, c]) => `<label class="ck" title="${esc(c.d)}"><input type="checkbox" data-trc="${a.id}" value="${k}" ${cl.codes.includes(k) ? 'checked' : ''} ${live ? '' : 'disabled'}><b class="mono">${k}</b> ${c.n}${sug.includes(k) ? ' <span class="chip st-Pra-saringan" style="padding:0 6px;font-size:10.5px">AI</span>' : ''}</label>`).join('')}</div>
      <p class="muted" style="margin:8px 0 0;font-size:12px">Stesen TV dan pawagam menerima kod ini melalui API supaya iklan tidak disiarkan pada slot yang dilarang.</p></div>` : ''}
    <div><div class="lbl" style="margin-bottom:8px">Bukti tuntutan</div>${cl.subst.length ? cl.subst.map(x => `<div class="mini-row" style="margin-bottom:8px"><span class="ki">${I.doc}</span><span style="flex:1;min-width:0"><b>${esc(x.n)}</b><small>${x.st}</small></span>${live && x.st === 'Belum diminta' ? `<button class="btn btn-sm" data-act="substreq" data-id="${a.id}" data-fid="${x.id}">Minta bukti</button>` : live && x.st.startsWith('Diminta') ? `<button class="btn btn-sm btn-ghost" data-act="substok" data-id="${a.id}" data-fid="${x.id}">Tandakan diterima</button>` : ''}</div>`).join('') : '<span class="muted" style="font-size:13px">Tiada dakwaan yang memerlukan bukti.</span>'}</div>
  </div></div>`;
}

// ---------- BBFC-style advice + Kijkwijzer / Australian-tool style self-assessment (distributor) ----------
const SA_LV = [['Tiada', 0], ['Ringan', 22], ['Sederhana', 42], ['Kuat', 62], ['Melampau', 85]];
const SA_HINT = {
  ganas: ['—', 'Slapstik, pergaduhan tanpa kecederaan', 'Pergaduhan, senjata, darah ringan', 'Kecederaan jelas, darah dalam syot dekat', 'Keganasan sadistik atau berpanjangan'],
  seks: ['—', 'Pelukan, ciuman ringkas', 'Bermesra, rujukan seksual', 'Adegan seks tersirat, kebogelan separa', 'Adegan seks jelas'],
  bahasa: ['—', 'Kata kasar sekali-sekala', 'Makian berulang', 'Carutan kuat berulang', 'Carutan sangat kuat dan kerap'],
  dadah: ['—', 'Rokok atau arak di latar', 'Minum arak, rujukan dadah', 'Penggunaan dadah dipaparkan', 'Penggunaan dadah terperinci atau dimuliakan'],
  agama: ['—', 'Simbol keagamaan neutral', 'Ritual atau khurafat ringkas', 'Ritual terperinci, isu akidah', 'Menghina agama'],
  seram: ['—', 'Suasana suspens ringan', 'Kejutan mendadak, makhluk ghaib', 'Imej ngeri dalam syot dekat', 'Seram melampau berpanjangan'],
  sensitif: ['—', 'Rujukan umum', 'Isu kaum/politik sebagai latar', 'Isu kaum/politik sebagai tema', 'Menghasut atau menghina'],
  bahaya: ['—', 'Aksi lasak ringan', 'Aksi berbahaya boleh ditiru', 'Jenayah dipaparkan terperinci', 'Kaedah jenayah boleh diikut'],
};
function saResult() {
  const sel = ui.sa || {}; const sc = Object.fromEntries(CATS.map(c => [c.k, SA_LV[sel[c.k] || 0][1]]));
  return { rating: ratingFromScores(sc), adv: adviceFrom(sc), panel: sc.agama >= 40 || sc.sensitif >= 40, sc };
}
function dAdvice() {
  const r = saResult(); const sel = ui.sa || {}; const mine = S.adv;
  return `<div class="dgrid">
    <div class="card span-7"><div class="card-h"><h2>${I.layers}Anggaran klasifikasi kendiri</h2><span class="chip" title="Model rujukan: Kijkwijzer (Belanda) dan alat klasifikasi diluluskan (Australia)">Soal selidik 8 kategori</span></div>
      <div class="card-b" style="display:flex;flex-direction:column;gap:12px"><p class="muted" style="margin:0;font-size:13px">Jawab untuk setiap kategori berdasarkan adegan paling kuat dalam bahan anda. Anggaran dikira dengan peraturan julat skor LPF yang sama digunakan oleh Otak AI KDN.</p>
      <div class="satbl">${CATS.map(c => `<div class="sarow"><span class="nm"><i style="background:${c.c}"></i>${c.n}</span><div class="salv" role="radiogroup" aria-label="${esc(c.n)}">${SA_LV.map(([n], i) => `<button role="radio" aria-checked="${(sel[c.k] || 0) === i}" data-act="saset" data-k="${c.k}" data-v="${i}" title="${esc(SA_HINT[c.k][i])}">${n}</button>`).join('')}</div><small>${esc(SA_HINT[c.k][sel[c.k] || 0])}</small></div>`).join('')}</div></div></div>
    <div class="col4 span-5" style="display:flex;flex-direction:column;gap:16px">
      <div class="card"><div class="card-h"><h2>Anggaran anda</h2></div><div class="card-b" style="display:flex;flex-direction:column;gap:12px">
        <div style="display:flex;gap:14px;align-items:center">${badge(r.rating, 72)}<div><b style="font-size:16px">${r.rating} · ${RATING_DESC[r.rating]}</b><div class="muted" style="font-size:12.5px;margin-top:3px">Nasihat pengguna dijangka: <b style="color:var(--ink)">${r.adv.length ? r.adv.join(', ') : 'Tiada'}</b></div></div></div>
        ${r.panel ? `<div class="banner w">${I.shield}<span>Unsur agama atau isu sensitif pada tahap ini lazimnya dirujuk kepada semakan kedua (JAKIM, PDRM atau MCMC).</span></div>` : ''}
        <p class="muted" style="margin:0;font-size:12px">Anggaran sahaja. Klasifikasi muktamad dibuat oleh panel LPF dan diluluskan Pengerusi.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-pri" data-act="sause" data-r="${r.rating}">${I.upload}Guna dalam permohonan baharu</button><button class="btn" data-act="sareset">Set semula</button></div></div></div>
      <div class="card"><div class="card-h"><h2>${I.msg}Minta nasihat awal LPF</h2><span class="chip">RM 200 (contoh)</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:12px">
        <p class="muted" style="margin:0;font-size:12.5px">Hantar skrip, potongan kasar atau treler sebelum penggambaran atau suntingan akhir. Pegawai LPF memberi nasihat tidak mengikat dalam 5 hari bekerja.</p>
        <div class="grid2" style="gap:10px"><div class="field"><label for="nwt">Tajuk projek</label><input class="inp" id="nwt" value="Laut Bercerita (potongan akhir)"></div><div class="field"><label for="nws">Peringkat</label><select class="inp" id="nws"><option>Skrip</option><option selected>Potongan kasar</option><option>Treler</option></select></div></div>
        <div class="field"><label for="nwq">Soalan anda</label><textarea class="inp" id="nwq" style="min-height:60px">Adakah adegan lanun menembak (01:30–01:33) masih dalam julat 13 jika darah tidak ditunjukkan?</textarea></div>
        <div class="field"><label for="nwr">Sasaran klasifikasi</label><select class="inp" id="nwr">${RATINGS.map(x => `<option ${x === r.rating ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        <button class="btn btn-pri" data-act="advsend">${I.msg}Hantar permintaan nasihat</button></div></div>
    </div>
    <div class="card span-12"><div class="card-h"><h2>Permintaan nasihat saya</h2><span class="chip">${mine.length}</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:10px">${mine.map(advRow).join('')}</div></div>
  </div>`;
}
function advRow(q) {
  return `<div class="advq"><div class="advh"><b>${esc(q.title)}</b><span class="muted mono" style="font-size:12px">${q.id}</span><span class="chip">${esc(q.stage)}</span><span class="chip">Sasaran ${q.target}</span>${q.status === 'Dijawab' ? `<span class="chip st-Diluluskan">${I.check}Dijawab</span>` : '<span class="chip st-Menunggu"><span class="dot"></span>Menunggu pegawai</span>'}<span class="muted" style="font-size:12px;margin-left:auto">${fmtDate(q.at)}</span></div>
    <p style="margin:6px 0 0;font-size:13px">${esc(q.q)}</p>${q.reply ? `<div class="advr">${badge(q.reply.rating, 30, true)}<div><b>${esc(q.reply.by)}</b> <span class="muted" style="font-size:12px">· ${fmtDate(q.reply.at)} · anggaran ${q.reply.rating}</span><p style="margin:4px 0 0">${esc(q.reply.text)}</p></div></div>` : ''}</div>`;
}
function advOfficerCard() {
  const open = S.adv.filter(q => q.status !== 'Dijawab'); const done = S.adv.filter(q => q.status === 'Dijawab').slice(0, 2);
  return `<div class="card" style="margin-top:16px"><div class="card-h"><h2>${I.msg}Permintaan nasihat awal</h2><span class="chip ${open.length ? 'st-Menunggu' : 'st-Diluluskan'}">${open.length} menunggu</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:12px">
    ${open.map(q => `<div class="advq">${advRow(q).replace('<div class="advq">', '').replace(/<\/div>$/, '')}<div class="advform"><select class="inp sel-sm" id="ar-${q.id}" aria-label="Anggaran">${RATINGS.map(x => `<option ${x === q.target ? 'selected' : ''}>${x}</option>`).join('')}</select><textarea class="inp" id="at-${q.id}" style="min-height:52px" placeholder="Nasihat tidak mengikat kepada pemohon">Darah yang tidak ditunjukkan dan tembakan tanpa kecederaan jelas lazimnya kekal ${q.target}. Elakkan syot dekat mangsa rebah.</textarea><button class="btn btn-pri btn-sm" data-act="advreply" data-id="${q.id}">${I.check}Hantar nasihat</button></div></div>`).join('') || '<span class="muted">Tiada permintaan baharu.</span>'}
    ${done.length ? `<div class="lbl">Dijawab baru-baru ini</div>${done.map(advRow).join('')}` : ''}</div></div>`;
}

// ---------- public concern reporting with tracking + compliance cases (management) ----------
function complaintStatusChip(s) { return `<span class="chip ${s === 'Selesai' ? 'st-Diluluskan' : s === 'Baharu' ? 'st-Menunggu' : 'st-Pra-saringan'}"><span class="dot"></span>${s}</span>`; }
function complaintsCard() {
  const c = S.complaints; const cs = S.cases; const open = c.filter(x => x.status !== 'Selesai').length;
  return `<div class="card span-12"><div class="card-h"><h2>${I.shield}Aduan awam &amp; kes pematuhan</h2><span style="display:flex;gap:6px;flex-wrap:wrap"><span class="chip st-Menunggu">${open} aduan terbuka</span><span class="chip">${cs.filter(x => x.status !== 'Selesai').length} kes pematuhan</span></span></div>
    <div class="tbl-box" style="margin-top:8px"><table class="tbl"><thead><tr><th>Rujukan</th><th>Jenis</th><th>Filem</th><th>Lokasi / butiran</th><th>Diterima</th><th>Status</th></tr></thead><tbody>
    ${[...c.map(x => `<tr class="rowlink" data-act="cmpview" data-ref="${x.ref}" role="link" tabindex="0"><td class="mono" style="font-size:12px;white-space:nowrap">${x.ref}</td><td>${esc(x.type)}</td><td>${x.film && film(x.film) ? esc(film(x.film).title) : '—'}</td><td style="max-width:240px;font-size:12.5px" class="muted">${esc(x.where || x.text)}</td><td class="tnum" style="white-space:nowrap">${fmtDate(x.at)}</td><td>${complaintStatusChip(x.status)}</td></tr>`),
      ...cs.map(x => `<tr class="rowlink" data-act="caseview" data-ref="${x.ref}" role="link" tabindex="0"><td class="mono" style="font-size:12px;white-space:nowrap">${x.ref}</td><td>Kes pematuhan</td><td>${film(x.film) ? esc(film(x.film).title) : '—'}</td><td style="max-width:240px;font-size:12.5px" class="muted">${esc(x.cinema)} · ${esc(x.issue)}</td><td class="tnum" style="white-space:nowrap">${fmtDate(x.at)}</td><td>${complaintStatusChip(x.status)}</td></tr>`)].join('')}
    </tbody></table></div></div>`;
}
function cmpModal(ref) {
  const x = S.complaints.find(c => c.ref === ref); if (!x) return toast('Rujukan tidak dijumpai. Semak semula nombor aduan.');
  const staff = ['pengurusan', 'pengerusi', 'pegawai'].includes(S.role); const f = x.film && film(x.film);
  openModal(`Aduan ${x.ref}`, `<div style="display:flex;flex-direction:column;gap:14px;max-width:620px">
    <div style="display:flex;gap:8px;flex-wrap:wrap">${complaintStatusChip(x.status)}<span class="chip">${esc(x.type)}</span></div>
    <div class="sum" style="font-size:13.5px">${f ? `<span class="muted">Filem</span><b>${esc(f.title)}${f.cert ? ` · <span class="mono">${f.cert}</span>` : ''}</b>` : ''}${x.where ? `<span class="muted">Lokasi</span><b>${esc(x.where)}</b>` : ''}<span class="muted">Butiran</span><b style="font-weight:500">${esc(x.text)}</b>${x.outcome ? `<span class="muted">Keputusan</span><b>${esc(x.outcome)}</b>` : ''}</div>
    <ol class="tl2">${x.log.map(([at, t]) => `<li><span class="d"></span><div><b>${esc(t)}</b><small>${fmtDate(at)} · ${fmtTime(at)}</small></div></li>`).join('')}</ol>
    ${staff && x.status !== 'Selesai' ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${x.status === 'Baharu' ? `<button class="btn btn-pri" data-act="cmpstep" data-ref="${x.ref}" data-v="siasat">${I.shield}Rujuk Unit Penguatkuasaan</button>` : `<button class="btn btn-pri" data-act="cmpstep" data-ref="${x.ref}" data-v="periksa">${I.clock}Jadualkan pemeriksaan premis</button><button class="btn" data-act="cmpstep" data-ref="${x.ref}" data-v="tutup">${I.check}Tutup dengan keputusan</button>`}${f ? `<button class="btn btn-ghost" data-act="openany" data-id="${f.id}">${I.doc}Rekod filem</button>` : ''}</div>` : ''}
    ${!staff ? `<p class="muted" style="margin:0;font-size:12.5px">Simpan nombor rujukan ini. Status dikemas kini oleh LPF; anda juga dimaklumkan melalui e-mel jika diberikan.</p>` : ''}</div>`);
}
function caseModal(ref) {
  const x = S.cases.find(c => c.ref === ref); const f = film(x.film);
  openModal(`Kes pematuhan ${x.ref}`, `<div style="display:flex;flex-direction:column;gap:14px;max-width:600px"><div style="display:flex;gap:8px;flex-wrap:wrap">${complaintStatusChip(x.status)}</div>
    <div class="sum" style="font-size:13.5px"><span class="muted">Premis</span><b>${esc(x.cinema)}</b><span class="muted">Filem</span><b>${f ? esc(f.title) : '—'}</b><span class="muted">Isu</span><b>${esc(x.issue)}</b><span class="muted">Dibuka</span><b>${fmtDate(x.at)}</b></div>
    ${x.status !== 'Selesai' ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-pri" data-act="casestep" data-ref="${x.ref}" data-v="periksa">${I.check}Rekod hasil pemeriksaan</button>${f ? `<button class="btn btn-ghost" data-act="openany" data-id="${f.id}">${I.doc}Rekod filem</button>` : ''}</div>` : ''}</div>`);
}
function reportModal(filmId) {
  const films = pubFilms();
  openModal('Lapor kandungan atau tayangan', `<div style="display:flex;flex-direction:column;gap:14px;max-width:580px"><p class="muted" style="margin:0">Laporan dihantar terus kepada Unit Penguatkuasaan LPF. Anda tidak perlu log masuk; anda akan menerima nombor rujukan untuk menjejak status.</p>
    <div class="field"><label for="rp1">Jenis laporan</label><select class="inp" id="rp1"><option>Klasifikasi tidak sesuai</option><option>Tayangan versi tidak diluluskan</option><option>Perakuan palsu atau tiada Perakuan B</option><option>Iklan atau poster mengelirukan</option><option>Lain-lain</option></select></div>
    <div class="field"><label for="rp0">Filem</label><select class="inp" id="rp0"><option value="">— Tidak berkaitan filem tertentu —</option>${films.map(f => `<option value="${f.id}" ${f.id === filmId ? 'selected' : ''}>${esc(f.title)}</option>`).join('')}</select></div>
    <div class="field"><label for="rp3">Lokasi, tarikh &amp; masa</label><input class="inp" id="rp3" placeholder="Contoh: Pawagam Cahaya · KL 1, 3 Dis, 21:30"></div>
    <div class="field"><label for="rp2">Butiran</label><textarea class="inp" id="rp2" placeholder="Apa yang anda lihat atau dengar"></textarea></div>
    <div class="field"><label for="rp4">E-mel untuk makluman (pilihan)</label><input class="inp" id="rp4" type="email" placeholder="nama@contoh.my"></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-pri" data-act="pubreportsend">Hantar laporan</button><button class="btn" data-act="cmptrack">Semak status aduan sedia ada</button><button class="btn btn-ghost" data-act="close">Batal</button></div></div>`);
}
function trackModal() {
  openModal('Semak status aduan', `<div style="display:flex;flex-direction:column;gap:12px;max-width:460px"><div class="field"><label for="trk">Nombor rujukan</label><input class="inp mono" id="trk" value="${(S.complaints[0] || {}).ref || 'ADU-2026-'}"></div><button class="btn btn-pri" data-act="cmptrackgo">${I.search}Semak</button></div>`);
}

// ---------- published fees: calculator ----------
function feeCalc(mt, opts = {}) {
  ui.fc = ui.fc || { mt: mt || 'filem', min: 108, n: 1, pb: 20 }; if (mt) ui.fc.mt = mt; const c = ui.fc; const m = MT[c.mt];
  const tot = totalFee({ mtype: c.mt, min: +c.min || 0 }) * (m.unit === 'tajuk' ? Math.max(1, +c.n || 1) : 1); const first = m.first * (m.unit === 'tajuk' ? Math.max(1, +c.n || 1) : 1);
  const pb = c.mt === 'filem' ? (+c.pb || 0) * 10 : 0;
  const body = `<div class="fcalc"><div class="field"><label for="fcm">Jenis bahan</label><select class="inp" id="fcm" data-fc="mt">${Object.entries(MT).map(([k, v]) => `<option value="${k}" ${k === c.mt ? 'selected' : ''}>${v.n}</option>`).join('')}</select></div>
    ${m.unit === 'tajuk' ? `<div class="field"><label for="fcn">Bilangan tajuk / versi</label><input class="inp" id="fcn" type="number" min="1" value="${c.n}" data-fc="n"></div>` : `<div class="field"><label for="fcd">Durasi (minit)</label><input class="inp" id="fcd" type="number" min="1" value="${c.min}" data-fc="min"></div>`}
    ${c.mt === 'filem' ? `<div class="field"><label for="fcp">Bilangan pawagam (Perakuan B)</label><input class="inp" id="fcp" type="number" min="0" value="${c.pb}" data-fc="pb"></div>` : ''}
    <div class="sum fcsum tnum"><span class="muted">Bayaran pertama (semasa permohonan)</span><b>${rm(first)}</b><span class="muted">Baki (${m.unit === 'minit' ? `${c.min} min × RM${m.rate.toFixed(2)}` : m.unit === 'jam' ? `${Math.ceil((+c.min || 0) / 60)} jam × ${rm(m.rate)}` : 'tiada'}, sebelum keputusan)</span><b>${rm(tot - first)}</b>${pb ? `<span class="muted">Perakuan B (${c.pb} × RM10)</span><b>${rm(pb)}</b>` : ''}<span class="tot">Jumlah anggaran</span><b class="tot">${rm(tot + pb)}</b></div>
    <p class="muted" style="margin:0;font-size:12px">Kadar contoh untuk perbincangan. SLA ${m.sla} hari bekerja bagi ${m.n.toLowerCase()}.</p>
    ${role() && S.role === 'pengedar' ? `<button class="btn btn-pri" data-act="go" data-r="pengedar" data-ui='{"dtab":"baru"}'>${I.upload}Mula permohonan</button>` : ''}</div>`;
  const box = document.querySelector('.fcalc');
  if (box && !opts.full) { const t = document.createElement('div'); t.innerHTML = body; const ns = t.querySelector('.fcsum'), os = box.querySelector('.fcsum'); if (ns && os) os.replaceWith(ns); return; }
  if (box) { box.outerHTML = body; return; }
  openModal('Kalkulator fi penapisan', body);
}

// ---------- rating symbol kit (BBFC-style symbols & usage rules for distributors) ----------
function symbolKit(id) {
  const f = film(id); const r = f.decision.rating;
  openModal(`Kit simbol klasifikasi · ${esc(f.title)}`, `<div style="display:flex;flex-direction:column;gap:16px;max-width:680px">
    <div class="symrow">${[96, 64, 40].map(s => `<div class="symbox">${badge(r, s)}<small>${s} px</small></div>`).join('')}<div class="symbox dark">${badge(r, 64)}<small>Latar gelap</small></div></div>
    <div><div class="lbl" style="margin-bottom:8px">Peraturan penggunaan (contoh untuk perbincangan)</div><ul class="symrules">
      <li>Poster, standee dan bunting: simbol sekurang-kurangnya 5% lebar bahan, di penjuru bawah, tanpa diubah warna atau bentuk.</li>
      <li>Treler dan iklan TV: simbol dipaparkan sekurang-kurangnya 3 saat pada kad akhir, bersama nasihat pengguna${f.decision.advice.length ? ` («${f.decision.advice.join(', ')}»)` : ''}.</li>
      <li>Laman web, aplikasi dan jualan tiket: gunakan data rasmi daripada API klasifikasi supaya simbol sentiasa terkini.</li>
      <li>Hanya versi yang diluluskan (${f.min} minit${f.decision.kind === 'potong' ? ', selepas potongan' : ''}) boleh membawa simbol ini.</li></ul></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-pri" data-act="symdl" data-id="${f.id}">${I.doc}Muat turun SVG</button><button class="btn" data-act="pubapi">${I.code}Data API</button></div></div>`);
}
function symbolSVG(r) {
  const col = RCOL[r]; const shape = { U: '<circle cx="50" cy="50" r="48"/>', P12: '<polygon points="50,0 90,19 100,62 73,100 27,100 0,62 10,19"/>', '13': '<polygon points="30,0 70,0 100,30 100,70 70,100 30,100 0,70 0,30"/>', '16': '<polygon points="25,0 75,0 100,50 75,100 25,100 0,50"/>', '18': '<rect width="100" height="100" rx="16"/>' }[r];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="${col}">${shape}</g><text x="50" y="62" text-anchor="middle" font-family="Inter,Arial" font-weight="800" font-size="${r === 'P12' ? 30 : 40}" fill="#fff">${r}</text></svg>`;
}

// ---------- public: detailed content advice (BBFC-style), guidelines & consultation ----------
function contentDetail(f) {
  const d = f.decision; const by = {};
  (f.ai.flags || []).forEach(x => { (by[x.cat] = by[x.cat] || new Set()).add(x.d.replace(/^Ep\.\d+ — /, '').replace(/;.*$/, '')); });
  const lv = k => nasLevel(f, k);
  const cats = CATS.filter(c => by[c.k] && lv(c.k) > 0).sort((a, b) => lv(b.k) - lv(a.k));
  return `<div class="pcard2"><h2>Butiran kandungan</h2><p class="muted2" style="font-size:12.5px;margin:-4px 0 12px">Apa yang perlu ibu bapa dan penonton tahu, tanpa mendedahkan jalan cerita.</p>
    ${cats.length ? `<div class="cdet">${cats.map(c => { const n = lv(c.k); return `<div><span class="an">${nasBars(n, 1)}${c.n} <em>${NAS_LV[n][0]}</em></span><p>${[...by[c.k]].slice(0, 3).map(t => esc(t.charAt(0).toUpperCase() + t.slice(1))).join('. ')}.</p></div>`; }).join('')}</div>` : '<p class="muted2" style="margin:0">Tiada unsur yang perlu diberi perhatian khusus.</p>'}
    <button class="btn btn-gl btn-sm" style="margin-top:12px" data-act="pubguide">Bagaimana LPF menilai</button></div>`;
}
function guideModal() {
  const c = S.consult;
  openModal('Garis panduan klasifikasi &amp; konsultasi awam', `<div style="display:flex;flex-direction:column;gap:16px;max-width:760px">
    <p class="muted" style="margin:0">Setiap adegan dinilai bagi 8 kategori dengan skor 0–100. Kategori tertinggi (kecuali agama dan isu sensitif) menentukan klasifikasi; agama dan isu sensitif pada skor 40 ke atas dirujuk kepada semakan kedua.</p>
    <div class="tbl-box"><table class="tbl"><thead><tr><th>Klasifikasi</th><th>Julat skor</th><th>Contoh</th></tr></thead><tbody>${RATINGS.map(r => `<tr><td>${badge(r, 28, true)} <b style="margin-left:6px">${r}</b></td><td class="tnum">${RANGE[r]}</td><td style="font-size:12.5px">${RATING_DESC[r]}</td></tr>`).join('')}</tbody></table></div>
    <div class="secbox"><b>Konsultasi awam 2027 · semakan garis panduan</b><p class="muted" style="margin:4px 0 10px;font-size:12.5px">Garis panduan disemak setiap 4–5 tahun bersama orang awam, ibu bapa dan industri. ${num(c.n)} maklum balas setakat ini.</p>
      <div class="lbl" style="margin-bottom:6px">Adakah klasifikasi semasa untuk bahasa kesat terlalu ketat, sesuai atau terlalu longgar?</div>
      <div class="popts">${[['ketat', 'Terlalu ketat'], ['sesuai', 'Sesuai'], ['longgar', 'Terlalu longgar']].map(([k, n]) => `<button class="${c.mine === k ? 'on' : ''}" data-act="consult" data-v="${k}">${n}</button>`).join('')}</div>
      ${c.mine ? `<p style="margin:10px 0 0;font-size:12.5px">${I.check} Terima kasih. Pandangan anda direkod sebagai sebahagian daripada ${num(c.n)} maklum balas.</p>` : ''}</div></div>`);
}

// ---------- international benchmark ----------
const BENCH_SYS = [['BBFC', 'UK · filem & video', 'uk'], ['Clearcast', 'UK · iklan TV', 'uk'], ['Classification Board', 'Australia', 'au'], ['Kijkwijzer', 'Belanda', 'nl'], ['TAPIS', 'Malaysia · LPF', 'my']];
// marks: 1 = documented core feature, 0.5 = partial / limited, 0 = not documented in this summary. TAPIS: 'ada' | 'baru' | 'pelan' | 'lebih'
const BENCH = [
  ['Permohonan, muat naik & bayaran dalam talian', [1, 1, 1, 1], 'ada', ['pengedar', { dtab: 'baru' }]],
  ['Nasihat awal skrip / pra-penerbitan', [1, 1, 0, 0], 'baru', ['pengedar', { dtab: 'nasihat' }]],
  ['Soal selidik klasifikasi kendiri industri', [0.5, 0, 1, 1], 'baru', ['pengedar', { dtab: 'nasihat' }]],
  ['Nombor rujukan unik iklan (clock number)', [0, 1, 0, 0], 'baru', ['iklan', { adFilt: 'iklan' }]],
  ['Kod sekatan masa siaran iklan', [0, 1, 0, 0], 'baru', ['iklan', { adFilt: 'iklan' }]],
  ['Bukti tuntutan (substantiation) dalam sistem', [0, 1, 0, 0], 'baru', ['iklan', { adFilt: 'iklan' }]],
  ['Jadual fi diterbitkan & kalkulator', [1, 0.5, 1, 0], 'baru', '!feecalc'],
  ['Nasihat kandungan terperinci untuk umum', [1, 0, 1, 1], 'ada', ['awam', {}]],
  ['Pangkalan data awam & pengesahan sijil', [1, 0, 1, 1], 'ada', ['awam', {}]],
  ['Rayuan / semakan semula keputusan', [1, 0.5, 1, 1], 'ada', ['pengedar', { dtab: 'serahan', dfilt: 'tolak' }]],
  ['Garis panduan awam & konsultasi berkala', [1, 1, 1, 0.5], 'baru', '!pubguide'],
  ['Aduan awam dengan nombor jejak', [1, 0, 1, 1], 'baru', '!pubreport'],
  ['Simbol klasifikasi & peraturan penggunaan', [1, 0, 1, 1], 'baru', ['pengedar', { dtab: 'sijil' }]],
  ['Pra-saringan AI setiap adegan × 8 kategori', [0, 0, 0.5, 0], 'lebih', ['pegawai', { otab: 'semak' }]],
  ['Perakuan B berkod QR bagi setiap pawagam', [0, 0, 0, 0], 'lebih', ['pawagam', {}]],
  ['Kelulusan berlapis: panel, Pengerusi, agensi', [0.5, 0, 1, 0], 'lebih', ['pengerusi', {}]],
  ['Pemantauan pematuhan & penguatkuasaan', [0, 0, 0.5, 0.5], 'baru', ['pengurusan', { _find: 'Aduan awam' }]],
  ['Data dihoskan dalam negara (berdaulat)', [0.5, 0.5, 0.5, 0.5], 'lebih', ['utama', { exTab: 'senibina', _scroll: '#cara' }]],
  ['Antara muka dwibahasa (BM / Inggeris)', [0, 0, 0, 0.5], 'pelan', '!planinfo'],
  ['Penarafan permainan & aplikasi (IARC)', [0, 0, 1, 0], 'pelan', '!planinfo'],
];
const BST = { ada: ['Ada', 'st-Diluluskan'], baru: ['Baharu v13', 'st-Pra-saringan'], lebih: ['Kelebihan TAPIS', 'st-Rujuk'], pelan: ['Pelan', 'st-Menunggu'] };
function secBench() {
  const mk = v => v === 1 ? `<span class="bm on" title="Ciri utama yang didokumenkan">${I.check}</span>` : v === 0.5 ? '<span class="bm half" title="Separa / terhad"><i></i></span>' : '<span class="bm" title="Tidak didokumenkan dalam ringkasan ini">·</span>';
  const n = k => BENCH.filter(b => b[2] === k).length;
  return `<div class="card bench"><div class="card-h"><h2>${I.globe}TAPIS berbanding sistem klasifikasi terkemuka dunia</h2><span class="muted" style="font-size:12px">Ringkasan umum daripada maklumat awam, untuk perbincangan</span></div>
    <div class="card-b" style="display:flex;flex-direction:column;gap:16px">
      <div class="kmini bk"><span><b class="tnum">${n('ada')}</b><small>sudah ada dalam TAPIS</small></span><span><b class="tnum">${n('baru')}</b><small>jurang ditutup dalam versi ini</small></span><span><b class="tnum">${n('lebih')}</b><small>di mana TAPIS mendahului</small></span><span><b class="tnum">${n('pelan')}</b><small>dalam pelan seterusnya</small></span></div>
      <div class="tbl-box"><table class="tbl btbl"><thead><tr><th>Keupayaan</th>${BENCH_SYS.map(([s, d, c]) => `<th class="${s === 'TAPIS' ? 'tp' : ''}">${flagHTML(c)}<b>${s}</b><small>${d}</small></th>`).join('')}</tr></thead><tbody>
      ${BENCH.map(([cap, m, st, go]) => `<tr><td><b>${cap}</b></td>${m.map(v => `<td style="text-align:center">${mk(v)}</td>`).join('')}<td class="tp"><span class="chip ${BST[st][1]}">${BST[st][0]}</span>${go ? ` <button class="btn btn-sm btn-ghost" data-cap="${esc(cap)}" ${typeof go === 'string' ? `data-act="${go.slice(1)}"` : `data-act="go" data-r="${go[0]}" data-ui='${esc(JSON.stringify(go[1]))}'`}>Buka ${I.arrow}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
      <div class="bcols"><div><b>Di mana TAPIS mendahului</b><p>Pra-saringan AI setiap adegan, Perakuan B digital untuk setiap pawagam, kelulusan berlapis panel–Pengerusi–agensi, dan hos dalam negara. Sistem lain bergantung pada pemeriksa manusia atau alat industri tanpa skor adegan.</p></div>
        <div><b>Jurang yang ditutup dalam versi ini</b><p>Nasihat awal skrip (BBFC), soal selidik kendiri (Kijkwijzer, alat Australia), nombor rujukan, kod sekatan dan bukti tuntutan iklan (Clearcast), kalkulator fi, kit simbol, aduan berjejak dan konsultasi garis panduan.</p></div>
        <div><b>Pelan seterusnya</b><p>Antara muka Bahasa Inggeris untuk pengedar antarabangsa, pengiktirafan alat klasifikasi kendiri platform (jika skop LPF diperluas), dan penarafan permainan melalui IARC.</p></div></div>
      <p class="muted" style="margin:0;font-size:12px">Sumber: <a href="https://www.bbfc.co.uk/getting-a-bbfc-age-rating/advice-services" target="_blank" rel="noopener">BBFC advice services</a> · <a href="https://help.clearcast.co.uk/en/article/in-depth-guide-to-ad-clearance" target="_blank" rel="noopener">Clearcast ad clearance</a> · <a href="https://help.clearcast.co.uk/en/article/timing-restrictions" target="_blank" rel="noopener">Clearcast timing restrictions</a> · <a href="https://www.classification.gov.au/classification-ratings/classification-tools" target="_blank" rel="noopener">Australian classification tools</a> · <a href="https://www.kijkwijzer.nl" target="_blank" rel="noopener">Kijkwijzer</a>. <span class="bm on" style="width:18px;height:18px">${I.check}</span> ciri utama yang didokumenkan · <span class="bm half" style="width:18px;height:18px"><i></i></span> separa · <span class="bm">·</span> tidak didokumenkan dalam ringkasan ini.</p>
    </div></div>`;
}

// ---------- actions ----------
const INTA = {
  crumb: t => {
    const { k, r, v } = t.dataset;
    if (k === 'crumb') { const reset = { pegawai: { otab: 'tugasan' }, pengedar: { dtab: 'ringkasan' }, iklan: { adSel: null, adFilt: '' }, penyelaras: {}, awam: { pubFilm: null } }[r] || {}; return goTo(r, reset); }
    if (k === 'tab') { if (r === 'pegawai') return goTo('pegawai', { otab: v }); if (r === 'iklan') return goTo('iklan', { adSel: null, adFilt: v }); }
  },
  go: t => { let st = {}; try { st = JSON.parse(t.dataset.ui || '{}'); } catch (e) { /* ignore */ } goTo(t.dataset.r, st); },
  openany: t => openAny(t.dataset.id),
  officer: t => officerModal(t.dataset.n),
  panelinfo: t => panelInfo(t.dataset.n),
  duser: t => duserModal(t.dataset.n),
  dusersave: t => { const n = t.dataset.n; const sel = document.getElementById('durole'); addLog(DIST, t.dataset.off ? `Menggantung akses ${n}` : `Menukar peranan ${n} kepada ${sel ? sel.value : ''}`); save(); closeModal(); toast(t.dataset.off ? `Akses ${esc(n)} digantung. Sesi MyDigital ID ditamatkan.` : `Peranan ${esc(n)} dikemas kini.`); },
  calib: t => { addLog(ROLES.pengurusan.user, `Menjadualkan sesi kalibrasi ${t.dataset.n}`); save(); closeModal(); toast(`Sesi kalibrasi ${esc(t.dataset.n)} dijadualkan Khamis ini, 10:00 · Panggung LPF 2.`); },
  slcatgo: t => { ui.slcat = t.dataset.v; render(); const e = document.getElementById('slCard'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  journey: t => JOURNEY[+t.dataset.i][4](),
  rowinfo: t => {
    const tbl = t.closest('table'); const hs = [...tbl.querySelectorAll('thead th')].map(h => h.textContent.trim()); const cs = [...t.cells].map(c => c.textContent.trim().replace(/\s+/g, ' '));
    const card = t.closest('.card'); const h = card && card.querySelector('h2'); const title = cs[0] || 'Butiran';
    openModal(`${esc(title.slice(0, 60))} <span class="muted" style="font-weight:500;font-size:13px">· ${esc(h ? h.textContent.trim() : 'Butiran')}</span>`, `<div class="sum" style="font-size:13.5px;max-width:560px">${cs.map((c, i) => `<span class="muted">${esc(hs[i] || '')}</span><b style="font-weight:600">${esc(c || '—')}</b>`).join('')}</div>`);
  },
  planinfo: t => {
    const cap = t.dataset.cap || ''; const iarc = /IARC/.test(cap);
    openModal(esc(cap), `<div style="display:flex;flex-direction:column;gap:12px;max-width:560px"><p style="margin:0">${iarc ? 'Permainan video dan aplikasi diklasifikasi di banyak negara melalui IARC, satu soal selidik di gedung aplikasi yang memberi penarafan setiap negara secara automatik. Ia di luar skop LPF hari ini; TAPIS boleh menerima penarafan IARC melalui API jika skop diperluas.' : 'Antara muka Bahasa Inggeris untuk pengedar dan studio antarabangsa, dengan Bahasa Melayu kekal sebagai bahasa rasmi rekod dan keputusan. Teks sudah dipisahkan daripada kod, jadi terjemahan boleh dibuat tanpa mengubah aliran.'}</p><p class="muted" style="margin:0;font-size:12.5px">Status: pelan untuk fasa seterusnya, tertakluk kepada keputusan LPF.</p></div>`);
  },
  // advice & self-assessment
  saset: t => { ui.sa = ui.sa || {}; ui.sa[t.dataset.k] = +t.dataset.v; render(); },
  sareset: () => { ui.sa = {}; render(); },
  sause: t => { ui.wiz = newWiz(); ui.wiz.selfRating = t.dataset.r; ui.wizStep = 1; goTo('pengedar', { dtab: 'baru' }); toast(`Anggaran ${t.dataset.r} dimasukkan sebagai klasifikasi kendiri dalam permohonan.`); },
  advsend: () => {
    const v = id => (document.getElementById(id) || {}).value || ''; const id = `NSW-2026-${String(35 + S.adv.length).padStart(4, '0')}`;
    S.adv.unshift({ id, title: v('nwt').trim() || 'Projek tanpa tajuk', stage: v('nws'), target: v('nwr'), q: v('nwq').trim(), at: new Date().toISOString(), status: 'Dihantar' });
    addLog(DIST, `Permintaan nasihat awal ${id} dihantar`); save(); render();
    toast(`Permintaan ${id} dihantar. Jawapan dijangka dalam 5 hari bekerja.`, 'Lihat sebagai Ketua Panel', () => goTo('pegawai', { otab: 'tugasan', _find: 'Permintaan nasihat awal' }));
  },
  advreply: t => {
    const q = S.adv.find(x => x.id === t.dataset.id); const r = (document.getElementById('ar-' + q.id) || {}).value || q.target; const tx = (document.getElementById('at-' + q.id) || {}).value || '';
    q.status = 'Dijawab'; q.reply = { by: OFFICER, at: new Date().toISOString(), rating: r, text: tx.trim() || 'Tiada isu besar dijangka.' };
    addLog(OFFICER, `Menjawab permintaan nasihat ${q.id} (anggaran ${r})`); save(); render();
    toast(`Nasihat ${q.id} dihantar kepada pemohon.`, 'Lihat sebagai pengedar', () => goTo('pengedar', { dtab: 'nasihat' }));
  },
  // ads clearance
  substreq: t => { const a = adById(t.dataset.id); a.clear.subst[t.dataset.fid] = 'diminta'; addLog(OFFICER, `Meminta bukti tuntutan bagi «${a.title}»`); save(); render(); toast('Permintaan bukti dihantar kepada pemohon. SLA bahan ini dijeda.'); },
  substok: t => { const a = adById(t.dataset.id); a.clear.subst[t.dataset.fid] = 'diterima'; addLog(OFFICER, `Bukti tuntutan bagi «${a.title}» diterima`); save(); render(); toast('Bukti ditandakan diterima dan disimpan bersama laporan.'); },
  // complaints & compliance
  pubreport: t => reportModal(t && t.dataset && t.dataset.id),
  pubreportsend: () => {
    const v = id => (document.getElementById(id) || {}).value || ''; const ref = `ADU-2026-${4128 + S.complaints.length}`; const now = new Date().toISOString();
    S.complaints.unshift({ ref, at: now, type: v('rp1'), film: v('rp0'), where: v('rp3').trim(), text: v('rp2').trim() || '(tiada butiran)', status: 'Baharu', log: [[now, 'Aduan diterima']] });
    addLog('Sistem', `Aduan awam ${ref} diterima (${v('rp1')})`); save(); closeModal();
    toast(`Laporan diterima. No. rujukan ${ref}.`, 'Jejak aduan', () => cmpModal(ref));
  },
  cmptrack: () => trackModal(),
  cmptrackgo: () => cmpModal(((document.getElementById('trk') || {}).value || '').trim().toUpperCase()),
  cmpview: t => cmpModal(t.dataset.ref),
  cmpstep: t => {
    const x = S.complaints.find(c => c.ref === t.dataset.ref); const now = new Date().toISOString(); const who = role().user;
    if (t.dataset.v === 'siasat') { x.status = 'Dalam siasatan'; x.log.push([now, 'Dirujuk kepada Unit Penguatkuasaan']); }
    if (t.dataset.v === 'periksa') { const ref = `PGK-2026-${113 + S.cases.length}`; S.cases.unshift({ ref, at: now, cinema: x.where || 'Premis dinyatakan dalam aduan', film: x.film, issue: x.type, status: 'Pemeriksaan dijadualkan', from: x.ref }); x.log.push([now, `Pemeriksaan premis dijadualkan (${ref})`]); }
    if (t.dataset.v === 'tutup') { x.status = 'Selesai'; x.outcome = 'Disemak oleh LPF; tiada pelanggaran lanjut dikesan.'; x.log.push([now, 'Selesai']); }
    addLog(who, `Mengemas kini aduan ${x.ref}: ${x.log[x.log.length - 1][1]}`); save(); render(); cmpModal(x.ref);
  },
  caseview: t => caseModal(t.dataset.ref),
  casestep: t => { const x = S.cases.find(c => c.ref === t.dataset.ref); x.status = 'Selesai'; x.outcome = 'Perakuan B disahkan; notis pematuhan dikeluarkan.'; const c = x.from && S.complaints.find(y => y.ref === x.from); if (c) { c.status = 'Selesai'; c.outcome = x.outcome; c.log.push([new Date().toISOString(), 'Selesai: ' + x.outcome]); } addLog(role().user, `Kes ${x.ref} ditutup`); save(); closeModal(); render(); toast(`Kes ${x.ref} ditutup. Pengadu dimaklumkan.`); },
  investigate: () => { const now = new Date().toISOString(); const ref = `PGK-2026-${113 + S.cases.length}`; S.cases.unshift({ ref, at: now, cinema: 'Bintang Sinema · Ipoh 1', film: 'LPF-2026-0141', issue: 'Tayangan tidak tersenarai dalam Perakuan B', status: 'Pemeriksaan dijadualkan' }); addLog(ROLES.pengurusan.user, `Membuka siasatan ${ref} «Gelora Selat» di Bintang Sinema · Ipoh 1`); save(); render(); toast(`Kes siasatan ${ref} dibuka dan dihantar kepada Unit Penguatkuasaan.`, 'Lihat kes', () => caseModal(ref)); },
  // fees, symbols, guidelines
  feecalc: t => { ui.fc = null; feeCalc(t && t.dataset && t.dataset.mt); },
  symkit: t => symbolKit(t.dataset.id),
  symdl: t => { const f = film(t.dataset.id); const blob = new Blob([symbolSVG(f.decision.rating)], { type: 'image/svg+xml' }); const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = `LPF-${f.decision.rating}-${f.cert.replace(/\//g, '-')}.svg`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); toast('Simbol SVG dimuat turun.'); },
  pubguide: () => guideModal(),
  consult: t => { if (!S.consult.mine) S.consult.n++; S.consult.mine = t.dataset.v; save(); guideModal(); },
};
function intlInput(t) {
  if (t.dataset.fc) { if (ui.fc[t.dataset.fc] === t.value) return true; ui.fc[t.dataset.fc] = t.value; feeCalc(null, { full: t.dataset.fc === 'mt' }); return true; }
  if (t.dataset.trc) { const a = adById(t.dataset.trc); const set = new Set(a.clear.codes); t.checked ? set.add(t.value) : set.delete(t.value); a.clear.codes = Object.keys(TRC).filter(k => set.has(k)); save(); return true; }
  return false;
}

// ---------- v13.1: TAPIS v3.1 asset pack (photos, media headers, avatars, flags, motion loops) ----------
// AI-generated visualisations from the deck pack; illustrative only, not real deployments or LPF personnel.
function heroPhoto() {
  const r = ui.route; const k = {
    utama: 'nod-ai-filem', pegawai: ui.otab === 'tugasan' ? 'jimat-masa' : 'semakan-ai', iklan: 'imbas-iklan', pengurusan: 'putrajaya',
    pengerusi: 'rundingan-pakar', pawagam: 'keluarga-pawagam', penyelaras: 'hd-' + (ui.pyMt || 'filem'),
    pengedar: ui.dtab === 'bayaran' ? 'fi-kutipan' : ui.dtab === 'baru' ? 'peti-filem' : 'lobi-pawagam',
  }[r];
  return k ? img(k) : null;
}
Object.entries({ pengedar: 'peti-filem', pegawai: 'semakan-ai', penyelaras: 'hd-filem', pengerusi: 'rundingan-pakar', pengurusan: 'putrajaya', pawagam: 'lobi-pawagam', awam: 'keluarga-pawagam' })
  .forEach(([k, p]) => { if (ROLES[k] && img(p)) ROLES[k].photo = p; });
const ROLE_AV = { pengedar: 'av-pengedar', pegawai: 'av-ketua-panel', ahli: 'av-ahli-panel-1', penyelaras: 'av-penyelaras', pengerusi: 'av-pengerusi', pengurusan: 'av-kdn', awam: 'av-awam' };
function avHTML(R, k) {
  const key = k === 'penyelaras' && (ui.pyMt || 'filem') === 'pita' ? 'av-ppf' : ROLE_AV[k]; const u = key && img(key);
  return `<span class="av ${u ? 'avimg' : ''}">${u ? `<img src="${u}" alt="">` : R.av}</span>`;
}
const JOURNEY_AV = { 'Pengedar': 'av-pengedar', 'Penyelaras': 'av-penyelaras', 'Ketua Panel': 'av-ketua-panel', 'Pengerusi': 'av-pengerusi', 'Orang awam': 'av-awam', 'KDN & pengurusan': 'av-kdn' };
const calmMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function vidCard(key, title, sub, cls = '') {
  const calm = calmMotion();
  return `<figure class="vidbox ${cls}"><video src="img/vid-${key}.mp4" poster="${img('vidp-' + key) || ''}" ${calm ? 'controls' : 'autoplay loop'} muted playsinline preload="metadata" aria-label="${esc(title)}"></video><figcaption><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}<small>Grafik gerak ilustrasi · data contoh</small></figcaption></figure>`;
}
const NL_FLAG = '<svg viewBox="0 0 9 6" width="32" height="21" aria-hidden="true"><rect width="9" height="2" fill="#AE1C28"/><rect y="2" width="9" height="2" fill="#fff"/><rect y="4" width="9" height="2" fill="#21468B"/></svg>';
function flagHTML(c) { if (c === 'nl') return `<span class="flag">${NL_FLAG}</span>`; const u = img('flag-' + c); return u ? `<span class="flag"><img src="${u}" alt=""></span>` : ''; }
