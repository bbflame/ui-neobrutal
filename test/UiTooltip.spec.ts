import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import UiTooltip from '../src/components/UiTooltip.vue'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
  vi.useRealTimers()
})

function mountTooltip(props: Record<string, unknown> = { text: 'Пропустить ход' }) {
  wrapper = mount(UiTooltip, {
    attachTo: document.body,
    props,
    slots: { default: () => h('button', { id: 'skip' }, '⏭') },
  })
  return wrapper
}

const tip = () => document.querySelector<HTMLElement>('[role="tooltip"]')
const button = () => document.getElementById('skip')!
const pointer = (type: string, pointerType = 'mouse', target: HTMLElement = button()) => {
  const event = new Event(type, { bubbles: true }) as Event & { pointerType: string }
  Object.defineProperty(event, 'pointerType', { value: pointerType })
  target.dispatchEvent(event)
}

describe('UiTooltip', () => {
  it('describes the activator and starts hidden', async () => {
    mountTooltip()
    await nextTick()
    expect(tip()!.hidden).toBe(true)
    expect(button().getAttribute('aria-describedby')).toBe(tip()!.id)
    expect(tip()!.textContent).toBe('Пропустить ход')
  })

  it('shows on focus at once and hides on blur', async () => {
    mountTooltip()
    await nextTick()
    button().dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    await vi.waitFor(() => expect(tip()!.hidden).toBe(false))
    button().dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    await nextTick()
    expect(tip()!.hidden).toBe(true)
  })

  it('shows on hover after the delay', async () => {
    vi.useFakeTimers()
    mountTooltip({ text: 'Пропустить ход', delay: 300 })
    await nextTick()
    pointer('pointerenter')
    vi.advanceTimersByTime(299)
    await nextTick()
    expect(tip()!.hidden).toBe(true)
    vi.advanceTimersByTime(1)
    await nextTick()
    expect(tip()!.hidden).toBe(false)
    pointer('pointerleave')
    await nextTick()
    // A short grace period first, so the pointer can reach the tooltip.
    expect(tip()!.hidden).toBe(false)
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(tip()!.hidden).toBe(true)
  })

  it('stays open while the pointer is on the tooltip itself', async () => {
    vi.useFakeTimers()
    mountTooltip({ text: 'Пропустить ход', delay: 0 })
    await nextTick()
    pointer('pointerenter')
    vi.advanceTimersByTime(0)
    await nextTick()
    pointer('pointerleave')
    vi.advanceTimersByTime(100)
    pointer('pointerenter', 'mouse', tip()!)
    vi.advanceTimersByTime(1000)
    await nextTick()
    expect(tip()!.hidden).toBe(false)
    pointer('pointerleave', 'mouse', tip()!)
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(tip()!.hidden).toBe(true)
  })

  it('closes on Escape without moving focus', async () => {
    mountTooltip()
    await nextTick()
    button().dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    await vi.waitFor(() => expect(tip()!.hidden).toBe(false))
    button().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(tip()!.hidden).toBe(true)
  })

  it('toggles on tap', async () => {
    mountTooltip()
    await nextTick()
    pointer('pointerup', 'touch')
    await vi.waitFor(() => expect(tip()!.hidden).toBe(false))
    pointer('pointerup', 'touch')
    await nextTick()
    expect(tip()!.hidden).toBe(true)
  })

  it('drops the description when disabled', async () => {
    mountTooltip({ text: 'Пропустить ход', disabled: true })
    await nextTick()
    expect(tip()).toBeNull()
    expect(button().hasAttribute('aria-describedby')).toBe(false)
  })
})
