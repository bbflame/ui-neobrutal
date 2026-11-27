import { afterEach, describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { getFocusable, useFocusTrap } from '../src/composables/focusTrap'
import { createModalStack } from '../src/composables/modalStack'
import { lockScroll, scrollLockCount, unlockScroll } from '../src/composables/scrollLock'

afterEach(() => {
  while (scrollLockCount() > 0) unlockScroll()
  document.body.innerHTML = ''
  document.body.removeAttribute('style')
})

describe('createModalStack', () => {
  it('opens, moves to top and closes', () => {
    const stack = createModalStack()
    stack.open('a')
    stack.open('b', { word: 'кот' })
    expect(stack.stack.value).toEqual(['a', 'b'])
    expect(stack.isTop('b')).toBe(true)
    expect(stack.params.b).toEqual({ word: 'кот' })

    stack.open('a')
    expect(stack.stack.value).toEqual(['b', 'a'])
    expect(stack.depth('b')).toBe(0)

    stack.close()
    expect(stack.stack.value).toEqual(['b'])
    stack.close('b')
    expect(stack.isOpen('b')).toBe(false)
    expect(stack.params.b).toBeUndefined()
  })

  it('closes everything', () => {
    const stack = createModalStack()
    stack.open('a', 1)
    stack.open('b', 2)
    stack.closeAll()
    expect(stack.stack.value).toEqual([])
    expect(stack.params).toEqual({})
  })

  it('ignores close on an empty stack', () => {
    const stack = createModalStack()
    expect(() => stack.close()).not.toThrow()
    expect(stack.isTop('x')).toBe(false)
  })
})

describe('scroll lock', () => {
  it('unlocks only after the last lock is released', () => {
    document.body.style.overflow = 'auto'
    lockScroll()
    lockScroll()
    expect(document.body.style.overflow).toBe('hidden')
    unlockScroll()
    expect(document.body.style.overflow).toBe('hidden')
    unlockScroll()
    expect(document.body.style.overflow).toBe('auto')
  })

  it('does not go below zero', () => {
    unlockScroll()
    expect(scrollLockCount()).toBe(0)
  })
})

function makeDialog() {
  document.body.innerHTML = `
    <button id="outside">outside</button>
    <div id="dialog" tabindex="-1">
      <button id="a">a</button>
      <button id="disabled" disabled>x</button>
      <input id="b" />
      <span tabindex="-1" id="skip"></span>
      <button id="c" hidden>c</button>
    </div>`
  return document.getElementById('dialog') as HTMLElement
}

function tab(shiftKey = false) {
  const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true })
  document.dispatchEvent(event)
  return event
}

describe('getFocusable', () => {
  it('skips disabled, hidden and tabindex=-1 elements', () => {
    const ids = getFocusable(makeDialog()).map((el) => el.id)
    expect(ids).toEqual(['a', 'b'])
  })
})

describe('useFocusTrap', () => {
  it('focuses the first element, wraps Tab and restores focus', async () => {
    const root = makeDialog()
    const outside = document.getElementById('outside') as HTMLElement
    outside.focus()

    const trap = useFocusTrap(ref(root))
    await trap.activate()
    expect(document.activeElement?.id).toBe('a')

    ;(document.getElementById('b') as HTMLElement).focus()
    const forward = tab()
    expect(forward.defaultPrevented).toBe(true)
    expect(document.activeElement?.id).toBe('a')

    const back = tab(true)
    expect(back.defaultPrevented).toBe(true)
    expect(document.activeElement?.id).toBe('b')

    trap.deactivate()
    expect(document.activeElement).toBe(outside)
  })

  it('prefers an element with autofocus', async () => {
    const root = makeDialog()
    root.querySelector('#b')?.setAttribute('autofocus', '')
    const trap = useFocusTrap(ref(root))
    await trap.activate()
    expect(document.activeElement?.id).toBe('b')
    trap.deactivate()
  })

  it('does nothing while paused', async () => {
    const root = makeDialog()
    const paused = ref(false)
    const trap = useFocusTrap(ref(root), { paused: () => paused.value })
    await trap.activate()
    ;(document.getElementById('b') as HTMLElement).focus()
    paused.value = true
    await nextTick()
    expect(tab().defaultPrevented).toBe(false)
    trap.deactivate({ restore: false })
  })
})
