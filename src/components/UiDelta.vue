<script setup lang="ts">
import { computed } from 'vue'
import { useUiConfig } from '../config'
import type { DeltaProps } from '../types'

defineOptions({ name: 'UiDelta' })

const props = withDefaults(defineProps<DeltaProps>(), {
  format: 'signed',
  size: 'md',
})

const config = useUiConfig()

const trend = computed(() => {
  if (!props.value) return 'zero'
  return props.value > 0 !== props.invert ? 'good' : 'bad'
})

const abs = computed(() => Math.abs(props.value).toLocaleString())

/** What is drawn: `+12`, `−5` (a real minus), `↑3`, `↓2`, `0`. */
const visual = computed(() => {
  if (!props.value) return props.format === 'arrow' ? '–' : '0'
  if (props.format === 'arrow') return `${props.value > 0 ? '↑' : '↓'}${abs.value}`
  return `${props.value > 0 ? '+' : '−'}${abs.value}`
})

/** What is read: arrows become words. */
const spoken = computed(() => {
  if (props.format !== 'arrow' || !props.value) return visual.value
  return `${props.value > 0 ? config.labels.increase : config.labels.decrease} ${abs.value}`
})
</script>

<template>
  <span
    class="nb-delta"
    :class="[`nb-delta--${trend}`, `nb-delta--${size}`]"
  >
    <span
      class="nb-delta__value"
      :aria-hidden="spoken !== visual || undefined"
    >{{ visual }}</span>
    <span
      v-if="spoken !== visual"
      class="nb-visually-hidden"
    >{{ spoken }}</span>
    <span
      v-if="suffix"
      class="nb-delta__suffix"
    >{{ suffix }}</span>
  </span>
</template>
