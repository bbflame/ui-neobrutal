<script setup lang="ts">
import { computed, ref, useAttrs, useId, type StyleValue } from 'vue'
import { useChoice } from '../composables/choice'
import type { ChoiceValue, SwitchProps } from '../types'
import UiLoader from './UiLoader.vue'

defineOptions({ name: 'UiSwitch', inheritAttrs: false })

const props = withDefaults(defineProps<SwitchProps>(), {
  modelValue: undefined,
  trueValue: undefined,
  falseValue: undefined,
  error: undefined,
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [value: ChoiceValue | ChoiceValue[]]
}>()

defineSlots<{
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
const inputId = computed(() => props.id ?? `nb-switch-${uid}`)
const hintId = computed(() => `${inputId.value}-hint`)
const errorId = computed(() => `${inputId.value}-error`)
const hasError = computed(() => Boolean(props.error))
const describedBy = computed(() => (hasError.value ? errorId.value : props.hint ? hintId.value : undefined))

const { checked, set } = useChoice(props, (value) => emit('update:modelValue', value))

const input = ref<HTMLInputElement | null>(null)

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  if (props.loading) {
    // aria-disabled keeps it focusable while saving; undo the native toggle.
    target.checked = checked.value
    return
  }
  set(target.checked)
}

defineExpose({ focus: () => input.value?.focus(), el: input })
</script>

<template>
  <div
    class="nb-switch"
    :class="[
      `nb-switch--${size}`,
      {
        'nb-switch--checked': checked,
        'nb-switch--loading': loading,
        'nb-switch--invalid': hasError,
        'nb-switch--disabled': disabled,
      },
      rootClass(),
    ]"
    :style="rootStyle()"
  >
    <label
      class="nb-switch__label"
      :for="inputId"
    >
      <input
        ref="input"
        v-bind="inputAttrs()"
        :id="inputId"
        class="nb-switch__input"
        type="checkbox"
        role="switch"
        :name="name"
        :checked="checked"
        :disabled="disabled"
        :required="required"
        :aria-busy="loading || undefined"
        :aria-disabled="loading || undefined"
        :aria-invalid="hasError || undefined"
        :aria-describedby="describedBy"
        @change="onChange"
      />
      <span
        class="nb-switch__track"
        aria-hidden="true"
      >
        <span class="nb-switch__thumb">
          <UiLoader
            v-if="loading"
            decorative
            :size="size === 'sm' ? 10 : size === 'lg' ? 16 : 12"
          />
        </span>
      </span>
      <span
        v-if="$slots.default || label"
        class="nb-switch__text"
      >
        <slot>{{ label }}</slot>
      </span>
    </label>
    <!-- Always in the DOM so screen readers announce errors as they appear. -->
    <p
      :id="errorId"
      class="nb-field__error nb-switch__error"
      aria-live="polite"
    >{{ hasError ? String(error) : '' }}</p>
    <p
      v-if="hint && !hasError"
      :id="hintId"
      class="nb-field__hint nb-switch__hint"
    >{{ hint }}</p>
  </div>
</template>
