/**
 * Body scroll lock with a counter, so nested modals unlock only when the last one closes.
 */

let count = 0
let saved: { overflow: string; paddingRight: string } | null = null

export function lockScroll(): void {
  if (typeof document === 'undefined') return
  count++
  if (count > 1) return

  const body = document.body
  const viewport = document.documentElement.clientWidth
  const scrollbar = viewport > 0 ? window.innerWidth - viewport : 0
  saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight }
  body.style.overflow = 'hidden'
  // Keep the layout from jumping when the scrollbar disappears.
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
}

export function unlockScroll(): void {
  if (typeof document === 'undefined' || count === 0) return
  count--
  if (count > 0 || !saved) return

  document.body.style.overflow = saved.overflow
  document.body.style.paddingRight = saved.paddingRight
  saved = null
}

/** Current number of active locks. */
export function scrollLockCount(): number {
  return count
}
