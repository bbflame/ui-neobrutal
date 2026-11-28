<script setup lang="ts">
import { computed } from 'vue'
import type { CardProps } from '../types'
import { cssSpace } from '../utils/size'

defineOptions({ name: 'UiCard' })

const props = withDefaults(defineProps<CardProps>(), {
  tag: 'div',
  titleTag: 'h3',
  padding: 'lg',
  color: 'neutral',
  shadow: 'md',
})

defineSlots<{
  default?: () => unknown
  /** Replaces the title row. */
  header?: () => unknown
  /** Right side of the title row: a button, a badge. */
  actions?: () => unknown
  /** Bottom row, separated by a rule. */
  footer?: () => unknown
}>()

const style = computed(() => ({ '--_pad': cssSpace(props.padding) }))
</script>

<template>
  <component
    :is="tag"
    class="nb-card"
    :class="[`nb-card--${color}`, `nb-card--shadow-${shadow}`]"
    :style="style"
  >
    <div
      v-if="$slots.header || title || $slots.actions"
      class="nb-card__header"
    >
      <slot name="header">
        <component
          :is="titleTag"
          v-if="title"
          class="nb-card__title"
        >
          {{ title }}
        </component>
      </slot>
      <div
        v-if="$slots.actions"
        class="nb-card__actions"
      >
        <slot name="actions" />
      </div>
    </div>
    <div
      v-if="$slots.default"
      class="nb-card__body"
    >
      <slot />
    </div>
    <div
      v-if="$slots.footer"
      class="nb-card__footer"
    >
      <slot name="footer" />
    </div>
  </component>
</template>
