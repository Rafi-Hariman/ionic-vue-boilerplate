import type { Material, Survey, User } from '@/types';

export const demoUsers: User[] = [
  ...Array.from({ length: 8 }, (_, index): User => ({
    id: `respondent-${index + 1}`,
    name: `Responden Contoh ${index + 1}`,
    email: index === 0 ? 'responden@demo.test' : `responden${index + 1}@demo.test`,
    role: 'respondent',
    consentAt: null,
  })),
  { id: 'admin-1', name: 'Admin Contoh', email: 'admin@demo.test', role: 'admin', consentAt: null },
];

export const demoMaterials: Material[] = [
  {
    id: 'material-1',
    title: 'Contoh: Kebiasaan hidup sehat',
    category: 'Gaya hidup',
    minutes: 3,
    body: 'Contoh materi penelitian tentang kebiasaan sehari-hari. Konten ini hanya untuk demonstrasi, bukan saran medis.',
  },
  {
    id: 'material-2',
    title: 'Contoh: Mengenal gizi seimbang',
    category: 'Gizi',
    minutes: 4,
    body: 'Contoh materi tentang variasi makanan dan gizi seimbang. Konten ini hanya untuk demonstrasi, bukan saran medis.',
  },
  {
    id: 'material-3',
    title: 'Contoh: Aktivitas fisik',
    category: 'Aktivitas',
    minutes: 3,
    body: 'Contoh materi tentang aktivitas fisik dalam keseharian. Konten ini hanya untuk demonstrasi, bukan saran medis.',
  },
  {
    id: 'material-4',
    title: 'Contoh: Istirahat dan kebersihan',
    category: 'Gaya hidup',
    minutes: 4,
    body: 'Contoh materi tentang istirahat dan kebersihan diri. Konten ini hanya untuk demonstrasi, bukan saran medis.',
  },
];

const prompts = [
  ['Materi contoh ini dapat menggantikan konsultasi tenaga kesehatan.', false],
  ['Kebiasaan sehari-hari dapat menjadi topik pendidikan kesehatan.', true],
  ['Gizi seimbang membahas variasi makanan.', true],
  ['Aktivitas fisik tidak pernah menjadi bagian dari pendidikan kesehatan.', false],
  ['Kebersihan diri termasuk topik pada materi contoh.', true],
] as const;

export const demoSurveys: Survey[] = (['pretest', 'posttest'] as const).map((type) => ({
  id: type,
  type,
  title: `Contoh: ${type === 'pretest' ? 'Pre-test' : 'Post-test'} pengetahuan kesehatan`,
  minutes: 5,
  questions: prompts.map(([text, correct], index) => ({
    id: `${type}-q${index + 1}`,
    text,
    options: [
      { id: 'true', label: 'Benar', score: correct ? 1 : 0 },
      { id: 'false', label: 'Salah', score: correct ? 0 : 1 },
    ],
  })),
}));
