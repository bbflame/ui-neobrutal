import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import UiConfirm from '../src/components/UiConfirm.vue'
import { useConfirm } from '../src/composables/confirm'
import { scrollLockCount, unlockScroll } from '../src/composables/scrollLock'
import { UiNeobrutal } from '../src/index'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  while (scrollLockCount() > 0) unlockScroll()
  document.body.innerHTML = ''
})

const settle = async () => {
  await flushPromises()
  await nextTick()
}
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
const buttons = () => Array.from(dialog()!.querySelectorAll<HTMLButtonElement>('.nb-confirm__actions button'))

function mountHost() {
  let confirm!: ReturnType<typeof useConfirm>
  const Host = defineComponent({
    setup() {
      confirm = useConfirm()
      return () => h(UiConfirm)
    },
  })
  wrapper = mount(Host, { attachTo: document.body, global: { plugins: [[UiNeobrutal, { labels: { confirm: 'Да', cancel: 'Нет' } }]] } })
  return (...args: Parameters<typeof confirm>) => confirm(...args)
}

describe('useConfirm + UiConfirm', () => {
  it('shows the question as text and focuses Cancel first', async () => {
    const confirm = mountHost()
    void confirm({ title: 'Удалить слово?', text: '<i>нельзя</i> вернуть' })
    await settle()
    expect(dialog()!.querySelector('.nb-modal__title')!.textContent!.trim()).toBe('Удалить слово?')
    expect(dialog()!.querySelector('i')).toBeNull()
    expect(buttons().map((b) => b.textContent!.trim())).toEqual(['Нет', 'Да'])
    await settle()
    expect(document.activeElement).toBe(buttons()[0])
  })

  it('resolves true on confirm and closes', async () => {
    const confirm = mountHost()
    const answer = confirm({ title: 'Сдаться?' })
    await settle()
    buttons()[1]!.click()
    expect(await answer).toBe(true)
    await settle()
    expect(dialog()).toBeNull()
  })

  it('resolves false on Escape', async () => {
    const confirm = mountHost()
    const answer = confirm({ title: 'Сдаться?' })
    await settle()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    expect(await answer).toBe(false)
  })

  it('runs the action with a loader and stays open if it fails', async () => {
    const confirm = mountHost()
    let fail = true
    let release!: () => void
    const answer = confirm({
      title: 'Удалить?',
      action: () =>
        new Promise<void>((resolve, reject) => {
          release = () => (fail ? reject(new Error('500')) : resolve())
        }),
    })
    await settle()
    buttons()[1]!.click()
    await settle()
    expect(buttons()[1]!.getAttribute('aria-busy')).toBe('true')
    expect(buttons()[0]!.disabled).toBe(true)
    release()
    await settle()
    expect(dialog()).not.toBeNull()
    expect(buttons()[1]!.getAttribute('aria-busy')).toBeNull()

    fail = false
    buttons()[1]!.click()
    await settle()
    release()
    expect(await answer).toBe(true)
  })

  it('answers a pending confirm with false when a new one opens', async () => {
    const confirm = mountHost()
    const first = confirm({ title: 'Первый?' })
    await settle()
    void confirm({ title: 'Второй?' })
    expect(await first).toBe(false)
    await settle()
    expect(dialog()!.textContent).toContain('Второй?')
  })
})
