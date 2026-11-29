// ---------- state ----------
let S;
const ui = {
  route: 'utama', sel: null, time: 0, playing: false, speed: 1, timer: null, dec: {},
  ptab: 'list', wizStep: 1, wiz: null, wizErr: '', wizDone: null, upTimer: null,
  pub: { q: '', r: '', p: '' }, decErr: '', clip: null, adSel: null, adFilt: '', adPin: null, adClip: null, adDec: {}, adErr: '', pyMt: 'filem', pyOv: {}, pbFilm: null, pbChain: 'cahaya', pbSel: {}, mtq: '', wizDoneAd: false, guide: false, otab: 'tugasan', fb: 'semua', fopen: {}, slmin: 18, slcat: '', ofilt: 'aktif', afilt: 'semua', oq: '', dtab: 'ringkasan', dfilt: 'semua', pubFilm: null, hero: 0, verify: null, resub: null, paying: false, loginStep: 1, loginRole: 'pegawai', archSel: null, archFlow: null, archStep: 0, archPlaying: false, archTimer: null,
  exTab: 'media', exMt: 'filem', pw: { res: null, q: '' }, rvS: {}, rvF: 'semua', rvForm: null, rvReply: null, actF: 'semua', actWho: '', mbF: 'semua',
};
const jobs = {};
function load() {
  try { const raw = localStorage.getItem(LS_KEY); if (raw) { S = JSON.parse(raw); if (S && S.films && S.ads && S.pb) return; } } catch (e) { /* storage unavailable */ }
  S = seed();
}
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
function film(id) { return S.films.find(f => f.id === id); }
function addLog(who, what) { S.log.unshift({ at: new Date().toISOString(), who, what }); S.log = S.log.slice(0, 60); }
function newWiz() {
  return { mtype: 'filem', delivery: 'dcp', adsub: 'Iklan pita TV', sec: '30', relfilm: '', link: 'https://muatnaik.contoh.my/v/8f2c-tonton', doc_halal: false, doc_makmal: true, doc_jakim: false, title: 'Laut Bercerita', type: 'Filem cereka', genre: 'Aksi', lang: 'Bahasa Melayu', min: '108', platform: 'Pawagam', selfRating: '13',
    synopsis: 'Dua beradik nelayan terjebak dalam konflik dengan lanun moden di Selat Melaka.', file: null, uploaded: 0, express: false, precheck: false, pay: 'FPX', agree: false };
}
ui.wiz = newWiz();
const QUEUE_ST = ['Diserahkan', 'Pra-saringan AI', 'Menunggu Semakan', 'Semakan Kedua'];
function queue() {
  return S.films.filter(f => isActive(f)).sort((a, b) => (b.express - a.express) || (new Date(a.submitted) - new Date(b.submitted)));
}
function newDec(f) { const rs = !!f.resubmitted; return { kind: rs ? 'potong' : 'lulus', rating: rs ? f.request.rating : f.ai.rating, advice: rs && f.request.advice ? [...f.request.advice] : adviceFrom(f.ai.scores), reason: rs && f.request.rating !== f.ai.rating ? `Cadangan AI ${f.ai.rating} adalah sebelum potongan; versi disunting tidak lagi mengandungi adegan yang dipotong.` : '', note: '', code: 'A', why: '', panel: 'Panel A', pwhy: '', cuts: [], cutok: {} }; }


function selectFilm(id, doRender = true) {
  stopPlay(); if (ui.sel !== id) ui.slcat = ''; ui.sel = id; ui.time = 0; ui.decErr = '';
  const f = film(id);
  if (f && f.ai.done && !ui.dec[id]) ui.dec[id] = newDec(f);
  if (doRender) render();
}
function stopPlay() { ui.playing = false; if (ui.timer) { clearInterval(ui.timer); ui.timer = null; } }
function startPlay() {
  const f = film(ui.sel); if (!f) return; ui.playing = true;
  ui.timer = setInterval(() => { ui.time += 0.25 * ui.speed; if (ui.time >= f.min * 60) { ui.time = f.min * 60; stopPlay(); } updatePlayer(); }, 250);
}
function seek(t) { const f = film(ui.sel); if (!f) return; ui.time = Math.max(0, Math.min(f.min * 60, t)); updatePlayer(); }

// ---------- AI jobs ----------
function startAI(id) {
  const f = film(id); if (!f || f.ai.done || jobs[id]) return;
  if (!f.ai.plan) f.ai.plan = generatePlan(f);
  f.ai.running = true; f.status = 'Pra-saringan AI'; save();
  jobs[id] = setInterval(() => {
    f.ai.progress = Math.min(100, f.ai.progress + 1.8 + Math.random() * 2.2);
    const p = Math.round(f.ai.progress);
    document.querySelectorAll(`[data-prog="${id}"]`).forEach(e => e.style.width = p + '%');
    document.querySelectorAll(`[data-progtxt="${id}"]`).forEach(e => e.textContent = p);
    document.querySelectorAll(`[data-steps="${id}"]`).forEach(e => e.innerHTML = stepsHTML(p));
    if (f.ai.progress >= 100) finishAI(f);
  }, 160);
}
function finishAI(f) {
  clearInterval(jobs[f.id]); delete jobs[f.id];
  const p = f.ai.plan;
  f.ai = { done: true, running: false, progress: 100, rating: p.rating, conf: p.conf, scores: p.scores, flags: p.flags, panel: p.panel };
  f.status = 'Menunggu Semakan';
  if (!ui.dec[f.id]) ui.dec[f.id] = newDec(f);
  addLog('Sistem', `Pra-saringan AI selesai bagi «${f.title}»: ${p.flags.length} penanda, cadangan ${p.rating}`);
  save();
  if (S.role !== 'pengedar') toast(`Pra-saringan AI selesai: «${esc(f.title)}», cadangan ${p.rating}.`, ui.route === 'pegawai' && ui.sel === f.id ? null : 'Buka', () => A.openfilm({ dataset: { id: f.id } }));
  safeRender();
}
function safeRender() {
  const a = document.activeElement;
  if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type !== 'checkbox' && a.type !== 'radio'))) return;
  if (ui.route === 'pengedar' && ui.dtab === 'baru' && ui.wizStep < 5) return;
  if (document.getElementById('modalRoot').innerHTML) return;
  render();
}


function startUpload(name, size) {
  ui.wiz.file = { name, size }; ui.wiz.uploaded = 0; render();
  clearInterval(ui.upTimer);
  ui.upTimer = setInterval(() => {
    ui.wiz.uploaded = Math.min(100, ui.wiz.uploaded + 4 + Math.random() * 6);
    const b = document.getElementById('upbar'); if (b) b.style.width = ui.wiz.uploaded + '%';
    const t = document.getElementById('uptxt'); if (t) t.textContent = `Memuat naik secara selamat… ${Math.round(ui.wiz.uploaded)}%`;
    if (ui.wiz.uploaded >= 100) { clearInterval(ui.upTimer); render(); }
  }, 140);
}


// ---------- v11: per-media flows (as LPF described them on 26 Nov) ----------
const MFLOW = {
  filem: { n: 'Filem pawagam', who: 'Pengedar / pemilik hak', ch: 'DCP fizikal + KDM ke kaunter PPF (atau pautan masa terhad)', panel: '3 ahli menonton tapis bersama di Panggung LPF', sla: '~7 hari bekerja (filem panjang 3–4 hari kerja)', fee: 'Bayaran pertama ikut kategori; baki ikut minit',
    steps: [['upload', 'Pengedar', 'Mohon dan bayar bayaran pertama'], ['lock', 'Urus setia PPF', 'Terima DCP fizikal, penukaran format'], ['brain', 'Otak AI', 'Pra-saring 8 kategori setiap adegan'], ['layers', 'Penyelaras Filem', 'Pilih 3 ahli panel, jadual di Panggung LPF'], ['user', 'Panel (3 ahli)', 'Menonton tapis bersama, sesi perbincangan, konsensus'], ['doc', 'Ketua Panel', 'Tulis laporan tapisan'], ['cert', 'Pengerusi', 'Lulus laporan (atau semakan kedua)'], ['money', 'Pengedar', 'Bayar baki ikut durasi', 1], ['globe', 'LPF', 'Keputusan + Perakuan A; Perakuan B QR setiap pawagam']] },
  pita: { n: 'Stesen TV & pita', who: 'Stesen TV (pita: salinan filem yang telah dikeluarkan)', ch: 'Terus kepada Penyelaras TV, tidak melalui urus setia PPF', panel: 'Ketua Panel seorang diri; 2 nama ahli dalam laporan', sla: '~5 hari bekerja', fee: 'Bayaran pertama ikut kategori; baki ikut jam',
    steps: [['screen', 'Stesen TV', 'Hantar terus kepada Penyelaras TV'], ['brain', 'Otak AI', 'Pra-saring setiap episod'], ['layers', 'Penyelaras TV', 'Agih kepada Ketua Panel ikut beban'], ['user', 'Ketua Panel', 'Menonton tapis seorang diri'], ['doc', 'Ketua Panel', 'Laporan tapisan (nama 2 ahli panel disertakan)'], ['cert', 'Pengerusi', 'Lulus laporan'], ['money', 'Pemohon', 'Bayar baki ikut jam', 1], ['globe', 'LPF', 'Keputusan + Perakuan A']] },
  iklan: { n: 'Iklan (pita / filem)', who: 'Syarikat atau agensi', ch: 'Dalam talian: pautan atau fail + bayaran penuh', panel: 'Ketua Panel seorang diri; 2 nama ahli dalam laporan', sla: '~2 hari bekerja', fee: 'Dibayar penuh semasa permohonan; tambahan jika perlu',
    note: 'Iklan pita ditayangkan di stesen TV; iklan filem di pawagam. Kebanyakan 5–30 saat.',
    steps: [['upload', 'Syarikat', 'Mohon dalam talian: pautan + bayaran', 1], ['brain', 'Otak AI', 'Dakwaan superlatif, logo halal, susunan logo, JAKIM'], ['layers', 'Penyelaras Iklan', 'Agih kepada Ketua Panel'], ['user', 'Ketua Panel', 'Menonton tapis seorang diri'], ['doc', 'Ketua Panel', 'Laporan tapisan (3 nama)'], ['cert', 'Pengerusi', 'Lulus laporan'], ['money', 'Syarikat', 'Bayaran tambahan jika ada', 1], ['globe', 'LPF', 'Perakuan A · boleh ditayangkan']] },
  poster: { n: 'Poster & cetakan', who: 'Syarikat atau pengedar', ch: 'Dalam talian: imej + dokumen sokongan + bayaran', panel: 'Ketua Panel seorang diri', sla: '~2 hari bekerja', fee: 'Ikut tajuk, dibayar semasa permohonan',
    note: 'Termasuk poster promosi, cetakan dan inlay CD/DVD.',
    steps: [['upload', 'Syarikat', 'Muat naik imej, sijil halal / laporan makmal, bayar', 1], ['brain', 'Otak AI', 'OCR dakwaan, logo halal, susunan logo, label klasifikasi'], ['user', 'Ketua Panel', 'Semak seorang diri'], ['doc', 'Ketua Panel', 'Laporan tapisan (3 nama)'], ['cert', 'Pengerusi', 'Lulus laporan'], ['globe', 'LPF', 'Perakuan A']] },
  publisiti: { n: 'Bahan publisiti', who: 'Syarikat atau pengedar', ch: 'Dalam talian: imej statik + bayaran', panel: 'Ketua Panel seorang diri', sla: '~2 hari bekerja', fee: 'Ikut tajuk, dibayar semasa permohonan',
    note: 'Imej statik seperti bunting, standee dan bahan lobi pawagam.',
    steps: [['upload', 'Syarikat', 'Muat naik imej statik dan bayar', 1], ['brain', 'Otak AI', 'Imej untuk tontonan umum, dakwaan, logo'], ['user', 'Ketua Panel', 'Semak seorang diri'], ['doc', 'Ketua Panel', 'Laporan tapisan (3 nama)'], ['cert', 'Pengerusi', 'Lulus laporan'], ['globe', 'LPF', 'Perakuan A']] },
};
function flowSteps(k, hi) {
  const m = MFLOW[k];
  return `<ol class="mflow" style="--n:${m.steps.length}">${m.steps.map(([ic, who, what, pay], i) => `<li class="${pay ? 'pay' : ''} ${hi && who.startsWith(hi) ? 'hi' : ''}"><span class="mfi">${I[ic]}<span class="mfn">${i + 1}</span></span><span class="mfw">${esc(who)}</span><span class="mft">${esc(what)}</span></li>`).join('')}</ol>`;
}
function flowStrip(k, hi) {
  const m = MFLOW[k];
  return `<div class="card fstrip"><div class="card-h"><h2>${I.layers}Aliran: ${esc(m.n)}</h2><span class="muted" style="font-size:12.5px">${esc(m.ch)}</span></div><div class="card-b">${flowSteps(k, hi)}</div></div>`;
}
function secMediaFlows() {
  const k = ui.exMt || 'filem'; const m = MFLOW[k];
  return `<p class="exlead">LPF menapis lima kategori media utama, setiap satu dengan aliran, panel dan bayarannya sendiri, seperti yang diterangkan oleh PPF dan Lembaga pada 26 Nov.</p>
    <div class="tabs-l sm" role="tablist" aria-label="Jenis media">${Object.entries(MFLOW).map(([kk, mm]) => `<button role="tab" aria-selected="${kk === k}" class="${kk === k ? 'on' : ''}" data-act="exmt" data-v="${kk}">${img('mt-' + kk) ? `<img class="mtic" src="${img('mt-' + kk)}" alt="">` : ''}${esc(mm.n)}</button>`).join('')}</div>
    <div class="card mfcard">${img('hd-' + k) ? `<div class="mfhd"><img src="${img('hd-' + k)}" alt=""><span>${esc(m.n)}</span></div>` : ''}<div class="mfmeta">
      <div><small>Pemohon</small><b>${esc(m.who)}</b></div><div><small>Penghantaran</small><b>${esc(m.ch)}</b></div>
      <div><small>Panel</small><b>${esc(m.panel)}</b></div><div><small>SLA (contoh)</small><b>${esc(m.sla)}</b></div><div><small>Fi (contoh)</small><b>${esc(m.fee)}</b></div></div>
      <div class="card-b">${flowSteps(k)}${m.note ? `<p class="muted" style="margin:14px 0 0;font-size:12.5px">${esc(m.note)}</p>` : ''}
      <div class="legend" style="margin-top:14px"><span><i style="background:#FFF0E0;border:1px solid #F5C08A"></i>Langkah bayaran</span><span>Digital / video atas permintaan (VOD) tidak termasuk dalam skop LPF.</span></div></div></div>`;
}
const EXTABS = [['media', 'Aliran ikut media', 'layers'], ['maklum', 'Maklum balas LPF', 'check'], ['langkah', 'Langkah demi langkah', 'doc'], ['mekanik', 'Mekanik penyelesaian', 'swap'], ['otak', 'Otak AI KDN', 'brain'], ['senibina', 'Seni bina AWS', 'data'], ['banding', 'Penanda aras antarabangsa', 'globe']];
function secExplain() {
  const t = EXTABS.some(x => x[0] === ui.exTab) ? ui.exTab : 'media';
  const body = t === 'banding' ? secBench() : t === 'maklum' ? secMB() : t === 'media' ? secMediaFlows() : t === 'langkah' ? secProcess(true) : t === 'mekanik' ? secMech() : t === 'otak' ? secBrain() : secArch();
  return `<section class="exsec" id="cara"><div class="sec-h"><div><span class="eyebrow">Cara TAPIS berfungsi</span><h2>Satu sistem untuk setiap aliran LPF</h2><p>Pilih satu paparan. Setiap satu menerangkan bahagian sistem yang berbeza.</p></div></div>
    <div class="tabs-l" role="tablist" aria-label="Cara TAPIS berfungsi">${EXTABS.map(([k, n, ic]) => `<button role="tab" aria-selected="${k === t}" class="${k === t ? 'on' : ''}" data-act="extab" data-v="${k}">${I[ic]}${n}</button>`).join('')}</div>
    <div class="expanel">${body}</div></section>`;
}

// ---------- v11: Portal Pawagam (second tier, for discussion) ----------
const PW = { chain: 'cahaya', idx: 0 };
const PW_NAME = 'Pawagam Cahaya · Kuala Lumpur 1';
const PW_TIMES = ['10:30', '13:15', '16:00', '18:45', '21:30'];
function pwState() {
  if (!S.pw) S.pw = { screens: [], flags: [] };
  if (!S.pwInit) {
    const have = new Set(S.pb.filter(p => p.chain === PW.chain && p.idx === PW.idx).map(p => p.film));
    S.films.filter(f => f.status === 'Diluluskan' && f.decision && mtypeOf(f) === 'filem' && !have.has(f.id) && f.id !== 'LPF-2026-0127' && f.min >= 60).slice(0, 3)
      .forEach((f, i) => { S.pb.push({ code: `PB-2026-${String(4300 + i).padStart(5, '0')}`, film: f.id, chain: PW.chain, idx: PW.idx, at: daysAgo(10 + i * 9, 12) }); });
    pwLic().forEach((x, i) => { for (let d = 1; d <= 2 + (i % 2); d++) S.pw.screens.push({ code: x.p.code, film: x.f.id, hall: 1 + ((i * 3 + d) % 8), at: daysAgo(d + i, 13 + d * 2) }); });
    S.pwInit = true; save();
  }
  return S.pw;
}
function pwLic() { return S.pb.filter(p => p.chain === PW.chain && p.idx === PW.idx).map(p => ({ p, f: film(p.film) })).filter(x => x.f && x.f.decision); }
function pwUntil(p) { return addDays(p.at, 180); }
function pwDaysTo(iso) { return Math.ceil((new Date(iso) - new Date()) / 864e5); }
function pwVerify(code) {
  const q = String(code || '').trim(); ui.pw.q = q; if (!q) { ui.pw.res = null; render(); return; }
  const pb = S.pb.find(p => p.code.toLowerCase() === q.toLowerCase()); const f = pb && film(pb.film);
  if (!pb || !f) ui.pw.res = { k: 'none', q };
  else if (pb.chain === PW.chain && pb.idx === PW.idx) ui.pw.res = { k: pwDaysTo(pwUntil(pb)) < 0 ? 'exp' : 'ok', pb };
  else { ui.pw.res = { k: 'other', pb };
    pwState().flags.unshift({ code: pb.code, film: f.id, at: new Date().toISOString(), lic: cinemaName(pb.chain, pb.idx) });
    addLog(PW_NAME, `Imbasan Perakuan B ${pb.code} («${f.title}») ditolak: berlesen untuk ${cinemaName(pb.chain, pb.idx)}, bukan cawangan ini`); save(); }
  render();
}
function pwResHTML() {
  const r = ui.pw.res; if (!r) return '';
  if (r.k === 'none') return `<div class="pwres bad"><span class="vi">${I.x}</span><div><b>Perakuan B tidak ditemui</b><span>Kod «${esc(r.q)}» tiada dalam rekod LPF. Jangan tayangkan; hubungi pengedar.</span></div></div>`;
  const f = film(r.pb.film);
  if (r.k === 'other') return `<div class="pwres bad"><span class="vi">${I.x}</span><div><b>Tidak berlesen di cawangan ini</b><span>«${esc(f.title)}» · Perakuan B ini dikeluarkan untuk <b>${esc(cinemaName(r.pb.chain, r.pb.idx))}</b>. Perakuan B tidak boleh dipindah. Tayangan tidak dibenarkan; LPF telah dimaklumkan secara automatik.</span></div></div>`;
  if (r.k === 'exp') return `<div class="pwres bad"><span class="vi">${I.x}</span><div><b>Perakuan B tamat tempoh</b><span>«${esc(f.title)}» · tamat ${fmtDate(pwUntil(r.pb))}.</span></div></div>`;
  return `<div class="pwres ok"><span class="vi">${I.check}</span><div><b>Sah untuk ${esc(PW_NAME)}</b><span>«${esc(f.title)}» · ${esc(descLine(f))} · sah hingga ${fmtDate(pwUntil(r.pb))}</span><span class="muted" style="font-size:12px">${esc(f.synopsis || '')}</span></div>${badge(f.decision.rating, 40, true)}</div>`;
}
function pwReport() {
  const g = id => document.getElementById(id); const fid = g('pwf') && g('pwf').value; const x = pwLic().find(y => y.f.id === fid); if (!x) return;
  const hall = +(g('pwh') ? g('pwh').value : 1); const dt = g('pwd') && g('pwd').value ? g('pwd').value : new Date().toISOString().slice(0, 10); const tm = g('pwt') ? g('pwt').value : '21:30';
  const at = new Date(`${dt}T${tm}:00`).toISOString();
  pwState().screens.unshift({ code: x.p.code, film: x.f.id, hall, at });
  ui.pw.film = fid; addLog(PW_NAME, `Melapor tayangan «${x.f.title}» · Dewan ${hall} · ${fmtDate(at)} ${tm} (Perakuan B ${x.p.code})`); save(); render();
  toast(`Tayangan «${esc(x.f.title)}» dilaporkan kepada LPF.`);
}
function viewPawagam() {
  const st = pwState(); const lic = pwLic(); const wk = st.screens.filter(s => (new Date() - new Date(s.at)) / 864e5 <= 7);
  const soon = lic.filter(x => pwDaysTo(pwUntil(x.p)) <= 30).length; const sel = ui.pw.film || (lic[0] && lic[0].f.id);
  const other = S.pb.find(p => !(p.chain === PW.chain && p.idx === PW.idx));
  const rows = lic.map(({ p, f }) => { const n = st.screens.filter(s => s.code === p.code).length; return `<tr><td><div style="display:flex;gap:10px;align-items:center">${pPoster ? `<div class="ph-img pthumb">${img(media(f).poster) ? `<img src="${img(media(f).poster)}" alt="">` : `<div class="pfb" style="${posterFb(f.title)}"></div>`}</div>` : ''}<span><b>${esc(f.title)}</b><span class="sub">${esc(f.dist)} · ${runtime(f.min)}</span></span></div></td>
      <td>${badge(f.decision.rating, 30, true)}</td><td><div style="display:flex;gap:8px;align-items:center"><span class="pwqr">${qr(p.code, 40)}</span><span class="mono" style="font-size:12.5px">${p.code}</span></div></td>
      <td style="white-space:nowrap">${fmtDate(pwUntil(p))}<span class="sub">${pwDaysTo(pwUntil(p))} hari lagi</span></td><td class="tnum">${n}</td>
      <td><button class="btn btn-sm" data-act="pwpick" data-id="${f.id}">Lapor tayangan</button></td></tr>`; }).join('');
  const recent = st.screens.slice().sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 6).map(s => { const f = film(s.film); return `<div class="mini-row"><span class="ki">${I.screen}</span><span style="flex:1;min-width:0"><b>${esc(f ? f.title : s.film)}</b><small>Dewan ${s.hall} · ${fmtDate(s.at)} ${fmtTime(s.at)} · ${s.code}</small></span><span class="chip st-Diluluskan">${I.check}Dilapor</span></div>`; }).join('');
  const today = new Date().toISOString().slice(0, 10);
  return `<div class="banner i" style="margin-bottom:16px">${I.help}<span><b>Konsep untuk perbincangan.</b> LPF belum memuktamadkan akses pawagam (peringkat kedua). Pawagam hanya melihat kod Perakuan B, klasifikasi, deskriptor dan sinopsis. Laporan tapisan, keputusan panel dan butiran bayaran kekal untuk pemohon sahaja.</span></div>
  <div class="kpis">
    <div class="card kpi"><div class="top"><small>Filem berlesen di cawangan ini</small><span class="ki">${I.cert}</span></div><b class="tnum">${lic.length}</b><span class="dl">Perakuan B digital, satu QR setiap pawagam</span></div>
    <div class="card kpi"><div class="top"><small>Tayangan dilapor (7 hari)</small><span class="ki">${I.screen}</span></div><b class="tnum">${wk.length}</b><span class="dl">Dihantar terus ke LPF</span></div>
    <div class="card kpi ${soon ? 'kwarn' : ''}"><div class="top"><small>Tamat dalam 30 hari</small><span class="ki">${I.clock}</span></div><b class="tnum">${soon}</b><span class="dl">Pengedar perlu memperbaharui</span></div>
    <div class="card kpi ${st.flags.length ? 'kbad' : ''}"><div class="top"><small>Imbasan ditolak</small><span class="ki">${I.shield}</span></div><b class="tnum">${st.flags.length}</b><span class="dl">Perakuan B cawangan lain</span></div></div>
  <div class="dgrid">
    <div class="card span-7"><div class="card-h"><h2>${I.cert}Filem berlesen untuk ${esc(PW_NAME)}</h2></div>
      <div class="tbl-box" style="margin-top:8px"><table class="tbl"><thead><tr><th>Filem</th><th>Klasifikasi</th><th>Perakuan B</th><th>Sah hingga</th><th>Tayangan</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="muted">Tiada filem berlesen.</td></tr>'}</tbody></table></div></div>
    <div class="card span-5"><div class="card-h"><h2>${I.search}Sahkan Perakuan B sebelum tayangan</h2></div><div class="card-b">
      <p class="muted" style="margin:0 0 10px;font-size:13px">Imbas QR pada salinan filem atau masukkan kod. Sistem menyemak sama ada Perakuan B dikeluarkan untuk cawangan ini.</p>
      <div style="display:flex;gap:8px"><label class="sr" for="pwq">Kod Perakuan B</label><input class="inp mono" id="pwq" placeholder="cth. PB-2026-04100" value="${esc(ui.pw.q || '')}"><button class="btn btn-pri" data-act="pwverify">Sahkan</button></div>
      ${pwResHTML()}
      <p class="muted" style="margin:10px 0 0;font-size:12px">Cuba: ${lic[0] ? `<button class="lnk2" data-act="pwverify" data-c="${lic[0].p.code}">${lic[0].p.code} (cawangan ini)</button>` : ''}${other ? ` · <button class="lnk2" data-act="pwverify" data-c="${other.code}">${other.code} (cawangan lain)</button>` : ''} · <button class="lnk2" data-act="pwverify" data-c="PB-2026-99999">PB-2026-99999</button></p></div></div>
    <div class="card span-7" id="pwform"><div class="card-h"><h2>${I.upload}Lapor tayangan</h2><span class="muted" style="font-size:12.5px">Menggantikan laporan manual; LPF memantau secara masa nyata</span></div><div class="card-b">
      <div class="pwform">
        <div class="field"><label for="pwf">Filem</label><select class="inp" id="pwf">${lic.map(x => `<option value="${x.f.id}" ${x.f.id === sel ? 'selected' : ''}>${esc(x.f.title)} · ${x.p.code}</option>`).join('')}</select></div>
        <div class="field"><label for="pwh">Dewan</label><select class="inp" id="pwh">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option>${n}</option>`).join('')}</select></div>
        <div class="field"><label for="pwd">Tarikh</label><input class="inp" type="date" id="pwd" value="${today}"></div>
        <div class="field"><label for="pwt">Masa</label><select class="inp" id="pwt">${PW_TIMES.map(t => `<option ${t === '21:30' ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn btn-pri" data-act="pwreport" ${lic.length ? '' : 'disabled'}>${I.check}Hantar laporan tayangan</button></div></div></div>
    <div class="card span-5"><div class="card-h"><h2>${I.clock}Tayangan dilapor</h2></div><div class="card-b" style="display:flex;flex-direction:column;gap:10px">${recent || '<span class="muted">Belum ada laporan.</span>'}</div></div>
    <div class="card span-12"><div class="card-h"><h2>${I.shield}Mengapa Perakuan B digital</h2></div><div class="card-b pwwhy">${vidCard('perakuan-b', 'Perakuan B dalam 8 saat', 'QR pawagam, imbasan penonton dan nasihat awam')}<div class="pillars">
      <div class="pillar"><span class="ic">${I.cert}</span><div><b>Tiada pelekat hilang atau lewat</b><p>Perakuan B dijana serta-merta selepas bayaran; tiada lagi kurier ke setiap pawagam.</p></div></div>
      <div class="pillar"><span class="ic">${I.lock}</span><div><b>Tidak boleh dipindah</b><p>Satu QR untuk setiap pawagam yang disenaraikan oleh pemohon. Imbasan di cawangan lain ditolak.</p></div></div>
      <div class="pillar"><span class="ic">${I.chart}</span><div><b>LPF boleh memantau</b><p>Setiap laporan tayangan dan imbasan masuk ke Papan Pemuka Pengurusan.</p></div></div>
      <div class="pillar"><span class="ic">${I.globe}</span><div><b>Orang awam boleh semak</b><p>QR yang sama menunjukkan klasifikasi, deskriptor dan sinopsis kepada penonton.</p></div></div></div></div></div>
  </div>`;
}
const PUBOP_SEED = [['LPF-2026-0141', 'sesuai', 'Babak aksi sesuai untuk 16. Anak remaja saya faham konteksnya.', 1], ['LPF-2026-0127', 'longgar', 'Terlalu banyak darah untuk 18 sekalipun; perlu nasihat yang lebih jelas.', 2], ['LPF-2026-0131', 'sesuai', 'Sesuai untuk keluarga.', 3]];
function pubopCard() {
  const own = (S.pubops || []).map(o => [o.film, o.k, o.text || '(tiada komen)', o.at]);
  const rows = [...own, ...PUBOP_SEED.map(([f, k, t, d]) => [f, k, t, daysAgo(d, 20)])].slice(0, 6);
  const K = { sesuai: ['Sesuai', 'st-Diluluskan'], ketat: ['Terlalu ketat', 'st-Menunggu'], longgar: ['Terlalu longgar', 'st-Ditolak'] };
  return `<div class="card span-12"><div class="card-h"><h2>${I.msg}Pendapat awam tentang klasifikasi</h2><span class="chip st-Rujuk">${I.lock}Sulit · LPF sahaja</span></div><div class="card-b"><div class="opgrid">
    ${rows.map(([fid, k, t, at]) => { const f = film(fid); const kk = K[k] || K.sesuai; return `<div class="mini-row">${f && f.decision ? badge(f.decision.rating, 26, true) : ''}<span style="flex:1;min-width:0"><b>${esc(f ? f.title : fid)}</b><small>«${esc(t)}» · ${fmtDate(at)}</small></span><span class="chip ${kk[1]}">${kk[0]}</span></div>`; }).join('')}
    </div><p class="muted" style="margin:12px 0 0;font-size:11.5px">Dihantar oleh orang awam melalui halaman filem. Tidak dipaparkan kepada umum, pengedar atau pawagam.</p></div></div>`;
}
function pwMgmtNote() {
  pwState();
  const wk = S.pw.screens.filter(s => (new Date() - new Date(s.at)) / 864e5 <= 7).length; const fl = S.pw.flags[0];
  return `<div class="card-b" style="padding-bottom:0"><div class="banner i">${I.screen}<span><b>Portal Pawagam (konsep):</b> ${wk} tayangan dilapor oleh ${esc(PW_NAME)} dalam 7 hari.${fl ? ` Imbasan terkini ditolak: ${esc(fl.code)} («${esc((film(fl.film) || {}).title || '')}»), berlesen untuk ${esc(fl.lic)}.` : ''}</span></div></div>`;
}


// ---------- v12: scene review, comments, activity log ----------
const RV_ST = { lulus: ['Lulus', 'st-Diluluskan', 'Boleh diluluskan tanpa tindakan'], potong: ['Potong', 'st-Pindaan', 'Wajib dipotong sebelum kelulusan'], lanjut: ['Semakan lanjut', 'st-Menunggu', 'Bincang dalam sesi panel atau tonton semula'], eskalasi: ['Eskalasi', 'st-Rujuk', ''] };
const RV_BASIS = ['Garis Panduan Penapisan Filem', 'Akta Penapisan Filem 2002', 'Manual Penapisan (dalaman)', 'Pekeliling LPF', 'Pertimbangan panel (konteks keseluruhan filem)'];
const ACT_K = { lihat: ['Tontonan', 'screen'], main: ['Tontonan', 'play'], penanda: ['Penanda AI', 'brain'], keputusan: ['Keputusan', 'check'], potong: ['Keputusan', 'check'], komen: ['Komen', 'msg'], eskalasi: ['Eskalasi', 'shield'], kongsi: ['Komen', 'msg'], laporan: ['Keputusan', 'cert'], sistem: ['Sistem', 'data'], akses: ['Tontonan', 'lock'] };
const ACT_F = [['semua', 'Semua'], ['Keputusan', 'Keputusan'], ['Komen', 'Komen'], ['Eskalasi', 'Eskalasi'], ['Tontonan', 'Tontonan'], ['Penanda AI', 'Penanda AI'], ['Sistem', 'Sistem']];
const REFDOCS = [['Akta Penapisan Filem 2002', 'Akta 620', '2002 (pindaan terkini)', 'Panel · AI (peraturan)', 'Aktif'], ['Garis Panduan Penapisan Filem', 'Asas utama klasifikasi', 'v2024.2', 'Panel · AI (rubrik 8 kategori)', 'Aktif'], ['Manual Penapisan (dalaman)', 'Pemberat & contoh, cth. tikaman 13 / 16 / 18', 'v2025.1', 'Panel · AI (pemberat)', 'Aktif'], ['Pekeliling LPF', 'Terutama iklan: perkara JAKIM, dakwaan', '7 pekeliling', 'Panel · AI iklan', 'Aktif'], ['Garis panduan dialek & bahasa daerah', 'Kategori tambahan', 'draf', 'Belum digunakan model', 'Dirancang']];
function actor() { const k = S.role; return k === 'ahli' ? [AHLI_ME, 'Ahli Panel'] : k === 'pengerusi' ? [CHAIR, 'Pengerusi'] : k === 'pengurusan' ? [ROLES.pengurusan.user, 'Pengurusan'] : k === 'penyelaras' ? [ROLES.penyelaras.user, 'Penyelaras'] : [OFFICER, 'Ketua Panel']; }
function rvOf(f) { S.rv = S.rv || {}; return (S.rv[f.id] = S.rv[f.id] || {}); }
function cmOf(f) { S.cm = S.cm || {}; return (S.cm[f.id] = S.cm[f.id] || []); }
function roleOfName(n) { return n === 'Sistem' || n === 'Otak AI KDN' ? 'Sistem' : n === CHAIR ? 'Pengerusi' : AHLI.includes(n) ? 'Ahli Panel' : n === 'Urus setia PPF' ? 'Urus setia' : n === 'Penyelaras' || Object.values(PY_BY).some(p => p[0] === n) ? 'Penyelaras' : OFFICERS.includes(n) ? 'Ketua Panel' : n === 'LPF' ? 'LPF' : 'Pemohon'; }
function act(f, k, text, scene, throttle, who) {
  const L = actsOf(f); const [w, r] = who || actor(); const now = new Date().toISOString();
  if (throttle && L[0] && L[0].k === k && L[0].who === w && L[0].text === text && (new Date(now) - new Date(L[0].at)) < 60000) return;
  L.unshift({ at: now, who: w, role: r, k, text, scene: scene == null ? null : scene }); if (L.length > 400) L.length = 400; save();
}
function cmAdd(f, i, text, o = {}) { const [w, r] = o.who || actor(); const c = { id: 'C' + Date.now() + Math.floor(Math.random() * 1e3), scene: i, by: w, role: r, at: new Date().toISOString(), text, parent: o.parent || null, t: o.t == null ? null : o.t, tag: o.tag || null, resolved: false }; cmOf(f).push(c); return c; }
const CM_TXT = { ganas: 'Adegan ini agak panjang. Cadang dikekalkan untuk 16 dengan deskriptor keganasan.', seks: 'Syot dekat ini melebihi had 16. Cadang dipotong 4 saat.', bahasa: 'Bahasa kesat berulang tiga kali. Cadang bisukan satu daripadanya.', dadah: 'Penggunaan dadah ditunjukkan secara jelas. Perlu dipotong atau klasifikasi 18.', agama: 'Unsur ritual ini perlu pertimbangan panel penuh. Mungkin perlu pandangan JAKIM.', seram: 'Imej mayat terlalu dekat untuk P12. Cadang naikkan ke 13 atau potong.', sensitif: 'Dialog ini menyentuh isu kaum. Perlu dibincang dalam sesi panel.', bahaya: 'Aksi ini mudah ditiru remaja. Cadang potong syot terakhir.' };
function actsOf(f) {
  S.act = S.act || {}; if (S.act[f.id]) return S.act[f.id];
  const L = []; const push = (at, who, k, text, scene) => { if (new Date(at) <= new Date()) L.push({ at, who, role: roleOfName(who), k, text, scene: scene == null ? null : scene }); };
  timelineOf(f).filter(e => !e.fut).forEach(e => push(e.at, e.who, /Laporan|Diluluskan|Tidak diluluskan|Pindaan diminta/.test(e.t) ? 'laporan' : 'sistem', `${e.t} · ${e.d}`));
  if (f.ai && f.ai.done && f.assignee) {
    const s = f.submitted; const pn = panelOf(f);
    push(addDays(s, 1.1), pn[0], 'lihat', 'Menonton salinan bertera air 00:00:00–00:47:12 (stesen LPF-ST-07)');
    if (mtypeOf(f) === 'filem') { push(addDays(s, 1.15), pn[1], 'lihat', 'Menonton tapis bersama · Panggung LPF 2'); push(addDays(s, 1.15), pn[2], 'lihat', 'Menonton tapis bersama · Panggung LPF 2'); }
    f.ai.flags.forEach((x, k) => { if (x.v) push(addDays(s, 1.12 + k * 0.002), pn[0], 'penanda', `${x.v === 'sah' ? 'Mengesahkan' : 'Tidak mengesahkan'} penanda ${CAT[x.cat].n} pada ${tc(x.s)}${x.why ? ' · sebab: ' + x.why : ''}`, sceneAt(f, x.s).i); });
    // seeded scene discussion between panel members
    const scs = scenesOf(f).filter(sc => sc.flags.length).sort((a, b) => b.flags.length - a.flags.length).slice(0, 2);
    const C = cmOf(f);
    if (!C.length && mtypeOf(f) === 'filem') scs.forEach((sc, n) => { const cat = sc.flags[0].cat; const t0 = addDays(s, 1.2 + n * 0.05);
      const c1 = { id: `S${f.id}${sc.i}a`, scene: sc.i, by: pn[1], role: 'Ahli Panel', at: t0, text: CM_TXT[cat], parent: null, t: sc.flags[0].s, tag: null, resolved: false };
      const c2 = { id: `S${f.id}${sc.i}b`, scene: sc.i, by: pn[2], role: 'Ahli Panel', at: addDays(t0, 0.01), text: cat === 'ganas' ? 'Setuju. Ikut Manual Penapisan: tikaman berulang dengan darah ialah 16; jika sampai terputus, 18.' : 'Setuju dengan pandangan di atas.', parent: c1.id, t: null, tag: null, resolved: false };
      const c3 = { id: `S${f.id}${sc.i}c`, scene: sc.i, by: pn[0], role: 'Ketua Panel', at: addDays(t0, 0.02), text: 'Baik. Saya bawa ke sesi perbincangan sebelum memuktamadkan laporan.', parent: c1.id, t: null, tag: null, resolved: false };
      C.push(c1, c2, c3); [c1, c2, c3].forEach(c => push(c.at, c.by, 'komen', `Komen pada adegan #${sc.i + 1}: «${c.text}»`, sc.i)); });
  }
  (S.asks || []).filter(q => q.film === f.id).forEach(q => { push(q.at, q.from, 'kongsi', `Berkongsi klip ${tc(q.s)}–${tc(q.e)} dengan ${q.to} (tamat 72 jam)`, sceneAt(f, q.s).i); if (q.reply) push(q.replyAt || addDays(q.at, 0.1), q.to, 'komen', `Pandangan: ${q.agree === false ? 'tidak setuju' : 'setuju'} · «${q.reply}»`, sceneAt(f, q.s).i); });
  L.sort((a, b) => new Date(b.at) - new Date(a.at)); S.act[f.id] = L; return L;
}
function ensureReview() {
  if (S.rvInit) return; S.rvInit = true;
  const f = S.films.find(x => x.id === 'LPF-2026-0149' && x.ai && x.ai.done) || S.films.find(x => x.ai && x.ai.done && x.ai.flags.length && x.id !== 'LPF-2026-0148' && ['Menunggu Semakan'].includes(x.status));
  if (f) { const sc = scenesOf(f).find(s => s.flags.some(x => x.cat === 'seram')) || scenesOf(f).find(s => s.flags.length) || scenesOf(f)[0]; const at = daysAgo(0, 9);
    rvOf(f)[sc.i] = { st: 'eskalasi', note: 'Imej menakutkan dalam animasi untuk kanak-kanak. Mohon keputusan Pengerusi sama ada kekal U dengan deskriptor atau P12.', basis: RV_BASIS[0], by: f.assignee || OFFICER, role: 'Ketua Panel', at, esc: { to: 'Pengerusi', stage: 'buka', at } };
    actsOf(f).unshift({ at, who: f.assignee || OFFICER, role: 'Ketua Panel', k: 'eskalasi', text: `Mengeskalasi adegan #${sc.i + 1} kepada Pengerusi`, scene: sc.i }); }
  save();
}
function rvList(f, filt) {
  const R = rvOf(f); const C = cmOf(f);
  const L = scenesOf(f).filter(sc => sc.flags.length || sc.panel || R[sc.i]);
  const k = filt || ui.rvF;
  return L.filter(sc => { const r = R[sc.i] || {}; return k === 'semua' ? true : k === 'belum' ? !r.st : k === 'komen' ? C.some(c => c.scene === sc.i) : k === 'naik' ? !!r.up : r.st === k; });
}
function rvCur(f) { const L = rvList(f, 'semua'); const i = ui.rvS[f.id]; return L.find(s => s.i === i) || L.find(s => !(rvOf(f)[s.i] || {}).st) || L[0]; }
function rvStill(f, sc) { const m = media(f); const x = sc.flags[0]; return img((x && m.byFlag && m.byFlag[x.id]) || (x && m.byCat && m.byCat[x.cat]) || (m.stills || [])[0]); }
function rvChip(r) { if (!r || !r.st) return '<span class="chip">Belum disemak</span>'; const s = RV_ST[r.st]; return `<span class="chip ${s[1]}">${r.st === 'eskalasi' ? `Eskalasi · ${esc(r.esc ? r.esc.to : '')}` : s[0]}</span>`; }
function escTarget() { return S.role === 'ahli' ? 'Ketua Panel' : 'Pengerusi'; }
function syncCuts(f) {
  const d = ui.dec[f.id]; if (!d || f.resubmitted) return; const R = rvOf(f);
  scenesOf(f).forEach(sc => { if (R[sc.i] && R[sc.i].st === 'potong') sc.flags.forEach(x => { if (!d.cuts.includes(x.id)) d.cuts.push(x.id); }); });
  if (d.cuts.length && d.kind === 'lulus') d.kind = 'potong';
}
function rvWarn(f) {
  const L = rvList(f, 'semua'); const R = rvOf(f); const pend = L.filter(s => !(R[s.i] || {}).st).length; const esc1 = L.filter(s => (R[s.i] || {}).esc && R[s.i].esc.stage === 'buka').length; const lj = L.filter(s => (R[s.i] || {}).st === 'lanjut').length;
  return [esc1 ? `<div class="banner bad">${I.shield}<span><b>${esc1} eskalasi masih terbuka.</b> Laporan tidak boleh dihantar sehingga Pengerusi menjawab.</span></div>` : '', pend ? `<div class="banner w">${I.clock}<span>${pend} adegan bertanda belum diputuskan dalam Semakan adegan.</span></div>` : '', lj ? `<div class="banner i">${I.msg}<span>${lj} adegan ditanda <b>semakan lanjut</b> untuk sesi perbincangan.</span></div>` : ''].join('');
}
function cmThread(f, i, opts = {}) {
  const C = cmOf(f).filter(c => c.scene === i); const roots = C.filter(c => !c.parent);
  const one = (c, sub) => `<div class="cm ${sub ? 'sub' : ''} ${c.resolved ? 'res' : ''} ${c.tag ? 'tg-' + c.tag : ''}"><span class="av2">${initials(c.by)}</span><div class="cmb"><div class="cmh"><b>${esc(c.by)}</b><span class="muted">${esc(c.role)} · ${fmtDate(c.at)}, ${fmtTime(c.at)}</span>${c.t != null ? `<button class="chip cmtc" data-act="seekscene" data-s="${Math.max(0, c.t - 1)}">${I.play}${tc(c.t)}</button>` : ''}${c.tag === 'eskalasi' ? '<span class="chip st-Rujuk">Eskalasi</span>' : c.tag === 'pengerusi' ? '<span class="chip st-Pra-saringan">Pengerusi</span>' : c.tag === 'keputusan' ? '<span class="chip">Keputusan</span>' : ''}${c.resolved ? '<span class="chip st-Diluluskan">Selesai</span>' : ''}</div><p>${esc(c.text)}</p>
    ${opts.readonly ? '' : `<div class="cma">${sub ? '' : `<button class="lnk2" data-act="rvreply" data-id="${c.id}">Balas</button>`}${S.role !== 'ahli' && !sub ? `<button class="lnk2" data-act="rvresolve" data-f="${f.id}" data-id="${c.id}">${c.resolved ? 'Buka semula' : 'Tandakan selesai'}</button>` : ''}</div>`}</div></div>`;
  return `<div class="cmlist">${roots.map(c => one(c) + C.filter(x => x.parent === c.id).map(x => one(x, true)).join('')).join('') || '<p class="muted" style="margin:0;font-size:13px">Belum ada komen untuk adegan ini.</p>'}</div>`;
}
function sceneReview(f) {
  const all = rvList(f, 'semua'); const R = rvOf(f); const C = cmOf(f);
  if (!all.length) return '';
  const cur = rvCur(f); const r = R[cur.i] || {}; const L = rvList(f);
  const cnt = k => rvList(f, k).length; const done = all.filter(s => (R[s.i] || {}).st).length;
  const list = L.map(sc => { const rr = R[sc.i] || {}; const nC = C.filter(c => c.scene === sc.i).length; const u = rvStill(f, sc);
    return `<button class="rvitem ${sc.i === cur.i ? 'on' : ''}" data-act="rvsel" data-i="${sc.i}"><span class="rvth">${u ? `<img src="${u}" alt="">` : `<span class="pfb" style="${posterFb(f.title + sc.i)}"></span>`}<span class="rvn">#${sc.i + 1}</span></span>
      <span class="rvm"><b>${esc(sc.name)}</b><small class="rvt">${tc(sc.s)}–${tc(sc.e)}</small><span class="rvc">${[...new Set(sc.flags.map(x => x.cat))].map(k => `<i style="background:${CAT[k].c}" title="${CAT[k].n}"></i>`).join('')}${sc.panel ? '<em>panel</em>' : ''}${nC ? `<span class="rvcm">${I.msg}${nC}</span>` : ''}${rr.up ? '<em class="up">dibangkitkan</em>' : ''}</span>${rvChip(rr)}</span>${badge(sc.rating, 26, true)}</button>`; }).join('');
  const flags = cur.flags.slice().sort((a, b) => a.s - b.s).map(x => `<div class="rvflag"><button class="btn btn-sm mono" data-act="seekflag" data-fid="${x.id}">${I.play}${tc(x.s)}</button><div class="rvfm">${catDot(x.cat)} ${sevChip(x.sev)} <span class="tnum muted" style="font-size:12px">AI ${Math.round(x.conf * 100)}%</span><p>${esc(x.d)}</p>${panelFlagChip(x)}</div><div>${vCell(f, x)}</div></div>`).join('') || `<p class="muted" style="margin:0;font-size:13px">Tiada penanda AI. Adegan disenaraikan kerana skor agama / isu sensitif memerlukan pertimbangan panel.</p>`;
  const fm = ui.rvForm; const tgt = escTarget();
  const opts = Object.entries(RV_ST).map(([k, s]) => `<button class="rvopt o-${k} ${fm && fm.st === k ? 'on' : ''}" data-act="rvopt" data-v="${k}"><b>${k === 'eskalasi' ? `Eskalasi kepada ${tgt}` : s[0]}</b><small>${k === 'eskalasi' ? (tgt === 'Pengerusi' ? 'Keputusan muktamad atau semakan kedua' : 'Minta Ketua Panel menilai') : s[2]}</small></button>`).join('');
  const cutRange = cur.flags.length ? [Math.min(...cur.flags.map(x => x.s)), Math.max(...cur.flags.map(x => x.e))] : [cur.s, cur.e];
  const d = ui.dec[f.id];
  const form = fm ? `<div class="rvform">
      ${fm.st === 'potong' ? `<div class="banner w">${I.shield}<span>Potongan cadangan <b class="mono">${tc(cutRange[0])}–${tc(cutRange[1])}</b> (${Math.round(cutRange[1] - cutRange[0])} saat). Anggaran klasifikasi selepas potongan dikira semula dalam laporan.</span></div>` : ''}
      ${fm.st === 'eskalasi' ? `<div class="banner v">${I.shield}<span>Adegan dihantar kepada <b>${tgt}</b> bersama klip bertera air, penanda AI dan komen. ${tgt === 'Pengerusi' ? 'Laporan tidak boleh dihantar sehingga Pengerusi menjawab.' : ''}</span></div>` : ''}
      <div class="grid2"><div class="field"><label for="rvbasis">Asas keputusan</label><select class="inp" id="rvbasis">${RV_BASIS.map(b => `<option ${r.basis === b ? 'selected' : ''}>${b}</option>`).join('')}</select></div>
      <div class="field"><label for="rvnote">Catatan ${fm.st === 'lulus' ? '(pilihan)' : '(wajib)'}</label><textarea class="inp" id="rvnote" style="min-height:44px" placeholder="${fm.st === 'potong' ? 'Contoh: Tikaman berulang dengan percikan darah melebihi 13' : fm.st === 'eskalasi' ? 'Nyatakan persoalan untuk ' + tgt : fm.st === 'lanjut' ? 'Contoh: Perlu ditonton semula dalam sesi panel Isnin' : 'Contoh: Konteks naratif, tiada tindakan'}">${esc(r.note && r.st === fm.st ? r.note : '')}</textarea></div></div>
      ${ui.rvErr ? `<div class="err" role="alert">${ui.rvErr}</div>` : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-pri" data-act="rvsave" data-i="${cur.i}">${I.check}Simpan keputusan adegan</button><button class="btn btn-ghost" data-act="rvcancel">Batal</button></div></div>` : '';
  const summary = r.st ? `<div class="rvdone"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${rvChip(r)}<span class="muted" style="font-size:12.5px">oleh ${esc(r.by)} (${esc(r.role)}) · ${fmtDate(r.at)}, ${fmtTime(r.at)} · ${esc(r.basis || '')}</span></div>${r.note ? `<p>«${esc(r.note)}»</p>` : ''}
      ${r.esc ? (r.esc.stage === 'buka' ? `<div class="banner v">${I.clock}<span>Menunggu jawapan ${esc(r.esc.to)} sejak ${fmtDate(r.esc.at)}, ${fmtTime(r.esc.at)}.</span></div>` : `<div class="banner i">${I.check}<span><b>Jawapan ${esc(r.esc.replyBy || r.esc.to)}:</b> «${esc(r.esc.reply)}»</span></div>`) : ''}</div>` : '';
  const replyTo = ui.rvReply ? C.find(c => c.id === ui.rvReply) : null;
  return `<div class="card rvcard" id="rvcard"><div class="card-h"><h2>${I.layers}Semakan adegan bertanda</h2><span class="rvprog"><span class="muted" style="font-size:12.5px">${done}/${all.length} adegan diputuskan</span><span class="bar" style="width:120px"><i style="width:${all.length ? done / all.length * 100 : 0}%;background:var(--violet)"></i></span></span></div>
    <div class="card-b" style="padding-bottom:0"><div class="rvfilt">${[['semua', 'Semua'], ['belum', 'Belum disemak'], ['lulus', 'Lulus'], ['potong', 'Potong'], ['lanjut', 'Semakan lanjut'], ['eskalasi', 'Eskalasi'], ['naik', 'Dibangkitkan ahli'], ['komen', 'Ada komen']].map(([k, n]) => `<button class="${ui.rvF === k ? 'on' : ''}" data-act="rvfilt" data-v="${k}">${n} <span>${cnt(k)}</span></button>`).join('')}</div></div>
    <div class="rv"><div class="rvlist">${list || '<p class="muted" style="padding:12px;margin:0">Tiada adegan dalam penapis ini.</p>'}</div>
      <div class="rvdet">
        <div class="rvhead"><div><span class="eyebrow">Adegan ${cur.i + 1} daripada ${scenesOf(f).length} · ${tc(cur.s)}–${tc(cur.e)}</span><h3>${esc(cur.name)}</h3></div><div style="display:flex;gap:6px"><button class="btn btn-sm ibtn" data-act="rvnav" data-d="-1" aria-label="Adegan sebelumnya">${I.prev}</button><button class="btn btn-sm ibtn" data-act="rvnav" data-d="1" aria-label="Adegan seterusnya">${I.next}</button></div></div>
        <button class="rvclip" data-act="rvplay" data-i="${cur.i}">${rvStill(f, cur) ? `<img src="${rvStill(f, cur)}" alt="">` : `<span class="pfb" style="${posterFb(f.title + cur.i)}"></span>`}<span class="rvpl">${I.play}</span><span class="rvcap">Main klip adegan · ${tc(cur.flags.length ? Math.min(...cur.flags.map(x => x.s)) : cur.s)}</span><span class="rvbadge">${badge(cur.rating, 40, true)}</span></button>
        <div class="lbl">Penanda AI dalam adegan ini (${cur.flags.length})</div>${flags}
        <div class="lbl" style="margin-top:6px">Keputusan adegan</div>${summary}
        ${(!r.st || fm) ? `<div class="rvopts">${opts}</div>${form}` : `<div><button class="btn btn-sm" data-act="rvopt" data-v="${r.st === 'eskalasi' ? 'lulus' : r.st}">Ubah keputusan adegan</button></div>`}
        <div class="lbl" style="margin-top:6px;display:flex;justify-content:space-between">Komen panel (${C.filter(c => c.scene === cur.i).length})<span class="muted" style="font-weight:500">Kelihatan kepada panel dan Pengerusi sahaja</span></div>
        ${cmThread(f, cur.i)}
        <div class="cmnew">${replyTo ? `<div class="cmrep">Membalas ${esc(replyTo.by)} <button class="lnk2" data-act="rvreplyx">batal</button></div>` : ''}<label class="sr" for="rvc">Komen</label><textarea class="inp" id="rvc" placeholder="Tulis komen tentang adegan ini…" style="min-height:52px"></textarea>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between"><label class="ck"><input type="checkbox" id="rvct" checked>Lampirkan masa ${tc(rvT(cur))}</label><button class="btn btn-sm btn-pri" data-act="rvcomment" data-i="${cur.i}">${I.msg}Hantar komen</button></div></div>
      </div></div></div>`;
}
function rvSave(f, i) {
  const fm = ui.rvForm; if (!fm) return; const note = ((document.getElementById('rvnote') || {}).value || '').trim(); const basis = (document.getElementById('rvbasis') || {}).value || RV_BASIS[0];
  if (fm.st !== 'lulus' && !note) { ui.rvErr = 'Catatan wajib untuk keputusan ini.'; render(); return; }
  ui.rvErr = ''; const [w, role] = actor(); const R = rvOf(f); const prev = R[i] || {}; const sc = scenesOf(f)[i]; const at = new Date().toISOString();
  const d = ui.dec[f.id];
  if (prev.st === 'potong' && fm.st !== 'potong' && d) d.cuts = d.cuts.filter(id => !sc.flags.some(x => x.id === id));
  R[i] = Object.assign({}, prev, { st: fm.st, note, basis, by: w, role, at });
  if (fm.st === 'eskalasi') R[i].esc = { to: escTarget(), stage: 'buka', at }; else if (prev.esc && prev.esc.stage === 'buka') delete R[i].esc;
  if (fm.st === 'potong' && d) { sc.flags.forEach(x => { if (!d.cuts.includes(x.id)) d.cuts.push(x.id); }); if (d.kind === 'lulus') d.kind = 'potong'; }
  const label = fm.st === 'eskalasi' ? `Eskalasi kepada ${escTarget()}` : RV_ST[fm.st][0];
  cmAdd(f, i, `${label}${note ? ': ' + note : ''} (asas: ${basis})`, { tag: fm.st === 'eskalasi' ? 'eskalasi' : 'keputusan' });
  act(f, fm.st === 'eskalasi' ? 'eskalasi' : 'keputusan', `Keputusan adegan #${i + 1}: ${label}${note ? ' · «' + note + '»' : ''} · asas: ${basis}`, i);
  if (fm.st === 'eskalasi') addLog(w, `Mengeskalasi adegan #${i + 1} «${f.title}» kepada ${escTarget()}`);
  ui.rvForm = null; save();
  const nx = rvList(f, 'semua').find(s => !(R[s.i] || {}).st); if (nx && fm.st !== 'eskalasi') ui.rvS[f.id] = nx.i;
  render(); toast(fm.st === 'eskalasi' ? `Adegan #${i + 1} dieskalasi kepada ${escTarget()}.` : `Keputusan adegan #${i + 1} disimpan: ${label}.`, fm.st === 'eskalasi' && escTarget() === 'Pengerusi' ? 'Lihat sebagai Pengerusi' : null, () => switchRole('pengerusi'));
}
function rvT(sc) { return ui.time >= sc.s && ui.time < sc.e ? ui.time : (sc.flags.length ? Math.min(...sc.flags.map(x => x.s)) : sc.s); }
function rvComment(f, i, inputId) {
  const el = document.getElementById(inputId); const v = el ? el.value.trim() : ''; if (!v) { if (el) el.focus(); return; }
  const withT = inputId === 'rvc' && (document.getElementById('rvct') || {}).checked;
  const c = cmAdd(f, i, v, { parent: inputId === 'rvc' ? ui.rvReply : null, t: withT ? Math.floor(rvT(scenesOf(f)[i])) : null });
  act(f, 'komen', `${c.parent ? 'Membalas komen' : 'Komen'} pada adegan #${i + 1}${c.t != null ? ' @' + tc(c.t) : ''}: «${v}»`, i);
  ui.rvReply = null; save(); render();
}
function actListHTML(f, rows, modal) {
  return `<ul class="actlog">${rows.map(a => { const kk = ACT_K[a.k] || ACT_K.sistem; return `<li><span class="aic k-${a.k}">${I[kk[1]] || I.data}</span><time>${fmtDate(a.at).replace(/ \d{4}$/, '')} · ${fmtTime(a.at)}</time><span class="am"><b>${esc(a.who)}</b> <span class="muted">${esc(a.role)}</span> · ${esc(a.text)}${a.scene != null && !modal ? ` <button class="chip cmtc" data-act="rvgo" data-f="${f.id}" data-i="${a.scene}">Adegan #${a.scene + 1}</button>` : ''}</span></li>`; }).join('') || '<li class="muted">Tiada rekod.</li>'}</ul>`;
}
function actFilter(f) { const L = actsOf(f); return L.filter(a => (ui.actF === 'semua' || (ACT_K[a.k] || ACT_K.sistem)[0] === ui.actF) && (!ui.actWho || a.who === ui.actWho)); }
function actLogCard(f) {
  const L = actsOf(f); const rows = actFilter(f); const people = [...new Set(L.map(a => a.who))];
  return `<div class="card" id="actlog"><div class="card-h"><h2>${I.doc}Log aktiviti video · ${L.length} rekod</h2><span class="muted" style="font-size:12.5px">Setiap tontonan, keputusan, komen dan eskalasi direkod dan tidak boleh dipadam</span></div>
    <div class="card-b" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between"><div class="rvfilt">${ACT_F.map(([k, n]) => `<button class="${ui.actF === k ? 'on' : ''}" data-act="actf" data-v="${k}">${n}</button>`).join('')}</div>
      <label class="sr" for="actwho">Pengguna</label><select class="inp sel-sm" id="actwho" data-actwho="1" style="max-width:220px"><option value="">Semua pengguna</option>${people.map(p => `<option ${ui.actWho === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></div>
      <div style="max-height:420px;overflow:auto">${actListHTML(f, rows.slice(0, 80))}</div></div></div>`;
}
function actModal(id) {
  const f = film(id); const rows = actFilter(f);
  openModal(`Log aktiviti video · ${esc(f.title)}`, `<div style="display:flex;flex-direction:column;gap:12px"><div class="rvfilt">${ACT_F.map(([k, n]) => `<button class="${ui.actF === k ? 'on' : ''}" data-act="actf" data-v="${k}" data-modal="${f.id}">${n}</button>`).join('')}</div>
    <p class="muted" style="margin:0;font-size:12.5px">${rows.length} rekod · disimpan dalam log tidak boleh ubah (Amazon S3 Object Lock + CloudTrail).</p><div style="max-height:60vh;overflow:auto">${actListHTML(f, rows, true)}</div></div>`);
}
function ahliThread(q) {
  const f = film(q.film); if (!f || !f.ai || !f.ai.done) return ''; const i = sceneAt(f, q.s).i; const r = rvOf(f)[i] || {};
  return `<details class="ahth" ${cmOf(f).some(c => c.scene === i) ? 'open' : ''}><summary>${I.msg}Perbincangan adegan #${i + 1} (${cmOf(f).filter(c => c.scene === i).length})</summary>${cmThread(f, i, { readonly: true })}
    <label class="sr" for="ac-${q.id}">Komen</label><textarea class="inp" id="ac-${q.id}" placeholder="Komen anda kepada panel…" style="min-height:48px;margin-top:8px"></textarea>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn btn-sm" data-act="rvcomment" data-f="${f.id}" data-i="${i}" data-in="ac-${q.id}">${I.msg}Hantar komen</button>${r.up ? `<span class="chip st-Rujuk">Dieskalasi kepada Ketua Panel ${fmtDate(r.up.at)}</span>` : `<button class="btn btn-sm" data-act="rvescup" data-f="${f.id}" data-i="${i}" data-in="ac-${q.id}">${I.shield}Eskalasi kepada Ketua Panel</button>`}</div></details>`;
}
function chairEscCard() {
  const items = []; Object.entries(S.rv || {}).forEach(([fid, R]) => Object.entries(R).forEach(([i, r]) => { if (r.esc && r.esc.to === 'Pengerusi') items.push({ f: film(fid), i: +i, r }); }));
  const open = items.filter(x => x.r.esc.stage === 'buka');
  const row = ({ f, i, r }) => { const sc = scenesOf(f)[i]; const u = rvStill(f, sc); const nC = cmOf(f).filter(c => c.scene === i).length;
    return `<div class="chrow"><span class="rvth" style="width:110px;height:62px">${u ? `<img src="${u}" alt="">` : `<span class="pfb" style="${posterFb(f.title + i)}"></span>`}<span class="rvn">#${i + 1}</span></span><div class="cm2"><div class="ct"><b>${esc(f.title)} · adegan #${i + 1}</b><span class="chip">${tc(sc.s).slice(0, 5)}–${tc(sc.e).slice(0, 5)}</span>${[...new Set(sc.flags.map(x => x.cat))].map(k => catDot(k)).join(' ')}</div>
      <div class="cs">Daripada ${esc(r.by)} · ${fmtDate(r.esc.at)}, ${fmtTime(r.esc.at)} · asas: ${esc(r.basis || '')} · ${nC} komen panel</div><p class="chnote">«${esc(r.note)}»</p>
      ${r.esc.stage === 'buka' ? `<label class="sr" for="rch-${f.id}-${i}">Jawapan</label><textarea class="inp" id="rch-${f.id}-${i}" placeholder="Jawapan kepada Ketua Panel (pilihan)" style="min-height:48px"></textarea>
      <div class="chform"><button class="btn btn-sm btn-pri" data-act="rvchair" data-f="${f.id}" data-i="${i}" data-o="lulus">${I.check}Boleh diluluskan</button><button class="btn btn-sm" data-act="rvchair" data-f="${f.id}" data-i="${i}" data-o="potong">✂ Setuju potong</button><button class="btn btn-sm" data-act="rvchair" data-f="${f.id}" data-i="${i}" data-o="kedua">${I.shield}Cadang semakan kedua</button><button class="btn btn-sm btn-ghost" data-act="rvgo" data-f="${f.id}" data-i="${i}">Buka adegan</button></div>`
      : `<div class="banner i">${I.check}<span>Dijawab ${fmtDate(r.esc.replyAt)}: «${esc(r.esc.reply)}»</span></div>`}</div></div>`; };
  return `<div class="card span-12"><div class="card-h"><h2>${I.shield}Adegan dieskalasi oleh Ketua Panel</h2><span class="chip ${open.length ? 'st-Menunggu' : ''}">${open.length} menunggu jawapan</span></div><div class="card-b clist">${items.sort((a, b) => (a.r.esc.stage === 'buka' ? 0 : 1) - (b.r.esc.stage === 'buka' ? 0 : 1)).map(row).join('') || '<div class="empty">Tiada adegan dieskalasi.</div>'}</div></div>`;
}

// ---------- v12: 'Maklum balas LPF' checklist (every comment from 25 & 26 Nov) ----------
const MB_G = [['semua', 'Semua'], ['proses', 'Proses & peranan'], ['panel', 'Panel & keputusan'], ['bayar', 'Pengedar & bayaran'], ['perakuan', 'Perakuan & pawagam'], ['ai', 'AI & data'], ['awam', 'Awam & pemantauan']];
const MB = [
  ['proses', '26 Nov', 'Lima kategori media: filem pawagam, pita, iklan, poster & cetakan, bahan publisiti. Digital / VOD bukan skop LPF.', 'Lima jenis media dalam borang, baris gilir, penyelaras dan aliran. Tiada VOD.', 'utama', 'utama', { exTab: 'media' }],
  ['proses', '26 Nov', 'Pita ialah salinan filem yang telah dikeluarkan (TV, video rumah), bukan bahan iklan.', 'Pita dipisahkan daripada iklan, dengan aliran dan fi sendiri.', 'utama', 'utama', { exTab: 'media', exMt: 'pita' }],
  ['proses', '26 Nov', 'Iklan terbahagi kepada iklan pita (stesen TV) dan iklan filem (pawagam); kebanyakan 5–30 saat.', 'Borang iklan memilih jenis iklan dan durasi dalam saat.', 'pengedar', 'pengedar', { dtab: 'baru' }],
  ['proses', '26 Nov', 'Poster & cetakan termasuk inlay CD/DVD.', 'Dinyatakan dalam aliran poster & cetakan.', 'utama', 'utama', { exTab: 'media', exMt: 'poster' }],
  ['proses', '26 Nov', 'Filem diserahkan secara fizikal (DCP + KDM); bahan pendek melalui pendrive atau pautan; akses tontonan hanya beberapa jam.', 'Pilihan DCP fizikal, pautan masa terhad, muat naik dan pendrive.', 'pengedar', 'pengedar', { dtab: 'baru' }],
  ['proses', '26 Nov', 'Urus setia PPF menerima bahan, membuat penukaran dan menjadual tayangan.', 'Penyelaras filem: diterima & ditukar urus setia PPF.', 'penyelaras', 'penyelaras', { pyMt: 'filem' }],
  ['proses', '26 Nov', 'Penyelaras filem memilih ahli panel; ketiga-tiga ahli menonton bersama di panggung LPF.', 'Jadual menonton tapis di Panggung LPF, 3 ahli wajib hadir.', 'penyelaras', 'penyelaras', { pyMt: 'filem' }],
  ['proses', '26 Nov', 'Stesen TV menghantar terus kepada penyelaras TV, bukan melalui urus setia.', 'Penyelaras Stesen TV & pita menerima terus daripada stesen.', 'penyelaras', 'penyelaras', { pyMt: 'pita' }],
  ['proses', '26 Nov', 'Ada penyelaras bagi setiap media; giliran manual a, b, c, d.', 'Penyelaras ikut media dengan cadangan agihan AI.', 'penyelaras', 'penyelaras', { pyMt: 'iklan' }],
  ['proses', '26 Nov', 'Aliran berbeza bagi setiap media.', 'Tab Aliran ikut media dan jalur aliran dalam ruang penyelaras.', 'utama', 'utama', { exTab: 'media' }],
  ['proses', '26 Nov', 'Gunakan istilah LPF (Ketua Panel, Ahli Panel, Penyelaras, Pengerusi, Urus Setia, Perakuan A/B, menonton tapis, laporan tapisan).', 'Istilah ini digunakan di seluruh sistem dalam Bahasa Malaysia.', 'utama', 'utama', {}],
  ['proses', '25 Nov', 'Pemilik hak dan pengedar biasanya entiti yang sama; aliran pemilik hak/pengedar → LPF → pawagam → penonton.', 'Satu Portal Pengedar untuk pemilik hak dan pengedar.', 'pengedar', 'pengedar', {}],
  ['panel', '26 Nov', 'Akta memerlukan 3 ahli lembaga: 1 Ketua + 2 ahli. Filem: ketiga-tiga menonton; media lain: Ketua sahaja, 2 nama tetap dalam laporan.', 'Kad panel dan laporan tapisan mengikut jenis media.', 'pegawai', 'pegawai', { otab: 'semak', sel: 'LPF-2026-0148' }],
  ['panel', '26 Nov', 'Sesi perbincangan dan konsensus sebelum laporan akhir.', 'Kad konsensus panel, adegan "semakan lanjut" dan komen panel bagi setiap adegan.', 'pegawai', 'pegawai', { otab: 'semak', sel: 'LPF-2026-0148' }],
  ['panel', '26 Nov', 'Ketua menulis laporan dan menghantar kepada Pengerusi untuk kelulusan.', 'Laporan tapisan → Peti Kelulusan Pengerusi.', 'pengerusi', 'pengerusi', {}],
  ['panel', '26 Nov', 'Pendapat diminta melalui gambar telefon atau WhatsApp.', 'Minta pendapat: klip bertera air kepada ahli panel, tamat 72 jam, direkod.', 'ahli', 'ahli', {}],
  ['panel', '26 Nov', 'Ahli panel jarang membuka bahan kecuali diminta Ketua.', 'Ruang Ahli Panel jemputan sahaja; hanya klip yang dikongsi.', 'ahli', 'ahli', {}],
  ['panel', '26 Nov', 'Asas keputusan: Akta, garis panduan, manual penapisan dan pekeliling.', 'Setiap keputusan adegan merekod asas keputusan; rujukan & versi di Pengurusan.', 'pengurusan', 'pengurusan', {}],
  ['panel', '26 Nov', 'Contoh pemberat: satu tikaman ≈ 13; berulang dengan darah ≈ 16; sampai terputus ≈ 18.', 'Dalam rubrik keganasan dan Manual Penapisan sebagai rujukan model.', 'pegawai', 'pegawai', { otab: 'semak', sel: 'LPF-2026-0148' }],
  ['panel', '26 Nov', 'LGBT dan agama sukar untuk AI; perlu konteks keseluruhan filem.', 'Penanda "perlu pertimbangan panel"; AI tidak mencadangkan keputusan bagi unsur ini.', 'pegawai', 'pegawai', { otab: 'semak', sel: 'LPF-2026-0148' }],
  ['panel', '26 Nov', 'Keputusan: lulus, lulus dengan potongan, tidak lulus. Potong 1–2 adegan untuk menurunkan klasifikasi.', 'Keputusan setiap adegan (Lulus / Potong) dan anggaran klasifikasi selepas potongan.', 'pegawai', 'pegawai', { otab: 'semak', sel: 'LPF-2026-0148' }],
  ['panel', '26 Nov', 'Semakan kedua: cadang kepada Pengerusi, jemput PDRM / JAKIM, kes ditangguh.', 'Butang semakan kedua, kelulusan Pengerusi, SLA dijeda, pandangan agensi direkod.', 'pengerusi', 'pengerusi', {}],
  ['panel', '29 Nov', 'Setiap adegan bertanda perlu disemak: lulus, potong, semakan lanjut atau eskalasi kepada ketua; boleh berkomen; setiap tindakan direkod.', 'Semakan adegan bertanda, komen panel dan log aktiviti video.', 'pegawai', 'pegawai', { otab: 'semak', sel: 'LPF-2026-0148' }],
  ['bayar', '26 Nov', 'Bayaran pertama tetap ikut kategori; baki ikut durasi.', 'Langkah bayaran dalam borang; baki dikira selepas keputusan.', 'pengedar', 'pengedar', { dtab: 'baru' }],
  ['bayar', '26 Nov', 'Keputusan dan Perakuan A tidak dikeluarkan selagi baki belum dibayar.', 'Status "Bayaran baki" mengunci keputusan dan Perakuan A.', 'pengedar', 'pengedar', {}],
  ['bayar', '26 Nov', 'Iklan dan bahan publisiti dalam talian dengan bayaran semasa permohonan.', 'Fi dibayar penuh semasa permohonan; tambahan hanya jika perlu.', 'utama', 'utama', { exTab: 'media', exMt: 'iklan' }],
  ['bayar', '26 Nov', 'Peringkat status ikut aliran PPF; maklumat tertentu disembunyikan daripada pengedar.', 'Pengedar melihat status ringkas sahaja; penanda AI, nama panel dan nota disembunyikan.', 'pengedar', 'pengedar', {}],
  ['bayar', '26 Nov', 'Borang khusus bagi setiap media; iklan perlu dokumen sokongan (sijil halal, laporan makmal, kelulusan JAKIM).', 'Borang ikut jenis media dengan senarai dokumen.', 'pengedar', 'pengedar', { dtab: 'baru' }],
  ['bayar', '26 Nov', 'Bimbang muat naik dalam talian: akses masa terhad, jejak audit pautan, tera air; cadangan integrasi API.', 'Akses & tera air bagi setiap kes, pautan dibatalkan automatik, log akses.', 'pegawai', 'pegawai', { otab: 'semak', sel: 'LPF-2026-0148' }],
  ['perakuan', '26 Nov', 'Perakuan A bagi semua media; Perakuan B bagi salinan filem (pelekat).', 'Sijil Perakuan A dan modul Perakuan B dalam Portal Pengedar.', 'pengedar', 'pengedar', { dtab: 'sijil' }],
  ['perakuan', '26 Nov', 'Pelekat hilang, lewat atau dipindah ke pawagam lain (penipuan).', 'Perakuan B digital, satu QR setiap pawagam; imbasan di cawangan lain ditolak.', 'pawagam', 'pawagam', {}],
  ['perakuan', '26 Nov', 'LPF tiada pemantauan tayangan sekarang.', 'Pemantauan Perakuan B dan laporan tayangan pawagam di Pengurusan.', 'pengurusan', 'pengurusan', {}],
  ['perakuan', '26 Nov', 'QR perlu lebih maklumat (sinopsis, klasifikasi); awam boleh semak.', 'Imbasan QR awam menunjukkan klasifikasi, deskriptor, sinopsis dan pawagam berlesen.', 'awam', 'awam', {}],
  ['perakuan', '26 Nov', 'Laporan & keputusan hanya untuk pemohon; akses pawagam perlu dibincang.', 'Portal Pawagam ditanda konsep; pawagam hanya melihat kod Perakuan B.', 'pawagam', 'pawagam', {}],
  ['perakuan', '25 Nov', 'Setiap kelulusan mendapat sijil digital.', 'Perakuan A digital dengan QR pengesahan.', 'awam', 'awam', {}],
  ['ai', '26 Nov', 'Ruang untuk LPF menerima atau menolak cadangan AI.', 'Sahkan / Tidak sahkan setiap penanda dengan sebab; menjadi data latihan semula.', 'pegawai', 'pegawai', { otab: 'semak', sel: 'LPF-2026-0148' }],
  ['ai', '26 Nov', 'Klik penanda perlu memainkan klip adegan itu.', 'Main klip dari lorong, jadual atau senarai adegan.', 'pegawai', 'pegawai', { otab: 'semak', sel: 'LPF-2026-0148' }],
  ['ai', '26 Nov', 'Berapa lama analisis AI?', 'Status dan anggaran masa pemprosesan bagi setiap kes.', 'pegawai', 'pegawai', { otab: 'semak', sel: 'LPF-2026-0152' }],
  ['ai', '26 Nov', 'Agihan adil ikut jumlah masa media berbanding SLA dan kesukaran (contoh filem Tamil 3 jam).', 'Cadangan agihan AI mingguan dengan pemberat; penyelaras meluluskan.', 'penyelaras', 'penyelaras', { pyMt: 'filem' }],
  ['ai', '26 Nov', 'Ahli kadang-kadang tidak tersedia; sikap bertangguh.', 'Ketersediaan setiap Ketua Panel dalam agihan; SLA dipantau.', 'penyelaras', 'penyelaras', { pyMt: 'filem' }],
  ['ai', '26 Nov', 'AI iklan: dakwaan superlatif, logo halal tanpa dokumen, susunan logo.', 'AI Semakan Iklan & Publisiti dengan semakan dokumen.', 'pegawai', 'iklan', {}],
  ['ai', '26 Nov', 'LPF tidak boleh berkongsi data filem (keselamatan, hak cipta); boleh beri Akta dan garis panduan.', 'Dinyatakan dalam tab Otak AI KDN.', 'utama', 'utama', { exTab: 'otak' }],
  ['ai', '25 Nov', 'Penanda minit demi minit dengan warna kategori; keyakinan tidak pernah 100%; manusia memutuskan.', 'Lorong 8 kategori berwarna dan peratus keyakinan bagi setiap penanda.', 'pegawai', 'pegawai', { otab: 'semak', sel: 'LPF-2026-0148' }],
  ['ai', '25 Nov', 'Ada kategori selain 8 (cth. dialek); garis panduan berubah.', 'Kategori tambahan boleh dikonfigurasi; versi garis panduan direkod.', 'pengurusan', 'pengurusan', {}],
  ['ai', '26 Nov', 'Integrasi dengan sistem sedia ada; seni bina keselamatan oleh IT LPF.', 'Dinyatakan dalam tab Seni bina AWS.', 'utama', 'utama', { exTab: 'senibina' }],
  ['awam', '26 Nov', 'Nasihat pengguna gaya Netflix: klasifikasi dan unsur di depan.', 'Kesemua 8 kriteria pada setiap filem dengan meter 3 bar: hijau ringan, oren sederhana, merah kuat; diluluskan LPF.', 'awam', 'awam', {}],
  ['awam', '26 Nov', 'Paparan lokasi tayangan ialah keputusan LPF.', 'Suis paparan lokasi di Pengurusan (lalai: tidak dipaparkan).', 'pengurusan', 'pengurusan', {}],
  ['awam', '26 Nov', 'Sentimen awam (X, Threads) untuk kegunaan dalaman.', 'Kad Sentimen awam di Pengurusan sahaja.', 'pengurusan', 'pengurusan', {}],
  ['awam', '25 Nov', 'Orang awam boleh memberi pendapat tentang filem yang diklasifikasi.', 'Borang pendapat bertanda Sulit · antara anda dan LPF; tidak dipaparkan kepada umum, pengedar atau pawagam; LPF melihatnya di Pengurusan.', 'awam', 'awam', {}],
  ['awam', '26 Nov', 'Kira-kira 9,600 filem pada 2025.', 'Dirujuk dalam Papan Pemuka Pengurusan.', 'pengurusan', 'pengurusan', {}],
];
function secMB() {
  const k = ui.mbF || 'semua'; const L = MB.filter(m => k === 'semua' || m[0] === k);
  return `<p class="exlead">Setiap maklum balas daripada Lembaga dan PPF (25 dan 26 Nov) dan di mana ia berada dalam TAPIS. Klik <b>Tunjuk</b> untuk membuka skrin berkaitan.</p>
    <div class="tabs-l sm" role="tablist">${MB_G.map(([g, n]) => `<button class="${k === g ? 'on' : ''}" data-act="mbf" data-v="${g}">${n} <span class="muted" style="font-weight:500">${g === 'semua' ? MB.length : MB.filter(m => m[0] === g).length}</span></button>`).join('')}</div>
    <div class="card"><div class="tbl-box"><table class="tbl mbtbl"><thead><tr><th>#</th><th>Apa yang LPF kata</th><th>Dalam TAPIS</th><th></th></tr></thead><tbody>
    ${L.map(m => `<tr><td class="tnum muted">${MB.indexOf(m) + 1}</td><td>${esc(m[2])} <span class="chip" style="font-size:11px;line-height:18px;padding:0 7px">${m[1]}</span></td><td><span class="mbok">${I.check}</span>${esc(m[3])}</td><td><button class="btn btn-sm" data-act="mbgo" data-r="${m[4]}" data-h="${m[5]}" data-x="${esc(JSON.stringify(m[6]))}">Tunjuk ${I.arrow}</button></td></tr>`).join('')}</tbody></table></div>
    <div class="card-b"><p class="muted" style="margin:0;font-size:12.5px">Nilai contoh yang perlu disahkan LPF: nama 8 kategori saringan, label klasifikasi (13 atau P13), hari SLA dan jumlah fi setiap media.</p></div></div>`;
}
function mbGo(t) {
  const x = JSON.parse(t.dataset.x || '{}'); const r = t.dataset.r; const h = t.dataset.h; const sel = x.sel; delete x.sel;
  Object.assign(ui, x);
  if (r === 'utama' && !role()) { render(); const e = document.getElementById('cara'); if (e) e.scrollIntoView({ behavior: 'smooth' }); return; }
  if (r === 'utama') { location.hash = 'utama'; route(); const e = document.getElementById('cara'); if (e) setTimeout(() => e.scrollIntoView({ behavior: 'smooth' }), 50); return; }
  switchRole(r, h); if (sel && film(sel)) { selectFilm(sel); } window.scrollTo(0, 0);
}

// ---------- render & routing ----------
const VIEWS = { utama: viewHome, pengedar: viewPengedar, pegawai: viewPegawai, iklan: viewIklan, ahli: viewAhli, penyelaras: viewPenyelaras, pengerusi: viewPengerusi, pengurusan: viewPengurusan, pawagam: viewPawagam, awam: viewAwamPage };
function render() {
  if (S && S.films) { ensureReview(); ensureIntl(); }
  const app = document.getElementById('app'); document.body.classList.toggle('pubmode', ui.route === 'awam' && !!role());
  if (ui.route === 'masuk' || !role()) { stopHero(); app.innerHTML = viewMasuk(); return; }
  if (ui.route === 'awam') { app.innerHTML = viewAwamPage(); enhance(); if (ui.pubFilm) stopHero(); else startHero(); return; }
  stopHero();
  document.getElementById('app').innerHTML = shell(VIEWS[ui.route]());
  enhance();
  if (ui.route === 'pegawai') updatePlayer();
}
function route() {
  const h = location.hash.replace('#', '');
  let next = h === 'masuk' ? 'masuk' : VIEWS[h] ? h : null;
  const R = role();
  if (!R) next = 'masuk';
  else if (!next || (next !== 'masuk' && !R.mods.includes(next))) { next = R.home; if (location.hash !== '#' + next) { try { history.replaceState(null, '', '#' + next); } catch (e) { /* ignore */ } } }
  if (next !== ui.route) { stopPlay(); stopArch(); window.scrollTo(0, 0); if (next !== 'awam') ui.pubFilm = ui.pubFilm; }
  ui.route = next; render();
}
function switchRole(k, dest) { closeModal(); S.role = k; save(); const R = ROLES[k]; toast(`Kini sebagai ${R.name}: ${esc(R.user)}`); location.hash = dest || R.home; route(); }

// ---------- actions ----------
const A = {
  sel: t => selectFilm(t.dataset.id),
  play: () => { ui.playing ? stopPlay() : startPlay(); updatePlayer(); },
  skip: t => seek(ui.time + +t.dataset.d),
  speed: t => { ui.speed = +t.dataset.v; document.querySelectorAll('[data-act="speed"]').forEach(b => { const on = +b.dataset.v === ui.speed; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); },
  jump: t => { const f = film(ui.sel); const fl = [...f.ai.flags].sort((a, b) => a.s - b.s); const d = +t.dataset.d;
    const nx = d > 0 ? fl.find(x => x.s > ui.time + 0.5) : [...fl].reverse().find(x => x.s < ui.time - 0.5); if (nx) seek(nx.s); },
  seekflag: t => { const f = film(ui.sel); const x = f.ai.flags.find(z => z.id === t.dataset.fid); if (x) seek(x.s); },
  seekbar: (t, e) => { const f = film(ui.sel); const r = t.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * f.min * 60); },
  vflag: t => { const f = film(ui.sel); const x = f.ai.flags.find(z => z.id === t.dataset.fid); x.v = t.dataset.v || null; save(); render(); },
  pick: t => { ui.dec[ui.sel].rating = t.dataset.r; ui.decErr = ''; render(); },
  runai: t => { startAI(t.dataset.id); render(); },
  refer: () => { const f = film(ui.sel); f.status = 'Semakan Kedua'; addLog(OFFICER, `Merujuk «${f.title}» kepada panel`); save(); render(); toast(`«${esc(f.title)}» dirujuk kepada panel.`); },
  pfilm: t => portalDetail(t.dataset.id),
  samplefile: () => startUpload(`${(ui.wiz.title || 'Filem').replace(/\s+/g, '')}_DCP_v3.mxf`, '48.2 GB'),
  wback: () => { ui.wizStep--; ui.wizErr = ''; render(); },
  wnext: () => {
    const w = ui.wiz;
    if (ui.wizStep === 1) { const m = +w.min; if (!w.title.trim()) { ui.wizErr = 'Sila isi tajuk filem.'; return render(); } if (!(m >= 1 && m <= 1500)) { ui.wizErr = 'Durasi mesti nombor antara 1 dan 1500 minit.'; return render(); } }
    if (ui.wizStep === 2 && w.uploaded < 100) return;
    ui.wizErr = ''; ui.wizStep++; render(); window.scrollTo(0, 0);
  },
  wsubmit: () => {
    const w = ui.wiz; if (!w.agree) { ui.wizErr = 'Sila tandakan pengesahan sebelum menghantar.'; return render(); }
    const id = `LPF-2026-${String(S.seq.ref++).padStart(4, '0')}`;
    const f = { id, title: w.title.trim(), type: w.type, genre: w.genre, lang: w.lang, min: +w.min, platform: w.platform, dist: DIST, synopsis: w.synopsis, submitted: new Date().toISOString(), status: 'Diserahkan', express: w.express, precheck: w.precheck, year: 2026, user: true, ai: { done: false, running: false, progress: 0 } };
    f.ai.plan = generatePlan(f);
    if (w.draftId) S.films = S.films.filter(x => x.id !== w.draftId);
    S.films.push(f); S.payments.push({ at: f.submitted, amount: fee(f), min: f.min, platform: f.platform, express: f.express, precheck: f.precheck });
    addLog(DIST, `Serahan baharu ${id} «${f.title}»; bayaran ${rm(fee(f))} diterima melalui ${w.pay}`);
    save(); ui.wizDone = id; ui.wizStep = 5; ui.wizErr = ''; render(); window.scrollTo(0, 0);
    toast(`Serahan ${id} diterima. Bayaran ${rm(fee(f))} disahkan.`, 'Jejak status', () => distDetail(id));
    setTimeout(() => { if (f.status === 'Diserahkan') { startAI(id); safeRender(); } }, 2200);
  },
  wreset: () => { ui.wiz = newWiz(); ui.wizStep = 1; render(); },
  gofilm: t => { closeModal(); ui.otab = 'semak'; selectFilm(t.dataset.id, false); if (!role().mods.includes('pegawai')) { switchRole('pegawai', 'pegawai'); return; } location.hash === '#pegawai' ? render() : (location.hash = 'pegawai'); },
  pickrole: t => { ui.loginRole = t.dataset.r; ui.loginStep = 1; render(); },
  lstep: () => { ui.loginStep = 2; render(); const o = document.getElementById('otp'); if (o) o.focus(); },
  lback: () => { ui.loginStep = 1; render(); },
  quickpublic: () => { ui.loginRole = 'awam'; A.login(); },
  needrole: (t, e) => { e.preventDefault(); ui.loginRole = t.dataset.r; ui.loginStep = 1; S.role = null; save(); location.hash = 'masuk'; route(); },
  login: () => { const k = ui.loginRole || 'pegawai'; if (k === 'awam') { S.role = k; save(); location.hash = 'awam'; route(); return; } ui.loggingIn = true; render(); setTimeout(() => { ui.loggingIn = false; ui.loginStep = 1; S.role = k; save(); const R = ROLES[k]; location.hash = R.home; route(); toast(`Log masuk berjaya: ${esc(R.user)} (${R.name})`); }, 900); },
  logout: () => { stopPlay(); ui.loginRole = S.role || 'pegawai'; ui.loginStep = 1; S.role = null; save(); location.hash = 'masuk'; route(); },
  guide: () => { ui.guide = !ui.guide; render(); },
  mechpin: t => { const n = +t.dataset.n; ui.mechPin = ui.mechPin === n ? null : n; document.querySelectorAll('#mekanik').forEach(el => { el.outerHTML = secMech(); }); },
  archnode: t => { stopArch(); ui.archFlow = null; ui.archSel = ui.archSel === t.dataset.id ? null : t.dataset.id; refreshArch(); },
  archflow: t => { ui.archSel = null; ui.archFlow = t.dataset.k; ui.archStep = 0; refreshArch(); playArch(); refreshArch(); },
  archclear: () => { stopArch(); ui.archSel = null; ui.archFlow = null; refreshArch(); },
  archprev: () => { stopArch(); ui.archStep = Math.max(0, ui.archStep - 1); refreshArch(); },
  archnext: () => { stopArch(); ui.archStep = Math.min(ARCH_FLOWS[ui.archFlow].steps.length - 1, ui.archStep + 1); refreshArch(); },
  archstep: t => { stopArch(); ui.archStep = +t.dataset.n; refreshArch(); },
  archplay: () => { if (ui.archPlaying) { stopArch(); } else { if (ui.archStep >= ARCH_FLOWS[ui.archFlow].steps.length - 1) ui.archStep = 0; playArch(); } refreshArch(); },
  seekscene: t => seek(+t.dataset.s + 1),
  pubr: t => { ui.pub.r = t.dataset.r; ui.pubFilm = null; render(); },
  pubfilm: t => { closeModal(); ui.pubFilm = t.dataset.id; if (ui.route !== 'awam') { location.hash = 'awam'; } else render(); window.scrollTo(0, 0); },
  pubback: () => { ui.pubFilm = null; render(); window.scrollTo(0, 0); },
  pubhome: () => { ui.pubFilm = null; ui.pub = { q: '', r: '', p: '' }; render(); window.scrollTo(0, 0); },
  pubplat: t => { ui.pubFilm = null; ui.pub = { q: '', r: '', p: t.dataset.p }; render(); window.scrollTo(0, 0); },
  hero: t => { ui.hero = +t.dataset.n; setHero(); startHero(); },
  pubverify: t => { ui.pubFilm = null; ui.pub = { q: '', r: '', p: '' }; ui.verify = { q: t.dataset.c, done: true }; render(); const e = document.getElementById('sahkan'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
  pubverifygo: () => { const v = document.getElementById('vq'); ui.verify = { q: v ? v.value : '', done: true }; render(); const e = document.getElementById('sahkan'); if (e) e.scrollIntoView({ block: 'center' }); },
  pubreport: () => openModal('Lapor kandungan', `<div style="display:flex;flex-direction:column;gap:14px;max-width:560px"><p class="muted" style="margin:0">Laporan dihantar terus kepada Unit Penguatkuasaan LPF. Anda tidak perlu log masuk.</p><div class="field"><label for="rp1">Jenis laporan</label><select class="inp" id="rp1"><option>Klasifikasi tidak sesuai</option><option>Tayangan versi tidak diluluskan</option><option>Perakuan palsu atau tiada Perakuan B</option><option>Lain-lain</option></select></div><div class="field"><label for="rp2">Butiran</label><textarea class="inp" id="rp2" placeholder="Nama pawagam atau saluran TV, tarikh dan masa tayangan"></textarea></div><div style="display:flex;gap:10px"><button class="btn btn-pri" data-act="pubreportsend">Hantar laporan</button><button class="btn" data-act="close">Batal</button></div></div>`),
  pubreportsend: () => { closeModal(); toast('Laporan diterima. No. rujukan ADU-2026-' + (1000 + Math.floor(Math.random() * 8999)) + '.'); },
  pubapi: () => { const ex = pubFilms()[0]; openModal('API klasifikasi terbuka', `<p class="muted" style="margin:0 0 12px">Pawagam, stesen TV dan aplikasi kawalan ibu bapa boleh memaparkan klasifikasi rasmi secara automatik.</p><pre class="code">GET /api/v1/klasifikasi?sijil=${esc(ex.cert)}\n\n${esc(JSON.stringify({ tajuk: ex.title, klasifikasi: ex.decision.rating, nasihat: ex.decision.advice, no_sijil: ex.cert, tarikh_keputusan: ex.decision.at.slice(0, 10), status: 'SAH' }, null, 2))}</pre>`); },
  otab: t => { ui.otab = t.dataset.v; ui.oq = ''; closeModal(); if (ui.route !== 'pegawai') location.hash = 'pegawai'; else render(); window.scrollTo(0, 0); },
  ofilt: t => { ui.ofilt = t.dataset.v; render(); },
  fb: t => { ui.fb = t.dataset.v; render(); },
  slmin: t => { ui.slmin = +t.dataset.v; render(); },
  slcat: t => { ui.slcat = t.dataset.v; render(); },
  slseek: t => { seek(+t.dataset.s + 1); const e = document.getElementById('frame'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
  slopen: t => { closeModal(); ui.otab = 'semak'; selectFilm(t.dataset.id, false); ui.time = +t.dataset.s + 1; if (ui.route !== 'pegawai') location.hash = 'pegawai'; else render(); setTimeout(() => { const e = document.getElementById('frame'); if (e) e.scrollIntoView({ block: 'center' }); }, 60); },
  afilt: t => { ui.afilt = t.dataset.v; render(); },
  openfilm: t => { closeModal(); ui.otab = 'semak'; selectFilm(t.dataset.id, false); if (!role().mods.includes('pegawai')) { switchRole('pegawai', 'pegawai'); return; } if (ui.route !== 'pegawai') location.hash = 'pegawai'; else render(); window.scrollTo(0, 0); },
  take: t => { const f = film(t.dataset.id); f.assignee = OFFICER; addLog(OFFICER, `Mengambil tugasan «${f.title}»`); save(); render(); toast(`«${esc(f.title)}» ditambah kepada tugasan anda.`, 'Semak', () => A.openfilm({ dataset: { id: f.id } })); },
  rec: t => recordModal(t.dataset.id),
  assign: t => { const f = film(t.dataset.id); const sel = document.querySelector(`[data-asgsel="${f.id}"]`); f.assignee = sel ? sel.value : OFFICER; addLog(ROLES.pengurusan.user, `Mengagihkan «${f.title}» kepada ${f.assignee}`); save(); render(); toast(`«${esc(f.title)}» diagihkan kepada ${esc(f.assignee)}.`, f.assignee === OFFICER ? 'Buka tugasan' : 'Lihat beban kerja', () => f.assignee === OFFICER ? A.openfilm({ dataset: { id: f.id } }) : officerModal(f.assignee)); },
  dkind: t => { ui.dec[ui.sel].kind = t.dataset.v; ui.decErr = ''; render(); },
  cutflag: t => { const d = ui.dec[ui.sel]; const id = t.dataset.fid; if (d.cuts.includes(id)) d.cuts = d.cuts.filter(x => x !== id); else { d.cuts.push(id); if (d.kind === 'lulus') d.kind = 'potong'; } render(); },
  decide: () => {
    const f = film(ui.sel); const d = ui.dec[f.id]; const now = new Date().toISOString(); const fail = m => { ui.decErr = m; render(); const e = document.querySelector('.err'); if (e) e.scrollIntoView({ block: 'center' }); };
    const who = f.status === 'Semakan Kedua' ? `${OFFICER} (${f.panel ? f.panel.name : 'panel'})` : f.status === 'Rayuan' ? `${OFFICER} (Jawatankuasa Rayuan)` : OFFICER;
    const done = (msg, label, fn) => { stopPlay(); ui.sel = null; ui.decErr = ''; save(); render(); window.scrollTo(0, 0); toast(msg, label, fn); };
    if (d.kind === 'lulus' || d.kind === 'potong') {
      if (d.rating !== f.ai.rating && !d.reason.trim()) return fail('Sila nyatakan alasan pindaan kerana klasifikasi berbeza daripada cadangan AI.');
      if (d.kind === 'potong' && !f.resubmitted) {
        const cuts = f.ai.flags.filter(x => d.cuts.includes(x.id)).sort((a, b) => a.s - b.s).map(x => ({ s: x.s, e: x.e, d: x.d }));
        if (!cuts.length) return fail('Pilih sekurang-kurangnya satu adegan untuk dipotong (butang ✂ Potong dalam jadual penanda AI).');
        f.status = 'Pindaan Diminta'; f.assignee = f.assignee || OFFICER;
        f.request = { by: OFFICER, at: now, rating: d.rating, due: addDays(now, 14), note: d.note || `Filem boleh diluluskan sebagai ${d.rating} selepas potongan berikut.`, cuts, advice: [...d.advice] };
        addLog(who, `Meminta pindaan bagi «${f.title}»: ${cuts.length} potongan untuk kelulusan ${d.rating}`);
        return done(`Permintaan ${cuts.length} potongan dihantar kepada ${esc(f.dist)}.`, f.dist === DIST ? 'Lihat sebagai pengedar' : null, () => { goTo('pengedar', { dtab: 'serahan' }); setTimeout(() => distDetail(f.id), 80); });
      }
      if (d.kind === 'potong' && f.request.cuts.some((c, i) => !d.cutok[i])) return fail('Sahkan setiap potongan dalam versi disunting sebelum meluluskan.');
      f.status = 'Kelulusan Pengerusi';
      f.pending = { kind: d.kind, rating: d.rating, by: OFFICER, at: now, advice: [...d.advice], note: d.note, reason: d.reason, agreed: d.rating === f.ai.rating, cuts: d.kind === 'potong' ? f.request.cuts : [], panel: panelOf(f) };
      if (f.appeal) f.appeal.status = 'Keputusan rayuan menunggu Pengerusi';
      addLog(who, `Menghantar laporan tapisan «${f.title}» (${d.rating}${d.kind === 'potong' ? `, ${f.pending.cuts.length} potongan` : ''}) kepada Pengerusi ${f.pending.agreed ? '(selari dengan AI)' : `(dipinda daripada AI ${f.ai.rating})`}`);
      return done(`Laporan «${esc(f.title)}» (${d.rating}) dihantar kepada Pengerusi.`, 'Buka sebagai Pengerusi', () => switchRole('pengerusi'));
    }
    if (d.kind === 'tolak') {
      if (!d.why.trim()) return fail('Sila nyatakan justifikasi kepada pemohon.');
      f.status = 'Kelulusan Pengerusi'; f.pending = { kind: 'tolak', rating: null, by: OFFICER, at: now, code: d.code, reason: d.why.trim(), advice: [], note: d.note, cuts: [], agreed: false, panel: panelOf(f) };
      addLog(who, `Menghantar laporan tidak lulus «${f.title}» (Kod ${d.code}) kepada Pengerusi`);
      return done(`Laporan tidak lulus «${esc(f.title)}» dihantar kepada Pengerusi.`, 'Buka sebagai Pengerusi', () => switchRole('pengerusi'));
    }
    if (!d.pwhy.trim()) return fail('Sila nyatakan sebab semakan kedua.');
    f.status = 'Semakan Kedua'; f.second = { stage: 'cadang', agency: d.panel, by: OFFICER, at: now, reason: d.pwhy.trim() }; f.panel = { name: 'Semakan kedua · ' + d.panel, at: addDays(now, 3), by: OFFICER, reason: d.pwhy.trim() };
    addLog(OFFICER, `Mencadangkan semakan kedua «${f.title}» bersama ${d.panel}; menunggu kelulusan Pengerusi`);
    return done(`Cadangan semakan kedua «${esc(f.title)}» (${esc(d.panel)}) dihantar kepada Pengerusi.`, 'Buka sebagai Pengerusi', () => switchRole('pengerusi'));
  },
  dtab: t => { ui.dtab = t.dataset.v; if (ui.dtab === 'baru' && ui.wizStep === 5) { ui.wiz = newWiz(); ui.wizStep = 1; } closeModal(); if (ui.route !== 'pengedar') location.hash = 'pengedar'; else render(); window.scrollTo(0, 0); },
  ptab: t => A.dtab({ dataset: { v: t.dataset.v === 'new' ? 'baru' : 'serahan' } }),
  dfilt: t => { ui.dfilt = t.dataset.v; render(); },
  dview: t => distDetail(t.dataset.id),
  dpay: t => { ui.paying = false; payModal(t.dataset.id); },
  dpayok: t => { const f = film(t.dataset.id); ui.paying = true; payModal(f.id); setTimeout(() => { ui.paying = false; f.status = 'Diserahkan'; f.submitted = new Date().toISOString(); f.user = true; S.payments.push({ at: f.submitted, amount: firstFee(f), mt: mtypeOf(f), kind: 'pertama' }); addLog(DIST, `Bayaran pertama ${rm(firstFee(f))} bagi «${f.title}» diterima melalui FPX`); save(); closeModal(); render(); toast(`Bayaran pertama diterima. Resit ${receiptNo(f)} dijana. Pra-saringan AI bermula.`, 'Jejak status', () => distDetail(f.id)); setTimeout(() => { if (f.status === 'Diserahkan') { startAI(f.id); safeRender(); } }, 1800); }, 1300); },
  ddraft: t => { const f = film(t.dataset.id); ui.wiz = Object.assign(newWiz(), { title: f.title, type: f.type, genre: f.genre, lang: f.lang, min: String(f.min), platform: f.platform, synopsis: f.synopsis, draftId: f.id }); ui.wizStep = 2; ui.wizErr = ''; A.dtab({ dataset: { v: 'baru' } }); },
  dresub: t => { const f = film(t.dataset.id); ui.resub = f.id; distDetail(f.id); let p = 0; const iv = setInterval(() => { p = Math.min(100, p + 7 + Math.random() * 9); const b = document.getElementById('rsbar'); if (b) b.style.width = p + '%'; if (p >= 100) { clearInterval(iv); ui.resub = null; f.resubmitted = true; f.resubmittedAt = new Date().toISOString(); f.status = 'Menunggu Semakan'; addLog(DIST, `Versi disunting «${f.title}» dimuat naik (${f.request.cuts.length} potongan)`); save(); distDetail(f.id); render(); toast('Versi disunting diterima. Panel LPF akan mengesahkan potongan.', 'Lihat sebagai Ketua Panel', () => A.openfilm({ dataset: { id: f.id } })); } }, 120); },
  dappeal: t => appealModal(t.dataset.id),
  dappealsend: t => { const f = film(t.dataset.id); const g = (document.getElementById('apg') || {}).value || ''; const now = new Date().toISOString(); f.status = 'Rayuan'; f.appeal = { at: now, hearing: addDays(now, 10), grounds: g.trim() || 'Tidak bersetuju dengan keputusan.', status: 'Menunggu Jawatankuasa Rayuan' }; addLog(DIST, `Rayuan difailkan bagi «${f.title}»`); save(); closeModal(); render(); toast(`Rayuan bagi «${esc(f.title)}» diterima. Pendengaran ${fmtDate(f.appeal.hearing)}.`, 'Lihat sebagai Ketua Panel', () => { f.assignee = f.assignee || OFFICER; A.openfilm({ dataset: { id: f.id } }); }); },
  dpdf: () => toast('Muat turun disimulasikan dalam prototaip.'),
  dreceipt: t => { const f = film(t.dataset.id); openModal(`Resit ${receiptNo(f)}`, `<div class="sum tnum" style="max-width:460px"><span class="muted">Diterima daripada</span><b>${esc(f.dist)}</b><span class="muted">Untuk</span><b>Fi penapisan ${esc(f.title)} (${f.id}) · ${f.status === 'Diluluskan' ? 'pertama + baki' : 'bayaran pertama'}</b><span class="muted">Tarikh</span><b>${fmtDate(f.submitted)} · ${fmtTime(f.submitted)}</b><span class="muted">Kaedah</span><b>FPX</b><span class="tot">Jumlah</span><b class="tot">${rm(f.status === 'Diluluskan' ? totalFee(f) : firstFee(f))}</b></div><p class="muted" style="font-size:12px;margin:14px 0 0">Contoh resit dalam prototaip. Bukan dokumen rasmi.</p>`); },  cert: t => showCert(t.dataset.id),
  close: () => closeModal(),
  ovclose: (t, e) => { if (e.target === t) closeModal(); },
  askreset: () => openModal('Set semula data demo?', `<p style="margin:0 0 16px">Semua serahan, keputusan dan log yang dibuat semasa demo akan dipadam dan data contoh asal dipulihkan.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-pri" data-act="doreset">Set semula</button><button class="btn" data-act="close">Batal</button></div>`),
  doreset: () => { Object.keys(jobs).forEach(k => { clearInterval(jobs[k]); delete jobs[k]; }); stopPlay(); const keep = S.role; S = seed(); S.role = keep; ui.dec = {}; ui.sel = null; ui.wiz = newWiz(); ui.wizStep = 1; ui.dtab = 'ringkasan'; ui.pub = { q: '', r: '', p: '' }; ui.pubFilm = null; ui.verify = null; ui.adDec = {}; ui.adSel = null; ui.clip = null; ui.pbSel = {}; ui.pyOv = {}; Object.keys(adJobs).forEach(k => { clearInterval(adJobs[k]); delete adJobs[k]; }); save(); closeModal(); render(); toast('Data demo telah diset semula.'); },
  mtq: t => { ui.mtq = t.dataset.v; render(); },
};
Object.assign(A, NEWA, INTA);
(function () {
  const wrap = (k, fn) => { const o = A[k]; A[k] = (t, e) => fn(o, t, e); };
  wrap('seekflag', (o, t, e) => { o(t, e); const f = film(ui.sel); if (!f) return; const x = f.ai.flags.find(z => z.id === t.dataset.fid); if (x) act(f, 'main', `Memainkan klip penanda ${CAT[x.cat].n} ${tc(x.s)}–${tc(x.e)}`, sceneAt(f, x.s).i, true); });
  wrap('vflag', (o, t, e) => { const f = film(ui.sel); const x = f && f.ai.flags.find(z => z.id === t.dataset.fid); o(t, e); if (x && t.dataset.v !== 'tolak') act(f, 'penanda', `${t.dataset.v === 'sah' ? 'Mengesahkan' : 'Membatalkan pengesahan'} penanda ${CAT[x.cat].n} pada ${tc(x.s)}`, sceneAt(f, x.s).i); });
  wrap('whyok', (o, t, e) => { o(t, e); if (t.dataset.ad) return; const f = film(t.dataset.id); const x = f.ai.flags.find(z => z.id === t.dataset.fid); act(f, 'penanda', `Tidak mengesahkan penanda ${CAT[x.cat].n} pada ${tc(x.s)} · sebab: ${x.why}`, sceneAt(f, x.s).i); });
  wrap('cutflag', (o, t, e) => { const f = film(ui.sel); const d = ui.dec[ui.sel]; const had = d && d.cuts.includes(t.dataset.fid); o(t, e); const x = f.ai.flags.find(z => z.id === t.dataset.fid); act(f, 'potong', `${had ? 'Membuang' : 'Menambah'} potongan ${tc(x.s)}–${tc(x.e)} (${CAT[x.cat].n})`, sceneAt(f, x.s).i); });
  wrap('asksend', (o, t, e) => { const f = film(ui.sel); const x = f.ai.flags.find(z => z.id === t.dataset.fid); const to = (document.getElementById('ask1') || {}).value; const msg = ((document.getElementById('ask2') || {}).value || '').trim(); o(t, e); const i = sceneAt(f, x.s).i; cmAdd(f, i, `Minta pendapat ${to}: ${msg}`, { t: x.s }); act(f, 'kongsi', `Berkongsi klip ${tc(x.s)}–${tc(x.e)} dengan ${to} untuk pendapat`, i); save(); });
  wrap('askreply', (o, t, e) => { const q = S.asks.find(z => z.id === t.dataset.id); o(t, e); const f = film(q.film); const i = sceneAt(f, q.s).i; cmAdd(f, i, `${q.agree === false ? 'Tidak setuju' : 'Setuju'}: ${q.reply}`, { who: [q.to, 'Ahli Panel'] }); act(f, 'komen', `Pandangan ahli panel pada adegan #${i + 1}: ${q.agree === false ? 'tidak setuju' : 'setuju'} · «${q.reply}»`, i, false, [q.to, 'Ahli Panel']); save(); });
  wrap('revoke', (o, t, e) => { o(t, e); act(film(t.dataset.id), 'akses', 'Membatalkan semua akses tontonan'); });
  wrap('decide', (o, t, e) => { const f = film(ui.sel); if (f) { const R = rvOf(f); if (Object.values(R).some(r => r.esc && r.esc.stage === 'buka')) { ui.decErr = 'Eskalasi kepada Pengerusi masih terbuka. Tunggu jawapan sebelum menghantar laporan.'; render(); return; } } const before = f && f.status; o(t, e); const g = f && film(f.id); if (g && g.status !== before) act(g, 'laporan', `Laporan tapisan dihantar · status: ${g.status}`); });
  wrap('chairok', (o, t, e) => { const f = t.dataset.k === 'f' ? film(t.dataset.id) : null; o(t, e); if (f) act(f, 'laporan', 'Pengerusi meluluskan laporan tapisan', null, false, [CHAIR, 'Pengerusi']); });
  wrap('openfilm', (o, t, e) => { o(t, e); const f = film(t.dataset.id); if (f) act(f, 'lihat', 'Membuka kes dalam stesen kerja', null, true); });
  wrap('sel', (o, t, e) => { o(t, e); const f = film(t.dataset.id); if (f) act(f, 'lihat', 'Membuka kes dalam stesen kerja', null, true); });
})();
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const fn = A[t.dataset.act]; if (fn) fn(t, e);
});
document.addEventListener('toggle', e => { const t = e.target; if (t && t.dataset && t.dataset.fid) ui.fopen[t.dataset.fid] = t.open; }, true);
document.addEventListener('input', e => {
  const t = e.target;
  if (extInput(t) || intlInput(t)) return;
  if (t.dataset.w && t.type !== 'radio' && t.type !== 'checkbox' && t.tagName !== 'SELECT') ui.wiz[t.dataset.w] = t.value;
  if (t.dataset.bind && ui.sel && ui.dec[ui.sel]) ui.dec[ui.sel][t.dataset.bind] = t.value;
  if (t.dataset.pub === 'q') { ui.pub.q = t.value; ui.pubFilm = null; const pos = t.selectionStart; render(); const n = document.getElementById('pubq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
  if (t.dataset.oq) { ui.oq = t.value; const pos = t.selectionStart; render(); const n = document.getElementById('oq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (extChange(t) || intlInput(t)) return;
  if (t.id === 'wfile' && t.files && t.files[0]) { const fl = t.files[0]; startUpload(fl.name, fl.size > 1e9 ? (fl.size / 1e9).toFixed(1) + ' GB' : (fl.size / 1e6).toFixed(1) + ' MB'); return; }
  if (t.dataset.w) {
    const k = t.dataset.w;
    if (t.type === 'checkbox') ui.wiz[k] = t.checked;
    else if (k === 'express') ui.wiz.express = t.value === '1';
    else ui.wiz[k] = t.value;
    if (t.tagName === 'SELECT' || t.type === 'radio' || (t.type === 'checkbox' && k !== 'agree')) render();
  }
  if (t.dataset.adv && ui.sel && ui.dec[ui.sel]) {
    const d = ui.dec[ui.sel]; const a = t.dataset.adv;
    d.advice = t.checked ? [...new Set([...d.advice, a])] : d.advice.filter(x => x !== a);
    d.advice = CATS.map(c => c.adv).filter(x => d.advice.includes(x));
    const p = document.getElementById('advPrev'); if (p) p.textContent = d.advice.length ? d.advice.join(', ') : 'Tiada';
  }
  if (t.dataset.dsel && ui.sel && ui.dec[ui.sel]) ui.dec[ui.sel][t.dataset.dsel] = t.value;
  if (t.dataset.cutok !== undefined && ui.sel && ui.dec[ui.sel]) ui.dec[ui.sel].cutok[t.dataset.cutok] = t.checked;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('modalRoot').innerHTML) closeModal();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[role="button"][data-act], [role="link"][data-act]:not(a), tr[data-act], .kpi[data-act]')) { e.preventDefault(); const fn = A[e.target.dataset.act]; if (fn) fn(e.target, e); }
  if (e.key === 'Enter' && e.target.id === 'vq') A.pubverifygo();
  if (e.key === 'Enter' && e.target.id === 'gsearch') { ui.pub = { q: e.target.value, r: '', p: '' }; if (location.hash === '#awam') render(); else location.hash = 'awam'; }
});
window.addEventListener('hashchange', route);

// ---------- boot ----------
load();
S.films.forEach(f => { if (f.ai && !f.ai.done && (f.ai.running || (f.user && f.status === 'Diserahkan'))) { f.ai.running = false; startAI(f.id); } });
(S.ads || []).forEach(a => { if (a.ai && !a.ai.done && a.ai.running) { a.ai.running = false; startAdAI(a.id); } });
route();
setInterval(() => { const n = clockNow(); document.querySelectorAll('[data-clock]').forEach(e => { e.textContent = n; }); }, 1000);
