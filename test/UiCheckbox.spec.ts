import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import UiCheckbox from '../src/components/UiCheckbox.vue'
import UiSwitch from '../src/components/UiSwitch.vue'
import type { ChoiceValue } from '../src/types'

const last = (wrapper: ReturnType<typeof mount>) => {
  const events = wrapper.emitted('update:modelValue') ?? []
  return events[events.length - 1]?.[0]
}

describe('UiCheckbox', () => {
  it('links the label and toggles a boolean', async () => {
    const wrapper = mount(UiCheckbox, { props: { modelValue: false, label: 'Анонимно' } })
    const input = wrapper.find('input')
    expect(wrapper.find('label').attributes('for')).toBe(input.attributes('id'))
    await input.setValue(true)
    expect(last(wrapper)).toBe(true)
  })

  it('reflects the model and uses trueValue / falseValue', async () => {
    const wrapper = mount(UiCheckbox, { props: { modelValue: 'yes', trueValue: 'yes', falseValue: 'no' } })
    const input = wrapper.find('input')
    expect((input.element as HTMLInputElement).checked).toBe(true)
    await input.setValue(false)
    expect(last(wrapper)).toBe('no')
  })

  it('adds and removes its value in an array model', async () => {
    const wrapper = mount(UiCheckbox, { props: { modelValue: ['a'] as ChoiceValue[], value: 'b' } })
    const input = wrapper.find('input')
    expect((input.element as HTMLInputElement).checked).toBe(false)
    await input.setValue(true)
    expect(last(wrapper)).toEqual(['a', 'b'])
    await wrapper.setProps({ modelValue: ['a', 'b'] })
    await input.setValue(false)
    expect(last(wrapper)).toEqual(['a'])
  })

  it('sets indeterminate as a DOM property and clears it on click', async () => {
    const wrapper = mount(UiCheckbox, { props: { modelValue: false, indeterminate: true } })
    const input = wrapper.find('input').element as HTMLInputElement
    expect(input.indeterminate).toBe(true)
    await wrapper.find('input').setValue(true)
    expect(wrapper.emitted('update:indeterminate')?.[0]).toEqual([false])
  })

  it('describes itself with the hint, then with the error', async () => {
    const wrapper = mount(UiCheckbox, { props: { modelValue: false, label: 'Правила', hint: 'Прочитай их' } })
    const input = wrapper.find('input')
    expect(input.attributes('aria-describedby')).toBe(wrapper.find('.nb-field__hint').attributes('id'))
    await wrapper.setProps({ error: 'Нужно согласие' })
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe(wrapper.find('.nb-field__error').attributes('id'))
    expect(wrapper.find('.nb-field__error').text()).toBe('Нужно согласие')
  })

  it('passes listeners and attrs to the native input, class to the root', async () => {
    let blurred = 0
    const wrapper = mount(UiCheckbox, {
      props: { modelValue: false },
      attrs: { 'class': 'extra', 'data-test': 'agree', 'onBlur': () => blurred++ },
    })
    expect(wrapper.classes()).toContain('extra')
    const input = wrapper.find('input')
    expect(input.attributes('data-test')).toBe('agree')
    await input.trigger('blur')
    expect(blurred).toBe(1)
  })
})

describe('UiSwitch', () => {
  it('is a switch and toggles', async () => {
    const wrapper = mount(UiSwitch, { props: { modelValue: false, label: 'Звук' } })
    const input = wrapper.find('input')
    expect(input.attributes('role')).toBe('switch')
    await input.setValue(true)
    expect(last(wrapper)).toBe(true)
  })

  it('stays put while loading, focusable and busy', async () => {
    const wrapper = mount(UiSwitch, { props: { modelValue: false, loading: true } })
    const input = wrapper.find('input')
    expect(input.attributes('aria-busy')).toBe('true')
    expect(input.attributes('aria-disabled')).toBe('true')
    expect(input.attributes('disabled')).toBeUndefined()
    await input.setValue(true)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect((input.element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.find('.nb-loader').exists()).toBe(true)
  })
})
