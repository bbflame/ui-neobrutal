import { onBeforeUnmount, watch, type Ref } from 'vue'

/** Calls `onOutside` on a pointer press outside `inside()` elements while `open` is true. */
export function useOutsidePress(
  open: Ref<boolean>,
  inside: () => (HTMLElement | null | undefined)[],
  onOutside: () => void,
) {
  function handler(event: PointerEvent) {
    const target = event.target as Node
    if (inside().some((el) => el?.contains(target))) return
    onOutside()
  }
  watch(open, (value) => {
    if (value) document.addEventListener('pointerdown', handler, true)
    else document.removeEventListener('pointerdown', handler, true)
  })
  onBeforeUnmount(() => document.removeEventListener('pointerdown', handler, true))
}
