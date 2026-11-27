import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { useForm } from 'vee-validate'
import UiInput from '../src/components/UiInput.vue'
import { useUiField } from '../src/vee-validate'

const minLength = (value: string | undefined) => (value?.length ?? 0) >= 3 || 'Минимум 3 символа'

function mountForm() {
  const Host = defineComponent({
    setup() {
      useForm()
      const nick = useUiField<string>('nick', minLength)
      return () => h(UiInput, { ...nick.bind.value, label: 'Ник' })
    },
  })
  return mount(Host)
}

describe('useUiField', () => {
  it('binds name and value', async () => {
    const wrapper = mountForm()
    const input = wrapper.find('input')
    expect(input.attributes('name')).toBe('nick')
    await input.setValue('кот')
    expect((input.element as HTMLInputElement).value).toBe('кот')
  })

  it('validates on blur, not while typing', async () => {
    const wrapper = mountForm()
    const input = wrapper.find('input')
    await input.setValue('ab')
    await flushPromises()
    expect(input.attributes('aria-invalid')).toBeUndefined()

    await input.trigger('blur')
    await flushPromises()
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('.nb-field__error').text()).toBe('Минимум 3 символа')
  })

  it('revalidates on change once the field shows an error', async () => {
    const wrapper = mountForm()
    const input = wrapper.find('input')
    await input.setValue('ab')
    await input.trigger('blur')
    await flushPromises()
    await input.setValue('abc')
    await flushPromises()
    expect(input.attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.find('.nb-field__error').text()).toBe('')
  })
})
