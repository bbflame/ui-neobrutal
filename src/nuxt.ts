import { addComponent, addPluginTemplate, defineNuxtModule } from '@nuxt/kit'
import type { NuxtModule } from '@nuxt/schema'
import type { UiLabels } from './config'

export interface ModuleOptions {
  /** Component prefix: `UiButton`, `UiInput`… */
  prefix: string
  /** Adds `ui-neobrutal/styles.css` to the app. Turn off to import tokens and styles yourself. */
  css: boolean
  /** Interface strings. */
  labels?: Partial<UiLabels>
  /** Auto-imports `UiForm` from `ui-neobrutal/vee-validate`. Needs `vee-validate` installed. */
  form: boolean
  /** Teleport target for modals, popups and notifications. `#teleports` is the only one Nuxt renders on the server. */
  teleportTo: string
}

const COMPONENTS = [
  'Alert',
  'Avatar',
  'Badge',
  'Button',
  'Card',
  'Checkbox',
  'Cluster',
  'Combobox',
  'Confirm',
  'Delta',
  'Field',
  'FormErrors',
  'Icon',
  'Input',
  'Loader',
  'Menu',
  'Modal',
  'Notifications',
  'Progress',
  'Segmented',
  'Select',
  'Skeleton',
  'Stack',
  'Stat',
  'Switch',
  'Table',
  'Tabs',
  'TagInput',
  'Tooltip',
] as const

// Explicit type: without it the emitted .d.ts points into pnpm's store path (TS2742).
const module: NuxtModule<ModuleOptions> = defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'ui-neobrutal',
    configKey: 'uiNeobrutal',
  },
  defaults: {
    prefix: 'Ui',
    css: true,
    form: false,
    teleportTo: '#teleports',
  },
  setup(options, nuxt) {
    if (options.css) nuxt.options.css.push('ui-neobrutal/styles.css')

    // Auto-import: the app gets `UiButton` etc. without global registration.
    for (const name of COMPONENTS) {
      addComponent({
        name: `${options.prefix}${name}`,
        export: `Ui${name}`,
        filePath: 'ui-neobrutal',
      })
    }

    const pluginOptions = JSON.stringify({
      prefix: options.prefix,
      labels: options.labels ?? {},
      teleportTo: options.teleportTo,
      registerComponents: false,
    })

    // UiForm needs vee-validate, so it comes from the subpath and only when that peer is installed.
    if (options.form) {
      addComponent({ name: `${options.prefix}Form`, export: 'UiForm', filePath: 'ui-neobrutal/vee-validate' })
    }

    // Provides the config, a per-request modal stack and notifier, and wires links to NuxtLink.
    addPluginTemplate({
      filename: 'ui-neobrutal.plugin.mjs',
      getContents: () => [
        `import { defineNuxtPlugin } from '#app'`,
        `import { NuxtLink } from '#components'`,
        `import { UiNeobrutal } from 'ui-neobrutal'`,
        `export default defineNuxtPlugin((nuxtApp) => {`,
        `  nuxtApp.vueApp.use(UiNeobrutal, { ...${pluginOptions}, linkComponent: NuxtLink })`,
        `})`,
      ].join('\n'),
    })
  },
})

export default module
