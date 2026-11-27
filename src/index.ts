import type { App, Plugin } from 'vue'
import './styles/index.css'
import UiButton from './components/UiButton.vue'
import UiField from './components/UiField.vue'
import UiInput from './components/UiInput.vue'
import UiModal from './components/UiModal.vue'
import { createModalStack, MODAL_STACK_KEY } from './composables/modalStack'
import { defaultConfig, UI_CONFIG_KEY, type UiConfig, type UiLabels } from './config'

export { UiButton, UiField, UiInput, UiModal }

export * from './types'
export { defaultConfig, UI_CONFIG_KEY, useUiConfig, type UiConfig, type UiLabels } from './config'
export { createModalStack, MODAL_STACK_KEY, useModalStack, type ModalStack } from './composables/modalStack'
export { getFocusable, useFocusTrap, type FocusTrap, type FocusTrapOptions } from './composables/focusTrap'
export { lockScroll, scrollLockCount, unlockScroll } from './composables/scrollLock'
export { applyMask, caretFromDigits, countMaskDigits, parseMask, stripMask, type MaskToken } from './utils/mask'

export interface UiPluginOptions extends Partial<Omit<UiConfig, 'labels'>> {
  labels?: Partial<UiLabels>
  /** Registers components globally with `prefix`. Default `true`. */
  registerComponents?: boolean
}

const components = { Button: UiButton, Field: UiField, Input: UiInput, Modal: UiModal }

export const UiNeobrutal: Plugin<[UiPluginOptions?]> = {
  install(app: App, options: UiPluginOptions = {}) {
    const { registerComponents = true, labels, ...rest } = options
    const config: UiConfig = {
      ...defaultConfig,
      ...rest,
      labels: { ...defaultConfig.labels, ...labels },
    }

    app.provide(UI_CONFIG_KEY, config)
    app.provide(MODAL_STACK_KEY, createModalStack())

    if (registerComponents) {
      for (const [name, component] of Object.entries(components)) {
        app.component(`${config.prefix}${name}`, component)
      }
    }
  },
}

export default UiNeobrutal
