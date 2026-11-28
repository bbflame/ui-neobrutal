<script setup lang="ts">
import type { StatProps } from '../types'
import UiDelta from './UiDelta.vue'

defineOptions({ name: 'UiStat' })

withDefaults(defineProps<StatProps>(), {
  value: undefined,
  delta: null,
  deltaFormat: 'signed',
  size: 'md',
})

defineSlots<{
  /** The value, instead of `value`. */
  default?: () => unknown
  label?: () => unknown
  hint?: () => unknown
}>()
</script>

<template>
  <div
    class="nb-stat"
    :class="`nb-stat--${size}`"
  >
    <div class="nb-stat__label">
      <slot name="label">{{ label }}</slot>
    </div>
    <div class="nb-stat__line">
      <span class="nb-stat__value"><slot>{{ value }}</slot></span>
      <span
        v-if="unit"
        class="nb-stat__unit"
      >{{ unit }}</span>
      <UiDelta
        v-if="delta !== null && delta !== undefined"
        :value="delta"
        :format="deltaFormat"
        :invert="deltaInvert"
        :size="size === 'sm' ? 'sm' : 'md'"
        class="nb-stat__delta"
      />
    </div>
    <div
      v-if="hint || $slots.hint"
      class="nb-stat__hint"
    >
      <slot name="hint">{{ hint }}</slot>
    </div>
  </div>
</template>
