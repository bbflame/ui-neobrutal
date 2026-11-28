<script setup lang="ts">
import { computed } from 'vue'
import type { ClusterProps } from '../types'
import { cssSpace } from '../utils/size'

defineOptions({ name: 'UiCluster' })

const props = withDefaults(defineProps<ClusterProps>(), {
  tag: 'div',
  gap: 'sm',
  align: 'center',
  justify: 'start',
  wrap: true,
})

defineSlots<{ default?: () => unknown }>()

const style = computed(() => ({ '--_gap': cssSpace(props.gap) }))
</script>

<template>
  <component
    :is="tag"
    class="nb-cluster"
    :class="[`nb-cluster--align-${align}`, `nb-cluster--justify-${justify}`, { 'nb-cluster--nowrap': !wrap }]"
    :style="style"
  >
    <slot />
  </component>
</template>
