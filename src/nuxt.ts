import { addComponent, addPluginTemplate, defineNuxtModule } from '@nuxt/kit'

export interface ModuleOptions {
  /** Component prefix: `UiButton`, `UiInput`… */
  prefix: string
  /** Adds `ui-neobrutal/styles.css` to the app. Turn off to import tokens and styles yourself. */
  css: boolean
  /** Interface strings. */
  labels?: { close?: string }
}

const COMPONENTS = ['Button', 'Field', 'Input', 'Modal'] as const

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'ui-neobrutal',
    configKey: 'uiNeobrutal',
  },
  defaults: {
    prefix: 'Ui',
    css: true,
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
      registerComponents: false,
    })

    // Provides the config and a per-request modal stack, and wires links to NuxtLink.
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
