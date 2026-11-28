<script setup lang="ts">
import { computed } from 'vue'
import { useUiConfig } from '../config'
import type { LoaderProps } from '../types'
import { cssSize } from '../utils/size'

defineOptions({ name: 'UiLoader' })

const props = withDefaults(defineProps<LoaderProps>(), {
  type: 'spinner',
  size: 'md',
  position: 'inline',
})

defineSlots<{
  /** Text under the shapes or inside the ring, e.g. a percentage. */
  default?: () => unknown
}>()

const config = useUiConfig()

const style = computed(() => ({ '--_size': cssSize(props.size, { sm: 16, md: 32, lg: 56 }) }))
</script>

<template>
  <span
    class="nb-loader"
    :class="[`nb-loader--${type}`, `nb-loader--${position}`]"
    :style="style"
    :role="decorative ? undefined : 'status'"
    :aria-hidden="decorative || undefined"
  >
    <span
      v-if="type === 'spinner'"
      class="nb-loader__ring"
    />
    <span
      v-else
      class="nb-loader__shapes"
    >
      <span class="nb-loader__shape nb-loader__shape--circle" />
      <span class="nb-loader__shape nb-loader__shape--square" />
      <span class="nb-loader__shape nb-loader__shape--triangle" />
    </span>
    <span
      v-if="$slots.default"
      class="nb-loader__text"
    ><slot /></span>
    <span
      v-if="!decorative"
      class="nb-visually-hidden"
    >{{ label ?? config.labels.loading }}</span>
  </span>
</template>
