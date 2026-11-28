<script setup lang="ts">
import { computed, resolveDynamicComponent } from 'vue'
import { useUiConfig } from '../config'
import type { ButtonProps } from '../types'
import UiLoader from './UiLoader.vue'

defineOptions({ name: 'UiButton' })

const props = withDefaults(defineProps<ButtonProps>(), {
  type: 'button',
  variant: 'primary',
  size: 'md',
  shape: 'rect',
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

defineSlots<{
  default?: () => unknown
  start?: () => unknown
  end?: () => unknown
}>()

const config = useUiConfig()

const isDisabled = computed(() => props.disabled || props.loading)

/**
 * A disabled link has nowhere to go, so it becomes an `<a>` without `href`:
 * router links can't be disabled reliably.
 */
const kind = computed<'button' | 'a' | 'link'>(() => {
  if (props.to !== undefined && !isDisabled.value) return 'link'
  if (props.href !== undefined || props.to !== undefined) return 'a'
  return 'button'
})

const tag = computed(() => {
  if (kind.value !== 'link') return kind.value
  const link = config.linkComponent
  return typeof link === 'string' ? resolveDynamicComponent(link) : link
})

const rel = computed(() => props.rel ?? (props.target === '_blank' ? 'noopener noreferrer' : undefined))

const bindings = computed<Record<string, unknown>>(() => {
  if (kind.value === 'button') {
    return {
      'type': props.type,
      'disabled': isDisabled.value,
      'aria-busy': props.loading || undefined,
    }
  }
  if (isDisabled.value) {
    return {
      'role': 'link',
      'aria-disabled': 'true',
      'aria-busy': props.loading || undefined,
      'tabindex': -1,
    }
  }
  const common = { target: props.target, rel: rel.value }
  return kind.value === 'link' ? { ...common, to: props.to } : { ...common, href: props.href }
})

const classes = computed(() => [
  'nb-button',
  `nb-button--${props.variant}`,
  `nb-button--${props.size}`,
  `nb-button--${props.shape}`,
  {
    'nb-button--block': props.block,
    'nb-button--loading': props.loading,
    'nb-button--disabled': isDisabled.value,
  },
])

function onClick(event: MouseEvent) {
  if (isDisabled.value) {
    event.preventDefault()
    return
  }
  emit('click', event)
}
</script>

<template>
  <component
    :is="tag"
    v-bind="bindings"
    :class="classes"
    @click="onClick"
  >
    <UiLoader
      v-if="loading"
      class="nb-button__spinner"
      decorative
      :size="size === 'sm' ? 14 : size === 'lg' ? 22 : 18"
    />
    <span class="nb-button__content">
      <slot name="start" />
      <span
        v-if="$slots.default"
        class="nb-button__label"
      ><slot /></span>
      <slot name="end" />
    </span>
  </component>
</template>
