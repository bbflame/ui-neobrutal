import { hasInjectionContext, inject, readonly, shallowRef, type InjectionKey, type Ref } from 'vue'
import type { NotificationOptions, NotificationType } from '../types'

export interface NotificationItem extends Required<Pick<NotificationOptions, 'message' | 'type' | 'duration'>> {
  id: number
  body?: string
  onClick?: () => void
  onClose?: () => void
}

type Input = NotificationOptions | string

export interface Notifier {
  /** Visible notifications, oldest first. */
  readonly items: Readonly<Ref<readonly NotificationItem[]>>
  /** Shows a notification; returns its id. */
  show: (input: Input) => number
  success: (input: Input) => number
  error: (input: Input) => number
  warning: (input: Input) => number
  info: (input: Input) => number
  dismiss: (id: number) => void
  clear: () => void
  /** Stops the auto-close timer while the user reads or hovers it (WCAG 2.2.1). */
  pause: (id: number) => void
  resume: (id: number) => void
}

export const NOTIFIER_KEY: InjectionKey<Notifier> = Symbol('ui-neobrutal:notifier')

const DURATION = 5000
/** Older ones drop off so the stack never covers the screen. */
const LIMIT = 4

export function createNotifier(): Notifier {
  const items = shallowRef<NotificationItem[]>([])
  const timers = new Map<number, { timer?: ReturnType<typeof setTimeout>; left: number; started: number }>()
  let nextId = 1

  function arm(id: number, ms: number) {
    const entry = { left: ms, started: Date.now(), timer: setTimeout(() => dismiss(id), ms) }
    timers.set(id, entry)
  }

  function dismiss(id: number) {
    const item = items.value.find((i) => i.id === id)
    if (!item) return
    clearTimeout(timers.get(id)?.timer)
    timers.delete(id)
    items.value = items.value.filter((i) => i.id !== id)
    item.onClose?.()
  }

  function show(input: Input, defaults: Partial<NotificationOptions> = {}): number {
    const options = typeof input === 'string' ? { message: input } : input
    const type: NotificationType = options.type ?? defaults.type ?? 'success'
    // Errors wait for the user, others go away on their own.
    const duration = options.duration ?? defaults.duration ?? (type === 'error' ? 0 : DURATION)
    const item: NotificationItem = { ...options, id: nextId++, type, duration }
    items.value = [...items.value, item]
    if (duration > 0) arm(item.id, duration)
    while (items.value.length > LIMIT) dismiss(items.value[0]!.id)
    return item.id
  }

  return {
    items: readonly(items) as Readonly<Ref<readonly NotificationItem[]>>,
    show: (input) => show(input),
    success: (input) => show(input, { type: 'success' }),
    error: (input) => show(input, { type: 'error' }),
    warning: (input) => show(input, { type: 'warning' }),
    info: (input) => show(input, { type: 'info' }),
    dismiss,
    clear() {
      for (const item of [...items.value]) dismiss(item.id)
    },
    pause(id) {
      const entry = timers.get(id)
      if (!entry?.timer) return
      clearTimeout(entry.timer)
      entry.left -= Date.now() - entry.started
      entry.timer = undefined
    },
    resume(id) {
      const entry = timers.get(id)
      if (!entry || entry.timer) return
      // A short grace period after the pointer leaves.
      arm(id, Math.max(entry.left, 1500))
    },
  }
}

let fallback: Notifier | null = null

/**
 * The app's notifier (provided by the `UiNeobrutal` plugin). Render `<UiNotifications />` once in the app root.
 * Without the plugin, a module-level notifier is used: fine on the client, shared between requests during SSR.
 */
export function useNotify(): Notifier {
  const injected = hasInjectionContext() ? inject(NOTIFIER_KEY, null) : null
  if (injected) return injected
  fallback ??= createNotifier()
  return fallback
}
