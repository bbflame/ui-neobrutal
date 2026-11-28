import { nextTick, ref, type Ref } from 'vue'

/**
 * Active option of a popup list driven from a text input (`aria-activedescendant`):
 * stepping over disabled options and scrolling the active one into view.
 */
export function useListNav(
  count: () => number,
  enabled: (i: number) => boolean,
  optionId: (i: number) => string,
  list: Ref<HTMLElement | null>,
) {
  const active = ref(-1)

  function step(from: number, dir: 1 | -1): number {
    for (let i = from + dir; i >= 0 && i < count(); i += dir) if (enabled(i)) return i
    return from
  }
  const first = () => step(-1, 1)
  const last = () => step(count(), -1)

  function setActive(i: number) {
    active.value = i
    void nextTick(() => {
      if (i < 0) return
      const el = list.value?.querySelector<HTMLElement>(`#${CSS.escape(optionId(i))}`)
      el?.scrollIntoView?.({ block: 'nearest' })
    })
  }

  return { active, step, first, last, setActive }
}
