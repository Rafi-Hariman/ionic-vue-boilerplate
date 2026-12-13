import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { freshLearning, simulationScenarios, type LearningState } from '../../shared/learning';

import { useLearningStore } from '@/stores/learning';
import SimulationPage from '@/views/v3/SimulationPage.vue';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn() }));
vi.mock('@/config/runtime', () => ({ runtimeConfig: { cloud: true, designPreview: false } }));
vi.mock('@/services/core/client', () => ({ apiClient: api }));
vi.mock('@/stores/auth', () => ({ useAuthStore: () => ({ user: { id: 'participant', role: 'respondent' } }) }));
vi.mock('@ionic/vue', () => ({
  onIonViewWillEnter: (enter: () => void) => enter(),
  onIonViewWillLeave: vi.fn(),
  IonIcon: { template: '<span />' },
  alertController: {},
}));
vi.mock('@/components/v3/PageFrame.vue', () => ({ default: { template: '<main><slot /></main>' } }));

function envelope(learning: LearningState) {
  return { learning, serverNow: new Date().toISOString(), aiAvailable: true, scheduleEditsAllowed: false };
}
async function openChat(state: LearningState) {
  api.get.mockResolvedValue(envelope(state));
  const page = mount(SimulationPage, { global: { plugins: [createPinia()], stubs: { RouterLink: true } } });
  await flushPromises();
  if (!state.chat.length && state.ai === 'pending') {
    await page.get('input[value="1"]').setValue();
    await page.get('.sim-cta button').trigger('click');
  }
  return page;
}

beforeEach(() => vi.resetAllMocks());

describe('Firebase simulation page with a controlled HTTP client', () => {
  const initial = () => ({ ...freshLearning(), pre: 0, media: { module: true, video: true, poster: true } });
  const firstTurn = (message: string, lastTurnId: string | null = null): LearningState => ({
    ...initial(),
    scenario: 1,
    lastTurnId,
    chat: [
      { role: 'user', text: message },
      { role: 'assistant', text: 'Terima kasih, Bu.' },
    ],
  });

  it('toggles the completed reflection and separates strengths from improvements', async () => {
    const page = await openChat({
      ...firstTurn('Ibu di sini.'),
      ai: 'completed',
      simulationFeedback: {
        summary: 'Refleksi latihan: Anda memberi ruang.',
        strengths: ['Mendengarkan.'],
        improvements: ['Beri jeda.'],
      },
    });
    const toggle = page.get('button[aria-controls="simulation-reflection"]');
    const panel = page.get('#simulation-reflection');
    expect(toggle.attributes('aria-expanded')).toBe('false');
    expect(panel.attributes('aria-hidden')).toBe('true');
    await toggle.trigger('click');
    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(panel.attributes('aria-hidden')).toBe('false');
    expect(panel.get('p').text()).toBe('Anda memberi ruang.');
    expect(panel.findAll('li').map((item) => item.text())).toEqual(['Mendengarkan.', 'Beri jeda.']);
    await toggle.trigger('click');
    expect(panel.attributes('aria-hidden')).toBe('true');
    page.unmount();
  });

  it('shows the outgoing bubble on Enter before the request resolves and keeps it on confirmation', async () => {
    const page = await openChat(initial());
    const response = Promise.withResolvers<ReturnType<typeof envelope>>();
    api.post.mockReturnValueOnce(response.promise);
    const input = page.get('textarea');
    const message = 'Ibu mendengarkan.\nSilakan lanjutkan.';
    await input.setValue(message);
    const enter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    input.element.dispatchEvent(enter);
    await flushPromises();
    expect(enter.defaultPrevented).toBe(true);
    const bubble = page.get('.sim-me').element;
    expect(bubble.textContent).toBe(message);
    expect(useLearningStore().data?.chat).toEqual([]);
    expect(input.element.value).toBe('');
    expect(page.find('.sim-dots').exists()).toBe(true);
    expect(page.get('.sim-send').attributes('disabled')).toBeDefined();
    await input.trigger('keydown', { key: 'Enter' });
    await page.get('form').trigger('submit');
    expect(api.post).toHaveBeenCalledTimes(1);
    response.resolve(envelope(firstTurn(message)));
    await flushPromises();
    expect(page.findAll('.sim-me')).toHaveLength(1);
    expect(page.get('.sim-me').element).toBe(bubble);
    expect(page.find('.sim-dots').exists()).toBe(false);
    expect(page.get('[role="log"]').text()).toContain('Terima kasih, Bu.');
    expect(input.element.readOnly).toBe(false);
    page.unmount();
  });

  it('leaves Shift+Enter and IME composition to the keyboard and ignores repeats and blank messages', async () => {
    const page = await openChat(initial());
    const input = page.get('textarea');
    await input.setValue('Ibu di sini.');
    for (const modifier of [{ shiftKey: true }, { isComposing: true }]) {
      const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, ...modifier });
      input.element.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    }
    await input.trigger('keydown', { key: 'Enter', repeat: true });
    await input.setValue('   ');
    await input.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(api.post).not.toHaveBeenCalled();
    expect(page.find('.sim-me').exists()).toBe(false);
    page.unmount();
  });

  it('scrolls to the outgoing message but lets the user read older messages while waiting', async () => {
    const page = await openChat(initial());
    const log = page.get('.sim-thread');
    const scrollTo = vi.fn();
    Object.defineProperties(log.element, {
      scrollTo: { value: scrollTo },
      scrollHeight: { value: 800 },
      clientHeight: { value: 300 },
    });
    const response = Promise.withResolvers<ReturnType<typeof envelope>>();
    api.post.mockReturnValueOnce(response.promise);
    await page.get('textarea').setValue('Ibu di sini.');
    await page.get('form').trigger('submit');
    await flushPromises();
    expect(scrollTo).toHaveBeenCalledWith({ top: 800, behavior: 'smooth' });
    log.element.scrollTop = 500;
    await log.trigger('scroll');
    log.element.scrollTop = 230;
    await log.trigger('scroll');
    scrollTo.mockClear();
    response.resolve(envelope(firstTurn('Ibu di sini.')));
    await flushPromises();
    expect(scrollTo).not.toHaveBeenCalled();
    page.unmount();
  });

  it('respects reduced motion and keeps the draft when toggling the guide and reopening the same scenario', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    try {
      const page = await openChat(initial());
      const guide = page.get('[aria-controls="simulation-guide"]');
      await page.get('textarea').setValue('Ibu di sini.');
      await guide.trigger('click');
      expect(guide.attributes('aria-expanded')).toBe('true');
      await guide.trigger('click');
      expect(guide.attributes('aria-expanded')).toBe('false');
      await page.get('.sim-room-head button:last-child').trigger('click');
      await page.get('.sim-cta button').trigger('click');
      expect(page.get('textarea').element.value).toBe('Ibu di sini.');
      const scrollTo = vi.fn();
      Object.defineProperty(page.get('.sim-thread').element, 'scrollTo', { value: scrollTo });
      api.post.mockResolvedValueOnce(envelope(firstTurn('Ibu di sini.')));
      await page.get('form').trigger('submit');
      await flushPromises();
      expect(scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: 'auto' }));
      page.unmount();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('restores a failed draft and reuses the request ID on retry', async () => {
    const page = await openChat(initial());
    const message = 'Ibu di sini.';
    api.post.mockRejectedValueOnce(new Error('Koneksi terputus.')).mockResolvedValueOnce(envelope(firstTurn(message)));
    await page.get('textarea').setValue(message);
    await page.get('form').trigger('submit');
    await flushPromises();
    expect(page.find('.sim-me').exists()).toBe(false);
    expect(page.find('.sim-dots').exists()).toBe(false);
    expect(page.get('textarea').element.value).toBe(message);
    await page.get('form').trigger('submit');
    await flushPromises();
    expect(api.post.mock.calls[1][1].requestId).toBe(api.post.mock.calls[0][1].requestId);
    expect(page.findAll('.sim-me')).toHaveLength(1);
    expect(page.find('[role="alert"]').exists()).toBe(false);
    page.unmount();
  });

  it('keeps the chat open during reconciliation and accepts a saved message after a lost response', async () => {
    const page = await openChat(initial());
    const check = Promise.withResolvers<ReturnType<typeof envelope>>();
    api.post.mockRejectedValueOnce(new Error('Koneksi terputus.'));
    api.get.mockReturnValueOnce(check.promise);
    const message = 'Ibu mendengarkan.';
    await page.get('textarea').setValue(message);
    await page.get('form').trigger('submit');
    await flushPromises();
    const bubble = page.get('.sim-me').element;
    check.resolve(envelope(firstTurn(message, api.post.mock.calls[0][1].requestId)));
    await flushPromises();
    expect(page.get('.sim-me').element).toBe(bubble);
    expect(page.findAll('.sim-me')).toHaveLength(1);
    expect(page.get('textarea').element.value).toBe('');
    expect(page.find('[role="alert"]').exists()).toBe(false);
    page.unmount();
  });

  it('sends each turn through the cloud service and renders the returned dialogue and reflection once', async () => {
    let state: LearningState = initial();
    const page = await openChat(state);
    expect(page.get('[role="log"]').text()).toContain(simulationScenarios[1].opening);
    expect(api.post).not.toHaveBeenCalled();
    const dialogue = [
      ['Di mana kamu mau duduk?', 'Di bantal hijau, Bu.'],
      ['Mau menggambar?', 'Aku ingin menggambar mobil.'],
      ['Ibu akan menemani.', 'Refleksi latihan: Anda memberi ruang untuk memilih.'],
    ] as const;
    for (const [turn, [message, text]] of dialogue.entries()) {
      state = {
        ...state,
        scenario: 1,
        chat: [...state.chat, { role: 'user', text: message }, { role: 'assistant', text }],
        simulationFeedback: turn === 2 ? { summary: text, strengths: [], improvements: [] } : null,
      };
      api.post.mockResolvedValueOnce(envelope(state));
      await page.get('textarea').setValue(message);
      await page.get('form').trigger('submit');
      await flushPromises();
      expect(api.post).toHaveBeenLastCalledWith(
        'simulation/turns',
        {
          scenario: 1,
          message,
          turn,
          requestId: expect.any(String),
        },
        undefined,
      );
      expect(page.get('[role="log"]').text()).toContain(text.replace('Refleksi latihan: ', ''));
    }
    expect(page.text().match(/Refleksi latihan/g)).toHaveLength(1);
    expect(page.text()).not.toContain('Refleksikan:');
    expect(page.find('textarea').exists()).toBe(false);
    api.put.mockResolvedValueOnce(envelope({ ...state, ai: 'completed' }));
    await page.get('.sim-finish button').trigger('click');
    await flushPromises();
    expect(api.put).toHaveBeenCalledWith('simulation/decision', { action: 'simulationComplete' }, undefined);
    expect(page.text().match(/Refleksi latihan/g)).toHaveLength(1);
    expect(page.text()).toContain('Anda memberi ruang untuk memilih.');
    await page.get('.sim-repeat').trigger('click');
    expect(page.find('.sim-picks').exists()).toBe(true);
    expect(page.find('.sim-skip').exists()).toBe(false);
    await page.get('.sim-cancel').trigger('click');
    expect(page.text()).toContain('Anda memberi ruang untuk memilih.');
    page.unmount();
  });

  it('starts a clean practice, resumes it and shows its feedback without repeating the original decision', async () => {
    const original: LearningState = {
      ...firstTurn('Ancang-ancang.'),
      ai: 'completed',
      simulationFeedback: { summary: 'Refleksi awal.', strengths: [], improvements: [] },
    };
    const page = await openChat(original);
    await page.get('.sim-repeat').trigger('click');
    expect(page.get('input[value="0"]').attributes('disabled')).toBeUndefined();
    await page.get('.sim-cta button').trigger('click');
    expect(page.get('[role="log"]').text()).toContain(simulationScenarios[0].opening);
    expect(page.findAll('.sim-me')).toHaveLength(0);
    const chat: LearningState['chat'] = [];
    let session = '';
    for (let turn = 0; turn < 3; turn++) {
      const message = 'Ibu di sini ' + turn;
      api.post.mockImplementationOnce((_resource: string, body: { practiceId: string }) => {
        session ||= body.practiceId;
        const text = turn === 2 ? 'Refleksi baru.' : 'Baik, Bu.';
        chat.push({ role: 'user', text: message }, { role: 'assistant', text });
        return envelope({
          ...original,
          scenario: 0,
          practiceId: session,
          chat: [...chat],
          simulationFeedback: turn === 2 ? { summary: text, strengths: [], improvements: [] } : null,
        });
      });
      await page.get('textarea').setValue(message);
      await page.get('form').trigger('submit');
      await flushPromises();
      expect(session).toBeTruthy();
      expect(api.post.mock.calls[turn][1]).toMatchObject({ practiceId: session, turn, scenario: 0 });
      if (turn === 0) {
        await page.get('.sim-room-head button:last-child').trigger('click');
        await page.get('.sim-result-actions button.primary').trigger('click');
        expect(page.get('.sim-me').text()).toBe(message);
      }
    }
    await page.get('.sim-finish button').trigger('click');
    expect(api.put).not.toHaveBeenCalled();
    expect(page.get('#simulation-reflection').text()).toBe('Refleksi baru.');
    expect(page.find('#simulation-reflection h3').exists()).toBe(false);
    await page.get('.sim-repeat').trigger('click');
    expect(page.find('.sim-picks').exists()).toBe(true);
    page.unmount();
  });

  it('resumes a saved practice on reload and switches to the latest session after a conflict', async () => {
    const state: LearningState = { ...firstTurn('Pesan lama.'), ai: 'completed', practiceId: 'practice-old' };
    const page = await openChat(state);
    expect(page.get('.sim-result').text()).toContain('1 dari 3 giliran selesai');
    await page.get('.sim-result-actions button.primary').trigger('click');
    expect(page.get('.sim-me').text()).toBe('Pesan lama.');
    api.post.mockRejectedValueOnce(new Error('Sesi berubah.'));
    api.get.mockResolvedValueOnce(
      envelope({ ...firstTurn('Pesan baru.'), ai: 'completed', practiceId: 'practice-new' }),
    );
    await page.get('textarea').setValue('Balasan lama.');
    await page.get('form').trigger('submit');
    await flushPromises();
    expect(api.post.mock.calls[0][1]).toMatchObject({ scenario: 1, practiceId: 'practice-old', turn: 1 });
    expect(page.get('[role="alert"]').text()).toContain('Sesi terbaru sudah dimuat');
    await page.get('.sim-result-actions button.primary').trigger('click');
    expect(page.get('.sim-me').text()).toBe('Pesan baru.');
    expect(page.get('textarea').element.value).toBe('');
    page.unmount();
  });

  it('keeps a failed practice message for retry if the room closes while waiting', async () => {
    const page = await openChat({ ...initial(), ai: 'completed' });
    const response = Promise.withResolvers<ReturnType<typeof envelope>>();
    api.post.mockReturnValueOnce(response.promise);
    await page.get('.sim-repeat').trigger('click');
    await page.get('input[value="1"]').setValue();
    await page.get('.sim-cta button').trigger('click');
    await page.get('textarea').setValue('Ibu mendengarkan.');
    await page.get('form').trigger('submit');
    await page.get('.sim-room-head button:last-child').trigger('click');
    response.reject(new Error('Koneksi terputus.'));
    await flushPromises();
    expect(page.get('[role="alert"]').text()).toBe('Koneksi terputus.');
    await page.get('.sim-cta button').trigger('click');
    expect(page.get('textarea').element.value).toBe('Ibu mendengarkan.');
    const retry = Promise.withResolvers<ReturnType<typeof envelope>>();
    api.post.mockReturnValueOnce(retry.promise);
    await page.get('form').trigger('submit');
    await page.get('.sim-room-head button:last-child').trigger('click');
    await flushPromises();
    expect(api.post.mock.calls[1][1]).toEqual(api.post.mock.calls[0][1]);
    retry.resolve(
      envelope({
        ...firstTurn('Ibu mendengarkan.'),
        ai: 'completed',
        practiceId: api.post.mock.calls[0][1].practiceId,
      }),
    );
    await flushPromises();
    expect(page.get('.sim-result-actions button.primary').text()).toBe('Lanjutkan simulasi');
    page.unmount();
  });

  it('keeps the draft on failure without injecting demo text, and clears it on scenario change', async () => {
    const page = await openChat(initial());
    api.post.mockRejectedValueOnce(new Error('Simulasi belum tersedia.'));
    await page.get('textarea').setValue('Ibu mendengarkan.');
    await page.get('form').trigger('submit');
    await flushPromises();
    expect(page.get('[role="alert"]').text()).toBe('Simulasi belum tersedia.');
    expect(page.findAll('.sim-ai-bubble')).toHaveLength(1);
    expect(page.get('textarea').element.value).toBe('Ibu mendengarkan.');
    await page.get('.sim-room-head button:last-child').trigger('click');
    await page.get('input[value="0"]').setValue();
    await page.get('.sim-cta button').trigger('click');
    expect(page.get('textarea').element.value).toBe('');
    expect(page.find('[role="alert"]').exists()).toBe(false);
    page.unmount();
  });
});
