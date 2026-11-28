import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiTagInput from '../src/components/UiTagInput.vue'
import type { TagInputProps } from '../src/types'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

function mountIt(props: Partial<TagInputProps> = {}) {
  wrapper = mount(UiTagInput, {
    attachTo: document.body,
    props: {
      'label': 'Свои темы',
      'modelValue': ['Кино'],
      'onUpdate:modelValue': (value: string[]) => wrapper!.setProps({ modelValue: value }),
      ...props,
    },
  })
  return wrapper
}

const input = () => wrapper!.find('input.nb-tag-input__input')
const chips = () => wrapper!.findAll('.nb-badge').map((c) => c.find('.nb-badge__text').text())
async function type(text: string) {
  const el = input().element as HTMLInputElement
  el.value = text
  await input().trigger('input')
}

describe('UiTagInput', () => {
  it('adds a trimmed tag on Enter and keeps the form from submitting', async () => {
    mountIt()
    await type('  Космос   и  звёзды ')
    const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
    input().element.dispatchEvent(event)
    await nextTick()
    expect(event.defaultPrevented).toBe(true)
    expect(chips()).toEqual(['Кино', 'Космос и звёзды'])
    expect(wrapper!.emitted('add')!.at(-1)).toEqual(['Космос и звёзды'])
    expect((input().element as HTMLInputElement).value).toBe('')
  })

  it('a comma ends the tag; paste splits into several', async () => {
    mountIt()
    await type('Спорт,')
    expect(chips()).toEqual(['Кино', 'Спорт'])
    const data = new DataTransfer()
    data.setData('text', 'Еда; Музыка\nИгры')
    const paste = new Event('paste', { cancelable: true }) as ClipboardEvent
    Object.defineProperty(paste, 'clipboardData', { value: data })
    input().element.dispatchEvent(paste)
    await nextTick()
    expect(chips()).toEqual(['Кино', 'Спорт', 'Еда', 'Музыка', 'Игры'])
  })

  it('rejects duplicates case-insensitively, over the max and by validate', async () => {
    mountIt({ max: 2, validate: (t) => (t.length < 3 ? 'Короткая' : true) })
    await type('кино')
    await input().trigger('keydown', { key: 'Enter' })
    expect(wrapper!.emitted('reject')!.at(-1)).toEqual(['кино', 'duplicate'])
    await type('ИИ')
    await input().trigger('keydown', { key: 'Enter' })
    expect(wrapper!.emitted('reject')!.at(-1)).toEqual(['ИИ', 'invalid', 'Короткая'])
    await type('Наука')
    await input().trigger('keydown', { key: 'Enter' })
    expect(chips()).toEqual(['Кино', 'Наука'])
    expect(wrapper!.find('.nb-input__counter').text()).toBe('2/2')
    expect(input().attributes('readonly')).toBeDefined()
  })

  it('Backspace on an empty input arms the last chip, then removes it', async () => {
    mountIt({ modelValue: ['Кино', 'Спорт'] })
    await input().trigger('keydown', { key: 'Backspace' })
    expect(chips()).toEqual(['Кино', 'Спорт'])
    expect(wrapper!.findAll('.nb-badge')[1]!.classes()).toContain('nb-tag-input__chip--armed')
    await input().trigger('keydown', { key: 'Backspace' })
    expect(chips()).toEqual(['Кино'])
    expect(wrapper!.emitted('remove')!.at(-1)).toEqual(['Спорт', 1])
  })

  it('chips have named remove buttons that work from the keyboard', async () => {
    mountIt({ modelValue: ['Кино', 'Спорт'] })
    const buttons = wrapper!.findAll('.nb-badge__remove')
    expect(buttons.map((b) => b.attributes('aria-label'))).toEqual(['Remove Кино', 'Remove Спорт'])
    await buttons[0]!.trigger('click')
    expect(chips()).toEqual(['Спорт'])
    expect(document.activeElement).toBe(input().element)
    await input().trigger('keydown', { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(wrapper!.find('.nb-badge__remove').element)
    await wrapper!.find('.nb-tag-input__tag').trigger('keydown', { key: 'Delete' })
    expect(chips()).toEqual([])
  })

  it('suggests matches it does not have yet and picks with arrows', async () => {
    mountIt({ suggestions: ['Кино', 'Книги', 'Комиксы', 'Музыка'] })
    expect(input().attributes('role')).toBe('combobox')
    await type('к')
    await nextTick()
    const labels = Array.from(document.querySelectorAll('[role="option"]')).map((o) => o.textContent?.trim())
    expect(labels).toEqual(['Книги', 'Комиксы', 'Музыка'])
    await input().trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    await input().trigger('keydown', { key: 'ArrowDown' })
    await input().trigger('keydown', { key: 'Enter' })
    expect(chips()).toEqual(['Кино', 'Комиксы'])
  })

  it('takes the typed text on blur and writes hidden inputs', async () => {
    mountIt({ name: 'topics' })
    await type('Наука')
    await input().trigger('blur')
    expect(chips()).toEqual(['Кино', 'Наука'])
    expect(wrapper!.findAll('input[type="hidden"]').map((i) => i.attributes('value'))).toEqual(['Кино', 'Наука'])
  })
})
