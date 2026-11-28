<script setup lang="ts">
import { computed } from 'vue'
import { useUiConfig } from '../config'
import type { AlertProps } from '../types'
import UiIcon from './UiIcon.vue'
import UiLoader from './UiLoader.vue'

defineOptions({ name: 'UiAlert' })

const props = withDefaults(defineProps<AlertProps>(), {
  type: 'info',
  icon: undefined,
})

const emit = defineEmits<{ close: [] }>()

defineSlots<{
  default?: () => unknown
  title?: () => unknown
  /** Buttons or links: «Отправить письмо ещё раз». */
  actions?: () => unknown
  icon?: () => unknown
}>()

const config = useUiConfig()

const ICONS = { success: 'check', error: 'alert', warning: 'alert', info: 'info' } as const
const iconName = computed(() => (props.icon === false ? null : (props.icon ?? ICONS[props.type])))
// Errors and warnings interrupt; the rest wait for a pause in speech.
const role = computed(() => (props.type === 'error' || props.type === 'warning' ? 'alert' : 'status'))
</script>

<template>
  <div
    class="nb-alert"
    :class="[`nb-alert--${type}`, { 'nb-alert--banner': banner }]"
    :role="role"
    :aria-busy="loading || undefined"
  >
    <span
      v-if="loading || iconName || $slots.icon"
      class="nb-alert__icon"
    >
      <UiLoader
        v-if="loading"
        decorative
        :size="16"
      />
      <slot
        v-else
        name="icon"
      >
        <UiIcon
          :name="iconName!"
          :size="18"
        />
      </slot>
    </span>
    <div class="nb-alert__content">
      <p
        v-if="title || $slots.title"
        class="nb-alert__title"
      >
        <slot name="title">{{ title }}</slot>
      </p>
      <div
        v-if="$slots.default"
        class="nb-alert__text"
      >
        <slot />
      </div>
    </div>
    <div
      v-if="$slots.actions"
      class="nb-alert__actions"
    >
      <slot name="actions" />
    </div>
    <button
      v-if="closable"
      type="button"
      class="nb-alert__close"
      :aria-label="closeLabel ?? config.labels.close"
      @click="emit('close')"
    >
      <UiIcon
        name="close"
        :size="16"
      />
    </button>
  </div>
</template>
