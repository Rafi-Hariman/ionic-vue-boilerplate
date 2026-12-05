import { mount } from '@vue/test-utils';
import { describe, expect, test } from 'vitest';

import OptionCard from '@/components/app/OptionCard.vue';
import PasswordInput from '@/components/auth/PasswordInput.vue';
import PillInput from '@/components/auth/PillInput.vue';

describe('base form components', () => {
  test('connects label and error to the native input and emits entered text', async () => {
    const wrapper = mount(PillInput, {
      props: { label: 'Email', error: 'Periksa alamat email.', type: 'email' },
      attrs: { required: true, name: 'email' },
    });
    const input = wrapper.get('input');
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'));
    expect(input.attributes('aria-describedby')).toBe(wrapper.get('[role="alert"]').attributes('id'));
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('required')).toBeDefined();
    await input.setValue('responden@demo.test');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['responden@demo.test']);
    await wrapper.setProps({ error: undefined });
    expect(input.attributes('aria-describedby')).toBeUndefined();
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });

  test('reveals and hides the password without losing its value or submitting the form', async () => {
    const wrapper = mount(PasswordInput, { props: { label: 'Kata sandi', modelValue: 'demo12345' } });
    const button = wrapper.get('button');
    expect(wrapper.get('input').attributes('type')).toBe('password');
    expect(button.attributes('type')).toBe('button');
    await button.trigger('click');
    expect(wrapper.get('input').attributes('type')).toBe('text');
    expect(wrapper.get('input').element.value).toBe('demo12345');
    expect(button.attributes('aria-label')).toBe('Hide password');
    await button.trigger('click');
    expect(wrapper.get('input').attributes('type')).toBe('password');
  });

  test('uses a native radio and emits the selected option', async () => {
    const wrapper = mount(OptionCard, {
      props: { name: 'question-1', value: 'option-1', label: 'Pilihan pertama' },
    });
    await wrapper.get('input').setValue(true);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['option-1']);
    await wrapper.setProps({ disabled: true });
    expect(wrapper.get('input').element.disabled).toBe(true);
  });
});
