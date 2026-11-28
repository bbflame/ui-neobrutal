import { onBeforeUnmount, ref, watch, type Ref } from 'vue'

export type Side = 'top' | 'bottom' | 'left' | 'right'

export interface AnchorOptions {
  /** Preferred side; flips to the opposite one when it does not fit. */
  side: () => Side
  /** Gap between anchor and popup, px. */
  offset?: number
  /** Popup is at least as wide as the anchor (select lists). */
  matchWidth?: boolean
  /** Cross-axis alignment for `top` / `bottom`. Default `center`, `start` with `matchWidth`. */
  align?: () => 'start' | 'center' | 'end'
}

const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
const MARGIN = 8

/**
 * Positions a `position: fixed` popup next to an anchor while `open` is true.
 * Small on purpose: flip to the other side, clamp into the viewport, follow scroll and resize.
 */
export function useAnchor(
  anchor: Ref<HTMLElement | null | undefined>,
  popup: Ref<HTMLElement | null | undefined>,
  open: Ref<boolean>,
  options: AnchorOptions,
) {
  const style = ref<Record<string, string>>({ position: 'fixed', top: '0px', left: '0px' })
  const side = ref<Side>(options.side())
  const offset = options.offset ?? 8

  function update() {
    const a = anchor.value
    const p = popup.value
    if (!a || !p) return
    const r = a.getBoundingClientRect()
    const vw = document.documentElement.clientWidth
    const vh = document.documentElement.clientHeight
    if (options.matchWidth) p.style.minWidth = `${r.width}px`
    const w = p.offsetWidth
    const h = p.offsetHeight

    const room: Record<Side, number> = {
      top: r.top - MARGIN,
      bottom: vh - r.bottom - MARGIN,
      left: r.left - MARGIN,
      right: vw - r.right - MARGIN,
    }
    const need = (s: Side) => (s === 'top' || s === 'bottom' ? h : w) + offset
    let s = options.side()
    if (room[s] < need(s) && room[OPPOSITE[s]] > room[s]) s = OPPOSITE[s]
    side.value = s

    let top: number
    let left: number
    if (s === 'top' || s === 'bottom') {
      top = s === 'bottom' ? r.bottom + offset : r.top - offset - h
      const align = options.align?.() ?? (options.matchWidth ? 'start' : 'center')
      left = align === 'start' ? r.left : align === 'end' ? r.right - w : r.left + (r.width - w) / 2
    } else {
      left = s === 'right' ? r.right + offset : r.left - offset - w
      top = r.top + (r.height - h) / 2
    }
    left = Math.min(Math.max(left, MARGIN), Math.max(vw - w - MARGIN, MARGIN))
    top = Math.min(Math.max(top, MARGIN), Math.max(vh - h - MARGIN, MARGIN))
    style.value = { position: 'fixed', top: `${Math.round(top)}px`, left: `${Math.round(left)}px` }
  }

  let frame = 0
  const schedule = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(update)
  }

  function start() {
    update()
    window.addEventListener('scroll', schedule, true)
    window.addEventListener('resize', schedule)
  }

  function stop() {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', schedule, true)
    window.removeEventListener('resize', schedule)
  }

  // `post`: the popup is rendered by then, so its size can be measured.
  watch(open, (value) => (value ? start() : stop()), { flush: 'post' })
  onBeforeUnmount(stop)

  return { style, side, update }
}
