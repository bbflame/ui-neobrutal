import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiSegmented from '../src/components/UiSegmented.vue'
import type { SegmentedProps, SegmentedValue } from '../src/types'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

const OPTIONS = [
  { value: true, label: 'Да' },
  { value: false, label: 'Нет' },
]

function mountIt(props: Partial<SegmentedProps> = {}) {
  wrapper = mount(UiSegmented, {
    attachTo: document.body,
    props: {
      'options': OPTIONS,
      'label': 'Рейтинговая',
      'modelValue': true,
      'onUpdate:modelValue': (value: SegmentedValue) => wrapper!.setProps({ modelValue: value }),
      ...props,
    },
  })
  return wrapper
}

const radios = () => wrapper!.findAll('[role="radio"]')

describe('UiSegmented', () => {
  it('is a radio group named by its label, with boolean values', () => {
    mountIt()
    const group = wrapper!.find('[role="radiogroup"]')
    expect(group.attributes('aria-labelledby')).toBe(wrapper!.find('.nb-segmented__label').attributes('id'))
    expect(radios().map((r) => r.attributes('aria-checked'))).toEqual(['true', 'false'])
    expect(radios().map((r) => r.attributes('tabindex'))).toEqual(['0', '-1'])
  })

  it('checks on click and with arrows, wrapping, and moves focus', async () => {
    mountIt()
    await radios()[1]!.trigger('click')
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual([false])
    await radios()[1]!.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual([true])
    await nextTick()
    expect(document.activeElement).toBe(radios()[0]!.element)
  })

  it('skips disabled options and keeps a focus stop with nothing checked', async () => {
    mountIt({ options: ['RU', { value: 'UA', label: 'UA', disabled: true }, 'EN'], modelValue: null })
    expect(radios().map((r) => r.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    await radios()[0]!.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual(['EN'])
  })

  it('writes a hidden input', () => {
    mountIt({ name: 'rated' })
    expect(wrapper!.find('input[type="hidden"]').attributes('value')).toBe('true')
  })
})
