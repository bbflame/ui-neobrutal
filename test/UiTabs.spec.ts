import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import UiTabs from '../src/components/UiTabs.vue'
import type { TabsProps } from '../src/types'

let wrapper: VueWrapper<InstanceType<typeof UiTabs>> | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

const OPTIONS = [
  { value: 'play', label: 'Игра' },
  { value: 'vote', label: 'Голосование' },
  { value: 'skip', label: 'Пропуск', disabled: true },
  { value: 'result', label: 'Итоги' },
]

function mountTabs(props: Partial<TabsProps> = {}, withPanel = true) {
  wrapper = mount(UiTabs, {
    attachTo: document.body,
    props: {
      'options': OPTIONS,
      'modelValue': 'play',
      'ariaLabel': 'Раунд',
      'onUpdate:modelValue': (value: string | number) => wrapper!.setProps({ modelValue: value }),
      ...props,
    },
    slots: withPanel ? { default: (scope: { value?: string | number }) => h('p', `панель ${scope.value}`) } : undefined,
  })
  return wrapper
}

const tabs = () => wrapper!.findAll('[role="tab"]')

describe('UiTabs', () => {
  it('renders a labelled tablist with one focus stop', () => {
    mountTabs()
    expect(wrapper!.find('[role="tablist"]').attributes('aria-label')).toBe('Раунд')
    expect(tabs().map((t) => t.attributes('aria-selected'))).toEqual(['true', 'false', 'false', 'false'])
    expect(tabs().map((t) => t.attributes('tabindex'))).toEqual(['0', '-1', '-1', '-1'])
  })

  it('links the panel to the selected tab', async () => {
    mountTabs()
    const panel = wrapper!.find('[role="tabpanel"]')
    expect(panel.text()).toBe('панель play')
    expect(panel.attributes('aria-labelledby')).toBe(tabs()[0]!.attributes('id'))
    expect(tabs()[0]!.attributes('aria-controls')).toBe(panel.attributes('id'))
    await tabs()[1]!.trigger('click')
    expect(wrapper!.find('[role="tabpanel"]').text()).toBe('панель vote')
  })

  it('moves with arrows, wraps, skips disabled tabs and focuses', async () => {
    mountTabs({ modelValue: 'vote' })
    await tabs()[1]!.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual(['result'])
    await nextTick()
    expect(document.activeElement).toBe(tabs()[3]!.element)
    await tabs()[3]!.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual(['play'])
    await tabs()[0]!.trigger('keydown', { key: 'End' })
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual(['result'])
  })

  it('focuses the selected tab after the options change', async () => {
    mountTabs({ modelValue: 'play' })
    await wrapper!.setProps({ options: [OPTIONS[3]!, OPTIONS[1]!, OPTIONS[0]!] })
    await tabs()[0]!.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual(['vote'])
    await nextTick()
    expect(document.activeElement?.textContent).toBe('Голосование')
  })

  it('accepts strings and becomes a radio group without a panel', async () => {
    mountTabs({ options: ['Все', 'Мои'], modelValue: undefined }, false)
    expect(wrapper!.find('[role="tablist"]').exists()).toBe(false)
    expect(wrapper!.find('[role="radiogroup"]').attributes('aria-label')).toBe('Раунд')
    const radios = wrapper!.findAll('[role="radio"]')
    expect(radios.map((t) => t.text())).toEqual(['Все', 'Мои'])
    expect(radios.map((t) => t.attributes('aria-checked'))).toEqual(['false', 'false'])
    expect(radios[0]!.attributes('aria-selected')).toBeUndefined()
    expect(radios[0]!.attributes('tabindex')).toBe('0')
    expect(radios[0]!.attributes('aria-controls')).toBeUndefined()
    expect(wrapper!.find('[role="tabpanel"]').exists()).toBe(false)
    await radios[0]!.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual(['Мои'])
    expect(wrapper!.findAll('[role="radio"]')[1]!.attributes('aria-checked')).toBe('true')
  })
})
