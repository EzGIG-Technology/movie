// ---------- interactive architecture ----------
const ARCH_LAYERS = [
  ['Pengguna', 'Siapa yang menggunakan'], ['Saluran & akses', 'CloudFront · WAF · Cognito'], ['Perkhidmatan teras', 'API Gateway · Amazon ECS'],
  ['Otak AI KDN', 'Pra-saringan filem & iklan'], ['Data & keselamatan', 'Disulitkan hujung ke hujung'], ['AWS Region Malaysia', 'ap-southeast-5 · kekal di Malaysia'],
];
const AX5 = [300, 520, 740, 960, 1180], AX4 = [340, 620, 900, 1160], AY = [70, 190, 310, 430, 550, 670], NW = 196, NH = 54;
const ARCH_NODES = [
  ['pengedar', 0, 0, 'upload', null, 'Pemilik hak/pengedar', 'Mohon & bayar', 'Pemilik hak dan pengedar (biasanya entiti sama) memohon, menghantar bahan, membayar fi pertama dan baki, dan menerima Perakuan A & B.'],
  ['ppf', 0, 1, 'layers', null, 'Urus setia PPF', 'Penyelaras · agih', 'Urus setia menerima DCP/fail; Penyelaras menjadual tayangan dan meluluskan cadangan agihan AI.'],
  ['panel', 0, 2, 'user', null, 'Panel & Ketua Panel', 'Tonton & lapor', 'Tiga ahli panel menonton filem bersama; Ketua Panel menyemak penanda AI dan menulis laporan tapisan.'],
  ['pengerusi', 0, 3, 'cert', null, 'Pengerusi & KDN', 'Lulus & pantau', 'Pengerusi meluluskan laporan dan semakan kedua; KDN memantau prestasi, kutipan dan audit.'],
  ['awam', 0, 4, 'globe', null, 'Pawagam & penonton', 'Imbas QR', 'Pawagam memaparkan Perakuan B; penonton mengimbas QR untuk menyemak klasifikasi dan lesen pawagam.'],
  ['portal', 1, 0, 'upload', null, 'Portal Pengedar', 'CloudFront + WAF', 'Borang ikut jenis media, bayaran pertama dan baki, status masa nyata serta Perakuan B.'],
  ['stesen', 1, 1, 'screen', null, 'Stesen Panel', 'Strim bertera air', 'Pemain selamat dengan penanda AI, konsensus panel, minta pendapat dan laporan tapisan.'],
  ['papan', 1, 2, 'chart', null, 'Kelulusan & KPI', 'Pengerusi · KPI', 'Peti kelulusan Pengerusi, papan pemuka pengurusan, sentimen awam dalaman dan pemantauan Perakuan B.'],
  ['api', 1, 3, 'code', null, 'Semakan awam & QR', 'Amazon API Gateway', 'Carian awam, pengesahan Perakuan A & B melalui QR, dan API klasifikasi terbuka.'],
  ['cognito', 1, 4, 'lock', 'logo-mydigitalid', 'Amazon Cognito', 'MyDigital ID', 'Log masuk tunggal ikut peranan melalui MyDigital ID (persekutuan identiti). Tiada kata laluan disimpan dalam TAPIS.'],
  ['bayar', 2, 0, 'money', null, 'Permohonan & bayaran', 'FPX · DuitNow', 'Mengira bayaran pertama ikut kategori dan baki ikut durasi; menerima bayaran melalui gerbang pembayaran tempatan.'],
  ['gilir', 2, 1, 'layers', null, 'Aliran kerja & SLA', 'Amazon ECS', 'Enjin aliran kerja: cipta kes, SLA ikut jenis media, cadangan agihan AI dan jeda SLA semasa semakan kedua.'],
  ['sijil', 2, 2, 'cert', null, 'Perakuan A & B', 'QR unik setiap pawagam', 'Menjana Perakuan A selepas baki dibayar dan Perakuan B berkod QR unik bagi setiap pawagam yang dipilih.'],
  ['audit', 2, 3, 'doc', null, 'Jejak audit', 'AWS CloudTrail', 'Merekod setiap akses, tontonan, perkongsian klip dan keputusan untuk audit dan rayuan.'],
  ['notif', 2, 4, 'msg', null, 'Notifikasi', 'Amazon SES · SNS', 'Memaklumkan pemohon tentang status, bayaran baki dan Perakuan; memaklumkan ahli panel tentang klip dikongsi.'],
  ['proksi', 3, 0, 'layers', null, 'MediaConvert', 'AWS Elemental · proksi', 'Menukar DCP/MXF kepada proksi bertera air dan memecah filem kepada adegan untuk analisis.'],
  ['rekog', 3, 1, 'screen', null, 'Rekognition', 'Visual, teks & logo', 'Mengesan objek, senjata, kebogelan, teks pada skrin dan logo (termasuk logo halal) dalam bingkai dan poster.'],
  ['sage', 3, 2, 'brain', null, 'SageMaker', 'Model LPF & ucapan', 'Model setempat dilatih dengan keputusan LPF; transkripsi ucapan BM, Inggeris, Cina dan Tamil.'],
  ['bedrock', 3, 3, 'brain', null, 'Bedrock', '+ Knowledge Base', 'Model asas multimodal digabung Knowledge Base garis panduan LPF untuk menghuraikan penanda dan menyemak iklan.'],
  ['enjin', 3, 4, 'shield', null, 'Enjin peraturan LPF', 'Skor → klasifikasi', 'Menukar skor 8 kategori kepada cadangan klasifikasi; agama, isu sensitif dan LGBT ditanda "perlu pertimbangan panel".'],
  ['peti', 4, 0, 'lock', null, 'S3 Object Lock', 'Peti filem', 'Fail asal disimpan disulitkan dan tidak boleh diubah; hanya proksi bertera air dikeluarkan kepada panel.'],
  ['kms', 4, 1, 'lock', null, 'AWS KMS', 'Kunci dikawal LPF', 'Kunci penyulitan dipegang dan diputar di bawah kawalan LPF/KDN.'],
  ['tera', 4, 2, 'shield', null, 'Tera air forensik', 'Setiap tontonan', 'Menanam nama penonton, masa dan ID sesi dalam setiap strim dan klip dikongsi.'],
  ['aurora', 4, 3, 'data', null, 'Amazon Aurora', 'Rekod rasmi', 'Rekod rasmi setiap permohonan, laporan, keputusan, bayaran dan Perakuan.'],
  ['search', 4, 4, 'search', null, 'OpenSearch', 'Arkib & carian', 'Arkib keputusan lampau untuk konsistensi panel dan carian awam yang pantas.'],
  ['region', 5, 0, 'data', null, 'AWS Region Malaysia', 'ap-southeast-5', 'Semua data, model dan aplikasi berjalan dalam AWS Region Asia Pasifik (Malaysia).'],
  ['multiaz', 5, 1, 'layers', null, 'Multi-AZ', 'Ketersediaan & DR', 'Beberapa Availability Zone dalam Malaysia untuk ketersediaan tinggi dan pemulihan bencana.'],
  ['cw', 5, 2, 'chart', null, 'Pemantauan 24/7', 'CloudWatch · GuardDuty', 'Pemantauan prestasi dan ancaman sepanjang masa, dengan amaran kepada pasukan operasi.'],
  ['dx', 5, 3, 'code', null, 'Rangkaian kerajaan', 'Direct Connect · VPN', 'Sambungan peribadi ke rangkaian LPF/KDN untuk stesen panel dan bilik tayangan.'],
].map(([id, l, i, ic, logo, t, s, d]) => ({ id, l, i, ic, logo, t, s, d, x: (l === 5 ? AX4 : AX5)[i], y: AY[l] }));
const AN = Object.fromEntries(ARCH_NODES.map(n => [n.id, n]));
const ARCH_EDGES = [
  ['pengedar', 'portal', 'Mohon & bayar'], ['ppf', 'gilir', 'Terima & agih'], ['panel', 'stesen', 'Tonton & lapor'], ['pengerusi', 'papan', 'Lulus & pantau'], ['awam', 'api', 'Imbas QR'],
  ['portal', 'cognito', 'Sahkan identiti'], ['stesen', 'cognito', 'Sahkan identiti'], ['papan', 'cognito', 'Sahkan identiti'],
  ['portal', 'bayar', 'Bayaran pertama & baki'], ['portal', 'peti', 'Fail / pautan bahan'], ['peti', 'kms', 'Kunci penyulitan'], ['bayar', 'gilir', 'Cipta kes'], ['bayar', 'audit', 'Direkod'],
  ['gilir', 'proksi', 'Mula pra-saringan'], ['peti', 'proksi', 'Fail sumber'], ['proksi', 'rekog', 'Bingkai & imej'], ['proksi', 'sage', 'Audio & ucapan'], ['rekog', 'bedrock', 'Objek, teks, logo'],
  ['sage', 'enjin', 'Skor model LPF'], ['bedrock', 'enjin', 'Huraian & garis panduan'], ['search', 'enjin', 'Rujukan konsistensi'], ['enjin', 'gilir', 'Cadangan & penanda'],
  ['gilir', 'stesen', 'Agihan panel'], ['tera', 'stesen', 'Strim bertera air'], ['peti', 'tera', 'Proksi semakan'],
  ['stesen', 'papan', 'Laporan tapisan'], ['stesen', 'audit', 'Direkod'], ['stesen', 'sage', 'Sah / tidak sah → latihan'], ['papan', 'sijil', 'Diluluskan Pengerusi'], ['papan', 'audit', 'Direkod'],
  ['sijil', 'aurora', 'Rekod Perakuan'], ['sijil', 'notif', 'Maklumkan pemohon'], ['notif', 'portal', 'E-mel & SMS'], ['aurora', 'api', 'Data awam'], ['aurora', 'search', 'Indeks arkib'], ['aurora', 'papan', 'Statistik'], ['audit', 'papan', 'Log & laporan'],
  ['peti', 'region', 'Dihoskan'], ['aurora', 'region', 'Dihoskan'], ['sage', 'region', 'Berjalan di'], ['bedrock', 'region', 'Berjalan di'], ['kms', 'region', 'Kunci'],
  ['region', 'multiaz', 'Multi-AZ'], ['cw', 'region', 'Pemantauan'], ['dx', 'region', 'Sambungan peribadi'],
].map(([a, b, lb], k) => ({ k, a, b, lb }));
function edgeIdx(a, b) { return ARCH_EDGES.findIndex(e => e.a === a && e.b === b); }
const ARCH_FLOWS = {
  serah: { t: 'Permohonan & bahan', ic: 'upload', steps: [
    ['pengedar', 'portal', 'Studio Cahaya Timur log masuk dan memohon «Senja di Pelabuhan» sebagai Filem pawagam.'],
    ['portal', 'cognito', 'Identiti disahkan melalui Amazon Cognito dengan MyDigital ID.'],
    ['portal', 'bayar', 'Bayaran pertama ikut kategori (contoh RM500) dibayar melalui FPX.'],
    ['portal', 'peti', 'DCP diterima PPF dan disalin ke Amazon S3 Object Lock; checksum disahkan.'],
    ['peti', 'kms', 'Fail disulitkan dengan kunci AWS KMS di bawah kawalan LPF.'],
    ['bayar', 'gilir', 'Kes dicipta dengan SLA Filem pawagam.'],
    ['ppf', 'gilir', 'Urus setia PPF mengesahkan bahan fizikal diterima.'],
    ['bayar', 'audit', 'Permohonan dan bayaran direkod dalam AWS CloudTrail.']] },
  ai: { t: 'Pra-saringan Otak AI', ic: 'brain', steps: [
    ['gilir', 'proksi', 'Aliran kerja memulakan pra-saringan.'],
    ['peti', 'proksi', 'MediaConvert menghasilkan proksi dan memecah filem kepada adegan.'],
    ['proksi', 'rekog', 'Rekognition mengesan objek, senjata, teks dan logo dalam bingkai.'],
    ['proksi', 'sage', 'SageMaker mentranskripsi ucapan BM, Inggeris, Cina dan Tamil serta menilai adegan.'],
    ['rekog', 'bedrock', 'Bedrock menghuraikan penanda dengan rujukan Knowledge Base garis panduan LPF.'],
    ['sage', 'enjin', 'Skor 8 kategori dihantar ke enjin peraturan.'],
    ['bedrock', 'enjin', 'Huraian dan rujukan garis panduan dilampirkan pada setiap penanda.'],
    ['search', 'enjin', 'Keputusan lampau bagi filem serupa dirujuk untuk konsistensi.'],
    ['enjin', 'gilir', 'Cadangan dan penanda dihantar; agama, isu sensitif dan LGBT ditanda untuk pertimbangan panel.']] },
  putus: { t: 'Panel → Pengerusi', ic: 'user', steps: [
    ['ppf', 'gilir', 'Penyelaras meluluskan cadangan agihan AI dan menjadual tayangan.'],
    ['gilir', 'stesen', 'Filem muncul di Stesen Ketua Panel bersama penanda AI.'],
    ['panel', 'stesen', 'Tiga ahli menonton bersama; klip boleh dikongsi untuk pendapat.'],
    ['tera', 'stesen', 'Setiap strim dan klip bertera air nama penonton.'],
    ['stesen', 'sage', 'Penanda yang tidak disahkan bersama sebab menjadi data latihan semula.'],
    ['stesen', 'papan', 'Ketua Panel menghantar laporan tapisan kepada Pengerusi.'],
    ['pengerusi', 'papan', 'Pengerusi meluluskan laporan, atau semakan kedua bersama agensi.'],
    ['papan', 'audit', 'Kelulusan direkod.']] },
  awam: { t: 'Baki, Perakuan A & B', ic: 'cert', steps: [
    ['papan', 'sijil', 'Selepas kelulusan, pemohon diminta membayar baki.'],
    ['sijil', 'notif', 'Pemohon dimaklumkan dan membayar baki melalui portal.'],
    ['notif', 'portal', 'Keputusan dan Perakuan A dikeluarkan selepas baki diterima.'],
    ['sijil', 'aurora', 'Perakuan B: QR unik dijana bagi setiap pawagam dipilih.'],
    ['aurora', 'api', 'Rekod diterbitkan untuk semakan awam.'],
    ['awam', 'api', 'Penonton mengimbas QR di pawagam untuk mengesahkan klasifikasi dan lesen.']] },
  urus: { t: 'Pemantauan KDN', ic: 'chart', steps: [
    ['pengerusi', 'papan', 'Pengurusan membuka papan pemuka.'],
    ['papan', 'cognito', 'Akses disahkan ikut peranan.'],
    ['audit', 'papan', 'Log tindakan dan akses dipaparkan.'],
    ['aurora', 'papan', 'Statistik permohonan, kutipan, Perakuan B dan ketepatan AI dikemas kini.']] },
  infra: { t: 'AWS Malaysia', ic: 'data', steps: [
    ['peti', 'region', 'Peti filem di Amazon S3 dalam AWS Region Malaysia (ap-southeast-5).'],
    ['bedrock', 'region', 'Model AI berjalan dalam Region yang sama; kandungan tidak keluar negara.'],
    ['kms', 'region', 'Kunci kekal di bawah kawalan LPF/KDN.'],
    ['region', 'multiaz', 'Beberapa Availability Zone untuk ketersediaan tinggi dan pemulihan bencana.'],
    ['dx', 'region', 'Bilik tayangan LPF disambung melalui rangkaian peribadi.'],
    ['cw', 'region', 'CloudWatch dan GuardDuty memantau 24/7.']] },
};
function edgePath(e) {
  const A = AN[e.a], B = AN[e.b];
  if (A.l === B.l) { const s = A.x < B.x ? 1 : -1; const x1 = A.x + s * NW / 2, x2 = B.x - s * NW / 2, y = A.y; return `M${x1} ${y} C ${x1 + s * 30} ${y - 46}, ${x2 - s * 30} ${y - 46}, ${x2} ${y}`; }
  const down = B.y > A.y; const y1 = A.y + (down ? NH / 2 : -NH / 2), y2 = B.y + (down ? -NH / 2 : NH / 2); const my = (y1 + y2) / 2;
  const ox = (e.k % 5 - 2) * 6;
  return `M${A.x + ox} ${y1} C ${A.x + ox} ${my}, ${B.x + ox} ${my}, ${B.x + ox} ${y2}`;
}
function archState() {
  const nodes = new Set(), edges = new Set(); let cur = -1;
  if (ui.archFlow) { const F = ARCH_FLOWS[ui.archFlow]; F.steps.slice(0, ui.archStep + 1).forEach(([a, b], i) => { const k = edgeIdx(a, b); edges.add(k); nodes.add(a); nodes.add(b); if (i === ui.archStep) cur = k; }); }
  else if (ui.archSel) { nodes.add(ui.archSel); ARCH_EDGES.forEach(e => { if (e.a === ui.archSel || e.b === ui.archSel) { edges.add(e.k); nodes.add(e.a); nodes.add(e.b); } }); }
  return { nodes, edges, cur, any: nodes.size > 0 };
}
function archSVG() {
  const st = archState();
  const edgesSvg = ARCH_EDGES.map(e => { const on = st.edges.has(e.k), c = e.k === st.cur; const d = edgePath(e);
    return `<path class="ae ${on ? 'on' : ''} ${c ? 'cur' : ''} ${st.any && !on ? 'dim' : ''}" d="${d}"></path>${c ? `<circle r="6" fill="#FDE68A"><animateMotion dur="1.3s" repeatCount="indefinite" path="${d}"></animateMotion></circle>` : ''}`; }).join('');
  const labels = ARCH_EDGES.filter(e => st.edges.has(e.k)).map(e => { const A = AN[e.a], B = AN[e.b]; const x = (A.x + B.x) / 2, y = A.l === B.l ? A.y - 40 : (A.y + B.y) / 2; const w = e.lb.length * 6.4 + 18;
    return `<g class="al ${e.k === st.cur ? 'cur' : ''}"><rect x="${x - w / 2}" y="${y - 11}" width="${w}" height="22" rx="11"></rect><text x="${x}" y="${y + 4}" text-anchor="middle">${esc(e.lb)}</text></g>`; }).join('');
  const layers = ARCH_LAYERS.map(([t, s], l) => `<g class="alayer"><rect x="8" y="${AY[l] - 34}" width="1264" height="68" rx="16"></rect><text x="26" y="${AY[l] - 3}" class="lt1">${t}</text><text x="26" y="${AY[l] + 15}" class="lt2">${s}</text></g>`).join('');
  const nodesSvg = ARCH_NODES.map(n => { const on = st.nodes.has(n.id), sel = ui.archSel === n.id; const u = n.logo && img(n.logo);
    return `<g class="an ${n.l === 3 ? 'ai' : ''} ${on ? 'on' : ''} ${sel ? 'sel' : ''} ${st.any && !on ? 'dim' : ''}" data-act="archnode" data-id="${n.id}" role="button" tabindex="0" aria-label="${n.t}: ${n.s}">
      <rect x="${n.x - NW / 2}" y="${n.y - NH / 2}" width="${NW}" height="${NH}" rx="14"></rect>
      <rect class="aic" x="${n.x - NW / 2 + 10}" y="${n.y - 15}" width="30" height="30" rx="9"></rect>
      ${u ? `<image href="${u}" x="${n.x - NW / 2 + 13}" y="${n.y - 12}" width="24" height="24" preserveAspectRatio="xMidYMid meet"></image>` : `<g transform="translate(${n.x - NW / 2 + 16},${n.y - 9})" style="color:#E9DDFD">${I[n.ic]}</g>`}
      <text x="${n.x - NW / 2 + 50}" y="${n.y - 2}" class="t1">${n.t}</text><text x="${n.x - NW / 2 + 50}" y="${n.y + 14}" class="t2">${n.s}</text></g>`; }).join('');
  return `<svg viewBox="0 0 1280 720" role="img" aria-label="Rajah seni bina interaktif TAPIS">${layers}${edgesSvg}${nodesSvg}${labels}</svg>`;
}
function archPanel() {
  if (ui.archFlow) {
    const F = ARCH_FLOWS[ui.archFlow]; const s = F.steps[ui.archStep]; const A = AN[s[0]], B = AN[s[1]];
    return `<div class="apanel-h"><span class="ai-ic">${I[F.ic]}</span><span><small>Senario</small><b>${F.t}</b></span><span class="chip" style="margin-left:auto">Langkah ${ui.archStep + 1}/${F.steps.length}</span></div>
      <div class="hop"><span>${A.t}</span>${I.arrow}<span>${B.t}</span></div>
      <p class="anarr">${s[2]}</p>
      <div class="actl"><button class="btn btn-sm btn-gl" data-act="archprev" ${ui.archStep === 0 ? 'disabled' : ''}>${I.prev}Sebelum</button><button class="btn btn-sm btn-w" data-act="archplay">${ui.archPlaying ? I.pause + 'Jeda' : I.play + 'Main'}</button><button class="btn btn-sm btn-gl" data-act="archnext" ${ui.archStep >= F.steps.length - 1 ? 'disabled' : ''}>Seterusnya${I.next}</button></div>
      <ol class="asteps">${F.steps.map((x, i) => `<li><button class="${i === ui.archStep ? 'on' : i < ui.archStep ? 'done' : ''}" data-act="archstep" data-n="${i}"><span>${i + 1}</span>${AN[x[0]].t} → ${AN[x[1]].t}</button></li>`).join('')}</ol>`;
  }
  if (ui.archSel) {
    const n = AN[ui.archSel]; const inE = ARCH_EDGES.filter(e => e.b === n.id), outE = ARCH_EDGES.filter(e => e.a === n.id); const u = n.logo && img(n.logo);
    const li = (e, other) => `<li><button data-act="archnode" data-id="${other}"><b>${AN[other].t}</b><small>${esc(e.lb)}</small></button></li>`;
    return `<div class="apanel-h"><span class="ai-ic ${u ? 'logo' : ''}">${u ? `<img src="${u}" alt="">` : I[n.ic]}</span><span><small>${ARCH_LAYERS[n.l][0]}</small><b>${n.t}</b></span><button class="btn btn-sm btn-gl" style="margin-left:auto" data-act="archclear" aria-label="Tutup">${I.x}</button></div>
      <p class="anarr">${n.d}</p>
      ${inE.length ? `<div class="alist"><span>Menerima daripada (${inE.length})</span><ul>${inE.map(e => li(e, e.a)).join('')}</ul></div>` : ''}
      ${outE.length ? `<div class="alist"><span>Menghantar kepada (${outE.length})</span><ul>${outE.map(e => li(e, e.b)).join('')}</ul></div>` : ''}`;
  }
  return `<div class="apanel-h"><span class="ai-ic">${I.help}</span><span><small>Rajah interaktif</small><b>Teroka sambungan sistem</b></span></div>
    <p class="anarr">Klik mana-mana komponen untuk melihat apa yang ia terima dan hantar. Atau pilih senario di atas untuk melihat data bergerak melalui sistem, langkah demi langkah.</p>
    <div class="alegend"><span><i class="lg-on"></i>Sambungan aktif</span><span><i class="lg-cur"></i>Langkah semasa</span><span><i class="lg-ai"></i>Komponen AI</span></div>
    <div class="alist"><span>${ARCH_NODES.length} komponen · ${ARCH_EDGES.length} sambungan · ${Object.keys(ARCH_FLOWS).length} senario</span></div>
    <button class="btn btn-w btn-sm" data-act="archflow" data-k="serah">${I.play}Mulakan dengan permohonan</button>`;
}
function archInner() {
  return `<div class="aflows">${Object.entries(ARCH_FLOWS).map(([k, F]) => `<button class="afbtn" data-act="archflow" data-k="${k}" aria-pressed="${ui.archFlow === k}">${I[F.ic]}${F.t}</button>`).join('')}<button class="afbtn" data-act="archclear" aria-pressed="${!ui.archFlow && !ui.archSel}">${I.layers}Semua sambungan</button></div>
    <div class="agrid"><div class="asvg">${archSVG()}</div><aside class="apanel">${archPanel()}</aside></div>`;
}
function refreshArch() { document.querySelectorAll('[data-archbox]').forEach(el => { el.innerHTML = archInner(); }); }
function stopArch() { ui.archPlaying = false; if (ui.archTimer) { clearInterval(ui.archTimer); ui.archTimer = null; } }
function playArch() {
  stopArch(); ui.archPlaying = true;
  ui.archTimer = setInterval(() => {
    if (!document.querySelector('[data-archbox]') || !ui.archFlow) { stopArch(); return; }
    const n = ARCH_FLOWS[ui.archFlow].steps.length;
    if (ui.archStep >= n - 1) { stopArch(); refreshArch(); return; }
    ui.archStep++; refreshArch();
  }, 2600);
}
function secArch() {
  const db = img('data-centre');
  return `<section class="archsec" style="margin-top:28px" id="senibina"><div class="ab">${db ? `<img src="${db}" alt="">` : ''}</div><div class="arch-in">
    <span class="eyebrow" style="color:#D8B4FE">Seni bina sistem · interaktif</span><h2>Bagaimana keseluruhan sistem bersambung</h2>
    <p>Enam lapisan di atas AWS Region Malaysia, ${ARCH_NODES.length} komponen. Pilih senario untuk melihat aliran data dari permohonan hingga Perakuan, atau klik komponen untuk melihat sambungannya.</p>
    <div data-archbox>${archInner()}</div>
    <p class="arch-note">Seni bina cadangan untuk perbincangan. Seni bina keselamatan dimuktamadkan bersama pasukan IT LPF. Modul AI fasa 1 boleh berintegrasi melalui API dengan sistem LPF sedia ada secara berperingkat. Nama perkhidmatan milik Amazon Web Services.</p>
  </div></section>`;
}
