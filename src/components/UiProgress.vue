<script setup lang="ts">
import { computed, useId } from 'vue'
import { useUiConfig } from '../config'
import type { ProgressProps } from '../types'

defineOptions({ name: 'UiProgress' })

const props = withDefaults(defineProps<ProgressProps>(), {
  value: null,
  max: 100,
  color: 'yellow',
  size: 'md',
})

defineSlots<{
  label?: () => unknown
  /** Visible value instead of `valueText`. */
  value?: (props: { value: number | null; max: number; percent: number }) => unknown
}>()

const config = useUiConfig()
const labelId = `nb-progress-${useId()}-label`

const indeterminate = computed(() => props.value === null || props.value === undefined)
const max = computed(() => (props.max > 0 ? props.max : 100))
const clamped = computed(() => Math.min(Math.max(props.value ?? 0, 0), max.value))
const percent = computed(() => (clamped.value / max.value) * 100)
const text = computed(() => {
  if (props.valueText) return props.valueText
  if (indeterminate.value) return ''
  return `${clamped.value} ${config.labels.of} ${max.value}`
})
// Ticks between units; past 50 they would merge into a gray bar.
const ticks = computed(() => (props.segmented && max.value <= 50 ? Math.round(max.value) - 1 : 0))
</script>

<template>
  <div
    class="nb-progress"
    :class="[`nb-progress--${color}`, `nb-progress--${size}`, { 'nb-progress--indeterminate': indeterminate }]"
  >
    <div
      v-if="label || $slots.label || (!hideValue && (text || $slots.value))"
      class="nb-progress__head"
    >
      <span
        v-if="label || $slots.label"
        :id="labelId"
        class="nb-progress__label"
      ><slot name="label">{{ label }}</slot></span>
      <span
        v-if="!hideValue"
        class="nb-progress__value"
        aria-hidden="true"
      ><slot
        name="value"
        :value="indeterminate ? null : clamped"
        :max="max"
        :percent="percent"
      >{{ text }}</slot></span>
    </div>
    <div
      class="nb-progress__track"
      role="progressbar"
      :aria-labelledby="label || $slots.label ? labelId : undefined"
      :aria-label="label || $slots.label ? undefined : ariaLabel"
      aria-valuemin="0"
      :aria-valuemax="max"
      :aria-valuenow="indeterminate ? undefined : clamped"
      :aria-valuetext="text || undefined"
    >
      <div
        class="nb-progress__fill"
        :class="{ 'nb-progress__fill--edge': !indeterminate && percent > 0 && percent < 100 }"
        :style="indeterminate ? undefined : { width: `${percent}%` }"
      />
      <span
        v-if="ticks"
        class="nb-progress__ticks"
        aria-hidden="true"
      >
        <span
          v-for="i in ticks"
          :key="i"
          class="nb-progress__tick"
          :style="{ left: `${(i / max) * 100}%` }"
        />
      </span>
    </div>
  </div>
</template>
