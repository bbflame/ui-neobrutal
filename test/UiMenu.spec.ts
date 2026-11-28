import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import UiMenu from '../src/components/UiMenu.vue'
import type { MenuEntry, MenuTriggerProps } from '../src/types'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

const onLogout = vi.fn()
const ITEMS: MenuEntry[] = [
  { label: 'Профиль', icon: 'user' },
  { label: 'Настройки', icon: 'settings' },
  { label: 'Архив', disabled: true },
  { type: 'separator' },
  { label: 'Выйти', danger: true, onSelect: onLogout },
]

async function mountIt() {
  wrapper = mount(UiMenu, {
    attachTo: document.body,
    props: { items: ITEMS },
    slots: { trigger: ({ props }: { props: MenuTriggerProps }) => h('button', { ...props, class: 'trigger' }, 'Гоша') },
  })
  await nextTick()
  return wrapper
}

const trigger = () => wrapper!.find('.trigger')
const items = () => Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]'))
const menu = () => document.querySelector<HTMLElement>('[role="menu"]')
function key(el: Element, k: string) {
  el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }))
}

describe('UiMenu', () => {
  it('wires the trigger and opens on click with focus on the first item', async () => {
    await mountIt()
    expect(trigger().attributes('aria-haspopup')).toBe('menu')
    expect(trigger().attributes('aria-expanded')).toBe('false')
    await trigger().trigger('click')
    await nextTick()
    expect(trigger().attributes('aria-expanded')).toBe('true')
    expect(menu()!.id).toBe(trigger().attributes('aria-controls'))
    expect(menu()!.getAttribute('aria-labelledby')).toBe(trigger().attributes('id'))
    expect(document.activeElement).toBe(items()[0])
    expect(document.querySelector('[role="separator"]')).not.toBeNull()
  })

  it('arrows wrap and skip disabled items; ArrowUp on the trigger starts at the end', async () => {
    await mountIt()
    await trigger().trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    expect(document.activeElement?.textContent?.trim()).toBe('Выйти')
    key(document.activeElement!, 'ArrowDown')
    expect(document.activeElement?.textContent?.trim()).toBe('Профиль')
    key(document.activeElement!, 'ArrowDown')
    key(document.activeElement!, 'ArrowDown')
    expect(document.activeElement?.textContent?.trim()).toBe('Выйти')
  })

  it('typeahead jumps by first letters', async () => {
    await mountIt()
    await trigger().trigger('click')
    await nextTick()
    key(document.activeElement!, 'н')
    expect(document.activeElement?.textContent?.trim()).toBe('Настройки')
  })

  it('selecting runs onSelect, emits, closes and returns focus', async () => {
    await mountIt()
    await trigger().trigger('click')
    await nextTick()
    items().at(-1)!.click()
    await nextTick()
    expect(onLogout).toHaveBeenCalledOnce()
    expect((wrapper!.emitted('select')![0]![0] as { label: string }).label).toBe('Выйти')
    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(trigger().element)
  })

  it('disabled items do nothing', async () => {
    await mountIt()
    await trigger().trigger('click')
    await nextTick()
    const archive = items().find((el) => el.textContent?.includes('Архив'))!
    expect(archive.getAttribute('aria-disabled')).toBe('true')
    archive.click()
    expect(wrapper!.emitted('select')).toBeUndefined()
  })

  it('Escape closes without reaching an enclosing modal', async () => {
    await mountIt()
    await trigger().trigger('click')
    await nextTick()
    const onDoc = vi.fn()
    document.addEventListener('keydown', onDoc)
    key(document.activeElement!, 'Escape')
    document.removeEventListener('keydown', onDoc)
    await nextTick()
    expect(onDoc).not.toHaveBeenCalled()
    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(trigger().element)
  })

  it('a press outside closes it', async () => {
    await mountIt()
    await trigger().trigger('click')
    await nextTick()
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(menu()).toBeNull()
  })
})
