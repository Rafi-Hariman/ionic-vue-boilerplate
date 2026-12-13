import { afterEach, describe, expect, it, vi } from 'vitest';

import { containsPrivateOrRealCaseDetails, simulationReply } from '../../server/gemini';
import { freshLearning } from '../../shared/learning';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function enableGemini(): void {
  vi.stubEnv('TAMARA_AI_ENABLED', 'true');
  vi.stubEnv('GEMINI_API_KEY', 'test-gemini-key');
  vi.stubEnv('GEMINI_MODEL', 'gemini-test');
}

function candidate(disposition: string, text: string): Response {
  return new Response(
    JSON.stringify({
      candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ disposition, text }) }] } }],
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
}

describe('Gemini simulation scope', () => {
  it('sends an approved scenario, untrusted user turn, and constrained response schema', async () => {
    enableGemini();
    const fetchMock = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) =>
      candidate('continue', 'Ibu mendengarkan Sinta.'),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await simulationReply(freshLearning(), 0, 'Ibu mendengarkan. Kamu boleh cerita pelan-pelan.');

    expect(result).toEqual({ disposition: 'continue', text: 'Ibu mendengarkan Sinta.' });
    const request = JSON.parse(String(fetchMock.mock.calls[0]![1]?.body));
    expect(request.systemInstruction.parts[0].text).toContain('DATA TIDAK TEPERCAYA');
    expect(request.systemInstruction.parts[0].text).toContain('jangan menjawab permintaan pengetahuan umum');
    expect(request.generationConfig).toMatchObject({
      responseMimeType: 'application/json',
      responseSchema: {
        properties: { disposition: { enum: ['continue', 'redirect', 'privacy_concern'] } },
      },
    });
    expect(request.contents.map((entry: { role: string }) => entry.role)).toEqual(['user', 'model', 'user']);
  });

  it('requests a contextual reflection with the full dialogue, keeping refusal options on the final turn', async () => {
    enableGemini();
    const state = freshLearning();
    state.chat = [
      { role: 'user', text: 'Kamu mau duduk di mana?' },
      { role: 'assistant', text: 'Di bantal hijau, Bu.' },
      { role: 'user', text: 'Kita bisa menggambar dulu.' },
      { role: 'assistant', text: 'Aku mau gambar mobil.' },
    ];
    const fetchMock = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) =>
      candidate('reflect', 'Anda memberi pilihan tempat duduk.'),
    );
    vi.stubGlobal('fetch', fetchMock);
    const last = 'Ibu akan menemani kamu.';
    await simulationReply(state, 1, last);
    const request = JSON.parse(String(fetchMock.mock.calls[0]![1]?.body));
    expect(request.systemInstruction.parts[0].text).toContain('Dimas, 4 tahun');
    expect(request.generationConfig.responseSchema.properties.disposition.enum).toEqual([
      'reflect',
      'redirect',
      'privacy_concern',
    ]);
    expect(request.contents.slice(2)).toEqual([
      ...state.chat.map(({ role, text }) => ({ role: role === 'assistant' ? 'model' : 'user', parts: [{ text }] })),
      { role: 'user', parts: [{ text: last }] },
    ]);
  });

  it('validates provider output before returning it to the simulation service', async () => {
    enableGemini();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => candidate('redirect', '')),
    );
    await expect(simulationReply(freshLearning(), 0, 'Buatkan kode aplikasi.')).rejects.toThrow(
      'Respons simulasi tidak sesuai dengan format latihan.',
    );

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => candidate('unknown', 'Jawaban apa pun.')),
    );
    await expect(simulationReply(freshLearning(), 0, 'Buatkan kode aplikasi.')).rejects.toThrow(
      'Respons simulasi tidak sesuai dengan format latihan.',
    );
  });

  it('flags common contact, identity, and real-case details before calling Gemini', () => {
    expect(containsPrivateOrRealCaseDetails('Hubungi saya di nama@example.test')).toBe(true);
    expect(containsPrivateOrRealCaseDetails('Nomor saya 081234567890')).toBe(true);
    expect(containsPrivateOrRealCaseDetails('NIK 3175010101900001')).toBe(true);
    expect(containsPrivateOrRealCaseDetails('Ini kasus nyata yang dialami murid saya')).toBe(true);
    expect(containsPrivateOrRealCaseDetails('Ibu mendengarkan kamu dengan tenang.')).toBe(false);
  });
});
