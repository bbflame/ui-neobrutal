import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiCombobox from '../src/components/UiCombobox.vue'
import type { ComboboxProps } from '../src/types'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

const LANGS = [
  { value: 'ru', label: 'Русский' },
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch', disabled: true },
  { value: 'es', label: 'Español' },
]

function mountIt(props: Partial<ComboboxProps> = {}) {
  wrapper = mount(UiCombobox, {
    attachTo: document.body,
    props: {
      'options': LANGS,
      'label': 'Язык',
      'modelValue': 'ru',
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value }),
      ...props,
    },
  })
  return wrapper
}

const input = () => wrapper!.find('input[role="combobox"]')
const options = () => Array.from(document.querySelectorAll('[role="option"]'))
async function type(text: string) {
  const el = input().element as HTMLInputElement
  el.value = text
  await input().trigger('input')
}

describe('UiCombobox', () => {
  it('shows the selected label and links the list', async () => {
    mountIt()
    expect((input().element as HTMLInputElement).value).toBe('Русский')
    expect(input().attributes('aria-expanded')).toBe('false')
    await input().trigger('keydown', { key: 'ArrowDown' })
    expect(input().attributes('aria-expanded')).toBe('true')
    const list = document.getElementById(input().attributes('aria-controls')!)!
    expect(list.getAttribute('role')).toBe('listbox')
    expect(input().attributes('aria-activedescendant')).toBe(options()[0]!.id)
  })

  it('filters as you type and picks with Enter', async () => {
    mountIt()
    await type('ng')
    expect(options().map((o) => o.textContent?.trim())).toEqual(['English'])
    expect(wrapper!.emitted('search')!.at(-1)).toEqual(['ng'])
    await input().trigger('keydown', { key: 'Enter' })
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual(['en'])
    expect((input().element as HTMLInputElement).value).toBe('English')
    expect(options()).toHaveLength(0)
  })

  it('skips disabled options with arrows', async () => {
    mountIt({ modelValue: 'en' })
    await input().trigger('keydown', { key: 'ArrowDown' })
    await input().trigger('keydown', { key: 'ArrowDown' })
    expect(input().attributes('aria-activedescendant')).toBe(options()[3]!.id)
  })

  it('reverts unmatched text on blur, unless allowCustom', async () => {
    mountIt()
    await type('Клингонский')
    await input().trigger('blur')
    expect((input().element as HTMLInputElement).value).toBe('Русский')
    expect(wrapper!.emitted('update:modelValue')).toBeUndefined()
    wrapper!.unmount()

    mountIt({ allowCustom: true })
    await type('Клингонский')
    await input().trigger('blur')
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual(['Клингонский'])
  })

  it('an exact label typed and left becomes that option', async () => {
    mountIt()
    await type('español')
    await input().trigger('blur')
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual(['es'])
  })

  it('emptied text clears the value', async () => {
    mountIt()
    await type('')
    await input().trigger('blur')
    expect(wrapper!.emitted('update:modelValue')!.at(-1)).toEqual([null])
  })

  it('Escape closes and restores the text without leaving a modal', async () => {
    mountIt()
    await type('Eng')
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    let reachedDocument = false
    const onDoc = () => (reachedDocument = true)
    document.addEventListener('keydown', onDoc)
    input().element.dispatchEvent(event)
    await nextTick()
    document.removeEventListener('keydown', onDoc)
    expect(reachedDocument).toBe(false)
    expect(options()).toHaveLength(0)
    expect((input().element as HTMLInputElement).value).toBe('Русский')
  })

  it('says when nothing matches; filter false leaves options alone', async () => {
    mountIt({ noResultsText: 'Пусто' })
    await type('zzz')
    expect(document.querySelector('.nb-combobox__status')?.textContent?.trim()).toBe('Пусто')
    wrapper!.unmount()
    mountIt({ filter: false })
    await type('zzz')
    expect(options()).toHaveLength(4)
  })
})
