import {
  computed,
  hasInjectionContext,
  inject,
  ref,
  shallowReactive,
  type ComputedRef,
  type InjectionKey,
} from 'vue'

export interface ModalStack {
  /** Open modals, bottom to top. */
  readonly stack: ComputedRef<readonly string[]>
  /** Params passed to `open()`, by modal name. */
  readonly params: Readonly<Record<string, unknown>>
  /** Opens a modal, or moves an open one to the top. */
  open: (name: string, params?: unknown) => void
  /** Closes a modal; without a name closes the top one. */
  close: (name?: string) => void
  closeAll: () => void
  isOpen: (name: string) => boolean
  isTop: (name: string) => boolean
  /** Position in the stack, 0 for the bottom one, -1 when closed. */
  depth: (name: string) => number
}

export const MODAL_STACK_KEY: InjectionKey<ModalStack> = Symbol('ui-neobrutal:modal-stack')

export function createModalStack(): ModalStack {
  const names = ref<string[]>([])
  const params = shallowReactive<Record<string, unknown>>({})

  const remove = (name: string) => {
    const index = names.value.indexOf(name)
    if (index !== -1) names.value.splice(index, 1)
  }

  return {
    stack: computed(() => names.value),
    params,
    open(name, value) {
      remove(name)
      names.value.push(name)
      params[name] = value
    },
    close(name) {
      const target = name ?? names.value[names.value.length - 1]
      if (target === undefined) return
      remove(target)
      delete params[target]
    },
    closeAll() {
      for (const name of names.value) delete params[name]
      names.value = []
    },
    isOpen: (name) => names.value.includes(name),
    isTop: (name) => names.value.length > 0 && names.value[names.value.length - 1] === name,
    depth: (name) => names.value.indexOf(name),
  }
}

let fallback: ModalStack | null = null

/**
 * The app's modal stack (provided by the `UiNeobrutal` plugin).
 * Without the plugin, a module-level stack is used: fine on the client,
 * but shared between requests during SSR, so install the plugin in Nuxt.
 */
export function useModalStack(): ModalStack {
  const injected = hasInjectionContext() ? inject(MODAL_STACK_KEY, null) : null
  if (injected) return injected
  fallback ??= createModalStack()
  return fallback
}
