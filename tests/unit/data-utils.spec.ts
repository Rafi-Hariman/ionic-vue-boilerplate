import { describe, expect, it } from 'vitest';

import { demoSurveys } from '@/services/mock/seed';
import { toCsv } from '@/utils/csv';
import { calculateScore } from '@/utils/scoring';
import { isValidEmail, isValidPassword, validateRegistration } from '@/utils/validation';

describe('auth validation', () => {
  it('validates emails, password length, name and confirmation', () => {
    expect(isValidEmail(' user@demo.test ')).toBe(true);
    for (const value of ['', 'user@', 'user @demo.test', 'user@demo']) expect(isValidEmail(value)).toBe(false);
    expect(isValidPassword('1234567')).toBe(false);
    expect(isValidPassword('12345678')).toBe(true);
    expect(
      validateRegistration({ name: ' ', email: 'bad', password: 'short', confirmation: 'different' }),
    ).toHaveProperty('confirmation');
    expect(
      Object.keys(validateRegistration({ name: ' ', email: 'bad', password: 'short', confirmation: 'different' })),
    ).toHaveLength(4);
    expect(
      validateRegistration({
        name: 'Demo',
        email: 'demo@example.test',
        password: 'demo12345',
        confirmation: 'demo12345',
      }),
    ).toEqual({});
  });
});

describe('scoring', () => {
  const survey = demoSurveys[0]!;
  const correct = Object.fromEntries(
    survey.questions.map((question) => [question.id, question.options.find((option) => option.score === 1)!.id]),
  );
  it('calculates 0, partial and full scores', () => {
    expect(calculateScore(survey, correct)).toBe(100);
    const wrong = Object.fromEntries(
      survey.questions.map((question) => [question.id, question.options.find((option) => option.score === 0)!.id]),
    );
    expect(calculateScore(survey, wrong)).toBe(0);
    expect(calculateScore(survey, { ...wrong, [survey.questions[0]!.id]: correct[survey.questions[0]!.id]! })).toBe(20);
  });
  it('rejects missing/foreign answers and invalid scoring definitions', () => {
    expect(() => calculateScore(survey, {})).toThrow();
    expect(() => calculateScore(survey, { ...correct, unknown: 'true' })).toThrow();
    expect(() => calculateScore(survey, { ...correct, [survey.questions[0]!.id]: 'unknown' })).toThrow();
    expect(() => calculateScore({ ...survey, questions: [] }, {})).toThrow();
    const invalid = structuredClone(survey);
    invalid.questions[0]!.options[0]!.score = NaN;
    expect(() => calculateScore(invalid, correct)).toThrow();
  });
  it('rounds a weighted score to the nearest whole number', () => {
    const weighted = {
      ...survey,
      questions: [
        {
          id: 'q',
          text: 'Contoh',
          options: [
            { id: 'a', label: 'A', score: 1 },
            { id: 'b', label: 'B', score: 3 },
          ],
        },
      ],
    };
    expect(calculateScore(weighted, { q: 'a' })).toBe(33);
  });
});

describe('CSV', () => {
  it('adds BOM, escapes separators, quotes and newlines', () => {
    expect(
      toCsv([
        ['Nama', 'Catatan'],
        ['Siti, Ayu', 'Ia berkata "halo"\nBaris kedua'],
        [null, 12],
      ]),
    ).toBe('\uFEFFNama,Catatan\r\n"Siti, Ayu","Ia berkata ""halo""\nBaris kedua"\r\n,12');
  });
  it('neutralizes formula text including whitespace prefixes, preserving numeric differences', () => {
    expect(toCsv([['=1+1', '+SUM(A1)', '-2', '@cmd', ' \t=1', -20, 'normal']])).toBe(
      "\uFEFF'=1+1,'+SUM(A1),'-2,'@cmd,' \t=1,-20,normal",
    );
    expect(toCsv([])).toBe('\uFEFF');
    expect(() => toCsv([[Infinity]])).toThrow();
  });
});
