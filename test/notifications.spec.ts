import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import UiNotifications from '../src/components/UiNotifications.vue'
import { createNotifier, NOTIFIER_KEY, type Notifier } from '../src/composables/notifier'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
  vi.useRealTimers()
})

describe('createNotifier', () => {
  it('auto-closes after the duration, errors stay', () => {
    vi.useFakeTimers()
    const n = createNotifier()
    const onClose = vi.fn()
    n.success({ message: 'Сохранено', onClose })
    n.error('Сеть пропала')
    expect(n.items.value.map((i) => i.type)).toEqual(['success', 'error'])
    vi.advanceTimersByTime(5000)
    expect(n.items.value.map((i) => i.message)).toEqual(['Сеть пропала'])
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('pauses while read and resumes with a grace period', () => {
    vi.useFakeTimers()
    const n = createNotifier()
    const id = n.info({ message: 'Ход', duration: 3000 })
    vi.advanceTimersByTime(2000)
    n.pause(id)
    vi.advanceTimersByTime(10_000)
    expect(n.items.value).toHaveLength(1)
    n.resume(id)
    vi.advanceTimersByTime(1499)
    expect(n.items.value).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(n.items.value).toHaveLength(0)
  })

  it('keeps at most four, dropping the oldest', () => {
    const n = createNotifier()
    for (let i = 1; i <= 6; i++) n.warning({ message: String(i), duration: 0 })
    expect(n.items.value.map((i) => i.message)).toEqual(['3', '4', '5', '6'])
  })
})

describe('UiNotifications', () => {
  function mountHost() {
    const notifier: Notifier = createNotifier()
    wrapper = mount(UiNotifications, {
      attachTo: document.body,
      global: { provide: { [NOTIFIER_KEY]: notifier } },
    })
    return notifier
  }
  const region = () => document.querySelector<HTMLElement>('.nb-notifications')!

  const polite = () => region().querySelector<HTMLElement>('[aria-live="polite"]')!
  const assertive = () => region().querySelector<HTMLElement>('[aria-live="assertive"]')!

  it('keeps both live regions present before anything is shown', () => {
    mountHost()
    expect(polite()).not.toBeNull()
    expect(assertive()).not.toBeNull()
  })

  it('renders text (never markup) in the polite region, without a role of its own', async () => {
    const n = mountHost()
    n.success({ message: '<b>Слово</b> принято', body: 'Ждём остальных' })
    await nextTick()
    const item = polite().querySelector('.nb-notification')!
    expect(item.hasAttribute('role')).toBe(false)
    expect(assertive().children).toHaveLength(0)
    expect(item.querySelector('b')).toBeNull()
    expect(item.textContent).toContain('<b>Слово</b> принято')
    expect(item.textContent).toContain('Ждём остальных')
  })

  it('puts errors in the assertive region and closes with the button', async () => {
    const n = mountHost()
    n.error('Не отправилось')
    await nextTick()
    const item = assertive().querySelector('.nb-notification')!
    expect(item.hasAttribute('role')).toBe(false)
    expect(polite().children).toHaveLength(0)
    ;(item.querySelector('.nb-notification__close') as HTMLButtonElement).click()
    expect(n.items.value).toHaveLength(0)
  })

  it('runs onClick and closes', async () => {
    const n = mountHost()
    const onClick = vi.fn()
    n.info({ message: 'Новый раунд', onClick })
    await nextTick()
    ;(region().querySelector('button.nb-notification__content') as HTMLButtonElement).click()
    expect(onClick).toHaveBeenCalledOnce()
    expect(n.items.value).toHaveLength(0)
  })
})
