import type { ParticipantPage, ScheduleInput } from '../../../shared/contracts/api';
import type { Participant, PosttestSettings } from '../../../shared/learning';
import { apiClient } from '../core/client';
import type { RequestOptions } from '../core/http';
import { ApiError } from '../core/http';
import { firebaseAuth } from '../firebase';

export const participantService = {
  listPage: (cursor?: string | null, options?: RequestOptions): Promise<ParticipantPage> =>
    apiClient.get('admin/participants', { ...options, query: { ...options?.query, cursor } }),
  async listAll(options?: RequestOptions): Promise<Omit<ParticipantPage, 'cursor'>> {
    const session = firebaseAuth().currentUser;
    if (!session) throw new ApiError('Sesi berakhir. Silakan login kembali.', 401);
    const people: Participant[] = [];
    const seen = new Set<string>();
    let cursor: string | null = null;
    let posttestSettings: PosttestSettings | undefined;
    let serverNow: string;
    let scheduleEditsAllowed: boolean;
    do {
      if (firebaseAuth().currentUser !== session)
        throw new ApiError('Akun atau sesi berubah. Muat ulang halaman.', 401, 'SESSION_CHANGED');
      const page = await this.listPage(cursor, options);
      if (firebaseAuth().currentUser !== session)
        throw new ApiError('Akun atau sesi berubah. Muat ulang halaman.', 401, 'SESSION_CHANGED');
      if (!page.posttestSettings) throw new ApiError('Pengaturan posttest belum tersedia. Perbarui data.', 502);
      if (posttestSettings && posttestSettings.revision !== page.posttestSettings.revision)
        throw new ApiError('Mode berubah. Muat ulang data peserta.', 409);
      posttestSettings = page.posttestSettings;
      people.push(...page.people);
      serverNow = page.serverNow;
      scheduleEditsAllowed = page.scheduleEditsAllowed;
      cursor = page.cursor;
      if (cursor !== null) {
        if (seen.has(cursor)) throw new ApiError('Daftar belum lengkap. Muat ulang data.', 502, 'INVALID_CURSOR');
        seen.add(cursor);
      }
    } while (cursor !== null);
    return { people, serverNow, scheduleEditsAllowed, posttestSettings };
  },
  getPosttestMode: (): Promise<PosttestSettings> => apiClient.get('admin/settings'),
  setPosttestMode: (input: PosttestSettings): Promise<PosttestSettings> =>
    apiClient.put('admin/posttest-mode', input),
  setSchedule: (input: ScheduleInput, options?: RequestOptions): Promise<Participant> =>
    apiClient.put('admin/schedule', input, options),
};
