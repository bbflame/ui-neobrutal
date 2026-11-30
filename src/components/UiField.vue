<script setup lang="ts">
import { computed, useId } from 'vue'
import type { FieldProps, FieldSlotProps } from '../types'

defineOptions({ name: 'UiField' })

const props = withDefaults(defineProps<FieldProps>(), {
  size: 'md',
  error: undefined,
})

defineSlots<{
  /** The control. Bind `id`, `aria-describedby` and `aria-invalid` from the slot props. */
  default?: (props: FieldSlotProps) => unknown
  label?: () => unknown
  prepend?: () => unknown
  append?: () => unknown
  /** Under the control, aligned to the end: a length counter for a textarea, a short note. */
  below?: () => unknown
}>()

const uid = useId()

const controlId = computed(() => props.id ?? `nb-field-${uid}`)
const hintId = computed(() => `${controlId.value}-hint`)
const errorId = computed(() => `${controlId.value}-error`)
const hasError = computed(() => Boolean(props.error))
const errorText = computed(() => (props.error ? String(props.error) : ''))

const describedBy = computed(() => {
  if (hasError.value) return errorId.value
  if (props.hint) return hintId.value
  return undefined
})

const slotProps = computed<FieldSlotProps>(() => ({
  id: controlId.value,
  describedBy: describedBy.value,
  invalid: hasError.value,
  disabled: props.disabled,
  required: props.required,
}))
</script>

<template>
  <div
    class="nb-field"
    :class="[
      `nb-field--${size}`,
      {
        'nb-field--invalid': hasError,
        'nb-field--disabled': disabled,
      },
    ]"
  >
    <label
      v-if="label || $slots.label"
      class="nb-field__label"
      :for="controlId"
    >
      <slot name="label">{{ label }}</slot>
      <span
        v-if="required"
        class="nb-field__required"
        aria-hidden="true"
      >*</span>
    </label>

    <div class="nb-field__control">
      <span
        v-if="$slots.prepend"
        class="nb-field__addon nb-field__addon--prepend"
      ><slot name="prepend" /></span>
      <slot v-bind="slotProps" />
      <span
        v-if="$slots.append"
        class="nb-field__addon nb-field__addon--append"
      ><slot name="append" /></span>
    </div>

    <div
      v-if="$slots.below"
      class="nb-field__below"
    >
      <slot name="below" />
    </div>

    <!-- Always in the DOM so screen readers announce errors as they appear. -->
    <p
      :id="errorId"
      class="nb-field__error"
      aria-live="polite"
    >{{ errorText }}</p>
    <p
      v-if="hint && !hasError"
      :id="hintId"
      class="nb-field__hint"
    >{{ hint }}</p>
  </div>
</template>
