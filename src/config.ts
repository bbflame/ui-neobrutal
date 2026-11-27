import { hasInjectionContext, inject, type Component, type InjectionKey } from 'vue'

export interface UiLabels {
  close: string
}

export interface UiConfig {
  /** Component used for `to` links. A registered name or the component itself. */
  linkComponent: string | Component
  /** Prefix for globally registered components. */
  prefix: string
  labels: UiLabels
  /** z-index of the bottom modal; each modal above it gets +1. */
  zIndex: number
}

export const defaultConfig: UiConfig = {
  linkComponent: 'RouterLink',
  prefix: 'Ui',
  labels: {
    close: 'Close',
  },
  zIndex: 1000,
}

export const UI_CONFIG_KEY: InjectionKey<UiConfig> = Symbol('ui-neobrutal:config')

export function useUiConfig(): UiConfig {
  return hasInjectionContext() ? inject(UI_CONFIG_KEY, defaultConfig) : defaultConfig
}
