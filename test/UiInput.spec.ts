import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import UiInput from '../src/components/UiInput.vue'
import type { InputProps, InputValue } from '../src/types'

type Exposed = { insert: (text: string) => void; focus: () => void }
type InputWrapper = VueWrapper<InstanceType<typeof UiInput>>

function mountInput(props: InputProps = {}, attrs: Record<string, unknown> = {}) {
  let wrapper: InputWrapper
  wrapper = mount(UiInput, {
    props: {
      'modelValue': '',
      'onUpdate:modelValue': (value: InputValue) => wrapper.setProps({ modelValue: value }),
      ...props,
    },
    attrs,
  })
  return wrapper
}

function lastValue(wrapper: InputWrapper) {
  const events = wrapper.emitted('update:modelValue') ?? []
  return events.length ? events[events.length - 1]![0] : undefined
}

afterEach(() => {
  vi.useRealTimers()
})

describe('UiInput', () => {
  it('links the label to the input', () => {
    const wrapper = mountInput({ label: 'Твоё слово' })
    expect(wrapper.find('label').attributes('for')).toBe(wrapper.find('input').attributes('id'))
  })

  it('emits the typed text', async () => {
    const wrapper = mountInput()
    await wrapper.find('input').setValue('пельмень')
    expect(lastValue(wrapper)).toBe('пельмень')
    expect(wrapper.props('modelValue')).toBe('пельмень')
  })

  it('reflects modelValue changes', async () => {
    const wrapper = mountInput({ modelValue: 'кот' })
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('кот')
    await wrapper.setProps({ modelValue: 'пёс' })
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('пёс')
  })

  it('renders a textarea', () => {
    const wrapper = mountInput({ type: 'textarea', rows: 5 })
    expect(wrapper.find('textarea').attributes('rows')).toBe('5')
    expect(wrapper.find('input').exists()).toBe(false)
  })

  it('emits numbers and null for an empty number field', async () => {
    const wrapper = mountInput({ type: 'number', modelValue: null })
    const input = wrapper.find('input')
    await input.setValue('42')
    expect(lastValue(wrapper)).toBe(42)
    await input.setValue('')
    expect(lastValue(wrapper)).toBeNull()
  })

  it('clamps numbers to min and max on blur', async () => {
    const wrapper = mountInput({ type: 'number', modelValue: null, min: 1, max: 10 })
    const input = wrapper.find('input')
    await input.setValue('50')
    await input.trigger('blur')
    expect(lastValue(wrapper)).toBe(10)
    expect((input.element as HTMLInputElement).value).toBe('10')
  })

  describe('mask', () => {
    const mask = '+7 (###) ###-##-##'

    it('formats the field and emits digits only', async () => {
      const wrapper = mountInput({ mask })
      const input = wrapper.find('input')
      await input.setValue('9161234567')
      expect((input.element as HTMLInputElement).value).toBe('+7 (916) 123-45-67')
      expect(lastValue(wrapper)).toBe('9161234567')
    })

    it('formats the initial value', () => {
      const wrapper = mountInput({ mask, modelValue: '916' })
      expect((wrapper.find('input').element as HTMLInputElement).value).toBe('+7 (916')
    })

    it('handles a pasted full number', async () => {
      const wrapper = mountInput({ mask })
      await wrapper.find('input').setValue('+7 916 123 45 67')
      expect(lastValue(wrapper)).toBe('9161234567')
    })

    it('uses a numeric keyboard', () => {
      const wrapper = mountInput({ mask })
      expect(wrapper.find('input').attributes('inputmode')).toBe('numeric')
      expect(wrapper.find('input').attributes('type')).toBe('text')
    })
  })

  describe('debounce', () => {
    it('emits after the delay', async () => {
      vi.useFakeTimers()
      const wrapper = mountInput({ debounce: 300 })
      await wrapper.find('input').setValue('сыр')
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect((wrapper.find('input').element as HTMLInputElement).value).toBe('сыр')
      vi.advanceTimersByTime(300)
      expect(lastValue(wrapper)).toBe('сыр')
    })

    it('flushes the pending value on blur', async () => {
      vi.useFakeTimers()
      const wrapper = mountInput({ debounce: 300 })
      const input = wrapper.find('input')
      await input.setValue('луна')
      await input.trigger('blur')
      expect(lastValue(wrapper)).toBe('луна')
      vi.advanceTimersByTime(300)
      expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    })
  })

  it('shows a length counter', async () => {
    const wrapper = mountInput({ maxlength: 24, counter: true, modelValue: 'кот' })
    expect(wrapper.find('.nb-input__counter').text()).toBe('3/24')
    await wrapper.find('input').setValue('пельмень')
    expect(wrapper.find('.nb-input__counter').text()).toBe('8/24')
    expect(wrapper.find('input').attributes('maxlength')).toBe('24')
  })

  it('puts a textarea counter under the field, not beside it', async () => {
    const wrapper = mountInput({ type: 'textarea', maxlength: 2000, counter: true, modelValue: 'Таймер' })
    expect(wrapper.find('.nb-field__addon--append').exists()).toBe(false)
    expect(wrapper.find('.nb-field__below .nb-input__counter').text()).toBe('6/2000')
    await wrapper.find('textarea').setValue('Таймер завис')
    expect(wrapper.find('.nb-input__counter').text()).toBe('12/2000')
  })

  it('marks the input invalid and points to the error', () => {
    const wrapper = mountInput({ error: 'Такое слово уже есть' })
    const input = wrapper.find('input')
    expect(input.attributes('aria-invalid')).toBe('true')
    const errorId = input.attributes('aria-describedby')
    expect(wrapper.find(`#${errorId}`).text()).toBe('Такое слово уже есть')
  })

  it('passes class to the wrapper and other attributes to the input', async () => {
    const onKeydown = vi.fn()
    const wrapper = mountInput({}, { 'class': 'word-input', 'data-test': 'word', onKeydown })
    expect(wrapper.classes()).toContain('word-input')
    expect(wrapper.classes()).toContain('nb-input')
    const input = wrapper.find('input')
    expect(input.attributes('data-test')).toBe('word')
    await input.trigger('keydown', { key: 'Enter' })
    expect(onKeydown).toHaveBeenCalledOnce()
  })

  it('inserts text at the caret', async () => {
    const wrapper = mountInput({ modelValue: 'ab' })
    const input = wrapper.find('input').element as HTMLInputElement
    input.setSelectionRange(1, 1)
    ;(wrapper.vm as unknown as Exposed).insert('X')
    expect(lastValue(wrapper)).toBe('aXb')
  })
})
