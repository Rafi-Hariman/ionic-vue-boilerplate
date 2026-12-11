/* Presentation-only prototype: no authentication, API, storage, or AI requests. */
const appName = 'Modul Interaktif';
const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const paths = {
  home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
  book: '<path d="M12 5v16M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2z"/>',
  test: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v4H9zM9 12h6M9 16h4"/>',
  chat: '<path d="M21 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 0 1 19 0Z"/><path d="M7 10h10M7 14h6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  poster:
    '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="10" cy="8" r="1"/><path d="m7 17 4-5 3 3 2-2 2 4"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 5"/>',
  chart: '<path d="M4 3v18h17M9 16v-5M14 16V7M19 16v-9"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  shield: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6z"/><path d="m8 12 3 3 5-6"/>',
  logout: '<path d="M10 3H4v18h6M9 12h12m-5-5 5 5-5 5"/>',
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.info}</svg>`;
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const link = (to, text, cls = '') =>
  `<a href="#${to}" class="${cls}" ${text.startsWith('<svg') ? `aria-label="${to === 'login' ? 'Back' : 'Buka ' + to}"` : ''}>${text}</a>`;
const button = (action, text, cls = 'btn btn-primary', extra = '') =>
  `<button type="button" data-action="${action}" class="${cls}" ${extra}>${text}</button>`;
const badge = (text, green = false) => `<span class="badge ${green ? 'badge-green' : ''}">${text}</span>`;
const info = (text, neutral = false) =>
  `<div class="info ${neutral ? 'neutral' : ''}">${icon('info')}<p>${text}</p></div>`;
const progress = (value) =>
  `<div class="progress-track" role="progressbar" aria-label="Progres" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"><div class="progress-fill" style="width:${value}%"></div></div>`;
const state = {
  stage: 'new',
  pre: false,
  media: [false, false, false],
  ai: 'pending',
  schedule: '',
  post: false,
  started: '',
  answers: {},
  question: 0,
  unit: 0,
  unitsRead: new Set([0]),
  videoEnded: false,
  posterEnd: false,
  scenario: 0,
  chat: [],
  feedback: false,
  search: '',
  filter: 'all',
  selectedPerson: 0,
  scoreVisible: false,
  notice: '',
};
const scenarios = ['Membangun rasa aman', 'Mendengarkan dengan tenang'];
const units = [
  [
    'Mengenal perlindungan anak',
    'Memahami tujuan pembelajaran',
    'Bagian ini memperkenalkan ruang lingkup pembelajaran perlindungan anak bagi guru PAUD. Pelajari materi secara bertahap, dengan waktu yang nyaman bagi Anda.',
  ],
  [
    'Pencegahan di lingkungan belajar',
    'Lingkungan yang mendukung',
    'Pada rancangan ini, satu unit memuat satu pokok bahasan agar materi mudah diikuti melalui ponsel. Konten lengkap akan mengikuti materi yang telah disetujui ahli.',
  ],
  [
    'Peran guru dan komunikasi',
    'Memberi ruang untuk didengar',
    'Unit ini direncanakan membahas peran guru serta komunikasi dalam lingkungan belajar. Ringkasan dan latihan akan disesuaikan dengan materi final yang divalidasi.',
  ],
  [
    'Dukungan dan tindak lanjut',
    'Menghubungkan pemahaman',
    'Anda telah mencapai unit terakhir dalam contoh desain ini. Dalam versi final, daftar isi dan jumlah unit akan mengikuti sumber materi yang disetujui.',
  ],
];
const questions = [
  {
    title: 'Apa tujuan utama rangkaian pembelajaran ini?',
    options: [
      'Meningkatkan pemahaman guru tentang perlindungan anak',
      'Menentukan diagnosis pada anak',
      'Menggantikan pendampingan profesional',
      'Menilai prestasi belajar anak',
    ],
  },
  {
    title: 'Apa yang sebaiknya digunakan saat mengikuti simulasi?',
    options: [
      'Identitas dan kejadian nyata',
      'Skenario fiktif yang tersedia',
      'Data pribadi peserta didik',
      'Alamat lengkap sekolah',
    ],
  },
  {
    title: 'Bagaimana materi pembelajaran dapat digunakan setelah rangkaian selesai?',
    options: [
      'Tidak dapat dibuka kembali',
      'Hanya tersedia untuk admin',
      'Dapat dipelajari kembali',
      'Harus membuat akun baru',
    ],
  },
];
const people = [
  {
    name: 'Rina Pratiwi',
    email: 'rina@example.test',
    status: 'Siap dijadwalkan',
    pre: 70,
    post: null,
    ai: 'Dilewati',
    ready: true,
  },
  {
    name: 'Dewi Lestari',
    email: 'dewi@example.test',
    status: 'Selesai',
    pre: 60,
    post: 80,
    ai: 'Selesai',
    ready: true,
  },
  {
    name: 'Siti Rahma',
    email: 'siti@example.test',
    status: 'Mempelajari materi',
    pre: 80,
    post: null,
    ai: 'Belum dimulai',
    ready: false,
  },
  {
    name: 'Ani Wulandari',
    email: 'ani@example.test',
    status: 'Menunggu jadwal',
    pre: 70,
    post: null,
    ai: 'Selesai',
    ready: true,
  },
];
const allMedia = () => state.media.every(Boolean);
const aiDone = () => state.ai !== 'pending';
const readyPost = () => allMedia() && aiDone() && state.stage === 'available';
function stagePreset(stage) {
  state.stage = stage;
  state.pre = stage !== 'new';
  state.media =
    stage === 'learning'
      ? [true, false, false]
      : ['waiting', 'scheduled', 'available', 'done'].includes(stage)
        ? [true, true, true]
        : [false, false, false];
  state.ai = ['waiting', 'scheduled', 'available', 'done'].includes(stage) ? 'skipped' : 'pending';
  state.post = stage === 'done';
  state.schedule = stage === 'scheduled' ? '2027-01-18T09:00' : '';
  state.started = '';
  state.question = 0;
  state.answers = {};
  state.chat = [];
  state.feedback = false;
  state.notice = '';
  state.unit = 0;
  state.unitsRead = new Set([0]);
  state.videoEnded = false;
  state.posterEnd = false;
  state.scoreVisible = false;
}
function navItems(admin) {
  return admin
    ? [
        ['admin', 'Dashboard', 'chart'],
        ['users', 'Data Pengguna', 'users'],
        ['tests', 'Hasil Tes', 'test'],
        ['export', 'Ekspor Data', 'download'],
      ]
    : [
        ['home', 'Beranda', 'home'],
        ['pretest', 'Pretest', 'test'],
        ['materials', 'Materi', 'book'],
        ['ai', 'Simulasi AI', 'chat'],
        ['posttest', 'Posttest', 'chart'],
      ];
}
function activeNav(page) {
  return ['module', 'video', 'poster'].includes(page)
    ? 'materials'
    : page === 'results'
      ? 'posttest'
      : page === 'person'
        ? 'users'
        : page === 'test-detail'
          ? 'tests'
          : page;
}
function nav(admin, page, cls) {
  return `<nav class="${cls} ${admin ? 'admin' : ''}" aria-label="Navigasi ${admin ? 'admin' : 'utama'}">${navItems(
    admin,
  )
    .map(
      ([id, label, img]) =>
        `<a href="#${id}" ${activeNav(page) === id ? 'aria-current="page"' : ''}>${icon(img)}<span>${label}</span></a>`,
    )
    .join('')}</nav>`;
}
function previewBar(auth = false) {
  return `<div class="preview-bar"><span><strong>Pratinjau desain</strong> · Semua data contoh</span><div class="preview-controls">${
    auth
      ? ''
      : `<label class="sr-only" for="preview-stage">Kondisi peserta</label><select id="preview-stage">${[
          ['new', 'Peserta baru'],
          ['learning', 'Materi berjalan'],
          ['waiting', 'Belum ada jadwal'],
          ['scheduled', 'Menunggu tanggal'],
          ['available', 'Posttest tersedia'],
          ['done', 'Rangkaian selesai'],
        ]
          .map(([v, t]) => `<option value="${v}" ${state.stage === v ? 'selected' : ''}>${t}</option>`)
          .join('')}</select>`
  }${link(auth ? 'admin' : isAdmin() ? 'home' : 'admin', auth ? 'Lihat desain admin' : isAdmin() ? 'Tampilan peserta' : 'Tampilan admin')}${auth ? '' : button('reset', 'Ulangi pratinjau', 'text-button')}</div></div>`;
}
const brand = () => `<span class="brand-mark">${icon('book')}</span><span>${appName}</span>`;
function isAdmin() {
  return ['admin', 'users', 'person', 'tests', 'test-detail', 'export'].includes(location.hash.slice(1));
}
function heading(title, sub, extra = '') {
  return `<header class="page-heading"><div><h1 tabindex="-1">${title}</h1><p>${sub}</p></div>${extra}</header>`;
}
function shell(page, body) {
  const admin = isAdmin();
  return `${previewBar()}<div class="shell"><aside class="sidebar"><a class="brand" href="#${admin ? 'admin' : 'home'}">${brand()}</a>${nav(admin, page, 'side-nav')}<div class="sidebar-bottom"><p class="preview-note">${admin ? 'Ruang peneliti' : 'Belajar selangkah demi selangkah'}</p>${link('login', `${icon('logout')} Keluar`, 'back-link')}</div></aside><div class="workspace"><header class="topbar"><a class="brand" href="#home">${brand()}</a><a class="account" href="#profile"><span>${admin ? 'Peneliti' : 'Rina Pratiwi'}</span><span class="avatar">${admin ? 'AD' : 'RP'}</span></a></header><main class="content" id="main">${body}<p class="footer-note">Mockup interaktif · Perubahan hanya untuk pratinjau dan hilang saat halaman dimuat ulang.</p></main></div></div>${nav(admin, page, 'bottom-nav')}`;
}
function authPage(signup) {
  document.documentElement.lang = 'en';
  return `<main class="auth-wrap" id="main"><section class="auth-panel" aria-label="Account access"><nav class="auth-back">${link(signup ? 'login' : 'home', icon('back'), 'icon-button')}</nav><header class="auth-title"><p class="auth-kicker">Your learning space</p><h1 tabindex="-1">${signup ? 'Create Account' : 'Log in'}</h1><p>${signup ? 'Create your account with Google to begin your learning journey.' : 'Continue with your Google account to access your learning journey.'}</p></header>${button('google', 'Google', 'btn btn-primary google-button')}<p class="auth-copy">Use your Google account to continue.</p><footer class="auth-footer">${signup ? 'Already have an account?' : 'Don’t have an account?'} ${link(signup ? 'login' : 'signup', signup ? 'Sign In here' : 'Sign Up here')}</footer></section></main>`;
}
function home() {
  const finished = [state.pre, ...state.media, aiDone(), state.post].filter(Boolean).length;
  let next = [
    'Mulai dari langkah pertama',
    'Kenali pemahaman awal Anda melalui pretest singkat. Tidak perlu terburu-buru.',
    'Mulai pretest',
    'pretest',
    'test',
  ];
  if (state.pre)
    next = !allMedia()
      ? [
          'Saatnya belajar dengan nyaman',
          'Baca modul, tonton video, dan pelajari e-poster sesuai ritme Anda.',
          'Lanjutkan materi',
          'materials',
          'book',
        ]
      : !aiDone()
        ? [
            'Coba percakapan dalam skenario fiktif',
            'Simulasi ini opsional. Anda juga dapat memilih untuk melewatinya.',
            'Lihat simulasi',
            'ai',
            'chat',
          ]
        : !state.post
          ? [
              'Satu langkah lagi menuju evaluasi',
              state.stage === 'available'
                ? 'Posttest sudah tersedia. Mulai saat Anda siap.'
                : state.schedule
                  ? 'Jadwal posttest Anda sudah ditentukan. Materi tetap dapat dibaca kembali.'
                  : 'Anda telah menyelesaikan pembelajaran. Jadwal posttest akan ditentukan peneliti.',
              state.stage === 'available' ? 'Mulai posttest' : 'Lihat jadwal',
              'posttest',
              'clock',
            ]
          : [
              'Terima kasih sudah belajar bersama',
              'Rangkaian Anda selesai. Materi tetap tersedia untuk dipelajari kembali.',
              'Lihat hasil evaluasi',
              'results',
              'check',
            ];
  return `${heading('Halo, Bu Rina.', 'Selamat datang kembali. Mari lanjutkan pembelajaran Anda.')}<div class="stack"><section class="card hero"><div><p class="eyebrow">${state.post ? 'Rangkaian selesai' : 'Langkah Anda berikutnya'}</p><h2>${next[0]}</h2><p style="margin-top:12px">${next[1]}</p><div class="hero-footer">${link(next[3], `${next[2]} ${icon('arrow')}`, 'btn btn-primary')}${badge(state.post ? 'Selesai' : state.pre ? 'Progres Anda tetap terlihat' : 'Sesuai ritme Anda', true)}</div></div><div class="hero-illustration">${icon(next[4])}</div></section><section class="card"><div class="section-label"><h2>Perjalanan Anda</h2><small>${finished} dari 6 langkah</small></div>${progress(Math.round((finished / 6) * 100))}<div class="journey">${[
    ['Pretest', 'Kenali pemahaman awal Anda', state.pre, true, 'pretest'],
    [
      'Materi pembelajaran',
      `${state.media.filter(Boolean).length} dari 3 media selesai`,
      allMedia(),
      state.pre,
      'materials',
    ],
    ['Simulasi AI', 'Opsional · ikut atau lewati', aiDone(), allMedia(), 'ai'],
    [
      'Posttest',
      state.post
        ? 'Evaluasi sudah selesai'
        : readyPost()
          ? 'Sudah tersedia'
          : state.schedule
            ? '18 Januari 2027 · 09.00 WIB'
            : 'Menunggu jadwal dari peneliti',
      state.post,
      readyPost(),
      'posttest',
    ],
  ]
    .map(
      ([t, d, done, open, to], i) =>
        `<div class="journey-item"><span class="step-number ${done ? 'done' : open ? 'active' : ''}">${done ? icon('check') : open ? i + 1 : icon('lock')}</span><div><h3>${t}</h3><p>${d}</p></div>${link(to, icon('arrow'))}</div>`,
    )
    .join(
      '',
    )}</div></section><section><div class="section-label"><h2>Ruang belajar Anda</h2>${link('materials', 'Lihat materi')}</div>${mediaCards()}</section></div>`;
}
function mediaCards() {
  return `<div class="grid-3">${[
    ['Modul Interaktif', 'Baca satu unit pada satu waktu.', 'book', 'module'],
    ['Video Materi', 'Belajar melalui tayangan ringkas.', 'video', 'video'],
    ['E-poster', 'Temukan kembali pokok bahasan.', 'poster', 'poster'],
  ]
    .map(
      ([t, d, img, to], i) =>
        `<article class="card media-card"><div class="media-art">${icon(img)}</div><div><h3>${t}</h3><p>${d}</p></div><div class="card-bottom">${badge(state.media[i] ? 'Selesai' : state.pre ? 'Belum selesai' : 'Terkunci', state.media[i])}${link(to, `Buka ${icon('arrow')}`)}</div></article>`,
    )
    .join('')}</div>`;
}
function locked(title, description, to, label) {
  return `<section class="card empty"><div class="large-icon">${icon('lock')}</div><h2>${title}</h2><p>${description}</p>${link(to, label, 'btn btn-primary')}</section>`;
}
function materials() {
  return `${heading('Materi pembelajaran', 'Tiga cara belajar, satu tujuan: memahami perlindungan anak.')}<div class="stack">${!state.pre ? locked('Selesaikan pretest terlebih dahulu', 'Setelah pretest, ketiga media pembelajaran akan terbuka.', 'pretest', 'Buka pretest') : info('Pelajari ketiga media hingga bagian akhir, lalu konfirmasikan selesai. Anda dapat membukanya kembali kapan saja.')}${mediaCards()}${allMedia() ? link('ai', `Lanjut ke Simulasi AI ${icon('arrow')}`, 'btn btn-primary') : ''}</div>`;
}
function testPage(type) {
  const pre = type === 'pretest';
  const done = pre ? state.pre : state.post;
  const title = pre ? 'Pretest' : 'Posttest';
  if (!pre && !state.post && !readyPost()) return waiting();
  if (done)
    return `${heading(title, 'Status evaluasi Anda')}<section class="card empty"><div class="large-icon">${icon('check')}</div><h2>${title} sudah selesai</h2><p>Terima kasih. Anda tidak perlu mengisi ulang evaluasi ini.</p>${link(pre ? 'materials' : 'results', pre ? 'Lanjut ke materi' : 'Lihat hasil evaluasi', 'btn btn-primary')}</section>`;
  if (state.started !== type)
    return `${heading(title, pre ? 'Sebelum belajar, mari kenali pemahaman awal Anda.' : 'Setelah belajar, mari tinjau kembali pemahaman Anda.')}<div class="focus-wrap stack">${info('Contoh soal untuk pratinjau desain. Bukan instrumen penelitian final.')}<section class="card"><p class="eyebrow">${title} · 3 soal contoh</p><h2>Luangkan waktu yang nyaman</h2><p>Setiap layar menampilkan satu soal. Pilih jawaban yang paling sesuai dengan pemahaman Anda.</p><div class="journey"><div class="journey-item"><span class="step-number">1</span><p>Baca soal dengan tenang.</p></div><div class="journey-item"><span class="step-number">2</span><p>Pilih satu jawaban, lalu lanjutkan.</p></div><div class="journey-item"><span class="step-number">3</span><p>Periksa dan konfirmasikan pengiriman.</p></div></div>${button('start-test', `Mulai ${title.toLowerCase()} ${icon('arrow')}`, 'btn btn-primary btn-full', `data-type="${type}"`)}<p class="footer-note">Pada mockup, jawaban hanya ditahan selama halaman terbuka.</p></section></div>`;
  const q = questions[state.question];
  return `${link(pre ? 'home' : 'posttest', `${icon('back')} Keluar dari contoh tes`, 'back-link')}<div class="focus-wrap stack">${info('Soal dummy · pratinjau desain')}<section class="card test-card"><div class="test-meta"><span>${title}</span><span>Soal ${state.question + 1} dari ${questions.length}</span></div>${progress(Math.round(((state.question + 1) / questions.length) * 100))}<h1 class="question" tabindex="-1">${q.title}</h1><fieldset style="border:0;padding:0;margin:0"><legend class="sr-only">Pilih satu jawaban</legend><div class="options">${q.options.map((o, i) => `<label class="option"><input type="radio" name="answer" value="${i}" ${state.answers[state.question] === i ? 'checked' : ''}><span><span class="letter">${String.fromCharCode(65 + i)}.</span> ${o}</span></label>`).join('')}</div></fieldset><div class="actions">${button('previous', 'Sebelumnya', 'btn btn-outline', state.question === 0 ? 'disabled' : '')}${button(state.question === questions.length - 1 ? 'submit-test' : 'next-question', state.question === questions.length - 1 ? 'Kirim jawaban' : `Berikutnya ${icon('arrow')}`, 'btn btn-primary', state.answers[state.question] === undefined ? 'disabled' : '')}</div><p class="save-note" style="margin-top:20px">${icon('check')}<span>${state.answers[state.question] === undefined ? 'Pilih jawaban untuk melanjutkan' : 'Pilihan tercatat di pratinjau ini'}</span></p></section></div>`;
}
function waiting() {
  const prereq = allMedia() && aiDone();
  return `${heading('Posttest', 'Lihat kesiapan dan jadwal evaluasi Anda.')}<div class="focus-wrap stack">${!prereq ? locked('Masih ada langkah pembelajaran', 'Selesaikan ketiga media, lalu ikuti atau lewati Simulasi AI untuk melanjutkan.', 'materials', 'Lihat progres materi') : `<section class="card empty"><div class="large-icon">${icon('clock')}</div><span class="badge badge-green">Pembelajaran selesai</span><h2>${state.schedule ? 'Sampai jumpa di posttest' : 'Jadwal belum ditentukan'}</h2><p>${state.schedule ? 'Posttest akan tersedia sesuai jadwal berikut. Sambil menunggu, Anda dapat membaca materi kembali.' : 'Peneliti akan menentukan jadwal posttest Anda. Anda tidak perlu mengulang tahap yang sudah selesai.'}</p>${state.schedule ? '<div class="date-block"><small>Posttest dibuka pada</small><strong>18 Januari 2027</strong><span>09.00 WIB · Asia/Jakarta</span></div>' : ''}${link('materials', 'Baca materi kembali', 'btn btn-primary')}</section>`}${info('Tanggal dan kondisi ketersediaan di halaman ini adalah contoh presentasi. Gunakan pemilih kondisi di atas untuk meninjau desain lainnya.', true)}</div>`;
}
function materialPage(page) {
  if (!state.pre)
    return `${heading('Materi pembelajaran', 'Belajar sesuai urutan Anda.')}${locked('Materi belum terbuka', 'Isi pretest terlebih dahulu untuk memulai pembelajaran.', 'pretest', 'Buka pretest')}`;
  if (page === 'module') return modulePage();
  const video = page === 'video',
    complete = state.media[video ? 1 : 2];
  return `${link('materials', `${icon('back')} Semua materi`, 'back-link')}${heading(video ? 'Video Materi' : 'E-poster', video ? 'Ruang untuk menonton, memahami, dan mengingat.' : 'Ringkasan visual untuk dipelajari kembali.', badge(complete ? 'Selesai' : 'Belum selesai', complete))}<div class="focus-wrap stack"><section class="card">${video ? `<div class="video-frame"><div><p class="eyebrow">Pratinjau pemutar video</p>${button('play-video', icon(state.videoEnded ? 'check' : 'video'), '', 'aria-label="Tinjau pemutar video"')}<h2>${state.videoEnded ? 'Contoh tayangan berakhir' : 'Video pembelajaran'}</h2><p>Media final ditampilkan di sini</p></div></div><div class="video-status"><small>${state.videoEnded ? '03:53 / 03:53' : '00:00 / 03:53'} · Durasi contoh</small>${button('end-video', 'Tinjau kondisi video berakhir', 'text-button')}</div>${progress(state.videoEnded ? 100 : 0)}<p class="footer-note">Pemutar ilustratif tanpa video atau koneksi Google Drive.</p>` : `<p class="eyebrow">Contoh tata letak · aset final belum tersedia</p>${button('zoom-poster', 'Perbesar / perkecil', 'text-button')}<div class="poster" id="poster-art"><span class="brand-mark" style="margin:auto">${icon('shield')}</span><h2>Ruang aman untuk tumbuh</h2><p>Contoh hierarki poster pembelajaran</p><div class="poster-items">${['Kenali materi', 'Bangun pemahaman', 'Pelajari kembali'].map((t, i) => `<div class="poster-item"><span class="step-number active">${i + 1}</span><strong>${t}</strong></div>`).join('')}</div><small>Ilustrasi desain, bukan materi edukasi final.</small></div>${button('poster-end', state.posterEnd ? 'Bagian akhir sudah ditinjau' : 'Saya sudah melihat bagian akhir', 'btn btn-outline')}`}</section>${info(video ? 'Setelah tayangan berakhir, gunakan tombol di bawah untuk mengonfirmasi selesai.' : 'Aset poster asli menunggu klien. Konfirmasi di sini hanya memperagakan alur desain.')}${button(video ? 'complete-video' : 'complete-poster', complete ? 'Materi sudah ditandai selesai' : 'Konfirmasi selesai', 'btn btn-primary btn-full', complete || (video ? !state.videoEnded : !state.posterEnd) ? 'disabled' : '')}</div>`;
}
function modulePage() {
  const unit = units[state.unit];
  return `${link('materials', `${icon('back')} Semua materi`, 'back-link')}${heading('Modul Interaktif', 'Baca perlahan. Anda bisa kembali ke unit sebelumnya.', badge(state.media[0] ? 'Selesai' : `${state.unitsRead.size} / ${units.length} unit contoh`, state.media[0]))}<div class="reader-layout"><aside class="card"><h2 style="margin-bottom:16px">Daftar isi</h2><nav class="contents-list" aria-label="Unit modul">${units.map((u, i) => button('unit', `<span>${i + 1}.</span> ${u[0]}`, i === state.unit ? 'active' : '', `data-unit="${i}" ${i === state.unit ? 'aria-current="page"' : ''}`)).join('')}</nav></aside><article class="card reader"><p class="eyebrow">Unit ${state.unit + 1} dari ${units.length} · Konten contoh</p>${progress(Math.round((state.unitsRead.size / units.length) * 100))}<h2>${unit[0]}</h2><p>${unit[2]}</p><div class="reading-note info">${icon('book')}<p>${unit[1]}. Struktur ini memberi ruang pada satu pokok bahasan di setiap halaman.</p></div><h3>Ruang refleksi</h3><p>Bagian apa yang ingin Anda pahami lebih lanjut? Gunakan pertanyaan ini sebagai jeda sebelum melanjutkan.</p><details><summary>Tentang isi pratinjau</summary><p>Ini contoh tata letak pembaca. Konten materi final, jumlah unit, dan latihan mengikuti dokumen sumber serta validasi ahli.</p></details><div class="actions">${button('unit-prev', `${icon('back')} Sebelumnya`, 'btn btn-outline', state.unit === 0 ? 'disabled' : '')}${state.unit === units.length - 1 ? button('complete-module', state.media[0] ? 'Sudah selesai' : 'Konfirmasi selesai', 'btn btn-primary', state.media[0] || state.unitsRead.size < units.length ? 'disabled' : '') : button('unit-next', `Berikutnya ${icon('arrow')}`)}</div>${state.unit === units.length - 1 && state.unitsRead.size < units.length ? '<p class="footer-note">Buka semua unit terlebih dahulu untuk mengonfirmasi selesai.</p>' : ''}</article></div>`;
}
function aiPage() {
  if (!allMedia())
    return `${heading('Simulasi AI', 'Latihan percakapan, dalam ruang yang aman.')}${locked('Selesaikan materi terlebih dahulu', 'Pelajari modul, video, dan e-poster sebelum memilih mengikuti atau melewati simulasi.', 'materials', 'Lanjutkan materi')}`;
  return `${heading('Simulasi AI', 'Berlatih melalui skenario fiktif. Bagian ini bersifat opsional.', badge(state.ai === 'completed' ? 'Selesai' : state.ai === 'skipped' ? 'Dilewati' : 'Opsional', aiDone()))}<div class="stack">${info('Gunakan skenario fiktif saja. Jangan masukkan nama anak, lokasi, pelaku, atau rincian kasus nyata.')}<div class="chat-layout"><section class="card">${state.feedback ? `<div class="empty"><div class="large-icon">${icon('check')}</div><h2>Terima kasih sudah berlatih</h2><p>Area ini menampilkan umpan balik berdasarkan rubrik yang disetujui. Teks saat ini hanya contoh tata letak, bukan penilaian jawaban Anda.</p>${link('posttest', 'Lihat langkah berikutnya', 'btn btn-primary')}</div><details><summary>Lihat percakapan contoh</summary>${state.chat.map((m) => `<div class="bubble ${m.user ? 'user' : ''}" style="margin-top:12px"><small>${m.user ? 'Anda · guru' : 'Anak · skenario fiktif'}</small>${esc(m.text)}</div>`).join('')}</details>` : `<div class="section-label"><div><p class="eyebrow">Skenario ${state.scenario + 1}</p><h2>${scenarios[state.scenario]}</h2></div>${icon('chat')}</div><p>Anda berperan sebagai guru. Tokoh anak dalam contoh ini sepenuhnya fiktif.</p><div class="chat-thread" role="log" aria-label="Percakapan contoh"><div class="bubble"><small>Anak · skenario fiktif</small>Bu Guru, bolehkah saya bercerita? Saya merasa kurang nyaman.</div>${state.chat.map((m) => `<div class="bubble ${m.user ? 'user' : ''}"><small>${m.user ? 'Anda · guru' : 'Anak · skenario fiktif'}</small>${esc(m.text)}</div>`).join('')}</div><form id="chat-form" class="composer"><label for="chat-input">Balasan Anda sebagai guru</label><textarea id="chat-input" maxlength="300" placeholder="Tulis balasan untuk tokoh fiktif…" required ${state.chat.filter((m) => m.user).length >= 3 ? 'disabled' : ''}></textarea><div class="section-label"><small id="char-count">0 / 300 karakter</small><small>${state.chat.filter((m) => m.user).length} / 3 balasan contoh</small></div>${button('send-chat', `Kirim ${icon('arrow')}`, 'btn btn-primary', state.chat.filter((m) => m.user).length >= 3 ? 'disabled' : '')}<p class="preview-note">Balasan sudah ditentukan untuk demonstrasi. Tidak terhubung ke AI.</p></form>${state.chat.filter((m) => m.user).length >= 3 ? button('finish-ai', 'Lihat contoh umpan balik', 'btn btn-secondary btn-full', 'style="margin-top:16px"') : ''}`}</section><aside class="stack" style="align-content:start"><section class="card"><h2>Pilih skenario</h2><div class="contents-list" style="margin-top:16px">${scenarios.map((s, i) => button('scenario', s, state.scenario === i ? 'active' : '', `data-scenario="${i}"`)).join('')}</div></section><section class="card"><h3>Ingin melewati?</h3><p>Anda tetap dapat melanjutkan rangkaian tanpa mengikuti simulasi.</p>${button('skip-ai', 'Lewati simulasi', 'text-button')}</section></aside></div></div>`;
}
function results() {
  return `${heading('Hasil Evaluasi', 'Rangkuman perjalanan belajar Anda.')}<div class="focus-wrap stack">${!state.post ? locked('Hasil belum tersedia', 'Hasil evaluasi dapat ditinjau setelah posttest selesai.', 'posttest', 'Lihat status posttest') : `<section class="card"><div class="person-identity"><span class="avatar">RP</span><div><h2>Rina Pratiwi</h2><p>rina@example.test</p></div></div><div class="info" style="margin:24px 0">${icon('check')}<p>Pretest dan posttest selesai. Terima kasih atas waktu yang Anda luangkan.</p></div>${state.scoreVisible ? `<p class="eyebrow">Contoh tampilan bila skor diizinkan</p><div class="score-grid"><div class="score"><small>Skor Pretest</small><strong>60</strong><small>6 / 10 benar</small></div><div class="score"><small>Skor Posttest</small><strong>80</strong><small>8 / 10 benar</small></div><div class="score"><small>Perubahan</small><strong>+20</strong><small>Meningkat 20 poin</small></div></div><p class="footer-note">Angka ilustratif untuk presentasi, bukan hasil jawaban contoh Anda.</p>` : '<h3>Rangkaian Anda telah selesai</h3><p>Penayangan skor mengikuti kebijakan penelitian yang masih perlu ditetapkan.</p>'}${button('toggle-score', state.scoreVisible ? 'Tinjau desain skor tersembunyi' : 'Tinjau desain skor ditampilkan', 'text-button')}<hr style="border:0;border-top:1px solid var(--app-canvas);margin:24px 0"><h3>Materi yang dapat dipelajari kembali</h3><p>Modul, video, dan e-poster tetap tersedia untuk Anda.</p><div class="actions">${link('materials', 'Buka materi', 'btn btn-primary')}${link('home', 'Kembali ke beranda', 'btn btn-outline')}</div></section>`}</div>`;
}
function admin() {
  return `${heading('Dashboard', 'Gambaran ringkas perjalanan peserta penelitian.', badge('Data contoh'))}<div class="stack"><div class="stat-grid">${[
    ['24', 'Total pengguna', 'users'],
    ['20', 'Pretest selesai', 'test'],
    ['14', 'Materi selesai', 'book'],
    ['8', 'Posttest selesai', 'check'],
  ]
    .map(([n, t, i]) => `<section class="card stat">${icon(i)}<strong>${n}</strong><p>${t}</p></section>`)
    .join(
      '',
    )}</div><section class="card hero"><div><p class="eyebrow">Perlu perhatian Anda</p><h2>4 peserta siap dijadwalkan</h2><p>Materi sudah selesai dan pilihan simulasi telah dituntaskan. Tentukan jadwal posttest masing-masing peserta.</p><div class="hero-footer">${link('users', `Lihat data pengguna ${icon('arrow')}`, 'btn btn-primary')}</div></div><div class="hero-illustration">${icon('clock')}</div></section><section class="card"><h2>Status pembelajaran</h2><div class="journey">${[
    ['Simulasi selesai', '6 peserta'],
    ['Simulasi dilewati', '8 peserta'],
    ['Menunggu jadwal posttest', '4 peserta'],
    ['Posttest tersedia', '2 peserta'],
  ]
    .map(
      ([a, b]) =>
        `<div class="journey-item"><span class="step-number">${icon('check')}</span><h3>${a}</h3>${badge(b)}</div>`,
    )
    .join(
      '',
    )}</div><p class="footer-note">Agregat ilustratif untuk memperagakan hierarki informasi.</p></section></div>`;
}
function toolbar() {
  return `<div class="toolbar"><label><span class="sr-only">Cari nama atau email</span><input id="person-search" type="search" placeholder="Cari nama atau email…" value="${esc(state.search)}"></label><label><span class="sr-only">Filter status</span><select class="field" id="person-filter"><option value="all">Semua status</option>${['Siap dijadwalkan', 'Selesai', 'Mempelajari materi', 'Menunggu jadwal'].map((s) => `<option ${state.filter === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label></div>`;
}
function rows(resultsView = false) {
  const filtered = people
    .map((p, i) => ({ ...p, id: i }))
    .filter(
      (p) =>
        (p.name + ' ' + p.email).toLowerCase().includes(state.search.toLowerCase()) &&
        (state.filter === 'all' || state.filter === p.status),
    );
  return filtered.length
    ? filtered
        .map(
          (p) =>
            `<article class="card person-row"><div class="person-identity"><span class="avatar">${p.name
              .split(' ')
              .map((n) => n[0])
              .join(
                '',
              )}</span><div><h2 style="font-size:18px">${p.name}</h2><p>${p.email}</p></div></div><div class="person-detail">${resultsView ? `<div><small>Pretest / Posttest</small><h3>${p.pre} / ${p.post ?? '—'}</h3></div>${badge(p.post === null ? 'Posttest belum selesai' : `+${p.post - p.pre} poin`, p.post !== null)}` : badge(p.status, p.ready)}</div><div class="row-action">${button(resultsView ? 'test-detail' : 'person', 'Lihat detail', 'btn btn-outline', `data-person="${p.id}"`)}${!resultsView ? button('schedule', 'Atur jadwal', 'btn btn-secondary', `data-person="${p.id}" ${!p.ready ? 'disabled title="Materi dan simulasi belum tuntas"' : ''}`) : ''}</div></article>`,
        )
        .join('')
    : `<section class="card empty"><h2>Pengguna tidak ditemukan</h2><p>Coba nama lain atau tampilkan semua status.</p>${button('clear-search', 'Hapus pencarian', 'btn btn-secondary')}</section>`;
}
function users(resultsView = false) {
  return `${heading(resultsView ? 'Hasil Tes' : 'Data Pengguna', resultsView ? 'Tinjau evaluasi dan perbandingan skor peserta.' : 'Temukan peserta, periksa progres, dan atur jadwal posttest.')} ${toolbar()}<p class="preview-note" style="margin-bottom:16px">4 profil fiktif · nama dan email untuk demonstrasi</p><div class="data-list" id="person-rows">${rows(resultsView)}</div>${state.notice ? `<p class="success" role="status">${esc(state.notice)}</p>` : ''}`;
}
function person(detailTest = false) {
  const p = people[state.selectedPerson];
  return `${link(detailTest ? 'tests' : 'users', `${icon('back')} ${detailTest ? 'Hasil Tes' : 'Data Pengguna'}`, 'back-link')}${heading(p.name, p.email, badge(p.status, p.ready))}<div class="stack"><section class="card"><h2>${detailTest ? 'Ringkasan hasil' : 'Progres pembelajaran'}</h2><div class="detail-grid" style="margin-top:20px">${(detailTest
    ? [
        ['Skor Pretest', p.pre],
        ['Skor Posttest', p.post ?? 'Belum tersedia'],
        ['Perubahan skor', p.post === null ? 'Belum tersedia' : `Meningkat ${p.post - p.pre} poin`],
        ['Waktu tes', '18 Januari 2027 · contoh'],
      ]
    : [
        ['Pretest', 'Selesai'],
        ['Modul Interaktif', 'Selesai'],
        ['Video Materi', p.ready ? 'Selesai' : 'Belum selesai'],
        ['E-poster', p.ready ? 'Selesai' : 'Belum selesai'],
        ['Simulasi AI', p.ai],
        ['Posttest', p.post !== null ? 'Selesai' : 'Belum selesai'],
      ]
  )
    .map(([a, b]) => `<div><small>${a}</small><strong>${b}</strong></div>`)
    .join(
      '',
    )}</div></section>${detailTest ? `<section class="card"><h2>Jawaban per soal</h2><p class="muted">Contoh struktur tinjauan · soal dummy</p><div class="journey">${questions.map((q, i) => `<div class="journey-item"><span class="step-number">${i + 1}</span><div><h3>${q.title}</h3><p>Pretest: pilihan A · Posttest: ${p.post === null ? 'belum tersedia' : 'pilihan C'}</p></div></div>`).join('')}</div><p class="footer-note">Mulai: 09.00 WIB · Selesai: 09.08 WIB · Waktu ilustratif.</p></section>` : `<section class="card"><h2>Jadwal Posttest</h2><p>${p.ready ? 'Peserta telah memenuhi prasyarat untuk dijadwalkan.' : 'Selesaikan materi dan pilihan simulasi sebelum menjadwalkan posttest.'}</p><p style="margin-top:12px">${p.schedule ? esc(p.schedule.replace('T', ' · ')) + ' WIB' : 'Jadwal belum ditentukan'}</p>${button('schedule', 'Atur jadwal posttest', 'btn btn-primary', `data-person="${state.selectedPerson}" style="margin-top:20px" ${!p.ready ? 'disabled' : ''}`)}</section>`}</div>`;
}
function exportPage() {
  return `${heading('Ekspor Data', 'Siapkan data evaluasi untuk ditinjau dan dianalisis.')}<div class="focus-wrap stack"><section class="card"><p class="eyebrow">CSV · kompatibel dengan Excel</p><h2>Data evaluasi peserta</h2><p>Pratinjau unduhan berisi empat profil fiktif. Tidak memuat transkrip Simulasi AI.</p><div class="export-columns">${['Nama', 'Email contoh', 'Status tahap', 'Skor pretest', 'Skor posttest', 'Perubahan skor', 'Jadwal posttest'].map((t) => `<span>${t}</span>`).join('')}</div>${button('export', `${icon('download')} Unduh CSV contoh`, 'btn btn-primary btn-full')}<p id="export-status" class="footer-note" role="status">Tidak ada data penelitian nyata pada mockup ini.</p></section>${info('Gunakan hasil unduhan hanya untuk meninjau format. Nilai dan identitas di dalamnya merupakan ilustrasi.', true)}</div>`;
}
function profile() {
  return `${heading('Akun Anda', 'Kenali akun yang digunakan pada perangkat ini.')}<div class="focus-wrap"><section class="card"><div class="person-identity"><span class="avatar">RP</span><h2>Rina Pratiwi</h2></div><dl class="profile-info"><div><dt>Email</dt><dd>rina@example.test</dd></div><div><dt>Akses akun</dt><dd>Google · contoh desain</dd></div></dl>${info('Menggunakan perangkat bersama? Keluar setelah selesai belajar.')}${button('logout', `${icon('logout')} Keluar`, 'btn btn-outline btn-full', 'style="margin-top:24px"')}</section></div>`;
}
function render(focus = true) {
  const page = location.hash.slice(1) || 'login';
  document.documentElement.lang = ['login', 'signup'].includes(page) ? 'en' : 'id';
  document.title = ['login', 'signup'].includes(page)
    ? page === 'signup'
      ? 'Create Account'
      : 'Log in'
    : `${appName} · Pratinjau desain`;
  const pages = {
    home,
    pretest: () => testPage('pretest'),
    posttest: () => testPage('posttest'),
    materials,
    module: () => materialPage('module'),
    video: () => materialPage('video'),
    poster: () => materialPage('poster'),
    ai: aiPage,
    results,
    admin,
    users: () => users(),
    tests: () => users(true),
    person: () => person(),
    'test-detail': () => person(true),
    export: exportPage,
    profile,
  };
  app.innerHTML = ['login', 'signup'].includes(page)
    ? authPage(page === 'signup')
    : shell(page, (pages[page] || home)());
  if (focus) {
    window.scrollTo(0, 0);
    document.querySelector('h1')?.focus({ preventScroll: true });
  }
  bind();
}
function announce(text) {
  document.querySelector('#announcer').textContent = text;
}
function modal(title, body, confirm, onConfirm) {
  dialog.innerHTML = `<h2 id="dialog-title">${title}</h2>${body}<div class="actions"><button class="btn btn-outline" id="cancel-dialog">Batal</button><button class="btn btn-primary" id="confirm-dialog">${confirm}</button></div>`;
  dialog.showModal();
  dialog.querySelector('#cancel-dialog').onclick = () => dialog.close();
  dialog.querySelector('#confirm-dialog').onclick = () => {
    if (onConfirm() !== false) dialog.close();
  };
}
function scheduleModal(id) {
  const p = people[id];
  modal(
    'Atur jadwal posttest',
    `<p>Untuk <strong>${p.name}</strong>. Tanggal dan waktu menggunakan WIB (Asia/Jakarta).</p><label class="field-label">Tanggal<input id="schedule-date" type="date" value="${p.schedule?.slice(0, 10) || '2027-01-18'}" required></label><label class="field-label">Waktu WIB<input id="schedule-time" type="time" value="${p.schedule?.slice(11) || '09:00'}" required></label><p class="preview-note">Hanya memperagakan pengaturan jadwal pada data contoh.</p><p id="schedule-error" class="error-text" role="alert"></p>`,
    'Terapkan contoh',
    () => {
      const date = dialog.querySelector('#schedule-date'),
        time = dialog.querySelector('#schedule-time');
      if (!date.checkValidity() || !time.checkValidity()) {
        dialog.querySelector('#schedule-error').textContent = 'Pilih tanggal dan waktu yang valid.';
        return false;
      }
      p.schedule = `${date.value}T${time.value}`;
      p.status = 'Menunggu jadwal';
      state.notice = `Contoh jadwal ${p.name} diperbarui: ${date.value} · ${time.value} WIB.`;
      render(false);
      announce(state.notice);
    },
  );
}
function bind() {
  document.querySelector('#preview-stage')?.addEventListener('change', (e) => {
    stagePreset(e.target.value);
    render();
  });
  document
    .querySelectorAll('[data-action]')
    .forEach((el) => el.addEventListener('click', () => act(el.dataset.action, el)));
  document.querySelectorAll('input[name=answer]').forEach((el) =>
    el.addEventListener('change', () => {
      state.answers[state.question] = Number(el.value);
      render(false);
      document.querySelector(`input[value="${el.value}"]`)?.focus();
      announce('Pilihan tercatat di pratinjau.');
    }),
  );
  document.querySelector('#person-search')?.addEventListener('input', (e) => {
    state.search = e.target.value;
    updateRows();
  });
  document.querySelector('#person-filter')?.addEventListener('change', (e) => {
    state.filter = e.target.value;
    updateRows();
  });
  document.querySelector('#chat-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    sendChat();
  });
  document.querySelector('#chat-input')?.addEventListener('input', (e) => {
    document.querySelector('#char-count').textContent = `${e.target.value.length} / 300 karakter`;
  });
}
function updateRows() {
  document.querySelector('#person-rows').innerHTML = rows(location.hash === '#tests');
  document
    .querySelectorAll('#person-rows [data-action]')
    .forEach((el) => el.addEventListener('click', () => act(el.dataset.action, el)));
}
function sendChat() {
  const input = document.querySelector('#chat-input');
  if (!input || !input.value.trim()) {
    input?.reportValidity();
    return;
  }
  state.chat.push(
    { user: true, text: input.value.trim() },
    {
      user: false,
      text:
        [
          'Terima kasih, Bu Guru. Saya ingin bercerita pelan-pelan.',
          'Saya merasa lebih nyaman ketika didengarkan.',
          'Bolehkah saya melanjutkan cerita saya?',
        ][state.chat.filter((m) => m.user).length] || 'Terima kasih sudah mendengarkan.',
    },
  );
  render(false);
  const thread = document.querySelector('.chat-thread');
  thread.scrollTop = thread.scrollHeight;
  document.querySelector('#chat-input')?.focus();
  announce('Balasan contoh ditambahkan.');
}
function act(action, el) {
  switch (action) {
    case 'google':
      location.hash = 'home';
      break;
    case 'reset':
      stagePreset('new');
      render();
      break;
    case 'start-test':
      state.started = el.dataset.type;
      state.question = 0;
      state.answers = {};
      render();
      break;
    case 'previous':
      state.question--;
      render();
      break;
    case 'next-question':
      state.question++;
      render();
      break;
    case 'submit-test':
      modal(
        'Kirim jawaban?',
        `<p>Semua ${questions.length} soal contoh telah dijawab. Anda akan melihat desain tahap berikutnya.</p><p class="footer-note">Tidak ada jawaban yang dikirim ke server.</p>`,
        'Ya, lanjutkan',
        () => {
          if (state.started === 'pretest') {
            state.pre = true;
            state.stage = 'learning';
            location.hash = 'materials';
          } else {
            state.post = true;
            state.stage = 'done';
            location.hash = 'results';
          }
          state.started = '';
        },
      );
      break;
    case 'unit':
      state.unit = Number(el.dataset.unit);
      state.unitsRead.add(state.unit);
      render(false);
      break;
    case 'unit-prev':
      state.unit--;
      state.unitsRead.add(state.unit);
      render(false);
      break;
    case 'unit-next':
      state.unit++;
      state.unitsRead.add(state.unit);
      render(false);
      break;
    case 'complete-module':
      state.media[0] = true;
      announce('Contoh modul selesai.');
      location.hash = 'materials';
      break;
    case 'play-video':
      modal(
        'Pratinjau pemutar video',
        '<p>Video belum dipasang pada mockup. Gunakan kondisi tayangan berakhir untuk meninjau tombol konfirmasi selesai.</p>',
        'Lihat kondisi berakhir',
        () => {
          state.videoEnded = true;
          render(false);
        },
      );
      break;
    case 'end-video':
      state.videoEnded = true;
      render(false);
      break;
    case 'complete-video':
      state.media[1] = true;
      location.hash = 'materials';
      break;
    case 'zoom-poster':
      document.querySelector('#poster-art').classList.toggle('zoom');
      break;
    case 'poster-end':
      state.posterEnd = true;
      render(false);
      break;
    case 'complete-poster':
      state.media[2] = true;
      location.hash = 'materials';
      break;
    case 'scenario':
      modal(
        'Buka skenario lain?',
        '<p>Percakapan contoh saat ini akan dimulai ulang. Tidak ada data nyata yang berubah.</p>',
        'Buka skenario',
        () => {
          state.scenario = Number(el.dataset.scenario);
          state.chat = [];
          state.feedback = false;
          render(false);
        },
      );
      break;
    case 'send-chat':
      sendChat();
      break;
    case 'finish-ai':
      state.feedback = true;
      state.ai = 'completed';
      state.stage = 'waiting';
      render();
      break;
    case 'skip-ai':
      modal(
        'Lewati Simulasi AI?',
        '<p>Simulasi bersifat opsional. Jika dilewati, langkah berikutnya adalah menunggu jadwal posttest dari peneliti.</p>',
        'Ya, lewati',
        () => {
          state.ai = 'skipped';
          state.stage = 'waiting';
          location.hash = 'posttest';
        },
      );
      break;
    case 'toggle-score':
      state.scoreVisible = !state.scoreVisible;
      render(false);
      break;
    case 'person':
    case 'test-detail':
      state.selectedPerson = Number(el.dataset.person);
      location.hash = action;
      break;
    case 'schedule':
      scheduleModal(Number(el.dataset.person));
      break;
    case 'clear-search':
      state.search = '';
      state.filter = 'all';
      render(false);
      break;
    case 'logout':
      modal('Keluar dari pratinjau akun?', '<p>Anda akan kembali ke halaman login contoh.</p>', 'Keluar', () => {
        location.hash = 'login';
      });
      break;
    case 'export': {
      const csv =
        '\uFEFFNama,Email,Status,Pretest,Posttest,Perubahan,Jadwal WIB\r\n' +
        people
          .map((p) =>
            [
              p.name,
              p.email,
              p.status,
              p.pre,
              p.post ?? '',
              p.post === null ? '' : p.post - p.pre,
              p.schedule ?? '',
            ].join(','),
          )
          .join('\r\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'contoh-evaluasi-mockup.csv';
      a.click();
      URL.revokeObjectURL(url);
      document.querySelector('#export-status').textContent =
        'CSV contoh telah disiapkan. Berisi profil fiktif, tanpa transkrip AI.';
      break;
    }
  }
}
window.addEventListener('hashchange', () => {
  if (dialog.open) dialog.close();
  render();
});
render(false);
