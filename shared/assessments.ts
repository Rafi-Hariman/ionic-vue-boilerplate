/** Development instrument transcribed from docs/project-docs/revision/POSTEST.md.
 * Shared development instrument. Final cloud submissions are calculated by the trusted API.
 */
export type AssessmentType = 'pretest' | 'posttest';
export type AssessmentSection = 'knowledge' | 'attitude';
export type AssessmentAnswers = Record<number, number>;
export interface AssessmentQuestion {
  id: string;
  section: AssessmentSection;
  number: number;
  title: string;
  options: readonly string[];
}
export interface AssessmentSubmission {
  instrumentVersion: string;
  type: AssessmentType;
  answers: AssessmentAnswers;
  submittedAt: string;
  timestampSource?: 'device' | 'server';
  knowledgeCorrect: number;
  knowledgeTotal: number;
  knowledgeScore: number;
  // Earlier knowledge-only submissions have no attitude score.
  attitudeScore?: number;
  attitudeMin?: number;
  attitudeMax?: number;
}

const knowledge = [
  {
    title: 'Kekerasan seksual pada anak adalah...',
    options: [
      'Hukuman fisik karena anak nakal',
      'Pemaksaan atau eksploitasi seksual terhadap anak',
      'Hanya tindakan pemerkosaan',
      'Kontak fisik antar teman saat bermain',
    ],
    correct: 1,
  },
  {
    title: 'Contoh kekerasan seksual tanpa kontak fisik adalah...',
    options: [
      'Memukul anak',
      'Memeluk anak yang menangis',
      'Memperlihatkan konten seksual kepada anak',
      'Memandikan anak',
    ],
    correct: 2,
  },
  {
    title: 'Faktor yang meningkatkan risiko kekerasan seksual pada anak adalah...',
    options: [
      'Komunikasi terbuka dengan orang tua',
      'Pengajaran batasan tubuh di sekolah',
      'Pertemanan yang sehat',
      'Pengawasan kurang dan pola asuh kasar',
    ],
    correct: 3,
  },
  {
    title: 'Anak yang mengompol kembali dan mengisap jempol menunjukkan...',
    options: ['Regresi perilaku', 'Pengungkapan tidak langsung', 'Gangguan tidur', 'Kesulitan relasi sosial'],
    correct: 0,
  },
  {
    title: 'Dampak sosial kekerasan seksual pada anak adalah...',
    options: ['Mudah bergaul', 'Menjadi populer', 'Tidak berpengaruh', 'Dikucilkan oleh lingkungan'],
    correct: 3,
  },
  {
    title: 'Anak diajarkan nama anatomi tubuh yang benar agar...',
    options: [
      'Berani membicarakan seksualitas dengan siapa saja',
      'Mampu menolak dan melaporkan pelecehan dengan jelas',
      'Istilah lebih sopan',
      'Tidak penasaran pada tubuhnya',
    ],
    correct: 1,
  },
  {
    title: 'Sikap guru ketika anak usia 3-7 tahun memegang kemaluannya adalah...',
    options: ['Mengawasi dan menjelaskan tanpa menakuti atau mempermalukan', 'Memarahi', 'Membiarkan', 'Menghukum'],
    correct: 0,
  },
  {
    title: 'Tujuan pendidikan seksual pada anak usia dini adalah...',
    options: [
      'Mengenalkan hubungan seksual',
      'Mendorong anak mencoba hal baru',
      'Memahami bagian tubuh, batasan privasi, dan perlindungan diri',
      'Menggantikan peran orang tua',
    ],
    correct: 2,
  },
  {
    title: 'Respons pertama ketika anak mengungkapkan kekerasan seksual adalah...',
    options: [
      'Marah kepada pelaku di depan anak',
      'Menanyakan detail berulang kali',
      'Mendengarkan tanpa memotong dan tanpa menghakimi',
      'Meminta anak melupakan',
    ],
    correct: 2,
  },
  {
    title: 'Langkah lanjutan setelah anak mengungkapkan kekerasan seksual adalah...',
    options: [
      'Melibatkan pihak berwenang dan penanganan medis',
      'Menunggu anak pulih sendiri',
      'Menceritakan kepada semua orang tua murid',
      'Menegur pelaku sendiri',
    ],
    correct: 0,
  },
] as const;
export const previousInstrumentVersion = 'tamara-development-knowledge-attitude-v1';
export const knowledgeOnlyVersion = 'tamara-knowledge-v2';
const attitude = [
  'Kekerasan seksual pada anak dapat terjadi tanpa kontak fisik.',
  'Komunikasi terbuka dengan anak dapat melindungi anak dari kekerasan seksual.',
  'Tubuh dan seksualitas sebaiknya tidak dibicarakan dengan anak karena tabu.',
  'Perubahan perilaku anak yang mendadak perlu diperhatikan sebagai tanda adanya masalah.',
  'Anak perlu diajarkan nama anatomi tubuh yang benar, termasuk alat kelamin.',
  'Anak berhak menolak sentuhan yang tidak nyaman, termasuk dari orang dewasa.',
  'Anak harus tetap memeluk atau mencium kerabat dewasa demi sopan santun, meskipun tidak mau.',
  'Pendidikan seksual perlu disesuaikan dengan tahap perkembangan anak dan disampaikan melalui bermain, bernyanyi, dan bercerita.',
  'Guru berperan penting sebagai pendidik dan fasilitator dalam melindungi anak dari kekerasan seksual.',
  'Guru perlu mendengarkan dengan tenang tanpa menyalahkan dan melibatkan pihak berwenang ketika anak mengungkapkan kekerasan seksual.',
];
const questions: readonly AssessmentQuestion[] = [
  ...knowledge.map((q, i): AssessmentQuestion => ({
    id: 'knowledge-' + (i + 1),
    section: 'knowledge',
    number: i + 1,
    title: q.title,
    options: q.options,
  })),
  ...attitude.map((title, i): AssessmentQuestion => ({
    id: 'attitude-' + (i + 1),
    section: 'attitude',
    number: i + 1,
    title,
    options: ['Sangat Setuju', 'Setuju', 'Tidak Setuju', 'Sangat Tidak Setuju'],
  })),
];
export const assessmentInstrument = {
  version: 'tamara-knowledge-attitude-v3',
  developmentOnly: true,
  knowledgeCount: knowledge.length,
  attitudeCount: attitude.length,
  questions,
} as const;

export function isValidAssessmentAnswer(index: number, answer: number): boolean {
  const question = questions[index];
  return (
    Number.isInteger(index) && !!question && Number.isInteger(answer) && answer >= 0 && answer < question.options.length
  );
}
export function answeredCount(answers: AssessmentAnswers): number {
  return questions.filter((_, index) => isValidAssessmentAnswer(index, answers[index]!)).length;
}
export function createAssessmentSubmission(type: AssessmentType, answers: AssessmentAnswers): AssessmentSubmission {
  if (answeredCount(answers) !== questions.length || Object.keys(answers).length !== questions.length)
    throw new Error('Jawab seluruh soal pengetahuan dan pernyataan sikap sebelum mengirim.');
  const knowledgeCorrect = knowledge.filter((q, i) => answers[i] === q.correct).length;
  return {
    instrumentVersion: assessmentInstrument.version,
    type,
    answers: { ...answers },
    submittedAt: new Date().toISOString(),
    timestampSource: 'device',
    attitudeScore: attitude.reduce((sum, _, i) => {
      const choice = answers[knowledge.length + i]!;
      const reversed = i + 1 === 3 || i + 1 === 7;
      return sum + (reversed ? choice + 1 : 4 - choice);
    }, 0),
    attitudeMin: attitude.length,
    attitudeMax: attitude.length * 4,
    knowledgeCorrect,
    knowledgeTotal: knowledge.length,
    knowledgeScore: Math.round((knowledgeCorrect / knowledge.length) * 100),
  };
}

export interface AssessmentResult {
  attitudeScore?: number;
  correct: number;
  total: number;
  review: { number: number; title: string; correctAnswer: string }[] | null;
}
export function assessmentResult(submission: AssessmentSubmission | null): AssessmentResult | null {
  if (
    !submission ||
    ![assessmentInstrument.version, knowledgeOnlyVersion, previousInstrumentVersion].includes(
      submission.instrumentVersion,
    )
  )
    return null;
  const review =
    submission.type === 'posttest' &&
    submission.answers &&
    knowledge.every((_, i) => isValidAssessmentAnswer(i, submission.answers[i]!))
      ? knowledge.flatMap((q, i) =>
          submission.answers[i] === q.correct
            ? []
            : [{ number: i + 1, title: q.title, correctAnswer: q.options[q.correct] }],
        )
      : null;
  return {
    ...(submission.attitudeScore != null ? { attitudeScore: submission.attitudeScore } : {}),
    correct: submission.knowledgeCorrect,
    total: submission.knowledgeTotal,
    review,
  };
}
