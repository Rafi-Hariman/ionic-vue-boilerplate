import { assessmentInstrument } from './assessments';

import videoLindungiDiri from '@/assets/video_lindungi_diri.mp4';
import videoLindungiSiKecil from '@/assets/video_lindungi_sikecil.mp4';


export const learningVideos = [
  {
    id: 'lindungi-diri',
    title: 'Lindungi Diri',
    durationLabel: '2:58',
    src: videoLindungiDiri,
  },
  {
    id: 'lindungi-si-kecil',
    title: 'Lindungi Si Kecil',
    durationLabel: '3:53',
    src: videoLindungiSiKecil,
  },
] as const;

export const learningContent = {
  media: [
    {
      id: 'module' as const,
      title: 'Modul Interaktif',
      detail: 'Baca bertahap, sesuai ritme Anda.',
      tag: '5 misi interaktif',
      icon: 'book',
      color: 'lavender',
    },
    {
      id: 'video' as const,
      title: 'Video Materi',
      detail: 'Tonton Lindungi Diri dan Lindungi Si Kecil.',
      tag: '2 video pembelajaran',
      icon: 'video',
      color: 'mint',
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
      points: ['Tinjau kembali pemahaman', 'Catat pertanyaan Anda', 'Lanjutkan ke video'],
    },
  ],
  assessment: assessmentInstrument,
  videos: learningVideos,
};
