<script setup lang="ts">
import { useSlots, type VNode } from 'vue'
import { useUiConfig } from '../config'
import type { BadgeProps } from '../types'
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'UiBadge' })

const props = withDefaults(defineProps<BadgeProps>(), {
  color: 'neutral',
  variant: 'solid',
  size: 'md',
  shape: 'rect',
})

const emit = defineEmits<{ remove: [] }>()

defineSlots<{ default?: () => unknown }>()

const config = useUiConfig()
const slots = useSlots()

/** Default remove name: «Remove» + the badge text, so a list of chips has distinct buttons. */
function removeName(): string {
  if (props.removeLabel) return props.removeLabel
  const text = ((slots.default?.() ?? []) as VNode[])
    .map((node) => (typeof node.children === 'string' ? node.children : ''))
    .join('')
    .trim()
  return text ? `${config.labels.remove} ${text}` : config.labels.remove
}
</script>

<template>
  <span
    class="nb-badge"
    :class="[
      `nb-badge--${color}`,
      `nb-badge--${variant}`,
      `nb-badge--${size}`,
      `nb-badge--${shape}`,
      { 'nb-badge--removable': removable, 'nb-badge--disabled': disabled },
    ]"
  >
    <UiIcon
      v-if="icon"
      :name="icon"
      :size="size === 'sm' ? 12 : 14"
      class="nb-badge__icon"
    />
    <span class="nb-badge__text"><slot /></span>
    <button
      v-if="removable"
      type="button"
      class="nb-badge__remove"
      :aria-label="removeName()"
      :disabled="disabled"
      @click="emit('remove')"
    >
      <UiIcon
        name="close"
        :size="size === 'sm' ? 10 : 12"
      />
    </button>
  </span>
</template>
