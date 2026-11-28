<script setup lang="ts">
import { computed, ref, useAttrs, useId, watchEffect, type StyleValue } from 'vue'
import { useChoice } from '../composables/choice'
import type { CheckboxProps, ChoiceValue } from '../types'

defineOptions({ name: 'UiCheckbox', inheritAttrs: false })

const props = withDefaults(defineProps<CheckboxProps>(), {
  modelValue: undefined,
  value: undefined,
  trueValue: undefined,
  falseValue: undefined,
  error: undefined,
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [value: ChoiceValue | ChoiceValue[]]
  'update:indeterminate': [value: boolean]
}>()

defineSlots<{
  /** Label content instead of the `label` prop. */
  default?: () => unknown
}>()

const attrs = useAttrs()
const rootClass = () => attrs.class
const rootStyle = () => attrs.style as StyleValue
function inputAttrs() {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
}

const uid = useId()
const inputId = computed(() => props.id ?? `nb-checkbox-${uid}`)
const hintId = computed(() => `${inputId.value}-hint`)
const errorId = computed(() => `${inputId.value}-error`)
const hasError = computed(() => Boolean(props.error))
const describedBy = computed(() => (hasError.value ? errorId.value : props.hint ? hintId.value : undefined))

const { checked, set } = useChoice(props, (value) => emit('update:modelValue', value))

const input = ref<HTMLInputElement | null>(null)
// `indeterminate` exists only as a DOM property, not as an attribute.
watchEffect(
  () => {
    if (input.value) input.value.indeterminate = Boolean(props.indeterminate)
  },
  { flush: 'post' },
)

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  if (props.indeterminate) emit('update:indeterminate', false)
  set(target.checked)
}

defineExpose({ focus: () => input.value?.focus(), el: input })
</script>

<template>
  <div
    class="nb-checkbox"
    :class="[
      `nb-checkbox--${size}`,
      {
        'nb-checkbox--checked': checked,
        'nb-checkbox--indeterminate': indeterminate,
        'nb-checkbox--invalid': hasError,
        'nb-checkbox--disabled': disabled,
      },
      rootClass(),
    ]"
    :style="rootStyle()"
  >
    <label
      class="nb-checkbox__label"
      :for="inputId"
    >
      <input
        ref="input"
        v-bind="inputAttrs()"
        :id="inputId"
        class="nb-checkbox__input"
        type="checkbox"
        :name="name"
        :checked="checked"
        :disabled="disabled"
        :required="required"
        :aria-invalid="hasError || undefined"
        :aria-describedby="describedBy"
        @change="onChange"
      />
      <span
        class="nb-checkbox__box"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          class="nb-checkbox__mark"
        >
          <path
            v-if="indeterminate"
            d="M5 12h14"
          />
          <path
            v-else
            d="M4 12.5l5 5L20 6.5"
          />
        </svg>
      </span>
      <span
        v-if="$slots.default || label"
        class="nb-checkbox__text"
      >
        <slot>{{ label }}</slot>
        <span
          v-if="required"
          class="nb-field__required"
          aria-hidden="true"
        >*</span>
      </span>
    </label>
    <!-- Always in the DOM so screen readers announce errors as they appear. -->
    <p
      :id="errorId"
      class="nb-field__error nb-checkbox__error"
      aria-live="polite"
    >{{ hasError ? String(error) : '' }}</p>
    <p
      v-if="hint && !hasError"
      :id="hintId"
      class="nb-field__hint nb-checkbox__hint"
    >{{ hint }}</p>
  </div>
</template>
