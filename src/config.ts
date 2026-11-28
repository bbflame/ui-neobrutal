import { hasInjectionContext, inject, type Component, type InjectionKey } from 'vue'
import type { IconDefinition } from './types'

export interface UiLabels {
  close: string
  /** Accessible name of a standalone loader. */
  loading: string
  /** Confirm dialog buttons. */
  confirm: string
  cancel: string
  /** Select clear button. */
  clear: string
  /** Select with nothing picked and no placeholder. */
  selectPlaceholder: string
  /** Heading of the form errors box when no title is given. */
  formErrors: string
  /** Accessible name of the notifications region. */
  notifications: string
  /** Remove button of a chip / tag, followed by its text. */
  remove: string
  /** Combobox and tag suggestions with no match. */
  noResults: string
  /** Table button that scrolls to the highlighted row. */
  jumpToRow: string
  /** Table with no rows. */
  empty: string
  /** Read before an arrow delta: «up 3». */
  increase: string
  decrease: string
  /** Progress value text: «7 of 20». */
  of: string
}

export interface UiConfig {
  /** Component used for `to` links. A registered name or the component itself. */
  linkComponent: string | Component
  /** Prefix for globally registered components. */
  prefix: string
  labels: UiLabels
  /** z-index of the bottom modal; each modal above it gets +1. Popups and notifications sit above all modals. */
  zIndex: number
  /** Extra or replacement icons for `UiIcon`, by name. */
  icons: Record<string, IconDefinition>
  /**
   * Where modals, popups and notifications teleport. Default `body`.
   * Under Nuxt SSR it must be `#teleports` (the Nuxt module sets it): other targets cause hydration mismatches.
   */
  teleportTo: string
}

export const defaultConfig: UiConfig = {
  linkComponent: 'RouterLink',
  prefix: 'Ui',
  labels: {
    close: 'Close',
    loading: 'Loading',
    confirm: 'Yes',
    cancel: 'Cancel',
    clear: 'Clear',
    selectPlaceholder: 'Choose…',
    formErrors: 'Please fix the errors',
    notifications: 'Notifications',
    remove: 'Remove',
    noResults: 'Nothing found',
    jumpToRow: 'To my row',
    empty: 'Nothing here yet',
    increase: 'up',
    decrease: 'down',
    of: 'of',
  },
  zIndex: 1000,
  icons: {},
  teleportTo: 'body',
}

/** Popups (select list, tooltip) and notifications: above any realistic modal depth. */
export const POPUP_Z_OFFSET = 500

export const UI_CONFIG_KEY: InjectionKey<UiConfig> = Symbol('ui-neobrutal:config')

export function useUiConfig(): UiConfig {
  return hasInjectionContext() ? inject(UI_CONFIG_KEY, defaultConfig) : defaultConfig
}
