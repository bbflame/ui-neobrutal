import type { App, Plugin } from 'vue'
import './styles/index.css'
import UiAlert from './components/UiAlert.vue'
import UiAvatar from './components/UiAvatar.vue'
import UiBadge from './components/UiBadge.vue'
import UiButton from './components/UiButton.vue'
import UiCard from './components/UiCard.vue'
import UiCheckbox from './components/UiCheckbox.vue'
import UiCluster from './components/UiCluster.vue'
import UiCombobox from './components/UiCombobox.vue'
import UiConfirm from './components/UiConfirm.vue'
import UiDelta from './components/UiDelta.vue'
import UiField from './components/UiField.vue'
import UiFormErrors from './components/UiFormErrors.vue'
import UiIcon from './components/UiIcon.vue'
import UiInput from './components/UiInput.vue'
import UiLoader from './components/UiLoader.vue'
import UiMenu from './components/UiMenu.vue'
import UiModal from './components/UiModal.vue'
import UiNotifications from './components/UiNotifications.vue'
import UiProgress from './components/UiProgress.vue'
import UiSegmented from './components/UiSegmented.vue'
import UiSelect from './components/UiSelect.vue'
import UiSkeleton from './components/UiSkeleton.vue'
import UiStack from './components/UiStack.vue'
import UiStat from './components/UiStat.vue'
import UiSwitch from './components/UiSwitch.vue'
import UiTable from './components/UiTable.vue'
import UiTabs from './components/UiTabs.vue'
import UiTagInput from './components/UiTagInput.vue'
import UiTooltip from './components/UiTooltip.vue'
import { createModalStack, MODAL_STACK_KEY } from './composables/modalStack'
import { createNotifier, NOTIFIER_KEY } from './composables/notifier'
import { defaultConfig, UI_CONFIG_KEY, type UiConfig, type UiLabels } from './config'

export {
  UiAlert,
  UiAvatar,
  UiBadge,
  UiButton,
  UiCard,
  UiCheckbox,
  UiCluster,
  UiCombobox,
  UiConfirm,
  UiDelta,
  UiField,
  UiFormErrors,
  UiIcon,
  UiInput,
  UiLoader,
  UiMenu,
  UiModal,
  UiNotifications,
  UiProgress,
  UiSegmented,
  UiSelect,
  UiSkeleton,
  UiStack,
  UiStat,
  UiSwitch,
  UiTable,
  UiTabs,
  UiTagInput,
  UiTooltip,
}

export * from './types'
export { defaultConfig, POPUP_Z_OFFSET, UI_CONFIG_KEY, useUiConfig, type UiConfig, type UiLabels } from './config'
export { createModalStack, MODAL_STACK_KEY, useModalStack, type ModalStack } from './composables/modalStack'
export { createNotifier, NOTIFIER_KEY, useNotify, type NotificationItem, type Notifier } from './composables/notifier'
export { CONFIRM_NAME, useConfirm, type ConfirmParams } from './composables/confirm'
export { useAnchor, type AnchorOptions, type Side } from './composables/anchor'
export { useOutsidePress } from './composables/outside'
export { builtinIcons, type BuiltinIconName } from './icons'
export { getFocusable, useFocusTrap, type FocusTrap, type FocusTrapOptions } from './composables/focusTrap'
export { lockScroll, scrollLockCount, unlockScroll } from './composables/scrollLock'
export { applyMask, caretFromDigits, countMaskDigits, parseMask, stripMask, type MaskToken } from './utils/mask'

export interface UiPluginOptions extends Partial<Omit<UiConfig, 'labels'>> {
  labels?: Partial<UiLabels>
  /** Registers components globally with `prefix`. Default `true`. */
  registerComponents?: boolean
}

const components = {
  Alert: UiAlert,
  Avatar: UiAvatar,
  Badge: UiBadge,
  Button: UiButton,
  Card: UiCard,
  Checkbox: UiCheckbox,
  Cluster: UiCluster,
  Combobox: UiCombobox,
  Confirm: UiConfirm,
  Delta: UiDelta,
  Field: UiField,
  FormErrors: UiFormErrors,
  Icon: UiIcon,
  Input: UiInput,
  Loader: UiLoader,
  Menu: UiMenu,
  Modal: UiModal,
  Notifications: UiNotifications,
  Progress: UiProgress,
  Segmented: UiSegmented,
  Select: UiSelect,
  Skeleton: UiSkeleton,
  Stack: UiStack,
  Stat: UiStat,
  Switch: UiSwitch,
  Table: UiTable,
  Tabs: UiTabs,
  TagInput: UiTagInput,
  Tooltip: UiTooltip,
}

export const UiNeobrutal: Plugin<[UiPluginOptions?]> = {
  install(app: App, options: UiPluginOptions = {}) {
    const { registerComponents = true, labels, ...rest } = options
    const config: UiConfig = {
      ...defaultConfig,
      ...rest,
      labels: { ...defaultConfig.labels, ...labels },
      icons: { ...defaultConfig.icons, ...rest.icons },
    }

    app.provide(UI_CONFIG_KEY, config)
    app.provide(MODAL_STACK_KEY, createModalStack())
    app.provide(NOTIFIER_KEY, createNotifier())

    if (registerComponents) {
      for (const [name, component] of Object.entries(components)) {
        app.component(`${config.prefix}${name}`, component)
      }
    }
  },
}

export default UiNeobrutal
