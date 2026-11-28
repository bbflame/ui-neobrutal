<script setup lang="ts">
import { computed } from 'vue'
import type { StackProps } from '../types'
import { cssSpace } from '../utils/size'

defineOptions({ name: 'UiStack' })

const props = withDefaults(defineProps<StackProps>(), {
  tag: 'div',
  gap: 'md',
  align: 'stretch',
})

defineSlots<{ default?: () => unknown }>()

const style = computed(() => ({ '--_gap': cssSpace(props.gap) }))
</script>

<template>
  <component
    :is="tag"
    class="nb-stack"
    :class="`nb-stack--${align}`"
    :style="style"
  >
    <slot />
  </component>
</template>
