// ---------- v4: LPF feedback (roles, media types, iklan AI, Pengerusi, Perakuan B, Penyelaras) ----------
const CHAIR = 'Dato’ Dr. Rahim Kassim';
const AHLI = ['En. Kamarul Ariffin', 'Pn. Siti Hajar Mokhtar', 'Dr. Leong Kar Wai', 'Pn. Kavitha Subramaniam', 'En. Azlan Hashim'];
const AHLI_ME = AHLI[0];
const PENYELARAS = 'Cik Farah Nadia';
const PY_BY = { filem: ['Cik Farah Nadia', 'Penyelaras Filem Pawagam'], pita: ['En. Azman Yusof', 'Penyelaras Stesen TV & Pita'], iklan: ['Pn. Liyana Hassan', 'Penyelaras Iklan & Publisiti'] };
const CHAINS = [{ k: 'cahaya', n: 'Pawagam Cahaya', total: 40 }, { k: 'layar', n: 'Layar Emas Cinemas', total: 32 }, { k: 'bintang', n: 'Bintang Sinema', total: 18 }];
const CITIES = ['Kuala Lumpur', 'Petaling Jaya', 'Shah Alam', 'Johor Bahru', 'George Town', 'Ipoh', 'Kota Kinabalu', 'Kuching', 'Melaka', 'Seremban', 'Kuantan', 'Alor Setar', 'Kota Bharu'];
function cinemaName(ch, i) { const c = CHAINS.find(x => x.k === ch); return `${c.n} · ${CITIES[i % CITIES.length]} ${Math.floor(i / CITIES.length) + 1}`; }
function mpLogo(h = 22) { const u = img('micropay'); return u ? `<img class="mp-logo" src="${u}" alt="Micropay" style="height:${h}px">` : '<b>Micropay</b>'; }
function mpBy(cls = '') { return `<span class="mpby ${cls}">Dibangunkan oleh ${mpLogo(20)}</span>`; }
function aiEta(f) {
  const mt = mtypeOf(f); if (mt === 'iklan') return 'kurang 1 minit'; if (mt === 'poster' || mt === 'publisiti') return 'kira-kira 20 saat';
  const m = Math.max(5, Math.round((f.min || 90) * 0.85)); return m >= 60 ? `≈ ${Math.floor(m / 60)} j ${m % 60} min` : `≈ ${m} min`;
}
function feeDesc(f) { const m = MT[mtypeOf(f)]; if (m.unit === 'minit') return `${f.min} min × RM${m.rate.toFixed(2)}`; if (m.unit === 'jam') return `${Math.ceil(f.min / 60)} jam × ${rm(m.rate)}`; return `${rm(m.first)} setiap tajuk`; }
function distEv(e) { return e.who !== 'Otak AI KDN' && !/Ditugaskan|panel|Panel|emakan kedua|Pengerusi|Laporan|pendapat|Sesi|agensi/.test(e.t); }
function panelOf(f) { const k = f.assignee || OFFICER; if (k === OFFICER) return [k, AHLI[0], AHLI[1]]; const h = hashStr(f.id); return [k, AHLI[h % 5], AHLI[(h + 2) % 5]]; }
function retrainN() {
  const n = o => ((o.ai && o.ai.flags) || []).filter(x => x.v === 'tolak').length;
  return 214 + S.films.reduce((s, f) => s + n(f), 0) + (S.ads || []).reduce((s, a) => s + n(a), 0);
}
function isPanelFlag(x) { return x.tag === 'lgbt' || x.cat === 'agama' || x.cat === 'sensitif'; }
function panelFlagChip(x) { return isPanelFlag(x) ? `<div style="margin-top:6px"><span class="chip st-Semakan">${I.user}Perlu pertimbangan panel${x.tag === 'lgbt' ? ' · LGBT' : ''}</span></div>` : ''; }
function projRating(f, cuts) {
  const mult = { Tinggi: 1, Sederhana: .78, Rendah: .5 }; const sc = {};
  CATS.forEach(c => { const base = f.ai.scores[c.k] || 0; const rem = f.ai.flags.filter(x => x.cat === c.k && !cuts.includes(x.id));
    sc[c.k] = rem.length ? Math.max(...rem.map(x => Math.round(base * mult[x.sev]))) : Math.min(10, Math.round(base * .25)); });
  return ratingFromScores(sc);
}
function projHTML(f, d) {
  if (d.kind !== 'potong' || f.resubmitted || !d.cuts.length) return '';
  const before = f.ai.rating, after = projRating(f, d.cuts);
  return `<div class="proj"><div class="lbl">Klasifikasi dijangka selepas potongan</div><div class="proj-r">${badge(before, 40, true)}<span class="proj-a">${I.arrow}</span>${badge(after, 40, true)}<span class="proj-t">${after === before ? 'Tiada perubahan: potongan ini tidak menurunkan klasifikasi.' : `Dengan ${d.cuts.length} potongan, skor tertinggi yang tinggal jatuh dalam julat <b>${after}</b>.`}</span></div>
    ${after !== d.rating ? `<button class="btn btn-sm" data-act="pick" data-r="${after}">Guna ${after} sebagai klasifikasi selepas potongan</button>` : ''}</div>`;
}
function clipbarHTML(f) {
  const c = ui.clip && ui.clip.film === f.id ? f.ai.flags.find(x => x.id === ui.clip.fid) : null;
  if (!c) return `<span class="cb-hint">${I.play}Klik mana-mana penanda (lorong atau jadual) untuk terus memainkan klip adegan itu.</span>`;
  return `<span class="cb-on"><span class="cb-dot"></span>Memainkan klip penanda dari <b class="mono">${tc(c.s)}</b> hingga <b class="mono">${tc(c.e)}</b> · ${CAT[c.cat].n} · ${c.sev}</span><button class="btn btn-sm" data-act="seekflag" data-fid="${c.id}">Ulang klip</button>`;
}
function vCell(f, x) {
  const asks = (S.asks || []).filter(a => a.film === f.id && a.fid === x.id);
  const ask = asks.length ? `<div class="askrow">${asks.map(a => `<span class="chip ${a.reply ? (a.agree === false ? 'st-Ditolak' : 'st-Diluluskan') : 'st-Menunggu'}">${I.msg}${esc(a.to.replace(/^(En|Pn|Dr|Cik)\.\s*/, ''))}: ${a.reply ? (a.agree === false ? 'tidak setuju' : 'setuju') : 'menunggu'}</span>${a.reply ? `<small>«${esc(a.reply)}»</small>` : ''}`).join('')}</div>` : '';
  const v = x.v ? `<button class="chip ${x.v === 'sah' ? 'st-Diluluskan' : 'st-Ditolak'}" style="border:0;cursor:pointer" data-act="vflag" data-fid="${x.id}" data-v="" title="Klik untuk batal">${x.v === 'sah' ? I.check + 'Disahkan' : I.x + 'Tidak disahkan'}</button>${x.v === 'tolak' && x.why ? `<small class="vwhy">Sebab: ${esc(x.why)}</small>` : ''}`
    : `<span class="vbtns"><button class="btn btn-sm" data-act="vflag" data-fid="${x.id}" data-v="sah">${I.check}Sahkan</button><button class="btn btn-sm" data-act="vflag" data-fid="${x.id}" data-v="tolak">${I.x}Tidak sahkan</button></span>`;
  return `<div class="vcell">${v}<button class="btn btn-sm btn-ghost" data-act="askopen" data-fid="${x.id}" title="Kongsi klip ini dengan ahli panel">${I.msg}Minta pendapat</button>${ask}</div>`;
}
const WHY = ['Konteks naratif tidak memerlukan penanda', 'Kategori salah', 'Objek atau bunyi tersalah kesan', 'Tahap keterukan terlalu tinggi', 'Lain-lain'];
function whyModal(id, fid, ad) {
  openModal('Tidak sahkan penanda · nyatakan sebab', `<div style="display:flex;flex-direction:column;gap:14px;max-width:560px"><p class="muted" style="margin:0">Sebab anda direkod bersama penanda ini dan menjadi data latihan semula model (selepas disemak pentadbir model).</p>
    <div class="field"><label for="why1">Sebab utama</label><select class="inp" id="why1">${WHY.map(w => `<option>${w}</option>`).join('')}</select></div>
    <div class="field"><label for="why2">Catatan (pilihan)</label><textarea class="inp" id="why2" placeholder="Contoh: Pisau ialah alat dapur; tiada unsur keganasan"></textarea></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-pri" data-act="whyok" data-id="${id}" data-fid="${fid}" data-ad="${ad ? 1 : ''}">Simpan sebagai tidak sah</button><button class="btn" data-act="close">Batal</button></div></div>`);
}
const PNOTES = ['Setuju dengan penanda keganasan; adegan tembakan agak panjang.', 'Bahasa kesat berulang; deskriptor perlu dinyatakan.', 'Konteks naratif jelas; tiada potongan tambahan.', 'Cadang potong syot dekat tikaman sahaja.', 'Kesan keseluruhan lebih kuat daripada skor AI.'];
function memberViews(f, kr) {
  const pn = panelOf(f); const h = hashStr(f.id); const ai = f.ai.rating; const i = RATINGS.indexOf(ai);
  const d = ui.dec[f.id]; kr = kr || (d ? d.rating : ai);
  return pn.map((n, k) => { const r = k === 0 ? kr : k === 1 ? ai : (h % 2 ? RATINGS[Math.min(4, i + 1)] : ai);
    return { n, role: k === 0 ? 'Ketua Panel' : 'Ahli panel', r, note: k === 0 ? (d && d.note ? d.note : 'Menulis laporan tapisan.') : PNOTES[(h + k) % PNOTES.length], agree: r === kr }; });
}
function panelCard(f) {
  if (!f.ai.done) return '';
  const mt = mtypeOf(f); const pn = panelOf(f);
  if (mt !== 'filem') return `<div class="card"><div class="card-h"><h2>${I.user}Panel · ${MT[mt].n}</h2><span class="chip">Ketua sahaja</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:10px;font-size:13.5px">
    <p style="margin:0">Bagi ${MT[mt].n.toLowerCase()}, Ketua Panel menonton dan menilai seorang diri. Nama dua ahli panel dimasukkan secara automatik dalam laporan tapisan.</p>
    <div class="pmem">${pn.map((n, k) => `<span class="asg"><span class="av2">${initials(n)}</span><span>${esc(n)}<small>${k ? 'dimasukkan automatik' : 'Ketua · menonton'}</small></span></span>`).join('')}</div></div></div>`;
  const mv = memberViews(f); const ag = mv.filter(m => m.agree).length; const kr = mv[0].r;
  return `<div class="card"><div class="card-h"><h2>${I.user}Konsensus panel</h2><span class="chip ${ag >= 2 ? 'st-Diluluskan' : 'st-Menunggu'}">${ag}/3 setuju ${kr}</span></div>
    <div class="card-b" style="display:flex;flex-direction:column;gap:10px">
      <div class="muted" style="font-size:12.5px">Tontonan bersama · ${fmtDate(addDays(f.submitted, 2))} · Panggung LPF 2, Ibu Pejabat LPF</div>
      ${mv.map(m => `<div class="pm-row"><span class="av2">${initials(m.n)}</span><span class="pm-m"><b>${esc(m.n)}</b><small>${m.role} · ${esc(m.note)}</small></span>${badge(m.r, 26, true)}<span class="chip ${m.agree ? 'st-Diluluskan' : 'st-Ditolak'}">${m.agree ? 'Setuju' : 'Berbeza'}</span></div>`).join('')}
      <p style="margin:0;font-size:12.5px" class="muted">${ag >= 2 ? `Konsensus majoriti untuk <b>${kr}</b>. Pandangan berbeza direkod dalam laporan kepada Pengerusi.` : 'Tiada konsensus: bincang semula atau minta pendapat tambahan.'}</p>
    </div></div>`;
}
function secondBanner(f) {
  const s = f.second; if (!s) return '';
  if (f.status === 'Semakan Kedua') return `<div class="banner v">${I.shield}<span><b>Semakan kedua bersama ${esc(s.agency)}</b> · ${s.stage === 'cadang' ? 'menunggu kelulusan Pengerusi' : `diluluskan Pengerusi ${fmtDate(s.chairAt)}; agensi dijemput dan SLA dijeda`}. ${esc(s.reason)}</span></div>`;
  if (s.view) return `<div class="banner i">${I.shield}<span><b>Pandangan ${esc(s.agency)} (semakan kedua):</b> «${esc(s.view)}» Dikembalikan kepada panel pada ${fmtDate(s.viewAt)}.</span></div>`;
  return '';
}
function waitCard(f) {
  const p = f.pending; const s = f.second;
  const body = f.status === 'Semakan Kedua' ? `<p style="margin:0">${s && s.stage === 'cadang' ? `Cadangan semakan kedua bersama <b>${esc(s.agency)}</b> menunggu kelulusan Pengerusi.` : `Menunggu pandangan <b>${esc(s ? s.agency : 'agensi')}</b>. SLA dijeda. Kes kembali kepada panel selepas pandangan direkod.`}</p>`
    : f.status === 'Kelulusan Pengerusi' ? `<p style="margin:0">Laporan tapisan (${p.kind === 'tolak' ? 'tidak lulus' : `klasifikasi <b>${p.rating}</b>`}) dihantar kepada Pengerusi pada ${fmtDate(p.at)}, ${fmtTime(p.at)}.</p>`
    : `<p style="margin:0">Diluluskan Pengerusi. Menunggu bayaran baki daripada pemohon sebelum keputusan dan Perakuan A dikeluarkan.</p>`;
  return `<div class="card"><div class="card-h"><h2>Status laporan</h2>${stChip(f.status)}</div><div class="card-b" style="display:flex;flex-direction:column;gap:12px">${body}${['Kelulusan Pengerusi', 'Semakan Kedua'].includes(f.status) ? `<button class="btn" data-act="asrole" data-r="pengerusi">${I.cert}Buka peti Pengerusi (demo)</button>` : ''}</div></div>`;
}
function accModal(id) {
  const f = film(id); const pn = panelOf(f); const s = f.submitted; const mt = mtypeOf(f);
  const rows = [[addDays(s, 0.02), 'Sistem', 'Proksi semakan bertera air dijana', 'Amazon S3 · KMS'], [addDays(s, 1.1), pn[0], 'Tonton 00:00:00–00:47:12', 'Stesen LPF-ST-07'], [addDays(s, 1.15), pn[1], 'Tonton bersama (sesi panel)', 'Panggung LPF 2'], [addDays(s, 1.15), pn[2], 'Tonton bersama (sesi panel)', 'Panggung LPF 2']];
  (S.asks || []).filter(q => q.film === f.id).forEach(q => rows.push([q.at, q.to, `Klip dikongsi ${tc(q.s)}–${tc(q.e)} (tamat 72 jam)`, 'Pautan klip bertera air']));
  rows.sort((a, b) => new Date(b[0]) - new Date(a[0]));
  openModal(`Akses selamat &amp; jejak audit · ${esc(f.title)}`, `<div style="display:flex;flex-direction:column;gap:14px">
    <div class="kmini"><span><b style="font-size:14px">${f.delivery === 'link' ? 'Pautan tontonan' : mt === 'filem' ? 'DCP fizikal' : 'Fail MXF'}</b><small>${mt === 'filem' && f.delivery !== 'link' ? `diterima PPF ${fmtDate(addDays(s, 0.2))} · KDM sah hingga ${fmtDate(addDays(s, 21))}` : 'disimpan dalam Amazon S3 (Malaysia)'}</small></span>
      <span><b style="font-size:14px">${DONE_ST.includes(f.status) ? 'Dibatalkan' : 'Aktif'}</b><small>${DONE_ST.includes(f.status) ? 'automatik selepas keputusan' : `tamat ${fmtDate(addDays(s, 21))} atau selepas keputusan`}</small></span>
      <span><b style="font-size:14px">Tera air aktif</b><small>nama penonton, masa & ID sesi</small></span><span><b style="font-size:14px">${rows.length}</b><small>akses direkod</small></span></div>
    <div class="tbl-box"><table class="tbl"><thead><tr><th>Masa</th><th>Pengguna</th><th>Tindakan</th><th>Peranti / saluran</th></tr></thead><tbody>${rows.map(r => `<tr><td class="tnum" style="white-space:nowrap">${fmtDate(r[0])} · ${fmtTime(r[0])}</td><td>${r[1] === 'Sistem' ? 'Sistem' : asg(r[1])}</td><td>${esc(r[2])}</td><td class="muted">${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-act="revoke" data-id="${f.id}">${I.lock}Batalkan semua akses sekarang</button><button class="btn btn-ghost" data-act="close">Tutup</button></div></div>`);
}

// ---------- media: iklan, poster & publisiti ----------
const AD_CHECK = {
  superlatif: { n: 'Dakwaan superlatif', c: '#e07a10', rule: 'Dakwaan "No.1 / terbaik / paling" perlu bukti sokongan bebas (contoh garis panduan)' },
  halal: { n: 'Logo halal tanpa sijil', c: '#0E8F57', rule: 'Logo halal hanya dibenarkan jika sijil halal yang sah dilampirkan (contoh)' },
  susunan: { n: 'Susunan logo', c: '#1D4ED8', rule: 'Saiz dan kedudukan logo pensijilan ikut garis panduan (contoh)' },
  jakim: { n: 'Perkara berkaitan JAKIM', c: '#5B3FC0', rule: 'Unsur atau dakwaan keagamaan memerlukan kelulusan JAKIM (contoh)' },
  imej: { n: 'Imej untuk tontonan umum', c: '#c8102e', rule: 'Bahan publisiti dilihat semua peringkat umur (contoh)' },
  label: { n: 'Label klasifikasi', c: '#a77c00', rule: 'Poster filem mesti memaparkan klasifikasi LPF dengan jelas (contoh)' },
};
const DOCS = { halal: 'Sijil halal (JAKIM / MAIN)', makmal: 'Laporan makmal kandungan produk', jakim: 'Kelulusan JAKIM (unsur keagamaan)', perakuan: 'Perakuan A filem berkaitan' };
function adFl(arr) { return arr.map((x, i) => ({ id: 'a' + i, type: x[0], sev: x[1], at: x[2], px: x[3], py: x[4], d: x[5], conf: x[6] || 0.8, v: null, why: '' })); }
function seedAds() {
  const A_ = (id, o) => { const a = Object.assign({ id, assignee: OFFICER, user: false }, o); a.submitted = daysAgo(o.d || 0, o.h || 10); delete a.d; delete a.h; return a; };
  return [
    A_('ADV-2026-0311', { title: 'VitaKuat Tenaga+ · iklan TV 30 saat', mtype: 'iklan', sub: 'Iklan pita TV', dur: 30, dist: 'Agensi Kreatif Seri Sdn Bhd', status: 'Menunggu Semakan', d: 1, h: 15,
      frame: { k: 'drink', head: 'VitaKuat Tenaga+', claim: 'Minuman tenaga No.1 di Malaysia!', sub: 'Dengan ekstrak kurma pilihan', halal: true },
      docs: { halal: 'tiada', makmal: 'ada', jakim: 'perlu' },
      ai: { done: true, progress: 100, flags: adFl([
        ['superlatif', 'Sederhana', 12, 46, 34, 'Teks dan suara latar: "Minuman tenaga No.1 di Malaysia!" tanpa rujukan kajian atau data jualan', 0.94],
        ['halal', 'Tinggi', 24, 86, 70, 'Logo halal dipaparkan di penjuru kanan; sijil halal tidak dilampirkan dalam permohonan', 0.91],
        ['susunan', 'Rendah', 24, 72, 80, 'Logo halal lebih kecil dan diletakkan di bawah logo jenama', 0.77],
        ['jakim', 'Sederhana', 18, 30, 64, 'Suara latar: "minuman sunnah yang diberkati" mengaitkan produk dengan amalan agama', 0.83],
      ]) } }),
    A_('ADV-2026-0309', { title: 'Nasi Kukus Pak Mat · iklan pawagam 20 saat', mtype: 'iklan', sub: 'Iklan filem pawagam', dur: 20, dist: 'Restoran Pak Mat Enterprise', status: 'Pra-saringan AI', d: 0, h: 9,
      frame: { k: 'food', head: 'Nasi Kukus Pak Mat', claim: 'Paling sedap di dunia!', sub: 'Kini di 12 cawangan', halal: true },
      docs: { halal: 'ada', makmal: 'tidak perlu', jakim: 'tidak perlu' },
      ai: { done: false, progress: 0, plan: [['superlatif', 'Rendah', 8, 46, 36, 'Teks: "Paling sedap di dunia!" (dakwaan subjektif, panel menilai sama ada dibenarkan)', 0.72], ['susunan', 'Rendah', 16, 78, 78, 'Logo halal bertindih dengan alamat laman web', 0.66]] } }),
    A_('PUB-2026-0144', { title: 'Poster «Senja di Pelabuhan» · A1', mtype: 'poster', sub: 'Poster & cetakan', dist: DIST, status: 'Menunggu Semakan', d: 1, h: 11, film: 'LPF-2026-0148',
      frame: { k: 'poster', head: 'Senja di Pelabuhan', claim: 'Di pawagam Disember ini', sub: 'Studio Cahaya Timur', halal: false },
      docs: { perakuan: 'menunggu' },
      ai: { done: true, progress: 100, flags: adFl([
        ['imej', 'Sederhana', null, 50, 48, 'Pisau berdarah dalam genggaman watak utama, saiz besar di tengah poster', 0.86],
        ['label', 'Rendah', null, 86, 90, 'Ruang label klasifikasi kosong; klasifikasi filem belum diputuskan', 0.8],
      ]) } }),
    A_('PUB-2026-0140', { title: 'Standee & bunting «Kampung Pisang Emas»', mtype: 'publisiti', sub: 'Bahan publisiti', dist: 'Animasi Nusantara Sdn Bhd', status: 'Kelulusan Pengerusi', d: 2, h: 10, film: 'LPF-2026-0149',
      frame: { k: 'family', head: 'Kampung Pisang Emas', claim: 'Pengembaraan seisi keluarga', sub: 'Animasi Nusantara', halal: false },
      docs: { perakuan: 'ada' },
      ai: { done: true, progress: 100, flags: adFl([['label', 'Rendah', null, 82, 88, 'Label klasifikasi U kecil di penjuru bawah', 0.7]]) },
      pending: { kind: 'lulus', by: OFFICER, at: daysAgo(0, 10), note: 'Tiada isu. Label U disyorkan dibesarkan.', panel: [OFFICER, AHLI[0], AHLI[1]], changes: [] } }),
    A_('ADV-2026-0298', { title: 'Krim Seri Ayu · iklan TV 15 saat', mtype: 'iklan', sub: 'Iklan pita TV', dur: 15, dist: 'Agensi Kreatif Seri Sdn Bhd', status: 'Diluluskan', d: 6, h: 10, cert: 'LPF/I/2026/00412',
      frame: { k: 'beauty', head: 'Seri Ayu', claim: 'Kulit lebih cerah dalam 7 hari*', sub: '*Keputusan individu berbeza', halal: true },
      docs: { halal: 'ada', makmal: 'ada' },
      ai: { done: true, progress: 100, flags: adFl([['superlatif', 'Rendah', 6, 46, 36, 'Dakwaan "cerah dalam 7 hari" disertakan penafian', 0.74]]) },
      decision: { kind: 'lulus', by: 'Cik Tan Mei Ling', at: daysAgo(4, 15), panel: ['Cik Tan Mei Ling', AHLI[2], AHLI[3]], chairBy: CHAIR, chairAt: daysAgo(3, 11) } }),
  ];
}
function seedAsks() {
  return [
    { id: 'Q1', film: 'LPF-2026-0148', fid: 'f6', s: toSec('01:28:40'), e: toSec('01:31:00'), cat: 'ganas', to: AHLI[0], from: OFFICER, msg: 'Mohon pandangan: adegan tembak-menembak ini wajar dipotong atau dikekalkan untuk klasifikasi 16?', at: daysAgo(0, 9), reply: null },
    { id: 'Q2', film: 'LPF-2026-0148', fid: 'f4', s: toSec('01:02:30'), e: toSec('01:04:15'), cat: 'ganas', to: AHLI[1], from: OFFICER, msg: 'Syot dekat tikaman: perlu dipotong untuk 16?', at: daysAgo(1, 16), reply: 'Setuju potong syot dekat sahaja (kira-kira 8 saat); konteks adegan boleh kekal.', agree: true, replyAt: daysAgo(1, 18) },
  ];
}
function seedPB() {
  const out = []; for (let i = 0; i < 20; i++) out.push({ code: `PB-2026-${String(4100 + i).padStart(5, '0')}`, film: 'LPF-2026-0141', chain: 'cahaya', idx: i, at: daysAgo(3, 12) });
  for (let i = 0; i < 8; i++) out.push({ code: `PB-2026-${String(4120 + i).padStart(5, '0')}`, film: 'LPF-2026-0127', chain: 'layar', idx: i * 3, at: daysAgo(7, 12) });
  return out;
}
// post-process seeded films for the v4 flow
function seedPost(films) {
  const f = id => films.find(x => x.id === id);
  films.forEach(x => { x.express = false; (x.ai && x.ai.flags || []).forEach(z => { if (/LGBT/.test(z.d)) z.tag = 'lgbt'; }); if (x.ai && x.ai.plan) x.ai.plan.flags.forEach(z => { if (/LGBT/.test(z.d)) z.tag = 'lgbt'; }); });
  const ab = f('LPF-2026-0147');
  if (ab) { ab.status = 'Kelulusan Pengerusi'; ab.pending = { kind: 'lulus', rating: ab.ai.rating, by: OFFICER, at: daysAgo(0, 11), advice: adviceFrom(ab.ai.scores), note: 'Konsensus 3/3. Tema matang tetapi sesuai untuk penonton remaja.', reason: '', agreed: true, cuts: [], panel: [OFFICER, AHLI[0], AHLI[1]] }; }
  const hb = f('LPF-2026-0150');
  if (hb) { hb.pending = { kind: 'lulus', rating: hb.ai.rating, by: OFFICER, at: daysAgo(2, 15), advice: adviceFrom(hb.ai.scores), note: '', reason: '', agreed: true, cuts: [], panel: [OFFICER, AHLI[0], AHLI[1]], chairBy: CHAIR, chairAt: daysAgo(1, 10) }; }
  const dp = f('LPF-2026-0146');
  if (dp) { dp.assignee = OFFICER; dp.second = { stage: 'cadang', agency: 'JAKIM', by: OFFICER, at: daysAgo(1, 15), reason: dp.panel.reason }; }
  films.filter(x => x.decision && x.status === 'Diluluskan').forEach(x => { x.decision.chairBy = x.decision.chairBy || CHAIR; x.decision.chairAt = x.decision.chairAt || addDays(x.decision.at, 0.6); });
}

const ADF = [['', 'Semua'], ['iklan', 'Iklan'], ['poster', 'Poster & cetakan'], ['publisiti', 'Bahan publisiti']];
const ADPAL = { drink: ['#2B2272', '#C026D3'], food: ['#7A2E0B', '#F0A322'], poster: ['#1a0d10', '#8a1c1c'], family: ['#0E6B3A', '#9BE15D'], beauty: ['#7A0B4F', '#F59CC5'] };
function adById(id) { return (S.ads || []).find(a => a.id === id); }
function adSlaChip(a) {
  if (['Diluluskan', 'Ditolak'].includes(a.status)) return '';
  if (a.status === 'Kelulusan Pengerusi') return `<span class="chip st-Kelulusan">${I.cert}Di Pengerusi</span>`;
  const due = new Date(addDays(a.submitted, MT[a.mtype].sla)); due.setHours(0, 0, 0, 0); const t = new Date(); t.setHours(0, 0, 0, 0); const d = Math.round((due - t) / 864e5);
  return `<span class="chip ${d < 0 ? 'sla-bad' : d <= 1 ? 'sla-warn' : 'sla-ok'}">${I.clock}${d < 0 ? `Lewat ${-d} hari` : d === 0 ? 'Akhir hari ini' : d === 1 ? 'Esok' : `${d} hari lagi`} · SLA ${MT[a.mtype].sla} hari</span>`;
}
function adStChip(a) { if (a.status === 'Pra-saringan AI') return `<span class="chip st-Pra-saringan">${a.ai.running ? `<span class="spin"></span>AI <span data-progtxt="${a.id}">${Math.round(a.ai.progress || 0)}</span>%` : 'Menunggu AI'}</span>`; return stChip(a.status); }
function adThumb(a) { const p = ADPAL[a.frame.k] || ADPAL.drink; return `<span class="adthumb ${a.mtype !== 'iklan' ? 'tall' : ''}" style="--a1:${p[0]};--a2:${p[1]}"><b>${esc(a.frame.head)}</b></span>`; }
function adFrame(a, sel) {
  const fr = a.frame; const p = ADPAL[fr.k] || ADPAL.drink; const fl = a.ai.done ? a.ai.flags : [];
  const t = ui.adClip && ui.adClip.ad === a.id ? ui.adClip.t : null;
  return `<div class="adf ${a.mtype !== 'iklan' ? 'poster' : ''}" style="--a1:${p[0]};--a2:${p[1]}">
    <div class="adf-art"><span class="adf-shape"></span><span class="adf-shape s2"></span>${fr.k === 'poster' ? '<span class="adf-blade"></span>' : ''}</div>
    <div class="adf-tx"><small>${esc(a.dist)}</small><b>${esc(fr.head)}</b><span class="adf-claim">${esc(fr.claim)}</span><span>${esc(fr.sub)}</span></div>
    ${fr.halal ? `<span class="adf-brand">${esc((fr.head || '').split(' ')[0])}</span><span class="adf-halal" title="Logo halal rekaan untuk demo">HALAL<small>contoh</small></span>` : ''}
    ${a.mtype === 'poster' ? '<span class="adf-rate">KLASIFIKASI<b>?</b></span>' : a.mtype === 'publisiti' ? '<span class="adf-rate sm">U</span>' : ''}
    ${fl.map((x, i) => `<button class="adf-pin ${sel === x.id ? 'on' : ''} ${x.v === 'tolak' ? 'off' : ''}" style="left:${x.px}%;top:${x.py}%;--pc:${AD_CHECK[x.type].c}" data-act="adpin" data-fid="${x.id}" aria-label="Penanda ${i + 1}: ${AD_CHECK[x.type].n}">${i + 1}</button>`).join('')}
    <span class="adf-wm">SALINAN SEMAKAN · ${esc(OFFICER)}</span>
    ${a.mtype === 'iklan' ? `<span class="adf-tc mono">${t !== null ? '▶ main dari ' + tc(t).slice(3) : '00:00'} / ${tc(a.dur).slice(3)}</span>` : ''}
  </div>
  ${a.mtype === 'iklan' ? `<div class="adtl"><span class="adtl-bar">${t !== null ? `<i class="adtl-ph" style="left:${(t / a.dur * 100).toFixed(1)}%"></i>` : ''}${fl.map((x, i) => `<button style="left:${(x.at / a.dur * 100).toFixed(1)}%;background:${AD_CHECK[x.type].c}" data-act="adpin" data-fid="${x.id}" title="${tc(x.at).slice(3)} · ${AD_CHECK[x.type].n}">${i + 1}</button>`).join('')}</span><span class="adtl-t"><span>00:00</span><span>${tc(a.dur).slice(3)}</span></span></div>` : ''}`;
}
function viewIklan() {
  const ord = { 'Pra-saringan AI': 1, 'Menunggu Semakan': 0, 'Kelulusan Pengerusi': 2, 'Diluluskan': 3, 'Ditolak': 4 };
  const list = S.ads.filter(a => !ui.adFilt || a.mtype === ui.adFilt).sort((a, b) => (ord[a.status] - ord[b.status]) || (new Date(b.submitted) - new Date(a.submitted)));
  if (!ui.adSel || !adById(ui.adSel) || !list.includes(adById(ui.adSel))) ui.adSel = (list[0] || {}).id;
  const a = adById(ui.adSel);
  const side = `<div class="card adlist"><div class="card-h" style="padding-bottom:6px"><div class="fchips">${ADF.map(([k, t]) => `<button class="fchip ${(ui.adFilt || '') === k ? 'on' : ''}" data-act="adfilt" data-v="${k}">${t}<span>${S.ads.filter(x => !k || x.mtype === k).length}</span></button>`).join('')}</div></div>
    <div class="card-b clist">${list.map(x => `<button class="adrow ${x.id === ui.adSel ? 'on' : ''}" data-act="adsel" data-id="${x.id}">${adThumb(x)}<span class="adr-m"><b>${esc(x.title)}</b><small>${x.id} · ${esc(x.sub)}</small><span class="adr-c">${adStChip(x)}${adSlaChip(x)}</span></span></button>`).join('') || '<div class="empty">Tiada bahan.</div>'}</div></div>`;
  return `<div class="adgrid">${side}<div class="col">${a ? adDetail(a) : '<div class="card empty">Tiada bahan dipilih.</div>'}</div></div>`;
}
function adDetail(a) {
  const head = `<div class="card"><div class="card-b" style="display:flex;flex-direction:column;gap:10px"><div class="fhead"><div style="min-width:0"><span class="eyebrow">${a.id} · ${MT[a.mtype].n} · ${esc(a.sub)}${a.dur ? ` · ${a.dur} saat` : ''}</span><h1>${esc(a.title)}</h1><div class="meta2">${esc(a.dist)} · diterima ${fmtDate(a.submitted)}, ${fmtTime(a.submitted)}${a.film && film(a.film) ? ` · filem berkaitan «${esc(film(a.film).title)}»` : ''}</div></div><div style="display:flex;flex-wrap:wrap;gap:6px">${adStChip(a)}${adSlaChip(a)}</div></div></div></div>`;
  if (!a.ai.done) {
    const p = Math.round(a.ai.progress || 0);
    return head + `<div class="card"><div class="card-h"><h2>${I.brain}Semakan AI · ${MT[a.mtype].n}</h2><span class="chip st-Pra-saringan">Anggaran: ${aiEta(a)}</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:14px"><div class="adf-wrap">${adFrame(a)}</div>
      ${a.ai.running ? `<div class="prog"><i data-prog="${a.id}" style="width:${p}%"></i></div><div style="font-weight:700"><span data-progtxt="${a.id}">${p}</span>% · membaca teks, logo, suara latar dan dokumen sokongan</div>`
      : `<p style="margin:0;color:var(--ink2);max-width:66ch">Bahan diterima. AI akan menyemak dakwaan superlatif, logo halal, susunan logo, perkara berkaitan JAKIM dan dokumen sokongan. Anggaran masa: <b>${aiEta(a)}</b>.</p><div><button class="btn btn-pri" data-act="adrun" data-id="${a.id}">${I.brain}Mulakan semakan AI</button></div>`}
    </div></div>`;
  }
  const fl = a.ai.flags; const sel = ui.adPin; const nOk = fl.filter(x => x.v === 'sah').length;
  const tbl = `<div class="card"><div class="card-h"><h2>${I.ai}Penanda AI (${fl.length})</h2><span style="display:flex;gap:6px;flex-wrap:wrap"><span class="chip st-Diluluskan">${nOk} disahkan</span><span class="chip st-Pra-saringan">${I.brain}${retrainN()} untuk latihan semula</span></span></div>
    <div class="tbl-box" style="margin-top:8px"><table class="tbl ftbl"><thead><tr><th>#</th><th>Semakan</th><th>Bukti dikesan</th><th>Garis panduan</th><th>Sahkan / sebab</th></tr></thead><tbody>
    ${fl.map((x, i) => `<tr class="${sel === x.id ? 'flag-on' : ''}"><td><button class="btn btn-sm mono" data-act="adpin" data-fid="${x.id}">${i + 1}${x.at != null ? ' · ' + tc(x.at).slice(3) : ''}</button></td>
      <td><span style="display:flex;flex-direction:column;gap:5px;align-items:flex-start"><span style="display:inline-flex;align-items:center;gap:7px;font-weight:700;white-space:nowrap"><i style="width:8px;height:8px;border-radius:2px;background:${AD_CHECK[x.type].c}"></i>${AD_CHECK[x.type].n}</span><span style="white-space:nowrap">${sevChip(x.sev)} <span class="tnum muted" style="font-size:12px">AI ${Math.round(x.conf * 100)}%</span></span></span></td>
      <td style="min-width:190px;color:var(--ink2)">${esc(x.d)}</td><td style="font-size:12.5px;min-width:150px" class="muted">${AD_CHECK[x.type].rule}</td>
      <td>${x.v ? `<button class="chip ${x.v === 'sah' ? 'st-Diluluskan' : 'st-Ditolak'}" style="border:0;cursor:pointer" data-act="advflag" data-fid="${x.id}" data-v="" title="Klik untuk batal">${x.v === 'sah' ? I.check + 'Disahkan' : I.x + 'Tidak disahkan'}</button>${x.why ? `<small class="vwhy">Sebab: ${esc(x.why)}</small>` : ''}`
        : (a.status === 'Menunggu Semakan' ? `<span class="vbtns"><button class="btn btn-sm" data-act="advflag" data-fid="${x.id}" data-v="sah">${I.check}Sahkan</button><button class="btn btn-sm" data-act="advflag" data-fid="${x.id}" data-v="tolak">${I.x}Tidak sahkan</button></span>` : '<span class="muted">—</span>')}</td></tr>`).join('') || '<tr><td colspan="5"><div class="empty">Tiada isu dikesan AI.</div></td></tr>'}
    </tbody></table></div></div>`;
  const dl = st => st === 'ada' ? 'Dilampirkan · disemak AI (tarikh sah dan nama syarikat sepadan)' : st === 'tiada' ? 'Tidak dilampirkan' : st === 'perlu' ? 'Diperlukan kerana AI mengesan unsur keagamaan' : st === 'diminta' ? 'Diminta daripada pemohon · SLA dijeda' : st === 'menunggu' ? 'Menunggu keputusan filem berkaitan' : 'Tidak berkaitan';
  const docs = `<div class="card"><div class="card-h"><h2>${I.doc}Dokumen sokongan</h2></div><div class="card-b" style="display:flex;flex-direction:column;gap:10px">${Object.entries(a.docs).map(([k, st]) => `<div class="mini-row"><span class="ki">${I.doc}</span><span style="flex:1;min-width:0"><b>${DOCS[k]}</b><small>${dl(st)}</small></span>${st === 'ada' ? `<span class="chip st-Diluluskan">${I.check}Ada</span>` : (st === 'tiada' || st === 'perlu') && a.status === 'Menunggu Semakan' ? `<button class="btn btn-sm" data-act="adreq" data-id="${a.id}" data-k="${k}">Minta</button>` : `<span class="chip">${st === 'diminta' ? 'Diminta' : st === 'menunggu' ? 'Menunggu' : st === 'tiada' ? 'Tiada' : st === 'perlu' ? 'Perlu' : 'T/B'}</span>`}</div>`).join('')}</div></div>`;
  return head + `<div class="adcols"><div class="col"><div class="card"><div class="card-h"><h2>${I.screen}${a.mtype === 'iklan' ? 'Pemain iklan' : 'Pratonton bahan'}</h2><span class="muted" style="font-size:12px">Klik nombor untuk ${a.mtype === 'iklan' ? 'main dari saat itu' : 'menyorot kawasan'}</span></div><div class="card-b"><div class="adf-wrap">${adFrame(a, sel)}</div></div></div>${tbl}</div><div class="col">${docs}${adClearCard(a)}${adDecCard(a)}</div></div>`;
}
const ADK = [['lulus', 'Lulus'], ['pinda', 'Lulus dengan pindaan'], ['tolak', 'Tidak lulus'], ['jakim', 'Rujuk JAKIM']];
const ADKN = Object.fromEntries(ADK);
function panelOfAd(a) { return [a.assignee || OFFICER, AHLI[0], AHLI[1]]; }
function adDecCard(a) {
  if (a.status !== 'Menunggu Semakan') {
    const p = a.pending || a.decision;
    return `<div class="card"><div class="card-h"><h2>Laporan tapisan</h2>${stChip(a.status)}</div><div class="card-b" style="display:flex;flex-direction:column;gap:10px;font-size:13.5px">${p ? `<div class="sum"><span class="muted">Keputusan</span><b>${ADKN[p.kind]}</b><span class="muted">Ketua Panel</span><b>${esc(p.by)}</b><span class="muted">Ahli (automatik)</span><b>${esc((p.panel || panelOfAd(a)).slice(1).join(', '))}</b>${a.cert ? `<span class="muted">No. kelulusan</span><b class="mono">${a.cert}</b>` : ''}${p.chairBy ? `<span class="muted">Diluluskan</span><b>${esc(p.chairBy)}</b>` : ''}</div>` : '<p class="muted" style="margin:0">Menunggu semakan AI.</p>'}${a.status === 'Kelulusan Pengerusi' ? `<button class="btn" data-act="asrole" data-r="pengerusi">${I.cert}Buka peti Pengerusi (demo)</button>` : ''}</div></div>`;
  }
  ui.adDec = ui.adDec || {}; const d = ui.adDec[a.id] || (ui.adDec[a.id] = { kind: a.ai.flags.some(x => x.sev === 'Tinggi') ? 'pinda' : 'lulus', note: '' });
  const conf = a.ai.flags.filter(x => x.v === 'sah'); const pn = panelOfAd(a);
  return `<div class="card"><div class="card-h"><h2>Keputusan Ketua Panel</h2><span class="chip">Ketua sahaja</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:14px">
    <div class="dkinds" role="tablist">${ADK.map(([k, t]) => `<button role="tab" class="${d.kind === k ? 'on' : ''}" data-act="adkind" data-v="${k}">${t}</button>`).join('')}</div>
    ${d.kind === 'pinda' ? `<div><div class="lbl" style="margin-bottom:8px">Pindaan diwajibkan (daripada penanda disahkan)</div>${conf.length ? `<ol class="cuts">${conf.map((x, i) => `<li><span class="cn">${i + 1}</span><span><b>${AD_CHECK[x.type].n}</b> · ${esc(x.d)}</span></li>`).join('')}</ol>` : `<div class="banner w">${I.shield}<span>Sahkan penanda yang memerlukan pindaan dalam jadual.</span></div>`}</div>` : ''}
    ${d.kind === 'jakim' ? `<div class="banner v">${I.shield}<span>Bahan dirujuk kepada JAKIM (semakan kedua) selepas kelulusan Pengerusi. SLA dijeda.</span></div>` : ''}
    <div class="field"><label for="adnote">Catatan laporan</label><textarea class="inp" id="adnote" data-adnote="${a.id}" style="min-height:60px" placeholder="Contoh: Lulus selepas dakwaan No.1 dibuang dan sijil halal dilampirkan">${esc(d.note)}</textarea></div>
    <div class="lrep"><div class="lbl">Panel dalam laporan</div>${pn.map((n, k) => `<span class="asg"><span class="av2">${initials(n)}</span><span>${esc(n)}<small>${k ? 'Ahli · dimasukkan automatik' : 'Ketua Panel · menyemak'}</small></span></span>`).join('')}</div>
    ${ui.adErr ? `<div class="err" role="alert">${ui.adErr}</div>` : ''}
    <button class="btn ${d.kind === 'tolak' ? 'btn-bad' : 'btn-pri'} btn-lg" data-act="addecide" data-id="${a.id}" style="width:100%">${d.kind === 'jakim' ? 'Hantar cadangan rujukan JAKIM kepada Pengerusi' : 'Hantar laporan kepada Pengerusi'}</button>
  </div></div>`;
}
const adJobs = {};
function startAdAI(id) {
  const a = adById(id); if (!a || a.ai.done || adJobs[id]) return;
  a.ai.running = true; a.status = 'Pra-saringan AI'; save();
  adJobs[id] = setInterval(() => {
    a.ai.progress = Math.min(100, (a.ai.progress || 0) + 6 + Math.random() * 6); const p = Math.round(a.ai.progress);
    document.querySelectorAll(`[data-prog="${id}"]`).forEach(e => e.style.width = p + '%'); document.querySelectorAll(`[data-progtxt="${id}"]`).forEach(e => e.textContent = p);
    if (a.ai.progress >= 100) {
      clearInterval(adJobs[id]); delete adJobs[id];
      a.ai = { done: true, running: false, progress: 100, flags: adFl(a.ai.plan || []) }; a.status = 'Menunggu Semakan';
      addLog('Sistem', `Semakan AI selesai bagi «${a.title}»: ${a.ai.flags.length} penanda`); save();
      if (S.role !== 'pengedar') toast(`Semakan AI selesai: «${esc(a.title)}», ${a.ai.flags.length} penanda.`);
      safeRender();
    }
  }, 150);
}

// ---------- Ahli panel ----------
function viewAhli() {
  const mine = (S.asks || []).filter(q => q.to === AHLI_ME); const open = mine.filter(q => !q.reply);
  const sess = S.films.filter(f => isActive(f) && mtypeOf(f) === 'filem' && f.ai && f.ai.done && panelOf(f).includes(AHLI_ME)).slice(0, 5);
  return `<div class="banner i" style="margin-bottom:16px">${I.lock}<span><b>Akses jemputan sahaja.</b> Anda hanya melihat klip yang dikongsi oleh Ketua Panel dan jadual sesi anda. Fail penuh, penanda AI lain, butiran pemohon dan bayaran tidak dipaparkan. Setiap klip bertera air nama anda dan tamat selepas 72 jam.</span></div>
  <div class="kpis"><div class="card kpi ${open.length ? 'kwarn' : ''}"><div class="top"><small>Klip menunggu pandangan</small><span class="ki">${I.msg}</span></div><b class="tnum">${open.length}</b><span class="dl">Dikongsi oleh Ketua Panel</span></div>
    <div class="card kpi"><div class="top"><small>Pandangan dihantar</small><span class="ki">${I.check}</span></div><b class="tnum">${mine.length - open.length + 6}</b><span class="dl">30 hari terakhir</span></div>
    <div class="card kpi"><div class="top"><small>Sesi tontonan bersama</small><span class="ki">${I.clock}</span></div><b class="tnum">${sess.length}</b><span class="dl">Minggu ini</span></div></div>
  <div class="dgrid" style="margin-top:16px"><div class="card span-7"><div class="card-h"><h2>${I.msg}Klip dikongsi untuk pandangan</h2></div><div class="card-b clist">${mine.map(askCard).join('') || '<div class="empty">Tiada klip dikongsi.</div>'}</div></div>
    <div class="card span-5"><div class="card-h"><h2>${I.clock}Sesi panel saya</h2></div><div class="card-b"><ul class="sched">${sess.map(f => { const dd = new Date(addDays(f.submitted, 2)); return `<li><span class="dt"><b>${dd.getDate()}</b><small>${MONTHS[dd.getMonth()]}</small></span><span><b>${esc(f.title)}</b><small>Panggung LPF 2 · Ketua: ${esc(panelOf(f)[0])} · ${f.min} min</small></span></li>`; }).join('') || '<li class="muted">Tiada sesi.</li>'}</ul></div></div></div>`;
}
function askCard(q) {
  const f = film(q.film); if (!f) return ''; const m = media(f);
  const key = (m.byFlag && m.byFlag[q.fid]) || (m.byCat && m.byCat[q.cat]) || (m.stills || [])[0]; const u = img(key);
  return `<div class="askcard"><div class="ask-clip">${u ? `<img src="${u}" alt="">` : `<div class="pfb" style="${posterFb(f.title)}"></div>`}<span class="ask-play">${I.play}</span><span class="ask-tc mono">${tc(q.s)}–${tc(q.e)}</span><span class="ask-wm">${esc(AHLI_ME.toUpperCase())} · ${f.id}</span></div>
    <div class="ask-m"><div class="ct"><b>${esc(f.title)}</b><span class="chip"><i style="width:8px;height:8px;border-radius:2px;background:${CAT[q.cat].c}"></i>${CAT[q.cat].n}</span></div><small class="muted">Daripada ${esc(q.from)} · ${fmtDate(q.at)}, ${fmtTime(q.at)} · akses tamat ${fmtDate(addDays(q.at, 3))}</small>
      <p class="ask-q">«${esc(q.msg)}»</p>
      ${q.reply ? `<div class="banner ${q.agree === false ? 'w' : 'i'}">${q.agree === false ? I.x : I.check}<span><b>Pandangan anda:</b> ${q.agree === false ? 'Tidak setuju' : 'Setuju'} · «${esc(q.reply)}»</span></div>`
        : `<div class="field"><label for="rp-${q.id}" class="sr">Pandangan</label><textarea class="inp" id="rp-${q.id}" style="min-height:56px">Setuju dengan penanda AI. Adegan boleh dikekalkan untuk 16 dengan deskriptor keganasan.</textarea></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-sm btn-pri" data-act="askreply" data-id="${q.id}" data-v="1">${I.check}Setuju &amp; hantar</button><button class="btn btn-sm" data-act="askreply" data-id="${q.id}" data-v="0">${I.x}Tidak setuju &amp; hantar</button></div>`}${ahliThread(q)}</div></div>`;
}

// ---------- Pengerusi ----------
function chairItems() { return [...S.films.filter(f => f.status === 'Kelulusan Pengerusi').map(o => ({ k: 'f', o })), ...S.ads.filter(a => a.status === 'Kelulusan Pengerusi').map(o => ({ k: 'a', o }))]; }
function viewPengerusi() {
  const items = chairItems(); const sec = S.films.filter(f => f.status === 'Semakan Kedua');
  const recent = [...S.films.filter(f => f.decision && f.decision.chairAt), ...S.ads.filter(a => a.decision && a.decision.chairAt)].sort((a, b) => new Date(b.decision.chairAt) - new Date(a.decision.chairAt)).slice(0, 7);
  const fRow = f => { const p = f.pending; const pn = p.panel || panelOf(f); const isF = mtypeOf(f) === 'filem'; const mv = isF && p.rating ? memberViews(f, p.rating) : null;
    return `<div class="chrow">${poster(f, 'pthumb')}<div class="cm"><div class="ct"><b>${esc(f.title)}</b><span class="chip">${MT[mtypeOf(f)].n}</span>${f.appeal ? '<span class="chip st-Rayuan">Rayuan</span>' : ''}</div><div class="cs">${f.id} · ${esc(f.dist)} · ${f.min} min · laporan ${fmtDate(p.at)}, ${fmtTime(p.at)}</div>
      <div class="cs">Panel: <b style="color:var(--ink)">${pn.map(esc).join(', ')}</b> · ${mv ? `konsensus ${mv.filter(m => m.agree).length}/3` : isF ? 'konsensus panel' : 'Ketua sahaja (ahli dimasukkan automatik)'}</div>
      <div class="cc">${p.kind === 'tolak' ? `<span class="chip st-Ditolak">Tidak lulus · Kod ${p.code}</span>` : `${p.kind === 'potong' ? `<span class="chip st-Pindaan">${p.cuts.length} potongan</span>` : ''}<span class="chip">${p.advice && p.advice.length ? 'Deskriptor: ' + p.advice.join(', ') : 'Tiada deskriptor'}</span><span class="chip ${p.agreed ? 'st-Diluluskan' : 'st-Rujuk'}">${p.agreed ? 'Selari dengan AI' : `Dipinda daripada AI ${f.ai.rating}`}</span>`}</div>${p.note ? `<p class="chnote">«${esc(p.note)}»</p>` : ''}</div>
      <div class="cr">${p.kind === 'tolak' ? '<span class="rej-b">TIDAK<br>LULUS</span>' : badge(p.rating, 44, true)}<div class="chbtn"><button class="btn btn-sm btn-pri" data-act="chairok" data-k="f" data-id="${f.id}">${I.check}Luluskan</button><button class="btn btn-sm" data-act="chairback" data-k="f" data-id="${f.id}">Kembalikan</button><button class="btn btn-sm btn-ghost" data-act="rec" data-id="${f.id}">Butiran</button></div></div></div>`; };
  const aRow = a => { const p = a.pending;
    return `<div class="chrow">${adThumb(a)}<div class="cm"><div class="ct"><b>${esc(a.title)}</b><span class="chip">${MT[a.mtype].n}</span></div><div class="cs">${a.id} · ${esc(a.dist)} · laporan ${fmtDate(p.at)}, ${fmtTime(p.at)}</div><div class="cs">Panel: <b style="color:var(--ink)">${(p.panel || panelOfAd(a)).map(esc).join(', ')}</b> · Ketua sahaja</div>
      <div class="cc"><span class="chip ${p.kind === 'tolak' ? 'st-Ditolak' : p.kind === 'jakim' ? 'st-Semakan' : 'st-Diluluskan'}">${ADKN[p.kind]}</span>${(p.changes || []).length ? `<span class="chip st-Pindaan">${p.changes.length} pindaan</span>` : ''}</div>${p.note ? `<p class="chnote">«${esc(p.note)}»</p>` : ''}</div>
      <div class="cr"><div class="chbtn"><button class="btn btn-sm btn-pri" data-act="chairok" data-k="a" data-id="${a.id}">${I.check}Luluskan</button><button class="btn btn-sm" data-act="chairback" data-k="a" data-id="${a.id}">Kembalikan</button><button class="btn btn-sm btn-ghost" data-act="adopen" data-id="${a.id}">Butiran</button></div></div></div>`; };
  const sRow = f => { const s = f.second || { stage: 'cadang', agency: 'JAKIM', reason: (f.panel && f.panel.reason) || '', by: f.assignee || OFFICER, at: f.submitted };
    return `<div class="chrow">${poster(f, 'pthumb')}<div class="cm"><div class="ct"><b>${esc(f.title)}</b>${s.stage === 'cadang' ? '<span class="chip st-Menunggu">Menunggu kelulusan</span>' : `<span class="chip sla-p">${I.clock}SLA dijeda sejak ${fmtDate(s.chairAt)}</span>`}</div><div class="cs">${f.id} · dicadangkan oleh ${esc(s.by)} · ${fmtDate(s.at)} · agensi: <b style="color:var(--ink)">${esc(s.agency)}</b></div><p class="chnote">«${esc(s.reason)}»</p>
      ${s.stage === 'cadang' ? `<div class="chform"><label class="sr" for="ag-${f.id}">Agensi</label><select class="inp sel-sm" id="ag-${f.id}">${PANELS.map(p => `<option ${p === s.agency ? 'selected' : ''}>${p}</option>`).join('')}</select><button class="btn btn-sm btn-pri" data-act="secok" data-id="${f.id}">${I.check}Luluskan &amp; jemput agensi</button><button class="btn btn-sm" data-act="secno" data-id="${f.id}">Tolak cadangan</button></div>`
      : `<div class="chform col"><label for="vw-${f.id}" class="lbl">Pandangan ${esc(s.agency)} (direkod oleh urus setia)</label><textarea class="inp" id="vw-${f.id}" style="min-height:64px">${esc(s.agency)} berpandangan adegan ritual perlu dipotong; selebihnya boleh dikekalkan dengan deskriptor "unsur kepercayaan".</textarea><div><button class="btn btn-sm btn-pri" data-act="secview" data-id="${f.id}">Rekod pandangan &amp; kembalikan kepada panel</button></div></div>`}</div></div>`; };
  return `<div class="kpis">
    <div class="card kpi ${items.length ? 'kwarn' : ''}"><div class="top"><small>Laporan menunggu kelulusan</small><span class="ki">${I.cert}</span></div><b class="tnum">${items.length}</b><span class="dl">Filem, pita, iklan &amp; publisiti</span></div>
    <div class="card kpi"><div class="top"><small>Semakan kedua</small><span class="ki">${I.shield}</span></div><b class="tnum">${sec.length}</b><span class="dl">${sec.filter(f => f.second && f.second.stage === 'cadang').length} cadangan baharu · ${sec.filter(f => f.second && f.second.stage === 'agensi').length} menunggu agensi</span></div>
    <div class="card kpi"><div class="top"><small>Purata masa kelulusan</small><span class="ki">${I.clock}</span></div><b class="tnum">0.8 hari</b><span class="dl">Daripada laporan hingga kelulusan</span></div>
    <div class="card kpi"><div class="top"><small>Diluluskan bulan ini</small><span class="ki">${I.check}</span></div><b class="tnum">${312 + recent.length}</b><span class="dl">Semua jenis media</span></div></div>
  <div class="dgrid" style="margin-top:16px">
    <div class="card span-12"><div class="card-h"><h2>${I.cert}Laporan tapisan menunggu kelulusan</h2><span class="chip">${items.length}</span></div><div class="card-b clist">${items.map(x => x.k === 'f' ? fRow(x.o) : aRow(x.o)).join('') || '<div class="empty">Tiada laporan menunggu.</div>'}</div></div>
    ${chairEscCard()}
    <div class="card span-7"><div class="card-h"><h2>${I.shield}Semakan kedua · agensi luar</h2><span class="chip">${sec.length}</span></div><div class="card-b clist">${sec.map(sRow).join('') || '<div class="empty">Tiada cadangan semakan kedua.</div>'}</div></div>
    <div class="card span-5"><div class="card-h"><h2>Diluluskan baru-baru ini</h2></div><div class="card-b"><ul class="log">${recent.map(o => `<li><span class="lic" style="background:var(--okBg);color:var(--ok)">${I.check}</span><time>${fmtDate(o.decision.chairAt).replace(/ \d{4}$/, '')} · ${fmtTime(o.decision.chairAt)}</time><span><b>${esc(o.title)}</b> · ${o.decision.kind === 'tolak' ? 'tidak lulus' : o.decision.rating ? o.decision.rating : ADKN[o.decision.kind] || 'lulus'}</span></li>`).join('') || '<li class="muted">Tiada</li>'}</ul></div></div>
  </div>`;
}
function finalizeFilm(f, now) {
  const p = f.pending; f.decision = Object.assign({}, p, { bakiAt: now }); delete f.pending; f.status = 'Diluluskan';
  f.cert = `LPF/K/${new Date().getFullYear()}/${String(S.seq.cert++).padStart(5, '0')}`;
  if (f.appeal) f.appeal.status = 'Rayuan diterima';
  addLog('Sistem', `Keputusan ${p.rating} dikeluarkan dan Perakuan A ${f.cert} dijana bagi «${f.title}»`);
}

// ---------- Penyelaras ----------
const AVAIL = { 'Pn. Aisyah Rahman': ['Isn–Jum', 30], 'En. Faizal Osman': ['Isn–Kha', 24], 'Cik Tan Mei Ling': ['Isn–Jum', 30], 'En. Rajesh Kumar': ['Sel–Jum · cuti Isnin', 24], 'Pn. Noraini Yusof': ['Isn–Rab', 18] };
const BACKLOG = {
  filem: [['Bas Terakhir ke Kuantan', 104, 'Drama', 'Pn. Aisyah Rahman'], ['Bilik Gelap', 98, 'Seram', 'En. Faizal Osman'], ['Wira Jalanan', 121, 'Aksi', 'Cik Tan Mei Ling'], ['Pesta Lampu', 95, 'Komedi', 'En. Rajesh Kumar'], ['Sang Perantau', 132, 'Drama', 'Pn. Noraini Yusof'], ['Tiga Musim', 110, 'Drama', 'En. Faizal Osman'], ['Ombak Utara', 117, 'Aksi', 'Cik Tan Mei Ling']],
  pita: [['Dapur Mak Long (Ep. 1–13)', 312, 'Komedi', 'En. Rajesh Kumar'], ['Jejak Warisan (dokumentari)', 180, 'Dokumentari', 'Pn. Noraini Yusof'], ['Liga Futsal Remaja', 240, 'Drama', 'Cik Tan Mei Ling']],
  iklan: [['Iklan Raya Telco X · 60 saat', 6, 'Iklan', 'En. Faizal Osman'], ['Poster «Wira Jalanan»', 4, 'Poster', 'Cik Tan Mei Ling'], ['Bunting promosi pawagam', 4, 'Publisiti', 'Pn. Noraini Yusof']],
};
function wOf(f) { const g = { Seram: 1.4, Aksi: 1.3, Dokumentari: 1.2, Drama: 1.1 }[f.genre] || 1; const r = f.ai && f.ai.done ? f.ai.rating : (f.ai && f.ai.plan ? f.ai.plan.rating : '13'); return +(g * (['16', '18'].includes(r) ? 1.25 : 1) * (f.lang && f.lang !== 'Bahasa Melayu' ? 1.1 : 1)).toFixed(2); }
function wkItems(mt) {
  const real = mt === 'iklan' ? S.ads.filter(a => ['Pra-saringan AI', 'Menunggu Semakan'].includes(a.status)).map(a => ({ id: a.id, t: a.title, min: a.mtype === 'iklan' ? 6 : 4, w: 1.2, real: true, ad: true, asg: a.user ? null : a.assignee, g: MT[a.mtype].n, exp: '—', sla: MT[a.mtype].sla }))
    : S.films.filter(f => mtypeOf(f) === mt && ['Diserahkan', 'Pra-saringan AI', 'Menunggu Semakan'].includes(f.status)).map(f => ({ id: f.id, t: f.title, min: f.min, w: wOf(f), real: true, asg: f.assignee, g: f.genre, exp: f.ai.done ? f.ai.rating : (f.ai.plan ? f.ai.plan.rating : '?'), sla: daysLeft(f), f }));
  const fake = (BACKLOG[mt] || []).map(([t, min, g, o], i) => ({ id: 'BK' + mt + i, t, min, w: ({ Seram: 1.4, Aksi: 1.3, Dokumentari: 1.2, Drama: 1.1 }[g] || 1), real: false, asg: o, g, exp: '—' }));
  return [...real, ...fake];
}
function suggest(mt) {
  const items = wkItems(mt); const load = Object.fromEntries(OFFICERS.map(o => [o, 0])); const plan = {};
  items.filter(i => i.asg).forEach(i => { load[i.asg] += i.min * i.w / 60; plan[i.id] = i.asg; });
  items.filter(i => !i.asg).sort((a, b) => b.min * b.w - a.min * a.w).forEach(i => { const o = (ui.pyOv && ui.pyOv[i.id]) || OFFICERS.slice().sort((a, b) => load[a] / AVAIL[a][1] - load[b] / AVAIL[b][1])[0]; plan[i.id] = o; load[o] += i.min * i.w / 60; });
  return { items, load, plan };
}
function pyTabs() { const mt = ui.pyMt || 'filem'; return `<div class="seg-l" role="tablist">${[['filem', 'Filem pawagam'], ['pita', 'Stesen TV & pita'], ['iklan', 'Iklan & publisiti']].map(([k, t]) => `<button role="tab" class="${mt === k ? 'on' : ''}" data-act="pymt" data-v="${k}">${t}</button>`).join('')}</div>`; }
function viewPenyelaras() {
  const mt = ui.pyMt || 'filem'; const { items, load, plan } = suggest(mt);
  const tot = items.reduce((s, i) => s + i.min * i.w / 60, 0); const cap = OFFICERS.reduce((s, o) => s + AVAIL[o][1], 0);
  const un = items.filter(i => i.real && !i.asg); const risk = items.filter(i => i.real && typeof i.sla === 'number' && i.sla <= 1).length;
  const rows = OFFICERS.map(o => { const its = items.filter(i => plan[i.id] === o); const h = load[o]; const c = AVAIL[o][1]; const p = Math.round(h / c * 100);
    return `<tr><td>${asg(o)}</td><td class="muted" style="font-size:12.5px;white-space:nowrap">${AVAIL[o][0]}</td><td><div class="pyits">${its.map(i => `<span class="pyit ${i.real ? (i.asg ? 'real' : 'new') : ''}" title="${esc(i.t)} · ${i.min} min × ${i.w}">${esc(i.t)}<small>${(i.min * i.w / 60).toFixed(1)} j</small></span>`).join('') || '<span class="muted">—</span>'}</div></td><td class="tnum" style="white-space:nowrap"><b>${h.toFixed(1)}</b> / ${c} j</td><td style="min-width:110px"><div class="bar" style="height:8px"><i style="width:${Math.min(100, p)}%;background:${p > 90 ? '#E08A2C' : '#6D28D9'}"></i></div><small class="muted">${p}%</small></td></tr>`; }).join('');
  const days = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat'];
  const sched = mt !== 'filem' ? '' : items.slice(0, 10).map((i, k) => { const ket = plan[i.id]; const pn = i.f ? panelOf(Object.assign({}, i.f, { assignee: ket })) : [ket, AHLI[(k + 1) % 5], AHLI[(k + 3) % 5]];
    return `<tr><td style="white-space:nowrap"><b>${days[k % 5]}</b><span class="sub">${k < 5 ? '09:30' : '14:30'} · Panggung LPF ${1 + (k % 2)}</span></td><td><b>${esc(i.t)}</b><span class="sub">${i.min} min · ${esc(i.g)}${i.real ? '' : ' · contoh'}</span></td><td style="font-size:12.5px">${pn.map(esc).join(', ')}</td></tr>`; }).join('');
  const recv = items.filter(i => i.real).map(i => { const f = i.f; return `<div class="mini-row"><span class="ki">${I.upload}</span><span style="flex:1;min-width:0"><b>${esc(i.t)}</b><small>${i.ad ? 'Pautan / fail dalam talian · bayaran penuh diterima · disemak AI' : f && f.delivery === 'link' ? 'Pautan tontonan selamat · tamat ' + fmtDate(addDays(f.submitted, 21)) : mt === 'filem' ? `DCP fizikal diterima ${fmtDate(addDays(f.submitted, 0.2))} · KDM disahkan · penukaran PPF selesai` : 'Fail MXF dihantar stesen TV · terus ke Penyelaras TV'}</small></span><span class="chip st-Diluluskan">${I.check}Diterima</span></div>`; }).join('');
  return `${flowStrip(mt === 'iklan' ? 'iklan' : mt, 'Penyelaras')}<div class="kpis">
    <div class="card kpi"><div class="top"><small>Bahan minggu ini</small><span class="ki">${I.layers}</span></div><b class="tnum">${items.length}</b><span class="dl">${MT[mt].n}${mt === 'iklan' ? ', poster & publisiti' : ''}</span></div>
    <div class="card kpi"><div class="top"><small>Jam tontonan (berpemberat)</small><span class="ki">${I.clock}</span></div><b class="tnum">${tot.toFixed(1)} j</b><span class="dl">Kapasiti panel ${cap} j</span></div>
    <div class="card kpi ${un.length ? 'kwarn' : ''}"><div class="top"><small>Menunggu agihan</small><span class="ki">${I.user}</span></div><b class="tnum">${un.length}</b><span class="dl">Cadangan AI sedia</span></div>
    <div class="card kpi ${risk ? 'kbad' : ''}"><div class="top"><small>Risiko SLA</small><span class="ki">${I.bolt}</span></div><b class="tnum">${risk}</b><span class="dl">SLA ${MT[mt].sla} hari (contoh)</span></div></div>
  <div class="dgrid" style="margin-top:16px">
    <div class="card span-12"><div class="card-h"><h2>${I.brain}Cadangan agihan AI · minggu ini</h2><button class="btn btn-sm btn-pri" data-act="pyapprove" ${un.length ? '' : 'disabled'}>${I.check}Luluskan cadangan (${un.length} bahan baharu)</button></div>
      <div class="card-b" style="padding-top:0"><p class="muted" style="margin:0;font-size:12.5px;max-width:110ch">Beban = minit × pemberat kesukaran (genre, jangkaan klasifikasi, bahasa). AI mengagih bahan baharu kepada Ketua Panel yang paling rendah bebannya berbanding ketersediaan, dan mendahulukan SLA terdekat. Penyelaras boleh melaras sebelum meluluskan. <span class="pyit new" style="display:inline-flex">baharu</span> <span class="pyit real" style="display:inline-flex">sedia ada</span> <span class="pyit" style="display:inline-flex">contoh</span></p></div>
      <div class="tbl-box"><table class="tbl"><thead><tr><th>Ketua Panel</th><th>Ketersediaan</th><th>Bahan minggu ini</th><th>Jam</th><th>Beban</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="card-b"><div class="lbl" style="margin-bottom:10px">Bahan baharu menunggu agihan</div><div style="display:flex;flex-direction:column;gap:10px">${un.map(i => `<div class="mini-row"><span style="flex:1;min-width:0"><b>${esc(i.t)}</b><small>${i.id} · ${i.ad ? esc(i.g) : `${i.min} min · ${esc(i.g)} · jangkaan ${i.exp}`} · pemberat ${i.w}</small></span><span class="chip st-Pra-saringan">${I.brain}AI: ${esc(plan[i.id])}</span><label class="sr" for="py-${i.id}">Laras</label><select class="inp sel-sm" id="py-${i.id}" data-pysel="${i.id}">${OFFICERS.map(o => `<option ${plan[i.id] === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>`).join('') || '<span class="muted">Semua bahan minggu ini telah diagihkan.</span>'}</div></div></div>
    <div class="card span-7"><div class="card-h"><h2>${I.clock}${mt === 'filem' ? 'Jadual menonton tapis · Panggung LPF' : 'Cara bahan ini ditonton'}</h2>${mt !== 'filem' ? '<span class="chip">Ketua sahaja</span>' : '<span class="chip st-Pra-saringan">3 ahli wajib hadir</span>'}</div>${mt !== 'filem' ? `<div class="card-b muted">${mt === 'pita' ? 'Pita dan rancangan stesen TV ditonton oleh Ketua Panel seorang diri di stesen kerja. Nama dua ahli panel tetap dicatat dalam laporan tapisan (keperluan Akta).' : 'Iklan, poster dan bahan publisiti disemak oleh Ketua Panel seorang diri di stesen kerja. Nama dua ahli panel tetap dicatat dalam laporan tapisan; tiada tontonan bersama dijadualkan.'}</div>` : `<div class="tbl-box" style="margin-top:8px"><table class="tbl"><thead><tr><th>Sesi</th><th>Bahan</th><th>Panel (Ketua + 2 ahli)</th></tr></thead><tbody>${sched}</tbody></table></div>`}</div>
    <div class="card span-5"><div class="card-h"><h2>${I.upload}${mt === 'pita' ? 'Diterima terus daripada stesen TV' : mt === 'filem' ? 'Diterima &amp; ditukar urus setia PPF' : 'Permohonan dalam talian (dibayar)'}</h2></div><div class="card-b" style="display:flex;flex-direction:column;gap:10px">${recv || '<span class="muted">Tiada bahan baharu.</span>'}</div></div>
  </div>`;
}

// ---------- Perakuan B ----------
function pbFilms() { return myFilms().filter(f => f.status === 'Diluluskan' && mtypeOf(f) === 'filem'); }
function dPerakuanB() {
  const list = pbFilms(); if (!list.length) return '<div class="card empty">Tiada filem diluluskan untuk Perakuan B.</div>';
  const f = film(ui.pbFilm) && list.includes(film(ui.pbFilm)) ? film(ui.pbFilm) : list[0]; ui.pbFilm = f.id;
  const ch = ui.pbChain || 'cahaya'; const C = CHAINS.find(x => x.k === ch);
  const issued = S.pb.filter(p => p.film === f.id); const has = new Set(issued.filter(p => p.chain === ch).map(p => p.idx));
  ui.pbSel = ui.pbSel || {}; const selKey = f.id + ':' + ch; const sel = ui.pbSel[selKey] || [];
  const free = Array.from({ length: C.total }, (_, i) => i);
  return `<div class="dgrid" style="margin-top:0">
    <div class="card span-5"><div class="card-h"><h2>${I.cert}Perakuan A</h2></div><div class="card-b" style="display:flex;flex-direction:column;gap:12px">
      <div class="field"><label for="pbf">Filem diluluskan</label><select class="inp" id="pbf" data-pbfilm="1">${list.map(x => `<option value="${x.id}" ${x.id === f.id ? 'selected' : ''}>${esc(x.title)} · ${x.decision.rating}</option>`).join('')}</select></div>
      <div style="display:flex;gap:14px;align-items:center">${badge(f.decision.rating, 56)}<div><b>${esc(f.title)}</b><div class="muted mono" style="font-size:12.5px">${f.cert}</div><div style="font-size:12.5px">Perakuan A: klasifikasi rasmi untuk filem ini.</div></div></div>
      <button class="btn" data-act="cert" data-id="${f.id}">${I.doc}Lihat Perakuan A</button>
      <div class="banner i">${I.shield}<span><b>Perakuan B</b> ialah pelekat berkod QR unik bagi setiap pawagam yang dilesenkan menayangkan filem ini. Penonton dan LPF boleh mengimbasnya untuk mengesahkan klasifikasi dan lesen pawagam.</span></div></div></div>
    <div class="card span-7"><div class="card-h"><h2>Pilih pawagam · Perakuan B</h2><span class="chip">${sel.length} dipilih · ${has.size} sudah dikeluarkan</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:12px">
      <div class="fchips">${CHAINS.map(c => `<button class="fchip ${ch === c.k ? 'on' : ''}" data-act="pbchain" data-v="${c.k}">${c.n}<span>${c.total}</span></button>`).join('')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-sm" data-act="pbpick" data-n="20">Pilih 20 pertama</button><button class="btn btn-sm" data-act="pbpick" data-n="${C.total}">Pilih semua ${C.total}</button><button class="btn btn-sm btn-ghost" data-act="pbpick" data-n="0">Kosongkan</button></div>
      <div class="pbsel">${free.map(i => `<label class="pbc ${has.has(i) ? 'done' : ''}"><input type="checkbox" data-pbi="${i}" ${sel.includes(i) || has.has(i) ? 'checked' : ''} ${has.has(i) ? 'disabled' : ''}><span>${esc(cinemaName(ch, i).replace(C.n + ' · ', ''))}</span></label>`).join('')}</div>
      <div class="sum tnum" style="max-width:420px"><span>Pelekat Perakuan B (${sel.length} × RM10, contoh)</span><b>${rm(sel.length * 10)}</b></div>
      <div><button class="btn btn-pri" data-act="pbgen" ${sel.length ? '' : 'disabled'}>${I.cert}Jana ${sel.length} Perakuan B (QR unik)</button></div></div></div>
    <div class="card span-12"><div class="card-h"><h2>Perakuan B dikeluarkan · ${esc(f.title)}</h2><span style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip">${issued.length} pawagam</span><button class="btn btn-sm" data-act="dpdf">Muat turun pelekat (PDF)</button></span></div>
      <div class="card-b">${issued.length ? `<div class="pbgrid">${issued.map(p => `<div class="pbcard">${qr(p.code, 76)}<span><b>${esc(cinemaName(p.chain, p.idx))}</b><small class="mono">${p.code}</small><small>Sah hingga ${fmtDate(addDays(p.at, 180))}</small><button class="lnk" data-act="pubverify" data-c="${p.code}">Uji imbasan awam →</button></span></div>`).join('')}</div>` : '<div class="empty">Belum ada Perakuan B untuk filem ini. Pilih pawagam di atas.</div>'}</div></div>
  </div>`;
}

// ---------- management additions ----------
function sentimenCard() {
  const rows = [['Gelora Selat', '16', 1240, [62, 25, 13], 'Babak aksi dipuji · ramai setuju 16 sesuai'], ['Lari!', '18', 2310, [41, 22, 37], 'Lonjakan sebutan negatif tentang keganasan'], ['Cinta Hujung Minggu', 'P12', 860, [71, 21, 8], 'Sesuai untuk keluarga'], ['Operasi Gerhana', '18', 640, [48, 30, 22], 'Persoalan potongan adegan penyeksaan']];
  return `<div class="card span-6"><div class="card-h"><h2>Sentimen awam · X &amp; Threads</h2><span class="chip st-Rujuk">${I.lock}Dalaman sahaja</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:12px">
    ${rows.map(([t, r, n, [p, u, g], note]) => `<div class="sent"><div class="sent-h">${badge(r, 26, true)}<b>${t}</b><span class="muted tnum" style="margin-left:auto;font-size:12px">${num(n)} sebutan · 7 hari</span></div><div class="sbar3"><i style="flex:${p};background:#047857" title="Positif ${p}%"></i><i style="flex:${u};background:#B6B3CE" title="Neutral ${u}%"></i><i style="flex:${g};background:#C8102E" title="Negatif ${g}%"></i></div><small class="muted">${p}% positif · ${u}% neutral · ${g}% negatif · ${note}</small></div>`).join('')}
    <div class="banner w">${I.bolt}<span><b>Amaran:</b> «Lari!» +38% sebutan negatif tentang keganasan dalam 48 jam. Pertimbangkan semakan konsistensi panel.</span></div>
    <p class="muted" style="margin:0;font-size:11.5px">Data rekaan untuk demo. Pemantauan menggunakan kata kunci tajuk; tidak dipaparkan kepada awam atau pemohon.</p></div></div>`;
}
function mgmtNew() {
  const byFilm = {}; S.pb.forEach(p => { (byFilm[p.film] = byFilm[p.film] || []).push(p); });
  const rows = Object.entries(byFilm).map(([id, ps]) => { const f = film(id); const chains = [...new Set(ps.map(p => p.chain))].map(k => CHAINS.find(c => c.k === k).n); return `<tr><td><b>${esc(f ? f.title : id)}</b><span class="sub">${f ? f.cert : ''}</span></td><td>${chains.join(', ')}</td><td class="tnum">${ps.length}</td><td class="tnum">${num(ps.length * 37 + (hashStr(id) % 90))}</td><td>${id === 'LPF-2026-0141' ? '<span class="chip st-Ditolak">1 lokasi tidak tersenarai</span>' : '<span class="chip st-Diluluskan">Tiada</span>'}</td></tr>`; }).join('');
  const ads = S.ads; const aw = ads.filter(a => ['Pra-saringan AI', 'Menunggu Semakan'].includes(a.status)).length;
  return `<div class="card span-7"><div class="card-h"><h2>${I.cert}Pemantauan Perakuan B</h2><span class="muted" style="font-size:12px">Lesen tayangan setiap pawagam</span></div>
      <div class="tbl-box" style="margin-top:8px"><table class="tbl"><thead><tr><th>Filem</th><th>Rangkaian</th><th>Pawagam berlesen</th><th>Imbasan QR (7 hari)</th><th>Amaran</th></tr></thead><tbody>${rows || '<tr><td colspan="5" class="muted">Tiada</td></tr>'}</tbody></table></div>
      ${pwMgmtNote()}<div class="card-b"><div class="banner bad">${I.shield}<span><b>Tayangan tidak tersenarai:</b> QR «Gelora Selat» diimbas di Bintang Sinema · Ipoh 1, yang tiada dalam senarai Perakuan B. <button class="lnk" data-act="investigate">Buka siasatan</button></span></div></div></div>
    <div class="card span-5"><div class="card-h"><h2>Kawalan paparan awam</h2></div><div class="card-b" style="display:flex;flex-direction:column;gap:12px">
      <label class="ck" style="align-self:flex-start;padding:10px 12px"><input type="checkbox" data-togloc="1" ${S.cfg && S.cfg.showLoc ? 'checked' : ''}>Paparkan lokasi tayangan (pawagam berlesen) di laman awam</label>
      <p class="muted" style="margin:0;font-size:12.5px">Lalai: tidak dipaparkan. Apabila dihidupkan, butiran filem di laman awam menyenaraikan pawagam yang memegang Perakuan B.</p>
      <div class="kmini"><span><b class="tnum">${aw}</b><small>iklan & publisiti dalam semakan</small></span><span><b class="tnum">${ads.filter(a => a.status === 'Kelulusan Pengerusi').length + 3}</b><small>di Pengerusi</small></span><span><b class="tnum">&lt; 1 min</b><small>masa AI iklan</small></span><span><b class="tnum">${retrainN()}</b><small>maklum balas latihan</small></span></div></div></div>
    <div class="card span-12"><div class="card-h"><h2>${I.doc}Rujukan penapisan &amp; model AI</h2><span class="muted" style="font-size:12.5px">Asas keputusan panel dan versi yang digunakan model</span></div>
      <div class="tbl-box"><table class="tbl"><thead><tr><th>Dokumen</th><th>Versi aktif</th><th>Digunakan oleh</th><th>Status</th></tr></thead><tbody>
      ${REFDOCS.map(r => `<tr><td><b>${r[0]}</b><span class="sub">${r[1]}</span></td><td class="tnum">${r[2]}</td><td>${r[3]}</td><td><span class="chip ${r[4] === 'Aktif' ? 'st-Diluluskan' : 'st-Menunggu'}">${r[4]}</span></td></tr>`).join('')}</tbody></table></div>
      <div class="card-b"><div class="banner i">${I.brain}<span><b>Kategori tambahan boleh dikonfigurasi.</b> Selain 8 kategori saringan, LPF boleh menambah kategori seperti dialek atau bahasa daerah. Setiap versi garis panduan direkod supaya keputusan lama boleh dirujuk mengikut versi yang berkuat kuasa pada masa itu. Pendapat awam diterima: <b>${(S.pubops || []).length + 128}</b> (30 hari, dalaman).</span></div></div></div>`;
}
function pLoc(f) {
  if (!(S.cfg && S.cfg.showLoc)) return '';
  const ps = S.pb.filter(p => p.film === f.id); if (!ps.length) return '';
  return `<div class="ploc"><h3>Pawagam berlesen (Perakuan B)</h3><div>${ps.slice(0, 10).map(p => `<span>${esc(cinemaName(p.chain, p.idx))}</span>`).join('')}${ps.length > 10 ? `<span>+${ps.length - 10} lagi</span>` : ''}</div></div>`;
}
function descLine(f) { const d = f.decision; return [d.rating, ...(d.advice || []).map(a => a.toLowerCase())].join(' · '); }
function bakiBanner(f) { return `<div class="banner w">${I.money}<span><b>Keputusan LPF sudah sedia.</b> Bayar baki <b>${rm(balanceFee(f))}</b> (${feeDesc(f)}, tolak bayaran pertama ${rm(firstFee(f))}) untuk menerima keputusan klasifikasi dan Perakuan A.</span></div><div><button class="btn btn-pri" data-act="dbaki" data-id="${f.id}">${I.money}Bayar baki ${rm(balanceFee(f))}</button></div>`; }
function dSecure(f) {
  if (PRE_ST.includes(f.status)) return '';
  const mt = mtypeOf(f); const n = 3 + (hashStr(f.id) % 4);
  return `<div class="secbox"><div class="lbl" style="margin-bottom:8px">Penghantaran &amp; akses bahan</div><div class="sum" style="font-size:12.5px"><span class="muted">Bahan</span><b>${f.delivery === 'link' ? 'Pautan tontonan selamat' : mt === 'filem' ? `DCP fizikal diterima PPF ${fmtDate(addDays(f.submitted, 0.2))}` : 'Fail dalam peti simpanan selamat'}</b><span class="muted">Akses LPF</span><b>${DONE_ST.includes(f.status) ? 'Dibatalkan automatik selepas keputusan' : `Tamat ${fmtDate(addDays(f.submitted, 21))} atau selepas keputusan`}</b><span class="muted">Tera air</span><b>Aktif pada setiap tontonan</b><span class="muted">Log akses</span><b>${n} tontonan direkod (nama penyemak dirahsiakan)</b></div></div>`;
}
function dAdsTable() {
  const m = S.ads.filter(a => a.dist === DIST); if (!m.length) return '';
  const st = a => ['Pra-saringan AI', 'Menunggu Semakan', 'Kelulusan Pengerusi'].includes(a.status) ? '<span class="chip st-Pra-saringan"><span class="dot"></span>Dalam semakan</span>' : stChip(a.status);
  return `<div class="card" style="margin-top:16px"><div class="card-h"><h2>Iklan, poster &amp; bahan publisiti</h2><span class="chip">${m.length}</span></div><div class="tbl-box" style="margin-top:8px"><table class="tbl"><thead><tr><th>Bahan</th><th>Jenis</th><th>Diserahkan</th><th>Status</th><th>No. kelulusan</th></tr></thead><tbody>${m.map(a => `<tr><td><span class="fcell">${adThumb(a)}<span><b>${esc(a.title)}</b><span class="sub">${a.id}</span></span></span></td><td>${MT[a.mtype].n}</td><td class="tnum">${fmtDate(a.submitted)}</td><td>${st(a)}</td><td class="mono" style="font-size:12px">${a.cert || '—'}</td></tr>`).join('')}</tbody></table></div></div>`;
}

// ---------- route headers for new views ----------
function HEAD() {
  switch (ui.route) {
    case 'iklan': { const n = S.ads.filter(a => a.status === 'Menunggu Semakan').length; return { photo: img('hero-studio', 'cinema-projector'), kick: `AI Semakan Iklan &amp; Publisiti · ${OFFICER} · Ketua Panel`, title: 'Iklan, poster &amp; bahan publisiti', desc: 'AI menyemak dakwaan superlatif, logo halal, susunan logo, perkara berkaitan JAKIM dan dokumen sokongan dalam beberapa saat. Ketua Panel menilai seorang diri; nama dua ahli panel dimasukkan automatik dalam laporan.', stats: [[n, 'menunggu semakan'], ['&lt; 1 min', 'AI bagi iklan 30 saat']] }; }
    case 'ahli': return { photo: img('cinema-seats', 'cinema-projector'), kick: `Ruang Ahli Panel · ${AHLI_ME} · jemputan sahaja`, title: 'Klip untuk pandangan anda', desc: 'Ketua Panel berkongsi klip adegan terus dalam TAPIS (menggantikan WhatsApp). Setiap perkongsian bertera air, bertempoh dan direkod dalam jejak audit.', stats: [[(S.asks || []).filter(q => q.to === AHLI_ME && !q.reply).length, 'klip menunggu']] };
    case 'penyelaras': ROLES.penyelaras.user = PY_BY[ui.pyMt || 'filem'][0]; ROLES.penyelaras.sub = PY_BY[ui.pyMt || 'filem'][1]; return { photo: img('cinema-projector'), kick: `${PY_BY[ui.pyMt || 'filem'][1]} · ${PY_BY[ui.pyMt || 'filem'][0]}${(ui.pyMt || 'filem') === 'pita' ? ' · terima terus daripada stesen TV' : ' · urus setia PPF'}`, title: 'Agihan &amp; jadual tayangan panel', desc: 'AI mencadangkan agihan mingguan ikut jumlah jam tontonan, pemberat kesukaran, ketersediaan Ketua Panel dan SLA. Penyelaras melaras dan meluluskan.', actions: pyTabs() };
    case 'pawagam': { pwState(); const lic = pwLic(); return { photo: img('cinema-seats', 'hero-cinema'), kick: `Portal Pawagam · ${PW_NAME} · konsep untuk perbincangan`, title: 'Lesen tayangan cawangan ini', desc: 'Sahkan Perakuan B sebelum setiap tayangan dan lapor sesi yang ditayangkan. Tiada lagi pelekat fizikal yang hilang, lewat atau dipindah ke pawagam lain.', stats: [[lic.length, 'filem berlesen'], [S.pw.screens.filter(s => (new Date() - new Date(s.at)) / 864e5 <= 7).length, 'tayangan dilapor (7 hari)']] }; }
    case 'pengerusi': return { photo: img('data-centre', 'cinema-projector'), kick: `Pengerusi LPF · ${CHAIR}`, title: 'Kelulusan laporan tapisan', desc: 'Laporan Ketua Panel dan cadangan semakan kedua sampai di sini. Selepas kelulusan, pemohon membayar baki sebelum keputusan dan Perakuan A dikeluarkan.', stats: [[chairItems().length, 'laporan menunggu'], [S.films.filter(f => f.status === 'Semakan Kedua').length, 'semakan kedua']] };
  }
  return HEAD0();
}

// ---------- extra input/change handling ----------
function extInput(t) {
  if (t.dataset.adnote) { ui.adDec = ui.adDec || {}; if (ui.adDec[t.dataset.adnote]) ui.adDec[t.dataset.adnote].note = t.value; return true; }
  return false;
}
const WIZ_DEF = {
  filem: { title: 'Laut Bercerita', synopsis: 'Dua beradik nelayan terjebak dalam konflik dengan lanun moden di Selat Melaka.', type: 'Filem cereka', min: '108' },
  pita: { title: 'Kopitiam Lane Musim 2', synopsis: 'Tiga generasi pengusaha kopitiam di Ipoh berdepan rangkaian kafe moden.', type: 'Siri TV', min: '264', lang: 'Bahasa Inggeris', genre: 'Komedi' },
  iklan: { title: 'Kopi Juara · iklan TV 30 saat', synopsis: 'Kopi tenaga No.1 di Malaysia! Minuman sunnah yang diberkati untuk keluarga.', sec: '30', doc_halal: false, doc_makmal: true },
  poster: { title: 'Poster «Laut Bercerita» · A1', synopsis: 'Poster rasmi tayangan pawagam dengan imej utama dua beradik di atas bot.' },
  publisiti: { title: 'Bunting & standee «Laut Bercerita»', synopsis: 'Bahan publisiti untuk lobi pawagam.' },
};
function extChange(t) {
  if (t.dataset.w === 'mtype') { const w = ui.wiz; const prev = WIZ_DEF[w.mtype || 'filem']; const nx = WIZ_DEF[t.value];
    if (!prev || w.title === prev.title) Object.assign(w, nx); w.mtype = t.value; w.file = null; w.uploaded = 0; render(); return true; }
  if (t.dataset.actwho) { ui.actWho = t.value; render(); return true; }
  if (t.dataset.pysel) { ui.pyOv = ui.pyOv || {}; ui.pyOv[t.dataset.pysel] = t.value; render(); return true; }
  if (t.dataset.pbfilm) { ui.pbFilm = t.value; render(); return true; }
  if (t.dataset.pbi !== undefined) { const f = film(ui.pbFilm); const key = f.id + ':' + (ui.pbChain || 'cahaya'); const i = +t.dataset.pbi; ui.pbSel = ui.pbSel || {}; let s = ui.pbSel[key] || []; s = t.checked ? [...new Set([...s, i])] : s.filter(x => x !== i); ui.pbSel[key] = s.sort((a, b) => a - b); render(); return true; }
  if (t.dataset.togloc) { S.cfg = S.cfg || {}; S.cfg.showLoc = t.checked; addLog(ROLES.pengurusan.user, `${t.checked ? 'Menghidupkan' : 'Mematikan'} paparan lokasi tayangan di laman awam`); save(); toast(t.checked ? 'Lokasi tayangan kini dipaparkan di laman awam.' : 'Lokasi tayangan disembunyikan daripada laman awam.'); return true; }
  return false;
}

// ---------- new actions (merged into A) ----------
const NEWA = {
  rvsel: t => { const f = film(ui.sel); ui.rvS[f.id] = +t.dataset.i; ui.rvForm = null; ui.rvReply = null; render(); },
  rvfilt: t => { ui.rvF = t.dataset.v; render(); },
  rvnav: t => { const f = film(ui.sel); const L = rvList(f, 'semua'); const cur = rvCur(f); const k = L.findIndex(s => s.i === cur.i); const n = L[(k + +t.dataset.d + L.length) % L.length]; ui.rvS[f.id] = n.i; ui.rvForm = null; ui.rvReply = null; render(); },
  rvplay: t => { const f = film(ui.sel); const sc = scenesOf(f)[+t.dataset.i]; const x = sc.flags.slice().sort((a, b) => a.s - b.s)[0];
    if (x) A.seekflag({ dataset: { fid: x.id }, closest: () => null }); else { seek(sc.s); if (!ui.playing) startPlay(); updatePlayer(); }
    act(f, 'main', `Memainkan klip adegan #${sc.i + 1} (${tc(x ? x.s : sc.s)}–${tc(x ? x.e : sc.e)})`, sc.i, true);
    const fr = document.getElementById('frame'); if (fr) fr.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
  rvopt: t => { ui.rvForm = { st: t.dataset.v }; render(); const n = document.getElementById('rvnote'); if (n) n.focus(); },
  rvcancel: () => { ui.rvForm = null; render(); },
  rvsave: t => rvSave(film(t.dataset.f || ui.sel), +t.dataset.i),
  rvcomment: t => rvComment(film(t.dataset.f || ui.sel), +t.dataset.i, t.dataset.in || 'rvc'),
  rvreply: t => { ui.rvReply = t.dataset.id; render(); const n = document.getElementById('rvc'); if (n) n.focus(); },
  rvreplyx: () => { ui.rvReply = null; render(); },
  rvresolve: t => { const f = film(t.dataset.f || ui.sel); const c = cmOf(f).find(x => x.id === t.dataset.id); c.resolved = !c.resolved; const [w, r] = actor(); act(f, 'komen', `${c.resolved ? 'Menandakan selesai' : 'Membuka semula'} komen ${esc(c.by)} pada adegan #${c.scene + 1}`, c.scene); save(); render(); },
  rvescup: t => { const f = film(t.dataset.f); const i = +t.dataset.i; const v = ((document.getElementById(t.dataset.in) || {}).value || '').trim(); const [w, r] = actor();
    const R = rvOf(f); R[i] = Object.assign(R[i] || {}, { up: { by: w, at: new Date().toISOString(), note: v || 'Mohon Ketua Panel menilai semula adegan ini.' } });
    cmAdd(f, i, v || 'Mohon Ketua Panel menilai semula adegan ini.', { tag: 'eskalasi' }); act(f, 'eskalasi', `Mengeskalasi adegan #${i + 1} kepada Ketua Panel`, i); addLog(w, `Mengeskalasi adegan #${i + 1} «${f.title}» kepada Ketua Panel`); save(); render(); toast('Adegan dieskalasi kepada Ketua Panel.'); },
  rvchair: t => { const f = film(t.dataset.f); const i = +t.dataset.i; const o = t.dataset.o; const v = ((document.getElementById(`rch-${f.id}-${i}`) || {}).value || '').trim(); const R = rvOf(f)[i];
    const txt = { potong: 'Setuju adegan dipotong.', lulus: 'Adegan boleh diluluskan tanpa potongan.', kedua: 'Cadangkan semakan kedua bersama agensi berkaitan.' }[o];
    R.esc = Object.assign(R.esc || {}, { stage: 'dijawab', outcome: o, reply: v || txt, replyBy: CHAIR, replyAt: new Date().toISOString() });
    R.st = o === 'kedua' ? 'lanjut' : o; R.note = (v || txt) + ' (keputusan Pengerusi)'; R.by = CHAIR; R.role = 'Pengerusi'; R.at = new Date().toISOString();
    cmAdd(f, i, v || txt, { tag: 'pengerusi', who: [CHAIR, 'Pengerusi'] }); act(f, 'eskalasi', `Pengerusi menjawab eskalasi adegan #${i + 1}: ${txt}`, i, false, [CHAIR, 'Pengerusi']); addLog(CHAIR, `Menjawab eskalasi adegan #${i + 1} «${f.title}»: ${txt}`); save(); render(); toast('Jawapan dihantar kepada Ketua Panel.', 'Lihat sebagai Ketua Panel', () => { ui.rvS[f.id] = i; A.openfilm({ dataset: { id: f.id } }); }); },
  rvgo: t => { ui.rvS[t.dataset.f] = +t.dataset.i; A.openfilm({ dataset: { id: t.dataset.f } }); },
  actf: t => { ui.actF = t.dataset.v; if (t.dataset.modal) actModal(t.dataset.modal); else render(); },
  actall: t => actModal(t.dataset.id),
  mbf: t => { ui.mbF = t.dataset.v; render(); },
  mbgo: t => mbGo(t),
  pubopk: t => { ui.pubOp = t.dataset.v; render(); },
  pubop: t => { const f = film(t.dataset.id); const v = ((document.getElementById('pubopt') || {}).value || '').trim(); S.pubops = S.pubops || []; S.pubops.unshift({ film: f.id, k: ui.pubOp || 'sesuai', text: v, at: new Date().toISOString() }); addLog('Orang awam', `Pendapat awam tentang klasifikasi «${f.title}»: ${ui.pubOp || 'sesuai'}`); ui.pubOp = null; save(); render(); toast('Terima kasih. Pendapat anda dihantar secara sulit kepada LPF dan tidak akan dipaparkan kepada umum.'); },
  extab: t => { ui.exTab = t.dataset.v; stopArch(); render(); },
  exmt: t => { ui.exMt = t.dataset.v; render(); },
  gocara: t => { if (t.dataset.v) ui.exTab = t.dataset.v; stopArch(); render(); const e = document.getElementById('cara'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  pwverify: t => { const v = document.getElementById('pwq'); pwVerify(t.dataset.c || (v ? v.value : '')); },
  pwpick: t => { ui.pw.film = t.dataset.id; render(); const e = document.getElementById('pwform'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
  pwreport: () => pwReport(),
  asrole: t => switchRole(t.dataset.r),
  seekflag: t => {
    const f = film(ui.sel); if (!f) return; const x = f.ai.flags.find(z => z.id === t.dataset.fid); if (!x) return;
    ui.clip = { film: f.id, fid: x.id }; ui.speed = 1; seek(x.s); if (!ui.playing) startPlay(); updatePlayer();
    const cb = document.getElementById('clipbar'); if (cb) cb.innerHTML = clipbarHTML(f);
    document.querySelectorAll('[data-act="speed"]').forEach(b => { const on = +b.dataset.v === 1; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const fr = document.getElementById('frame'); if (fr && t.closest('.ftbl')) fr.scrollIntoView({ behavior: 'smooth', block: 'center' });
  },
  vflag: t => { const f = film(ui.sel); const x = f.ai.flags.find(z => z.id === t.dataset.fid); const v = t.dataset.v || null; if (v === 'tolak') return whyModal(f.id, x.id, false); x.v = v; if (!v) x.why = ''; save(); render(); },
  whyok: t => {
    const ad = !!t.dataset.ad; const o = ad ? adById(t.dataset.id) : film(t.dataset.id); const x = o.ai.flags.find(z => z.id === t.dataset.fid);
    const w1 = (document.getElementById('why1') || {}).value || ''; const w2 = ((document.getElementById('why2') || {}).value || '').trim();
    x.v = 'tolak'; x.why = w1 + (w2 ? ' · ' + w2 : '');
    addLog(OFFICER, `Tidak mengesahkan penanda ${ad ? AD_CHECK[x.type].n : CAT[x.cat].n} pada «${o.title}»: ${x.why}`); save(); closeModal(); render(); toast('Maklum balas direkod untuk latihan semula AI.');
  },
  askopen: t => {
    const f = film(ui.sel); const x = f.ai.flags.find(z => z.id === t.dataset.fid); const pn = panelOf(f).slice(1);
    openModal('Minta pendapat ahli panel', `<div style="display:flex;flex-direction:column;gap:14px;max-width:580px">
      <div class="banner i">${I.lock}<span>Hanya klip <b>${tc(x.s)}–${tc(x.e)}</b> dikongsi, bertera air nama penerima. Akses tamat selepas 72 jam dan direkod dalam jejak audit. Menggantikan perkongsian melalui WhatsApp.</span></div>
      <div class="field"><label for="ask1">Kepada</label><select class="inp" id="ask1">${AHLI.map(a => `<option ${a === pn[0] ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
      <div class="field"><label for="ask2">Soalan</label><textarea class="inp" id="ask2">Mohon pandangan: adegan ${CAT[x.cat].n.toLowerCase()} ini (${esc(x.d)}) wajar ${x.sev === 'Tinggi' ? 'dipotong' : 'dikekalkan'} untuk klasifikasi ${ui.dec[f.id] ? ui.dec[f.id].rating : f.ai.rating}?</textarea></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-pri" data-act="asksend" data-fid="${x.id}">${I.msg}Hantar klip</button><button class="btn" data-act="close">Batal</button></div></div>`);
  },
  asksend: t => {
    const f = film(ui.sel); const x = f.ai.flags.find(z => z.id === t.dataset.fid); const to = document.getElementById('ask1').value; const msg = document.getElementById('ask2').value.trim();
    S.asks = S.asks || []; S.asks.unshift({ id: 'Q' + Date.now(), film: f.id, fid: x.id, s: x.s, e: x.e, cat: x.cat, to, from: OFFICER, msg, at: new Date().toISOString(), reply: null });
    addLog(OFFICER, `Berkongsi klip ${tc(x.s)} «${f.title}» dengan ${to} untuk pendapat`); save(); closeModal(); render();
    toast(`Klip dihantar kepada ${esc(to)}.`, to === AHLI_ME ? 'Lihat sebagai ahli' : null, () => switchRole('ahli'));
  },
  askreply: t => { const q = S.asks.find(x => x.id === t.dataset.id); const v = (document.getElementById('rp-' + q.id) || {}).value || ''; q.agree = t.dataset.v === '1'; q.reply = v.trim() || (q.agree ? 'Setuju.' : 'Tidak setuju.'); q.replyAt = new Date().toISOString(); addLog(AHLI_ME, `Memberi pandangan tentang klip ${tc(q.s)} «${film(q.film).title}»`); save(); render(); toast('Pandangan dihantar kepada Ketua Panel.', 'Lihat sebagai Ketua Panel', () => A.openfilm({ dataset: { id: q.film } })); },
  acclog: t => accModal(t.dataset.id),
  revoke: t => { const f = film(t.dataset.id); addLog(OFFICER, `Membatalkan semua akses tontonan bagi «${f.title}»`); save(); closeModal(); toast('Semua pautan dan sesi tontonan dibatalkan. Direkod dalam jejak audit.'); },
  // iklan
  adfilt: t => { ui.adFilt = t.dataset.v; ui.adSel = null; ui.adPin = null; render(); },
  adsel: t => { ui.adSel = t.dataset.id; ui.adPin = null; ui.adErr = ''; ui.adClip = null; render(); },
  adopen: t => { closeModal(); ui.adSel = t.dataset.id; ui.adFilt = ''; if (!role().mods.includes('iklan')) { switchRole('pegawai', 'iklan'); return; } location.hash === '#iklan' ? render() : (location.hash = 'iklan'); },
  adpin: t => { const a = adById(ui.adSel); const x = a.ai.flags.find(z => z.id === t.dataset.fid); ui.adPin = x.id; ui.adClip = x.at != null ? { ad: a.id, t: x.at } : null; render(); },
  advflag: t => { const a = adById(ui.adSel); const x = a.ai.flags.find(z => z.id === t.dataset.fid); const v = t.dataset.v || null; if (v === 'tolak') return whyModal(a.id, x.id, true); x.v = v; if (!v) x.why = ''; save(); render(); },
  adrun: t => { startAdAI(t.dataset.id); render(); },
  adkind: t => { ui.adDec[ui.adSel].kind = t.dataset.v; ui.adErr = ''; render(); },
  adreq: t => { const a = adById(t.dataset.id); a.docs[t.dataset.k] = 'diminta'; addLog(OFFICER, `Meminta ${DOCS[t.dataset.k]} daripada ${a.dist} bagi «${a.title}»`); save(); render(); toast(`Permintaan dokumen dihantar kepada ${esc(a.dist)}.`); },
  addecide: t => {
    const a = adById(t.dataset.id); const d = ui.adDec[a.id]; const now = new Date().toISOString();
    if (d.kind === 'pinda' && !a.ai.flags.some(x => x.v === 'sah')) { ui.adErr = 'Sahkan sekurang-kurangnya satu penanda untuk dijadikan pindaan.'; return render(); }
    a.status = 'Kelulusan Pengerusi'; a.pending = { kind: d.kind, by: OFFICER, at: now, note: d.note, panel: panelOfAd(a), changes: a.ai.flags.filter(x => x.v === 'sah').map(x => AD_CHECK[x.type].n + ': ' + x.d) };
    ui.adErr = ''; addLog(OFFICER, `Menghantar laporan «${a.title}» (${ADKN[d.kind]}) kepada Pengerusi`); save(); render();
    toast(`Laporan «${esc(a.title)}» dihantar kepada Pengerusi.`, 'Lihat sebagai Pengerusi', () => switchRole('pengerusi'));
  },
  // Pengerusi
  chairok: t => {
    const now = new Date().toISOString();
    if (t.dataset.k === 'a') {
      const a = adById(t.dataset.id); const p = a.pending;
      if (p.kind === 'jakim') { a.status = 'Menunggu Semakan'; a.docs.jakim = 'diminta'; delete a.pending; addLog(CHAIR, `Meluluskan rujukan JAKIM bagi «${a.title}»; SLA dijeda`); save(); render(); return toast(`Rujukan JAKIM bagi «${esc(a.title)}» diluluskan. Agensi dijemput.`); }
      a.decision = Object.assign({}, p, { chairBy: CHAIR, chairAt: now }); delete a.pending; a.status = p.kind === 'tolak' ? 'Ditolak' : 'Diluluskan';
      if (a.status === 'Diluluskan') a.cert = `LPF/I/${new Date().getFullYear()}/${String(S.seq.cert++).padStart(5, '0')}`;
      addLog(CHAIR, `Meluluskan laporan «${a.title}»${a.cert ? '; no. kelulusan ' + a.cert : ''}`); save(); render(); return toast(`Laporan «${esc(a.title)}» diluluskan${a.cert ? '. No. kelulusan ' + a.cert : ''}.`, 'Lihat rekod bahan', () => adRecord(a.id));
    }
    const f = film(t.dataset.id); const p = f.pending; p.chairBy = CHAIR; p.chairAt = now;
    if (p.kind === 'tolak') { f.decision = Object.assign({}, p); delete f.pending; f.status = 'Ditolak'; if (f.appeal) f.appeal.status = 'Rayuan ditolak'; addLog(CHAIR, `Memuktamadkan keputusan tidak lulus «${f.title}» (Kod ${p.code})`); save(); render(); return toast(`Keputusan tidak lulus «${esc(f.title)}» dimuktamadkan. Pemohon dimaklumkan.`, f.dist === DIST ? 'Lihat sebagai pengedar' : null, () => { goTo('pengedar', { dtab: 'serahan', dfilt: 'tolak' }); setTimeout(() => distDetail(f.id), 80); }); }
    if (balanceFee(f) <= 0) { finalizeFilm(f, now); save(); render(); return toast(`«${esc(f.title)}» diluluskan. Perakuan A ${f.cert} dijana.`, 'Lihat Perakuan A', () => showCert(f.id)); }
    f.status = 'Menunggu Baki'; addLog(CHAIR, `Meluluskan laporan «${f.title}» (${p.rating}); bayaran baki ${rm(balanceFee(f))} diminta daripada pemohon`); save(); render();
    toast(`Laporan «${esc(f.title)}» diluluskan. Pemohon diminta membayar baki ${rm(balanceFee(f))}.`, f.dist === DIST ? 'Lihat sebagai pengedar' : null, () => { ui.dtab = 'ringkasan'; switchRole('pengedar'); });
  },
  chairback: t => {
    const o = t.dataset.k === 'a' ? adById(t.dataset.id) : film(t.dataset.id); o.status = 'Menunggu Semakan'; delete o.pending;
    addLog(CHAIR, `Mengembalikan laporan «${o.title}» kepada panel untuk perbincangan semula`); save(); render(); toast(`«${esc(o.title)}» dikembalikan kepada panel.`, 'Buka sebagai Ketua Panel', () => t.dataset.k === 'a' ? A.adopen({ dataset: { id: o.id } }) : A.openfilm({ dataset: { id: o.id } }));
  },
  secok: t => {
    const f = film(t.dataset.id); const ag = (document.getElementById('ag-' + f.id) || {}).value || 'JAKIM'; const now = new Date().toISOString();
    f.second = Object.assign(f.second || { by: f.assignee || OFFICER, at: f.submitted, reason: f.panel ? f.panel.reason : '' }, { stage: 'agensi', agency: ag, chairAt: now });
    f.panel = { name: 'Semakan kedua · ' + ag, at: addDays(now, 3), by: f.second.by, reason: f.second.reason };
    addLog(CHAIR, `Meluluskan semakan kedua «${f.title}»; ${ag} dijemput, SLA dijeda`); save(); render(); toast(`${esc(ag)} dijemput untuk semakan kedua «${esc(f.title)}». SLA dijeda.`, 'Rekod pandangan agensi', () => { const e = document.getElementById('vw-' + f.id); if (e) { e.scrollIntoView({ behavior: 'smooth', block: 'center' }); e.focus(); } });
  },
  secno: t => { const f = film(t.dataset.id); f.status = 'Menunggu Semakan'; f.second = null; f.panel = null; addLog(CHAIR, `Menolak cadangan semakan kedua «${f.title}»; dikembalikan kepada panel`); save(); render(); toast(`Cadangan ditolak. «${esc(f.title)}» dikembalikan kepada panel.`, 'Buka sebagai Ketua Panel', () => A.openfilm({ dataset: { id: f.id } })); },
  secview: t => {
    const f = film(t.dataset.id); const v = (document.getElementById('vw-' + f.id) || {}).value || ''; const now = new Date().toISOString();
    f.second.view = v.trim() || 'Tiada bantahan.'; f.second.viewAt = now; f.second.stage = 'selesai'; f.status = 'Menunggu Semakan'; f.slaFrom = now; if (!f.assignee) f.assignee = OFFICER;
    addLog(CHAIR, `Pandangan ${f.second.agency} direkod bagi «${f.title}»; kes dikembalikan kepada panel`); save(); render();
    toast(`Pandangan ${esc(f.second.agency)} direkod. «${esc(f.title)}» kembali kepada panel.`, f.assignee === OFFICER ? 'Buka sebagai Ketua Panel' : null, () => A.openfilm({ dataset: { id: f.id } }));
  },
  // pengedar: baki & Perakuan B
  dbaki: t => { ui.paying = false; payModal(t.dataset.id, 'baki'); },
  dbakiok: t => {
    const f = film(t.dataset.id); ui.paying = true; payModal(f.id, 'baki');
    setTimeout(() => { ui.paying = false; const amt = balanceFee(f); const now = new Date().toISOString(); S.payments.push({ at: now, amount: amt, mt: mtypeOf(f), kind: 'baki' }); addLog(DIST, `Bayaran baki ${rm(amt)} bagi «${f.title}» diterima`); finalizeFilm(f, now); save(); closeModal(); render(); toast(`Baki diterima. Keputusan ${f.decision.rating} dan Perakuan A ${f.cert} kini tersedia.`, 'Lihat Perakuan A', () => showCert(f.id)); }, 1300);
  },
  pbopen: t => { ui.pbFilm = t.dataset.id; A.dtab({ dataset: { v: 'perakuanb' } }); },
  pbchain: t => { ui.pbChain = t.dataset.v; render(); },
  pbpick: t => { const f = film(ui.pbFilm); const ch = ui.pbChain || 'cahaya'; const C = CHAINS.find(x => x.k === ch); const has = new Set(S.pb.filter(p => p.film === f.id && p.chain === ch).map(p => p.idx)); const n = +t.dataset.n; ui.pbSel = ui.pbSel || {}; ui.pbSel[f.id + ':' + ch] = Array.from({ length: C.total }, (_, i) => i).filter(i => !has.has(i)).slice(0, n); render(); },
  pbgen: t => {
    const f = film(ui.pbFilm); const ch = ui.pbChain || 'cahaya'; const key = f.id + ':' + ch; const sel = (ui.pbSel && ui.pbSel[key]) || []; if (!sel.length) return;
    const now = new Date().toISOString(); S.seq.pb = S.seq.pb || 4200;
    sel.forEach(i => S.pb.push({ code: `PB-2026-${String(S.seq.pb++).padStart(5, '0')}`, film: f.id, chain: ch, idx: i, at: now }));
    S.payments.push({ at: now, amount: sel.length * 10, mt: 'pb', kind: 'pb' }); ui.pbSel[key] = [];
    addLog(DIST, `Menjana ${sel.length} Perakuan B bagi «${f.title}» (${CHAINS.find(c => c.k === ch).n})`); save(); render(); toast(`${sel.length} Perakuan B dengan QR unik dijana.`, 'Sahkan di pawagam', () => goTo('pawagam', {}));
  },
  // penyelaras
  pymt: t => { ui.pyMt = t.dataset.v; render(); },
  pyapprove: () => {
    const mt = ui.pyMt || 'filem'; const { items, plan } = suggest(mt); const un = items.filter(i => i.real && !i.asg);
    un.forEach(i => { const o = i.ad ? adById(i.id) : film(i.id); o.assignee = plan[i.id]; if (i.ad) o.user = false; });
    addLog(PENYELARAS, `Meluluskan cadangan agihan AI: ${un.length} bahan (${MT[mt].n})`); save(); render(); toast(`${un.length} bahan diagihkan mengikut cadangan AI.`, 'Buka sebagai Ketua Panel', () => goTo(mt === 'filem' || mt === 'pita' ? 'pegawai' : 'iklan', mt === 'filem' || mt === 'pita' ? { otab: 'tugasan' } : {}));
  },
  // pengurusan
  investigate: () => { addLog(ROLES.pengurusan.user, 'Membuka siasatan tayangan tidak tersenarai «Gelora Selat» di Bintang Sinema · Ipoh 1'); save(); toast('Kes siasatan PGK-2026-118 dibuka dan dihantar kepada Unit Penguatkuasaan.'); },
  // wizard overrides
  wnext: () => {
    const w = ui.wiz; const mt = w.mtype || 'filem'; const isAd = !['filem', 'pita'].includes(mt);
    if (ui.wizStep === 1) {
      if (!w.title.trim()) { ui.wizErr = 'Sila isi tajuk.'; return render(); }
      if (!isAd) { const m = +w.min; if (!(m >= 1 && m <= 1500)) { ui.wizErr = 'Durasi mesti nombor antara 1 dan 1500 minit.'; return render(); } }
      else if (mt === 'iklan') { const s = +w.sec; if (!(s >= 1 && s <= 600)) { ui.wizErr = 'Durasi iklan mesti antara 1 dan 600 saat.'; return render(); } }
    }
    if (ui.wizStep === 2 && (isAd || w.delivery === 'upload') && w.uploaded < 100) return;
    ui.wizErr = ''; ui.wizStep++; render(); window.scrollTo(0, 0);
  },
  wsubmit: () => {
    const w = ui.wiz; if (!w.agree) { ui.wizErr = 'Sila tandakan pengesahan sebelum menghantar.'; return render(); }
    const mt = w.mtype || 'filem'; const isAd = !['filem', 'pita'].includes(mt); const now = new Date().toISOString();
    if (isAd) {
      S.seq.ad = S.seq.ad || 320; const id = `${mt === 'iklan' ? 'ADV' : 'PUB'}-2026-${String(S.seq.ad++).padStart(4, '0')}`; const txt = w.title + ' ' + w.synopsis; const sec = mt === 'iklan' ? (+w.sec || 30) : null; const at = p => sec ? Math.round(sec * p) : null;
      const plan = [];
      const sup = txt.match(/(no\.?\s*1[^.!,]*|terbaik[^.!,]*|paling[^.!,]*|nombor satu[^.!,]*)/i);
      if (sup) plan.push(['superlatif', 'Sederhana', at(0.15), 46, 34, `Dakwaan superlatif dikesan: "${sup[0].trim()}" tanpa bukti sokongan`, 0.9]);
      if (mt === 'iklan' && !w.doc_halal) plan.push(['halal', 'Tinggi', at(0.75), 86, 70, 'Logo halal dikesan pada bahan; sijil halal tidak dilampirkan', 0.9]);
      if (mt === 'iklan') plan.push(['susunan', 'Rendah', at(0.8), 72, 80, 'Logo pensijilan lebih kecil daripada logo jenama', 0.7]);
      if (/sunnah|berkat|diberkati|doa|ayat|ustaz/i.test(txt)) plan.push(['jakim', 'Sederhana', at(0.5), 30, 64, 'Unsur keagamaan dikesan dalam teks/suara latar; kelulusan JAKIM diperlukan', 0.82]);
      if (mt !== 'iklan') plan.push(['label', 'Rendah', null, 84, 90, 'Label klasifikasi filem perlu dipaparkan dengan jelas', 0.75]);
      const a = { id, title: w.title.trim(), mtype: mt, sub: mt === 'iklan' ? w.adsub : MT[mt].n, dur: sec, dist: DIST, submitted: now, status: 'Pra-saringan AI', assignee: OFFICER, user: true,
        frame: { k: mt === 'iklan' ? 'drink' : 'poster', head: w.title.trim().split(' · ')[0], claim: (w.synopsis || '').split(/[.!]/)[0].slice(0, 44) + '!', sub: DIST, halal: mt === 'iklan' },
        docs: mt === 'iklan' ? { halal: w.doc_halal ? 'ada' : 'tiada', makmal: w.doc_makmal ? 'ada' : 'tiada', jakim: w.doc_jakim ? 'ada' : (plan.some(p => p[0] === 'jakim') ? 'perlu' : 'tidak perlu') } : { perakuan: 'menunggu' },
        ai: { done: false, progress: 0, plan } };
      S.ads.unshift(a); S.payments.push({ at: now, amount: MT[mt].first, mt, kind: 'pertama' });
      addLog(DIST, `Permohonan ${id} «${a.title}» (${MT[mt].n}); bayaran ${rm(MT[mt].first)} diterima melalui ${w.pay}`);
      save(); ui.wizDone = id; ui.wizDoneAd = true; ui.wizStep = 5; ui.wizErr = ''; render(); window.scrollTo(0, 0);
      toast(`Permohonan ${id} diterima. Bayaran ${rm(MT[mt].first)} disahkan.`);
      setTimeout(() => { startAdAI(id); safeRender(); }, 1200); return;
    }
    const id = `LPF-2026-${String(S.seq.ref++).padStart(4, '0')}`;
    const f = { id, title: w.title.trim(), type: w.type, genre: w.genre, lang: w.lang, min: +w.min, platform: mt === 'pita' ? 'Televisyen' : 'Pawagam', mtype: mt, delivery: w.delivery, dist: DIST, synopsis: w.synopsis, submitted: now, status: 'Diserahkan', express: false, precheck: false, year: 2026, user: true, ai: { done: false, running: false, progress: 0 } };
    f.ai.plan = generatePlan(f);
    if (w.draftId) S.films = S.films.filter(x => x.id !== w.draftId);
    S.films.push(f); S.payments.push({ at: now, amount: firstFee(f), min: f.min, mt, kind: 'pertama' });
    addLog(DIST, `Permohonan baharu ${id} «${f.title}» (${MT[mt].n}); bayaran pertama ${rm(firstFee(f))} diterima melalui ${w.pay}`);
    save(); ui.wizDone = id; ui.wizDoneAd = false; ui.wizStep = 5; ui.wizErr = ''; render(); window.scrollTo(0, 0);
    toast(`Permohonan ${id} diterima. Bayaran pertama ${rm(firstFee(f))} disahkan.`);
    setTimeout(() => { if (f.status === 'Diserahkan') { startAI(id); safeRender(); } }, 2200);
  },
};

// ---------- wizard (v4: media types, delivery, first payment) ----------
function wizard() {
  const w = ui.wiz, st = ui.wizStep; const mt = w.mtype || 'filem'; const isAd = !['filem', 'pita'].includes(mt);
  const labels = [['Maklumat bahan', 'Jenis, tajuk, durasi'], [isAd ? 'Fail & dokumen' : 'Penghantaran bahan', isAd ? 'Fail dan dokumen sokongan' : 'DCP, pautan atau muat naik'], ['Bayaran pertama', 'Ikut kategori'], ['Pengesahan', 'Semak dan hantar']];
  const steps = `<div class="card"><ol class="vsteps">${labels.map((l, i) => `<li class="${i + 1 === st ? 'on' : i + 1 < st || st === 5 ? 'done' : ''}"><b>${i + 1 < st || st === 5 ? '✓' : i + 1}</b><span>${l[0]}<small>${l[1]}</small></span></li>`).join('')}</ol></div>`;
  const sel = (k, opts) => `<select class="inp" id="w-${k}" data-w="${k}">${opts.map(o => `<option ${w[k] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
  const err = ui.wizErr ? `<div class="err" role="alert">${ui.wizErr}</div>` : '';
  const needUp = isAd || w.delivery === 'upload';
  const nav = (next, label = 'Seterusnya') => `<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:6px">${st > 1 ? '<button class="btn" data-act="wback">Kembali</button>' : '<span></span>'}<button class="btn btn-pri" data-act="${next}" ${st === 2 && needUp && w.uploaded < 100 ? 'disabled' : ''}>${label} ${I.arrow}</button></div>`;
  const fm = { min: +w.min || 0, mtype: mt };
  let inner = '';
  if (st === 1) inner = `<div class="card"><div class="card-h"><h2>Maklumat bahan</h2><span class="chip">${MT[mt].n} · SLA ~${MT[mt].sla} hari (contoh)</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:16px">
    <div><div class="lbl" style="margin-bottom:8px">Jenis bahan</div><div class="mtpick">${Object.entries(MT).map(([k, m]) => `<label class="opt"><input type="radio" name="mt" data-w="mtype" value="${k}" ${mt === k ? 'checked' : ''}>${img('mt-' + k) ? `<img class="mtimg" src="${img('mt-' + k)}" alt="">` : ''}<span><b>${m.n}</b><br><span class="muted" style="font-size:12px">Bayaran pertama ${rm(m.first)} · SLA ~${m.sla} hari</span></span></label>`).join('')}</div></div>
    <div class="grid2"><div class="field"><label for="w-title">${isAd ? 'Tajuk bahan' : 'Tajuk'}</label><input class="inp" id="w-title" data-w="title" value="${esc(w.title)}"></div>
      ${isAd ? (mt === 'iklan' ? `<div class="field"><label for="w-adsub">Saluran iklan</label>${sel('adsub', ['Iklan pita TV', 'Iklan filem pawagam'])}</div><div class="field"><label for="w-sec">Durasi (saat)</label><input class="inp tnum" id="w-sec" data-w="sec" inputmode="numeric" value="${esc(w.sec)}"></div>`
        : `<div class="field"><label for="w-relfilm">Filem berkaitan (jika ada)</label><input class="inp" id="w-relfilm" data-w="relfilm" value="${esc(w.relfilm)}" placeholder="Contoh: Laut Bercerita"></div>`)
      : `<div class="field"><label for="w-type">Jenis kandungan</label>${sel('type', mt === 'filem' ? ['Filem cereka', 'Dokumentari', 'Treler'] : ['Siri TV', 'Dokumentari', 'Program TV'])}</div>
      <div class="field"><label for="w-genre">Genre</label>${sel('genre', Object.keys(GENRES))}<span class="hint">Untuk demo: genre mempengaruhi hasil pra-saringan AI.</span></div>
      <div class="field"><label for="w-lang">Bahasa utama</label>${sel('lang', ['Bahasa Melayu', 'Bahasa Inggeris', 'Bahasa Mandarin', 'Bahasa Tamil', 'Lain-lain'])}</div>
      <div class="field"><label for="w-min">Durasi (minit)</label><input class="inp tnum" id="w-min" data-w="min" inputmode="numeric" value="${esc(w.min)}"></div>`}
    </div>
    <div class="field"><label for="w-synopsis">${isAd ? 'Skrip / teks utama' : 'Sinopsis'}</label><textarea class="inp" id="w-synopsis" data-w="synopsis">${esc(w.synopsis)}</textarea></div>
    ${err}${nav('wnext')}</div></div>`;
  if (st === 2) {
    const upBox = w.file ? `<div style="border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b class="mono" style="font-size:13px;word-break:break-all">${esc(w.file.name)}</b><span class="muted">${esc(w.file.size)}</span></div>
        <div class="prog"><i id="upbar" style="width:${w.uploaded}%"></i></div><div id="uptxt" style="font-size:12.5px" class="muted">${w.uploaded < 100 ? `Memuat naik secara selamat… ${Math.round(w.uploaded)}%` : 'Muat naik selesai'}</div>
        ${w.uploaded >= 100 ? `<ul class="stepl"><li class="done">${I.check}Checksum SHA-256 disahkan</li><li class="done">${I.check}Disulitkan (AWS KMS) dalam Amazon S3, Region Malaysia</li><li class="done">${I.check}Tera air forensik dipasang pada salinan semakan</li></ul>` : ''}</div>`
      : `<div class="drop"><span class="di">${I.upload}</span><b style="font-size:16px">${isAd ? 'Seret fail iklan atau imej bahan ke sini' : 'Seret fail filem ke sini'}</b><span class="muted" style="font-size:13px">${isAd ? 'MP4, MOV, PDF, JPG atau PNG' : 'MXF, MOV atau MP4 · sambung semula automatik jika terputus'}</span>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:4px"><label class="btn btn-dark" for="wfile">Pilih fail</label><input id="wfile" type="file" accept="video/*,image/*,.pdf,.mxf,.mov,.mp4" class="sr"><button class="btn" data-act="samplefile">Guna fail contoh</button></div>
        <span style="font-size:12px" class="muted">Demo: fail tidak dihantar ke mana-mana; muat naik disimulasikan.</span></div>`;
    const dl = [['dcp', 'DCP fizikal ke PPF', 'Hantar cakera DCP + KDM ke kaunter urus setia PPF'], ['link', 'Pautan tontonan selamat', 'Pautan masa terhad, dibatalkan automatik selepas keputusan'], ['upload', 'Muat naik ke peti selamat', 'MXF / MOV / MP4 ke Amazon S3 (Malaysia)'], ['pendrive', 'Pendrive (bahan pendek)', 'Treler atau bahan pendek, diserahkan di kaunter PPF']];
    const method = w.delivery === 'dcp' ? `<div class="banner i">${I.upload}<span><b>Tempahan penghantaran DCP:</b> serahkan cakera DCP dan KDM di kaunter PPF, Ibu Pejabat LPF. Slot dicadangkan ${fmtDate(addDays(new Date().toISOString(), 1))}, 10:00 pagi. Status "DCP fizikal diterima" dikemas kini oleh urus setia dan anda dimaklumkan.</span></div>`
      : w.delivery === 'pendrive' ? `<div class="banner i">${I.upload}<span><b>Pendrive di kaunter PPF:</b> sesuai untuk treler dan bahan pendek. Urus setia menyalin fail ke peti selamat TAPIS, memulangkan pendrive dan merekod penerimaan dalam jejak audit.</span></div>`
      : w.delivery === 'link' ? `<div class="field"><label for="w-link">Pautan tontonan (masa terhad)</label><input class="inp mono" id="w-link" data-w="link" value="${esc(w.link)}"><span class="hint">Disimpan disulitkan; tamat tempoh 21 hari dan dibatalkan automatik selepas keputusan.</span></div>` : upBox;
    const docs = isAd && mt === 'iklan' ? `<div><div class="lbl" style="margin-bottom:8px">Dokumen sokongan</div><div class="cks">${[['doc_halal', 'Sijil halal'], ['doc_makmal', 'Laporan makmal'], ['doc_jakim', 'Kelulusan JAKIM']].map(([k, n]) => `<label class="ck"><input type="checkbox" data-w="${k}" ${w[k] ? 'checked' : ''}>${n}</label>`).join('')}</div><span class="hint">AI menyemak sama ada logo dan dakwaan dalam iklan disokong oleh dokumen ini.</span></div>` : '';
    const secure = `<ul class="stepl"><li class="done">${I.check}Tera air forensik pada setiap tontonan dan klip</li><li class="done">${I.check}Akses masa terhad, dibatalkan automatik selepas keputusan</li><li class="done">${I.check}Log akses dan jejak audit (siapa, bila, berapa lama)</li></ul>`;
    inner = `<div class="card"><div class="card-h"><h2>${labels[1][0]}</h2><span class="chip st-Pra-saringan">${I.brain}Anggaran AI: ${aiEta({ mtype: mt, min: +w.min || 90 })}</span></div><div class="card-b" style="display:flex;flex-direction:column;gap:16px">
      ${isAd ? '' : `<div><div class="lbl" style="margin-bottom:8px">Kaedah penghantaran</div><div class="mtpick">${dl.map(([k, t, d]) => `<label class="opt"><input type="radio" name="dl" data-w="delivery" value="${k}" ${w.delivery === k ? 'checked' : ''}><span><b>${t}</b><br><span class="muted" style="font-size:12px">${d}</span></span></label>`).join('')}</div></div>`}
      ${isAd ? upBox : method}${docs}${!needUp || w.uploaded >= 100 ? secure : ''}
      ${nav('wnext')}</div></div>`;
  }
  if (st === 3) inner = `<div class="grid2" style="align-items:start"><div class="card"><div class="card-b" style="display:flex;flex-direction:column;gap:12px">
      <div class="lbl">Struktur fi (contoh)</div>
      <div class="sum tnum"><span>Bayaran pertama · ${MT[mt].n}</span><b>${rm(MT[mt].first)}</b>${isAd ? '<span class="muted">Baki</span><b class="muted">Tiada (fi ikut tajuk)</b>' : `<span class="muted">Baki ikut durasi (${feeDesc(fm)} − bayaran pertama)</span><b class="muted">≈ ${rm(balanceFee(fm))}</b>`}</div>
      <p class="muted" style="font-size:12.5px;margin:0">Bayaran pertama ditetapkan ikut kategori semasa permohonan.${isAd ? ' Bagi iklan, poster dan bahan publisiti, fi dibayar penuh semasa permohonan dalam talian; bayaran tambahan hanya dikenakan jika diperlukan selepas tapisan.' : ' Baki dikira ikut durasi sebenar dan mesti dibayar sebelum keputusan dan Perakuan A dikeluarkan.'}</p>
      <div class="lbl" style="margin-top:6px">Kaedah bayaran</div>
      <div class="cks">${['FPX', 'DuitNow', 'JomPAY', 'Kad debit/kredit'].map(p => `<label class="ck"><input type="radio" name="pay" data-w="pay" value="${p}" ${w.pay === p ? 'checked' : ''}>${p}</label>`).join('')}</div>
    </div></div>
    <div class="card"><div class="card-h"><h3>Bayar hari ini</h3><span class="chip st-Diserahkan">Kadar contoh</span></div><div class="card-b"><div class="sum tnum">
      <span>Bayaran pertama</span><b>${rm(MT[mt].first)}</b><span class="tot">Jumlah hari ini</span><b class="tot">${rm(MT[mt].first)}</b></div>
      <p style="font-size:12px;margin:12px 0 0" class="muted">Kadar contoh daripada blueprint: Filem RM5.60/minit, Pita RM50/jam, Publisiti RM100/tajuk. Jadual fi sebenar ditetapkan oleh LPF.</p></div></div></div>
    <div style="margin-top:16px">${nav('wnext')}</div>`;
  if (st === 4) inner = `<div class="card"><div class="card-h"><h2>Semak dan hantar</h2></div><div class="card-b" style="display:flex;flex-direction:column;gap:16px">
    <div class="sum" style="max-width:640px"><span class="muted">Jenis bahan</span><b>${MT[mt].n}${mt === 'iklan' ? ' · ' + esc(w.adsub) : ''}</b><span class="muted">Tajuk</span><b>${esc(w.title)}</b>${isAd ? (mt === 'iklan' ? `<span class="muted">Durasi</span><b>${esc(w.sec)} saat</b>` : '') : `<span class="muted">Jenis / genre</span><b>${w.type} · ${w.genre}</b><span class="muted">Bahasa</span><b>${w.lang}</b><span class="muted">Durasi</span><b>${fm.min} minit</b><span class="muted">Penghantaran</span><b>${{ dcp: 'DCP fizikal ke PPF', link: 'Pautan tontonan selamat', upload: 'Muat naik ke peti selamat' }[w.delivery]}</b>`}
      ${needUp ? `<span class="muted">Fail</span><b class="mono" style="font-size:12.5px;word-break:break-all">${esc(w.file ? w.file.name : '')}</b>` : ''}<span class="muted">Bayaran pertama</span><b>${rm(MT[mt].first)} melalui ${w.pay}</b><span class="muted">Anggaran AI</span><b>${aiEta({ mtype: mt, min: fm.min || 90 })}</b></div>
    <label class="ck" style="align-self:flex-start;padding:10px 12px"><input type="checkbox" data-w="agree" ${w.agree ? 'checked' : ''}>Saya mengesahkan maklumat yang diberikan adalah benar dan saya pemilik hak atau pengedar sah bahan ini.</label>
    ${err}${nav('wsubmit', 'Hantar &amp; bayar (simulasi)')}</div></div>`;
  if (st === 5) {
    if (ui.wizDoneAd) {
      const a = adById(ui.wizDone); if (!a) return '';
      return `<div class="card" style="overflow:hidden"><div class="card-b" style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;padding:24px"><div style="flex:0 1 380px;min-width:0"><div class="adf-wrap">${adFrame(a)}</div></div><div style="flex:1 1 320px;min-width:0;display:flex;flex-direction:column;gap:14px">
        <span class="chip st-Diluluskan" style="align-self:flex-start">${I.check}Permohonan diterima</span><h2 style="font-size:24px;font-weight:800">${esc(a.title)}</h2>
        <div class="sum" style="max-width:440px"><span class="muted">No. rujukan</span><b class="mono">${a.id}</b><span class="muted">Bayaran diterima</span><b>${rm(MT[a.mtype].first)}</b><span class="muted">Anggaran AI</span><b>${aiEta(a)}</b><span class="muted">SLA</span><b>~${MT[a.mtype].sla} hari bekerja (contoh)</b></div>
        <div><div class="lbl" style="margin-bottom:8px">Semakan AI (automatik)</div><div class="prog"><i data-prog="${a.id}" style="width:${Math.round(a.ai.progress || 0)}%"></i></div><div style="font-size:12.5px;margin-top:6px" class="muted"><span data-progtxt="${a.id}">${Math.round(a.ai.progress || 0)}</span>% · status dikemas kini dalam portal; butiran semakan dalaman tidak dipaparkan kepada pemohon</div></div>
        <div style="display:flex;flex-wrap:wrap;gap:10px"><button class="btn btn-pri" data-act="adopen" data-id="${a.id}">Lihat di skrin Ketua Panel (demo) ${I.arrow}</button><button class="btn" data-act="wreset">Permohonan baharu lain</button></div></div></div></div>`;
    }
    const f = film(ui.wizDone);
    inner = `<div class="card" style="overflow:hidden"><div class="card-b" style="display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;padding:24px">
      ${poster(f, '', true)}<div style="flex:1 1 320px;min-width:0;display:flex;flex-direction:column;gap:14px">
      <span class="chip st-Diluluskan" style="align-self:flex-start">${I.check}Permohonan diterima</span>
      <h2 style="font-size:24px;font-weight:800">${esc(f.title)}</h2>
      <div class="sum" style="max-width:460px"><span class="muted">No. rujukan</span><b class="mono">${f.id}</b><span class="muted">Bayaran pertama</span><b>${rm(firstFee(f))}</b><span class="muted">Baki (anggaran)</span><b>${rm(balanceFee(f))} · dibayar sebelum keputusan</b><span class="muted">Anggaran AI</span><b>${aiEta(f)} (sasaran: kurang daripada tempoh tayangan)</b></div>
      <div><div class="lbl" style="margin-bottom:8px">Pra-saringan AI (automatik)</div><div class="prog"><i data-prog="${f.id}" style="width:${Math.round(f.ai.progress)}%"></i></div><div style="font-size:12.5px;margin-top:6px" class="muted"><span data-progtxt="${f.id}">${Math.round(f.ai.progress)}</span>% · pemohon hanya melihat status; penanda AI dan nama panel tidak dipaparkan</div></div>
      <div style="display:flex;flex-wrap:wrap;gap:10px"><button class="btn btn-pri" data-act="gofilm" data-id="${f.id}">Lihat di Stesen Ketua Panel (demo) ${I.arrow}</button><button class="btn" data-act="wreset">Permohonan baharu lain</button><button class="btn btn-ghost" data-act="dtab" data-v="serahan">Kembali ke senarai</button></div>
    </div></div></div>`;
    return inner.replace('class="ph-img "', 'class="ph-img " style="width:180px;aspect-ratio:2/3;border-radius:14px;flex-shrink:0"');
  }
  return `<div class="wz">${steps}<div style="min-width:0">${inner}</div></div>`;
}
