import type { Space, SizeOrPx } from '../types'

/** Kit size → CSS length; numbers are pixels. */
export function cssSize(size: SizeOrPx, scale: Record<string, number>): string {
  return `${typeof size === 'number' ? size : (scale[size] ?? scale.md)}px`
}

/** CSS length from a prop: numbers are pixels, strings pass through. */
export function cssLength(value: string | number | undefined | null): string | undefined {
  if (value === undefined || value === null || value === '') return undefined
  return typeof value === 'number' ? `${value}px` : value
}

/** Spacing step → `var(--nb-space-*)`; numbers are pixels. */
export function cssSpace(space: Space): string {
  if (typeof space === 'number') return `${space}px`
  return space === 'none' ? '0px' : `var(--nb-space-${space})`
}
