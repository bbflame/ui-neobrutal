<script setup lang="ts">
import { computed } from 'vue'
import { useUiConfig } from '../config'
import { builtinIcons } from '../icons'
import type { IconDefinition, IconProps } from '../types'

defineOptions({ name: 'UiIcon' })

const props = withDefaults(defineProps<IconProps>(), {
  size: 24,
})

const config = useUiConfig()

const icon = computed(() => {
  const def: IconDefinition | undefined = config.icons[props.name] ?? (builtinIcons as Record<string, IconDefinition>)[props.name]
  if (def === undefined) {
    if (import.meta.env?.DEV) console.warn(`[ui-neobrutal] UiIcon: unknown icon "${props.name}"`)
    return null
  }
  return typeof def === 'string' ? { d: def, fill: false } : { d: def.d, fill: Boolean(def.fill) }
})
</script>

<template>
  <svg
    v-if="icon"
    class="nb-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <path
      v-if="icon.fill"
      :d="icon.d"
      fill="currentColor"
      fill-rule="evenodd"
    />
    <path
      v-else
      :d="icon.d"
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="square"
      stroke-linejoin="miter"
    />
  </svg>
</template>
