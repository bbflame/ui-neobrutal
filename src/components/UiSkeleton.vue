<script setup lang="ts">
import { computed } from 'vue'
import type { SkeletonProps } from '../types'
import { cssLength } from '../utils/size'

defineOptions({ name: 'UiSkeleton' })

// Decorative: the loading region says it is busy (`aria-busy`); the shapes only hint at the layout.

const props = withDefaults(defineProps<SkeletonProps>(), {
  shape: 'text',
  width: undefined,
  height: undefined,
  lines: 1,
})

const style = computed(() => {
  const height = cssLength(props.height) ?? (props.shape === 'circle' ? '40px' : props.shape === 'rect' ? '96px' : undefined)
  const width = cssLength(props.width) ?? (props.shape === 'circle' ? height : undefined)
  return { width, height }
})
const count = computed(() => (props.shape === 'text' ? Math.max(1, Math.floor(props.lines)) : 1))
</script>

<template>
  <span
    v-if="count === 1"
    class="nb-skeleton"
    :class="`nb-skeleton--${shape}`"
    :style="style"
    aria-hidden="true"
  />
  <span
    v-else
    class="nb-skeleton-lines"
    :style="{ width: style.width }"
    aria-hidden="true"
  >
    <span
      v-for="i in count"
      :key="i"
      class="nb-skeleton nb-skeleton--text"
      :style="{ height: style.height }"
    />
  </span>
</template>
