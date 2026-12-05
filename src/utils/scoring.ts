import type { Survey } from '@/types';

export function calculateScore(survey: Survey, answers: Record<string, string>): number {
  if (!survey.questions.length) throw new Error('Kuesioner tidak memiliki soal.');
  let total = 0;
  let maximum = 0;
  for (const question of survey.questions) {
    if (
      !question.options.length ||
      question.options.some((option) => !Number.isFinite(option.score) || option.score < 0)
    ) {
      throw new Error('Skor opsi tidak valid.');
    }
    const selected = question.options.find((option) => option.id === answers[question.id]);
    if (!selected) throw new Error('Semua pertanyaan wajib dijawab dengan opsi yang valid.');
    total += selected.score;
    maximum += Math.max(...question.options.map((option) => option.score));
  }
  if (Object.keys(answers).some((id) => !survey.questions.some((question) => question.id === id))) {
    throw new Error('Jawaban memuat soal yang tidak dikenal.');
  }
  if (!Number.isFinite(maximum) || maximum <= 0) throw new Error('Skor maksimum tidak valid.');
  return Math.round((total / maximum) * 100);
}
