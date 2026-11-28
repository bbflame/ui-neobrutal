import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiSelect from '../src/components/UiSelect.vue'
import type { SelectProps } from '../src/types'

let wrapper: VueWrapper<InstanceType<typeof UiSelect>> | undefined

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

const ROUNDS = [
  { value: 30, label: 'Тридцать' },
  { value: 60, label: 'Шестьдесят' },
  { value: 90, label: 'Девяносто', disabled: true },
  { value: 120, label: 'Сто двадцать' },
]

function mountSelect(props: Partial<SelectProps> = {}) {
  wrapper = mount(UiSelect, {
    attachTo: document.body,
    props: {
      'options': ROUNDS,
      'label': 'Раунд',
      'modelValue': null,
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value }),
      ...props,
    },
  })
  return wrapper
}

const trigger = () => wrapper!.find('[role="combobox"]')
const listbox = () => document.querySelector<HTMLElement>('[role="listbox"]')
const options = () => Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'))
const key = async (k: string, init: KeyboardEventInit = {}) => {
  await trigger().trigger('keydown', { key: k, ...init })
  await nextTick()
}
const activeLabel = () => {
  const id = trigger().attributes('aria-activedescendant')
  return id ? document.getElementById(id)?.textContent?.trim() : undefined
}

describe('UiSelect', () => {
  it('is a labelled combobox with a placeholder', () => {
    mountSelect({ placeholder: 'Сколько секунд?' })
    const t = trigger()
    expect(wrapper!.find('label').attributes('for')).toBe(t.attributes('id'))
    expect(t.attributes('aria-haspopup')).toBe('listbox')
    expect(t.attributes('aria-expanded')).toBe('false')
    expect(t.text()).toBe('Сколько секунд?')
    expect(listbox()).toBeNull()
  })

  it('opens on click with options, the selected one marked', async () => {
    mountSelect({ modelValue: 60 })
    await trigger().trigger('click')
    expect(trigger().attributes('aria-expanded')).toBe('true')
    expect(trigger().attributes('aria-controls')).toBe(listbox()!.id)
    // Named by the trigger, so it has a name even without a label.
    expect(listbox()!.getAttribute('aria-labelledby')).toBe(trigger().attributes('id'))
    expect(listbox()!.hasAttribute('aria-label')).toBe(false)
    expect(options().map((o) => o.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false', 'false'])
    expect(options()[2]!.getAttribute('aria-disabled')).toBe('true')
    expect(activeLabel()).toBe('Шестьдесят')
  })

  it('selects with the keyboard, skipping disabled options', async () => {
    mountSelect({ modelValue: 60 })
    await key('ArrowDown') // opens on the selected one
    expect(activeLabel()).toBe('Шестьдесят')
    await key('ArrowDown') // 90 is disabled
    expect(activeLabel()).toBe('Сто двадцать')
    await key('Enter')
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual([120])
    expect(wrapper!.emitted('change')!.at(-1)).toEqual([120, ROUNDS[3]])
    expect(listbox()).toBeNull()
    expect(trigger().text()).toBe('Сто двадцать')
  })

  it('supports Home, End and Escape', async () => {
    mountSelect()
    await key('End')
    expect(activeLabel()).toBe('Сто двадцать')
    await key('Home')
    expect(activeLabel()).toBe('Тридцать')
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    trigger().element.dispatchEvent(escape)
    await nextTick()
    expect(listbox()).toBeNull()
    expect(escape.defaultPrevented).toBe(true)
    expect(wrapper!.emitted('update:modelValue')).toBeUndefined()
  })

  it('jumps by typed letters', async () => {
    mountSelect()
    await key('с')
    expect(activeLabel()).toBe('Сто двадцать')
    await key('Enter')
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual([120])
  })

  it('selects on option click and closes on an outside press', async () => {
    mountSelect()
    await trigger().trigger('click')
    options()[0]!.click()
    await nextTick()
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual([30])
    await trigger().trigger('click')
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(listbox()).toBeNull()
  })

  it('takes primitive options and clears to null', async () => {
    mountSelect({ options: ['кот', 'пёс'], modelValue: 'пёс', clearable: true, name: 'pet' })
    expect(trigger().text()).toBe('пёс')
    expect((wrapper!.find('input[type="hidden"]').element as HTMLInputElement).value).toBe('пёс')
    await wrapper!.find('.nb-select__clear').trigger('click')
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual([null])
  })

  it('marks itself invalid with an error', () => {
    mountSelect({ error: 'Выбери раунд' })
    expect(trigger().attributes('aria-invalid')).toBe('true')
    expect(trigger().attributes('aria-describedby')).toBe(wrapper!.find('.nb-field__error').attributes('id'))
  })

  it('does not open when disabled', async () => {
    mountSelect({ disabled: true })
    await key('ArrowDown')
    expect(listbox()).toBeNull()
  })
})
