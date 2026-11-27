import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import UiModal from '../src/components/UiModal.vue'
import { useModalStack, type ModalStack } from '../src/composables/modalStack'
import { scrollLockCount, unlockScroll } from '../src/composables/scrollLock'
import { UiNeobrutal } from '../src/index'
import type { ModalProps } from '../src/types'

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
const dialogs = () => document.querySelectorAll<HTMLElement>('[role="dialog"]')
const press = (key: string, shiftKey = false) => {
  const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true })
  document.dispatchEvent(event)
  return event
}

/** A page with an opener button and a v-model controlled modal. */
function mountControlled(modalProps: Partial<ModalProps> = {}) {
  const open = ref(false)
  const Host = defineComponent({
    setup: () => () =>
      h('div', [
        h('button', { id: 'opener', onClick: () => { open.value = true } }, 'open'),
        h(
          UiModal,
          {
            'open': open.value,
            'onUpdate:open': (value: boolean) => { open.value = value },
            'title': 'Голосование',
            ...modalProps,
          },
          {
            default: () => [h('input', { id: 'first' }), h('button', { id: 'last' }, 'ok')],
          },
        ),
      ]),
  })
  wrapper = mount(Host, { attachTo: document.body, global: { plugins: [[UiNeobrutal, { registerComponents: false }]] } })
  return { open }
}

async function openWithOpener() {
  const opener = document.getElementById('opener') as HTMLButtonElement
  opener.focus()
  opener.click()
  await settle()
  return opener
}

describe('UiModal (v-model)', () => {
  it('renders nothing while closed', async () => {
    mountControlled()
    await settle()
    expect(dialog()).toBeNull()
  })

  it('opens an accessible dialog and focuses the first field', async () => {
    mountControlled()
    await openWithOpener()
    const el = dialog()!
    expect(el).not.toBeNull()
    expect(el.getAttribute('aria-modal')).toBe('true')
    const titleId = el.getAttribute('aria-labelledby')!
    expect(document.getElementById(titleId)?.textContent?.trim()).toBe('Голосование')
    expect(document.activeElement?.id).toBe('first')
  })

  it('uses aria-label when there is no title', async () => {
    mountControlled({ title: undefined, ariaLabel: 'Выбор слова' })
    await openWithOpener()
    expect(dialog()!.getAttribute('aria-labelledby')).toBeNull()
    expect(dialog()!.getAttribute('aria-label')).toBe('Выбор слова')
  })

  it('closes on Escape and returns focus to the opener', async () => {
    const { open } = mountControlled()
    const opener = await openWithOpener()
    press('Escape')
    await settle()
    expect(open.value).toBe(false)
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it('closes on overlay click and with the close button', async () => {
    const { open } = mountControlled({ closeLabel: 'Закрыть' })
    await openWithOpener()
    document.querySelector<HTMLElement>('.nb-modal__overlay')!.click()
    await settle()
    expect(open.value).toBe(false)

    await openWithOpener()
    const close = document.querySelector<HTMLElement>('.nb-modal__close')!
    expect(close.getAttribute('aria-label')).toBe('Закрыть')
    close.click()
    await settle()
    expect(open.value).toBe(false)
  })

  it('stays open when persistent and shakes instead', async () => {
    const { open } = mountControlled({ persistent: true })
    await openWithOpener()
    document.querySelector<HTMLElement>('.nb-modal__overlay')!.click()
    press('Escape')
    await new Promise((resolve) => requestAnimationFrame(resolve))
    await settle()
    expect(open.value).toBe(true)
    expect(document.querySelector('.nb-modal')!.classList).toContain('nb-modal--shake')
  })

  it('keeps Tab inside the dialog', async () => {
    mountControlled()
    await openWithOpener()
    ;(document.getElementById('last') as HTMLElement).focus()
    expect(press('Tab').defaultPrevented).toBe(true)
    // The close button in the header is the first focusable element.
    expect(document.activeElement?.classList).toContain('nb-modal__close')
    expect(press('Tab', true).defaultPrevented).toBe(true)
    expect(document.activeElement?.id).toBe('last')
  })

  it('locks body scroll while open', async () => {
    mountControlled()
    await openWithOpener()
    expect(document.body.style.overflow).toBe('hidden')
    press('Escape')
    await settle()
    expect(document.body.style.overflow).toBe('')
  })

  it('emits open and close', async () => {
    const events: string[] = []
    mountControlled({ onOpen: () => events.push('open'), onClose: () => events.push('close') } as Partial<ModalProps>)
    await openWithOpener()
    press('Escape')
    await settle()
    expect(events).toEqual(['open', 'close'])
  })
})

describe('UiModal (stack)', () => {
  function mountStacked() {
    let stack!: ModalStack
    const Host = defineComponent({
      setup() {
        stack = useModalStack()
        return () =>
          h('div', [
            h(UiModal, { name: 'vote', title: 'Голос' }, {
              default: ({ params }: { params: unknown }) => h('p', { id: 'word' }, (params as { word: string }).word),
            }),
            h(UiModal, { name: 'confirm', title: 'Точно?' }, {
              default: () => h('button', { id: 'yes' }, 'Да'),
            }),
          ])
      },
    })
    wrapper = mount(Host, { attachTo: document.body, global: { plugins: [[UiNeobrutal, { registerComponents: false }]] } })
    return stack
  }

  it('opens by name and passes params to the slot', async () => {
    const stack = mountStacked()
    stack.open('vote', { word: 'пельмень' })
    await settle()
    expect(document.getElementById('word')?.textContent).toBe('пельмень')
  })

  it('closes only the top modal on Escape', async () => {
    const stack = mountStacked()
    stack.open('vote', { word: 'кот' })
    await settle()
    stack.open('confirm')
    await settle()
    expect(dialogs()).toHaveLength(2)

    press('Escape')
    await settle()
    expect(stack.stack.value).toEqual(['vote'])
    expect(dialogs()).toHaveLength(1)
    expect(scrollLockCount()).toBe(1)
  })

  it('stacks z-index by depth', async () => {
    const stack = mountStacked()
    stack.open('vote', { word: 'кот' })
    stack.open('confirm')
    await settle()
    const [bottom, top] = Array.from(document.querySelectorAll<HTMLElement>('.nb-modal'))
    expect(bottom!.style.zIndex).toBe('1000')
    expect(top!.style.zIndex).toBe('1001')
  })

  it('removes itself from the stack on unmount', async () => {
    const stack = mountStacked()
    stack.open('vote', { word: 'кот' })
    await settle()
    wrapper!.unmount()
    wrapper = undefined
    expect(stack.stack.value).toEqual([])
    expect(scrollLockCount()).toBe(0)
  })
})
