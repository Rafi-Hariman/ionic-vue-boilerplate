import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';

import { freshLearning } from '../../shared/learning';

import AdminPage from '@/views/v3/AdminPage.vue';

const { list, getPosttestMode, setPosttestMode, create } = vi.hoisted(() => ({ list: vi.fn(), getPosttestMode: vi.fn(), setPosttestMode: vi.fn(), create: vi.fn() }));
vi.mock('@/services/learning', () => ({
  learningService: { list, getPosttestMode, setPosttestMode },
  posttestAvailable: () => false,
  learningContent: { assessment: { questions: [] } },
  simulationScenarios: [],
}));
vi.mock('@/stores/auth', () => ({ useAuthStore: () => ({ user: { id: 'admin' } }) }));
vi.mock('@/config/runtime', () => ({ runtimeConfig: { cloud: true } }));
vi.mock('@/components/v3/PageFrame.vue', () => ({
  default: { template: '<main><slot name="actions"/><slot/></main>' },
}));
vi.mock('@ionic/vue', () => {
  const slot = { template: '<div><slot/></div>' };
  return {
    IonIcon: slot,
    IonModal: { name: 'IonModal', template: '<div><slot/></div>' },
    IonToast: slot,
    IonSelect: slot,
    IonSelectOption: slot,
    IonContent: slot,
    onIonViewWillEnter: (enter: () => void) => enter(),
    onIonViewWillLeave: vi.fn(),
    alertController: { create },
  };
});

describe('Admin loading and transitions', () => {
  it('keeps the same settings switch through both mode changes and a failed save', async () => {
    list.mockClear();
    getPosttestMode.mockResolvedValueOnce({ immediate: true, revision: 0 });
    create.mockResolvedValue({
      present: async () => undefined,
      onDidDismiss: async () => ({ role: 'confirm' }),
    });
    setPosttestMode
      .mockResolvedValueOnce({ immediate: false, revision: 1 })
      .mockResolvedValueOnce({ immediate: true, revision: 2 })
      .mockRejectedValueOnce(new Error('Gagal menyimpan'));
    const wrapper = mount(AdminPage, { props: { page: 'settings' } });
    await flushPromises();
    const toggle = wrapper.get('[role="switch"]');
    expect(toggle.attributes('aria-label')).toBe('Mode Demo');
    expect(wrapper.find('.tamara-admin-stat-grid').exists()).toBe(false);
    for (const checked of ['false', 'true', 'true']) {
      await toggle.trigger('click');
      await flushPromises();
      expect(wrapper.get('[role="switch"]').element).toBe(toggle.element);
      expect(toggle.attributes('aria-checked')).toBe(checked);
      expect(toggle.attributes('disabled')).toBeUndefined();
    }
    expect(wrapper.get('[role="alert"]').text()).toContain('Gagal menyimpan');
    expect(list).not.toHaveBeenCalled();
    wrapper.unmount();
  });
  it.each(['overview', 'results'])('shows the %s skeleton only while pending', async (page) => {
    list.mockResolvedValueOnce({ people: [], posttestSettings: { immediate: true, revision: 0 } });
    const wrapper = mount(AdminPage, { props: { page } });
    expect(
      wrapper.findAll(page === 'overview' ? '.admin-skeleton .tamara-admin-stat' : '.admin-skeleton .row'),
    ).toHaveLength(page === 'overview' ? 4 : 6);
    expect(wrapper.get('[role="status"]').text()).toContain('Memuat data peserta');
    await flushPromises();
    expect(wrapper.find('.admin-skeleton').exists()).toBe(false);
    expect(wrapper.find('[role="switch"]').exists()).toBe(false);
    expect(wrapper.text()).toContain(page === 'overview' ? 'Belum ada data peserta' : 'Belum ada hasil peserta');
    wrapper.unmount();
  });
  it('retries after a failure and preserves the modal content during dismissal', async () => {
    list
      .mockRejectedValueOnce(new Error('Gagal memuat'))
      .mockResolvedValueOnce({
        posttestSettings: { immediate: true, revision: 0 },
        people: [{ id: '1', name: 'Peserta', email: 'test@example.test', learning: freshLearning() }],
      });
    const wrapper = mount(AdminPage, { props: { page: 'results' } });
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toBe('Gagal memuat');
    await wrapper.get('.v3-card button').trigger('click');
    await flushPromises();
    await wrapper.get('.tamara-admin-row-action').trigger('click');
    await wrapper.get('.tamara-participant-footer button').trigger('click');
    expect(wrapper.get('.tamara-participant-info').text()).toContain('Peserta');
    wrapper.getComponent({ name: 'IonModal' }).vm.$emit('didDismiss');
    await flushPromises();
    expect(wrapper.find('.tamara-participant-info').exists()).toBe(false);
    wrapper.unmount();
  });
});
