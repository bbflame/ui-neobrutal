import type { ConfirmOptions } from '../types'
import { useModalStack } from './modalStack'

/** Params `useConfirm()` hands to `<UiConfirm>` through the modal stack. */
export interface ConfirmParams extends ConfirmOptions {
  resolve: (result: boolean) => void
}

export const CONFIRM_NAME = 'confirm'

/**
 * Promise-based confirm. Render `<UiConfirm />` once in the app root, then:
 *
 * ```ts
 * const confirm = useConfirm()
 * if (await confirm({ title: 'Удалить слово?' })) remove()
 * ```
 *
 * Opening a new one while another waits answers the old one with `false`.
 */
export function useConfirm(name = CONFIRM_NAME) {
  const stack = useModalStack()
  return (options: ConfirmOptions): Promise<boolean> =>
    new Promise((resolve) => {
      const previous = stack.params[name] as ConfirmParams | undefined
      previous?.resolve(false)
      stack.open(name, { ...options, resolve } satisfies ConfirmParams)
    })
}
