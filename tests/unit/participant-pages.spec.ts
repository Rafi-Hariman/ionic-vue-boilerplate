import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { describe, expect, it, vi } from 'vitest';

import { assessmentInstrument, assessmentResult, createAssessmentSubmission } from '../../shared/assessments';
import { freshLearning } from '../../shared/learning';

import LearningPage from '@/views/v3/LearningPage.vue';
import TestPage from '@/views/v3/TestPage.vue';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn() }));
const route = vi.hoisted(() => ({ path: '/app/home', query: { preview: '1' } }));
vi.mock('vue-router', () => ({ useRoute: () => route, RouterLink: { template: '<a><slot /></a>' } }));
vi.mock('@/config/runtime', () => ({ runtimeConfig: { cloud: true, designPreview: false } }));
vi.mock('@/services/core/client', () => ({ apiClient: api }));
vi.mock('@/stores/auth', () => ({ useAuthStore: () => ({ user: { id: 'participant', role: 'respondent' } }) }));
vi.mock('@ionic/vue', () => ({
  onIonViewWillEnter: (enter: () => void) => enter(),
  onIonViewWillLeave: vi.fn(),
  useIonRouter: () => ({ replace: vi.fn() }),
  IonIcon: { template: '<span />' },
  alertController: {},
}));
vi.mock('@/components/v3/PageFrame.vue', () => ({ default: { template: '<main><slot /></main>' } }));

function setup(path: string) {
  route.path = path;
  const learning = { ...freshLearning(), pre: 0, media: { module: true, video: true }, ai: 'skipped' };
  api.get.mockResolvedValue({
    learning,
    serverNow: new Date().toISOString(),
    aiAvailable: true,
    scheduleEditsAllowed: false,
  });
  return { plugins: [createPinia()] };
}

describe('Firebase participant progress', () => {
  it('keeps the answer and moves focus to the current question after saving and navigating back', async () => {
    const global = setup('/app/pretest');
    const learning = freshLearning();
    const initial = { learning, serverNow: new Date().toISOString(), aiAvailable: true, scheduleEditsAllowed: false };
    api.get.mockResolvedValueOnce(initial);
    api.post.mockResolvedValueOnce(initial);
    let confirmSave!: () => void;
    api.put.mockReturnValueOnce(
      new Promise((resolve) => {
        confirmSave = () =>
          resolve({ ...initial, learning: { ...learning, drafts: { pretest: { 0: 1 }, posttest: {} } } });
      }),
    );
    const page = mount(TestPage, { props: { type: 'pretest' }, global, attachTo: document.body });
    try {
      await flushPromises();
      await page.get('.pt-go').trigger('click');
      await flushPromises();
      expect(document.activeElement).toBe(page.get('legend').element);
      await page.get('input[value="1"]').setValue();
      await flushPromises();
      expect(page.get('.pq-save [aria-hidden="true"]').exists()).toBe(true);
      expect(page.get('.pq-pri').attributes('disabled')).toBeDefined();
      confirmSave();
      await flushPromises();
      expect(page.get('.pq-pill').text()).toBe('1 terjawab');
      await page.get('.pq-pri').trigger('click');
      await flushPromises();
      expect(page.get('.pq-prog').attributes('aria-valuenow')).toBe('1');
      expect(document.activeElement).toBe(page.get('legend').element);
      await page.get('.pq-sec2').trigger('click');
      await flushPromises();
      expect(page.get('.pq-fade').classes()).toContain('pq-back');
      const numbers = page.findAll('.pq-numbers button');
      expect(numbers).toHaveLength(20);
      await numbers[16]!.trigger('click');
      await flushPromises();
      expect(page.get('legend').text()).toContain('kerabat dewasa');
      expect(page.text()).not.toContain('(U)');
      expect(page.text()).toContain('Sangat Tidak Setuju');
      await numbers[0]!.trigger('click');
      await flushPromises();
      expect(page.get<HTMLInputElement>('input[value="1"]').element.checked).toBe(true);
      expect(document.activeElement).toBe(page.get('legend').element);
    } finally {
      page.unmount();
    }
  });

  it('highlights the same step that is announced to assistive technology', async () => {
    const page = mount(LearningPage, { props: { page: 'home' }, global: setup('/app/home') });
    await flushPromises();
    expect(page.findAll('.home-card.active')).toHaveLength(1);
    expect(page.get('.home-card.active[aria-current="step"] h3').text()).toBe('Posttest');
    page.unmount();
  });
  it('opens the real posttest after prerequisites without an admin schedule', async () => {
    const page = mount(TestPage, { props: { type: 'posttest' }, global: setup('/app/posttest') });
    await flushPromises();
    expect(page.text()).not.toContain('Jadwal belum ditentukan');
    expect(page.text()).toContain('Mulai posttest');
    page.unmount();
  });
  it('scores exactly ten knowledge questions with the supplied answer key', () => {
    const answers = [1, 2, 3, 0, 3, 1, 0, 2, 2, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0];
    expect(assessmentInstrument.questions).toHaveLength(20);
    for (const type of ['pretest', 'posttest'] as const) {
      expect(() => createAssessmentSubmission(type, answers.slice(0, 19))).toThrow();
      expect(() => createAssessmentSubmission(type, [...answers, 1])).toThrow();
      const result = createAssessmentSubmission(type, answers);
      expect(result.knowledgeScore).toBe(100);
      expect(result.attitudeScore).toBe(40);
      expect(assessmentResult(result)?.attitudeScore).toBe(40);
      expect(
        createAssessmentSubmission(
          type,
          answers.map((n) => 3 - n),
        ).attitudeScore,
      ).toBe(10);
      expect(
        createAssessmentSubmission(
          type,
          answers.map(() => 0),
        ).attitudeScore,
      ).toBe(34);
      if (type === 'posttest') expect(assessmentResult(result)?.review).toEqual([]);
    }
  });
  it.each([
    [0, 80, '+80', 'Guru Penjaga Jagoan'],
    [60, 60, '0', 'Guru Penjaga Naik Daun'],
    [90, 0, '-90', 'Ayo semangat'],
  ] as const)('shows real scores %i and %i and posttest corrections', async (pre, post, delta, rank) => {
    const global = setup('/app/results');
    const review = [{ number: 1, title: 'Soal pertama', correctAnswer: 'Opsi benar' }];
    api.get.mockResolvedValueOnce({
      learning: {
        ...freshLearning(),
        pre,
        post,
        scoresRedacted: false,
        results: { pretest: null, posttest: { correct: post / 10, total: 10, review } },
      },
      serverNow: new Date().toISOString(),
    });
    const page = mount(LearningPage, { props: { page: 'results' }, global });
    await flushPromises();
    expect(page.findAll('.score-ring strong').map((el) => el.text())).toEqual([String(pre), String(post)]);
    expect(page.get('.score-change').text()).toContain(delta + ' poin');
    expect(page.text()).toContain(rank);
    expect(page.text()).toContain(post / 10 + ' dari 10 benar');
    expect(page.get('.score-review').text()).toContain('Opsi benar');
    page.unmount();
  });
  it('shows the actual result status when following a results preview URL', async () => {
    const page = mount(LearningPage, { props: { page: 'results' }, global: setup('/app/results') });
    await flushPromises();
    expect(page.text()).toContain('Ringkasan evaluasi tersedia setelah Anda menyelesaikan posttest.');
    expect(page.find('.eval-scores').exists()).toBe(false);
    page.unmount();
  });
});
