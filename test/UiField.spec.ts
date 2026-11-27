import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import UiField from '../src/components/UiField.vue'
import type { FieldSlotProps } from '../src/types'

const control = (p: FieldSlotProps) =>
  h('input', { 'id': p.id, 'aria-describedby': p.describedBy, 'aria-invalid': p.invalid || undefined })

describe('UiField', () => {
  it('links the label to the control', () => {
    const wrapper = mount(UiField, { props: { label: 'Ник' }, slots: { default: control } })
    const id = wrapper.find('input').attributes('id')
    expect(id).toBeTruthy()
    expect(wrapper.find('label').attributes('for')).toBe(id)
  })

  it('uses a given id', () => {
    const wrapper = mount(UiField, { props: { id: 'nick', label: 'Ник' }, slots: { default: control } })
    expect(wrapper.find('input').attributes('id')).toBe('nick')
  })

  it('describes the control with the hint', () => {
    const wrapper = mount(UiField, { props: { id: 'w', hint: 'Одно слово' }, slots: { default: control } })
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('w-hint')
    expect(wrapper.find('#w-hint').text()).toBe('Одно слово')
  })

  it('shows the error instead of the hint and marks the control invalid', () => {
    const wrapper = mount(UiField, {
      props: { id: 'w', hint: 'Одно слово', error: 'Такое слово уже есть' },
      slots: { default: control },
    })
    const input = wrapper.find('input')
    expect(input.attributes('aria-describedby')).toBe('w-error')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('#w-error').text()).toBe('Такое слово уже есть')
    expect(wrapper.find('#w-hint').exists()).toBe(false)
    expect(wrapper.classes()).toContain('nb-field--invalid')
  })

  it('keeps the live region in the DOM when there is no error', () => {
    const wrapper = mount(UiField, { props: { id: 'w' }, slots: { default: control } })
    const region = wrapper.find('#w-error')
    expect(region.exists()).toBe(true)
    expect(region.attributes('aria-live')).toBe('polite')
    expect(region.text()).toBe('')
  })

  it('renders the error as text, not HTML', () => {
    const wrapper = mount(UiField, { props: { id: 'w', error: '<img src=x onerror=alert(1)>' }, slots: { default: control } })
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('#w-error').text()).toBe('<img src=x onerror=alert(1)>')
  })

  it('marks required fields', () => {
    const wrapper = mount(UiField, { props: { label: 'Почта', required: true }, slots: { default: control } })
    expect(wrapper.find('.nb-field__required').exists()).toBe(true)
  })

  it('renders prepend and append addons', () => {
    const wrapper = mount(UiField, {
      slots: { default: control, prepend: () => '@', append: () => h('button', 'ok') },
    })
    expect(wrapper.find('.nb-field__addon--prepend').text()).toBe('@')
    expect(wrapper.find('.nb-field__addon--append button').exists()).toBe(true)
  })
})
