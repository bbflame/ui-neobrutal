import { nextTick, type Ref } from 'vue'

const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',')

/** Native controls match the selector without a tabindex attribute: treat them as 0. */
function tabIndexOf(el: HTMLElement): number {
  const attr = el.getAttribute('tabindex')
  if (attr === null) return 0
  const n = Number.parseInt(attr, 10)
  return Number.isNaN(n) ? 0 : n
}

/** Elements inside `root` that Tab can reach, in DOM order. */
export function getFocusable(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) =>
      tabIndexOf(el) >= 0
      && !el.hidden
      && !el.closest('[inert]')
      && el.getAttribute('aria-hidden') !== 'true',
  )
}

export interface FocusTrapOptions {
  /** Element to focus on activation when nothing has `autofocus`. */
  initialFocus?: () => HTMLElement | null | undefined
  /** While true, Tab is not intercepted (another trap is on top). */
  paused?: () => boolean
}

export interface FocusTrap {
  activate: () => Promise<void>
  deactivate: (options?: { restore?: boolean }) => void
  isActive: () => boolean
}

/**
 * Keeps Tab / Shift+Tab inside `target` and returns focus to the previously focused
 * element on deactivation.
 */
export function useFocusTrap(target: Ref<HTMLElement | null>, options: FocusTrapOptions = {}): FocusTrap {
  let active = false
  let previous: HTMLElement | null = null

  function onKeydown(event: KeyboardEvent) {
    if (!active || event.key !== 'Tab' || options.paused?.()) return
    const root = target.value
    if (!root) return

    const items = getFocusable(root)
    if (items.length === 0) {
      event.preventDefault()
      root.focus()
      return
    }

    const first = items[0]!
    const last = items[items.length - 1]!
    const current = document.activeElement
    const inside = current instanceof HTMLElement && root.contains(current)

    if (event.shiftKey) {
      if (!inside || current === first || current === root) {
        event.preventDefault()
        last.focus()
      }
    } else if (!inside || current === last) {
      event.preventDefault()
      first.focus()
    }
  }

  async function activate() {
    if (active || typeof document === 'undefined') return
    active = true
    previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    document.addEventListener('keydown', onKeydown)

    await nextTick()
    const root = target.value
    if (!active || !root || root.contains(document.activeElement)) return

    const el
      = root.querySelector<HTMLElement>('[autofocus]')
      ?? options.initialFocus?.()
      ?? getFocusable(root)[0]
      ?? root
    el.focus()
  }

  function deactivate({ restore = true }: { restore?: boolean } = {}) {
    if (!active) return
    active = false
    document.removeEventListener('keydown', onKeydown)
    if (restore && previous?.isConnected) previous.focus()
    previous = null
  }

  return { activate, deactivate, isActive: () => active }
}
