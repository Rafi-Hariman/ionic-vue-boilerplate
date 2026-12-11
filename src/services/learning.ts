/** Frontend presentation data only. No API, research instrument, or AI provider. */
export type MediaKind = 'module' | 'video' | 'poster';
export interface LearningState {
  pre: number | null;
  post: number | null;
  media: Record<MediaKind, boolean>;
  ai: 'pending' | 'skipped' | 'completed';
  schedule: string;
  drafts: Record<string, Record<number, number>>;
  chat: { role: 'user' | 'assistant'; text: string }[];
}
export interface Participant {
  id: string;
  name: string;
  email: string;
  learning: LearningState;
}
const fresh = (): LearningState => ({
  pre: null,
  post: null,
  media: { module: false, video: false, poster: false },
  ai: 'pending',
  schedule: '',
  drafts: { pretest: {}, posttest: {} },
  chat: [],
});
const sessions = new Map<string, LearningState>();
const participants: Participant[] = [
  {
    id: 'sample-rina',
    name: 'Rina Pratiwi',
    email: 'rina@example.test',
    learning: { ...fresh(), pre: 67, media: { module: true, video: true, poster: true }, ai: 'skipped' },
  },
  {
    id: 'sample-dewi',
    name: 'Dewi Lestari',
    email: 'dewi@example.test',
    learning: { ...fresh(), pre: 67, post: 100, media: { module: true, video: true, poster: true }, ai: 'completed' },
  },
  { id: 'sample-siti', name: 'Siti Rahma', email: 'siti@example.test', learning: { ...fresh(), pre: 33 } },
];
export const learningContent = {
  media: [
    {
      id: 'module' as const,
      title: 'Modul interaktif',
      detail: 'Baca bertahap, sesuai ritme Anda.',
      tag: '4 unit belajar',
      icon: 'book',
      color: 'lavender',
    },
    {
      id: 'video' as const,
      title: 'Video',
      detail: 'Pelajari melalui penjelasan visual.',
      tag: 'Tonton & pahami',
      icon: 'video',
      color: 'mint',
    },
    {
      id: 'poster' as const,
      title: 'E-poster',
      detail: 'Temukan kembali poin penting.',
      tag: 'Ringkasan visual',
      icon: 'poster',
      color: 'peach',
    },
  ],
  units: [
    {
      title: 'Mengenal perlindungan anak',
      subtitle: 'Mulai dari pemahaman yang sama',
      body: 'Pembelajaran ini berfokus pada perlindungan anak di lingkungan PAUD. Setiap unit memberi ruang untuk membaca, memahami, dan kembali ke bagian yang ingin dipelajari lagi.',
      points: [
        'Kenali tujuan rangkaian pembelajaran.',
        'Baca materi secara bertahap.',
        'Catat hal yang ingin didiskusikan dengan pendamping.',
      ],
    },
    {
      title: 'Lingkungan belajar yang aman',
      subtitle: 'Ruang untuk tumbuh dan didengar',
      body: 'Bagian ini disiapkan untuk materi tentang lingkungan belajar yang mendukung perlindungan anak. Isi lengkap mengikuti sumber materi yang divalidasi ahli.',
      points: ['Lingkungan belajar', 'Komunikasi yang mendukung', 'Pencegahan dan otonomi tubuh'],
    },
    {
      title: 'Peran guru dan komunikasi',
      subtitle: 'Hadir dengan perhatian',
      body: 'Bagian ini disiapkan untuk pembelajaran tentang peran guru dan komunikasi. Substansi pembelajaran akan mengikuti dokumen materi yang disetujui.',
      points: ['Peran pendidik', 'Memberi ruang untuk didengar', 'Merespons dengan tenang'],
    },
    {
      title: 'Dukungan dan tindak lanjut',
      subtitle: 'Menghubungkan pemahaman',
      body: 'Anda sudah mencapai unit terakhir. Tinjau kembali daftar isi sebelum mengonfirmasi bahwa modul selesai dibaca.',
      points: ['Tinjau kembali pemahaman', 'Catat pertanyaan Anda', 'Lanjutkan ke video dan e-poster'],
    },
  ],
  questions: [
    {
      title: 'Apa tujuan rangkaian pembelajaran ini?',
      options: [
        'Meningkatkan pemahaman tentang perlindungan anak',
        'Menentukan diagnosis',
        'Menggantikan pendampingan profesional',
        'Menilai prestasi anak',
      ],
      correct: 0,
    },
    {
      title: 'Data apa yang digunakan saat mengikuti simulasi?',
      options: ['Identitas anak', 'Skenario fiktif yang tersedia', 'Alamat sekolah', 'Kasus nyata'],
      correct: 1,
    },
    {
      title: 'Bagaimana materi dapat digunakan setelah rangkaian selesai?',
      options: ['Tidak bisa dibuka', 'Hanya oleh admin', 'Dapat dipelajari kembali', 'Harus membuat akun baru'],
      correct: 2,
    },
  ],
};
export const learningService = {
  load(user: { id: string; name: string; email: string }): LearningState {
    if (!sessions.has(user.id)) {
      const sample = participants.find((p) => p.id.startsWith('sample-') && p.email === user.email);
      const learning = sample ? structuredClone(sample.learning) : fresh();
      sessions.set(user.id, learning);
      participants.push({ ...user, learning });
    }
    return structuredClone(sessions.get(user.id)!);
  },
  save(userId: string, state: LearningState): void {
    const copy = structuredClone(state);
    sessions.set(userId, copy);
    const participant = participants.find((p) => p.id === userId);
    if (participant) participant.learning = copy;
  },
  list(): Participant[] {
    return structuredClone(participants);
  },
  schedule(id: string, value: string): void {
    const person = participants.find((p) => p.id === id);
    if (!person || !Object.values(person.learning.media).every(Boolean) || person.learning.ai === 'pending')
      throw new Error('Materi dan pilihan simulasi belum selesai.');
    if (!Number.isFinite(Date.parse(value))) throw new Error('Tanggal dan waktu belum valid.');
    person.learning.schedule = value;
    if (sessions.has(id)) sessions.set(id, structuredClone(person.learning));
  },
};
