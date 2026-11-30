<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, watch, type StyleValue } from 'vue'
import { applyMask, caretFromDigits, countMaskDigits, stripMask } from '../utils/mask'
import type { InputProps, InputValue } from '../types'
import UiField from './UiField.vue'

defineOptions({ name: 'UiInput', inheritAttrs: false })

const props = withDefaults(defineProps<InputProps>(), {
  modelValue: undefined,
  type: 'text',
  autocomplete: 'off',
  rows: 3,
  size: 'md',
  error: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: InputValue]
}>()

defineSlots<{
  label?: () => unknown
  prepend?: () => unknown
  append?: () => unknown
}>()

// `class` and `style` go to the wrapper, everything else (listeners, data-*, aria-*) to the native control.
// `attrs` is not reactive, so read it during render instead of caching it in a computed.
const attrs = useAttrs()
const rootClass = () => attrs.class
const rootStyle = () => attrs.style as StyleValue
function controlAttrs() {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
}

const el = ref<HTMLInputElement | HTMLTextAreaElement | null>(null)

const isTextarea = computed(() => props.type === 'textarea')
const isNumber = computed(() => props.type === 'number' && !props.mask)
const nativeType = computed(() => (props.mask ? 'text' : props.type))
const inputmode = computed(() => {
  if (props.inputmode) return props.inputmode
  if (props.mask) return 'numeric'
  if (isNumber.value) return 'decimal'
  return undefined
})

function format(value: InputValue | undefined): string {
  if (value === null || value === undefined) return ''
  const text = String(value)
  return props.mask ? applyMask(stripMask(text, props.mask), props.mask) : text
}

function parse(raw: string): InputValue {
  if (!isNumber.value) return raw
  if (raw.trim() === '') return null
  const n = Number(raw)
  return Number.isNaN(n) ? null : n
}

function clamp(n: number): number {
  let v = n
  if (props.min !== undefined && v < props.min) v = props.min
  if (props.max !== undefined && v > props.max) v = props.max
  return v
}

/** What the field shows. Can run ahead of `modelValue` while a debounce is pending. */
const display = ref(format(props.modelValue))

let timer: ReturnType<typeof setTimeout> | undefined
let pending: { value: InputValue } | null = null

watch(
  () => props.modelValue,
  (value) => {
    if (!pending) display.value = format(value)
  },
)
watch(
  () => props.mask,
  () => {
    display.value = format(props.modelValue)
  },
)

function flush() {
  if (timer) clearTimeout(timer)
  timer = undefined
  if (!pending) return
  const { value } = pending
  pending = null
  emit('update:modelValue', value)
}

function commit(value: InputValue) {
  if (props.debounce && props.debounce > 0) {
    pending = { value }
    if (timer) clearTimeout(timer)
    timer = setTimeout(flush, props.debounce)
  } else {
    emit('update:modelValue', value)
  }
}

function resize() {
  const node = el.value
  if (!props.autogrow || !node || node.tagName !== 'TEXTAREA') return
  node.style.height = 'auto'
  node.style.height = `${node.scrollHeight}px`
}

function handleValue(target: HTMLInputElement | HTMLTextAreaElement) {
  const raw = target.value

  if (props.mask) {
    const caret = target.selectionStart ?? raw.length
    const digitsBefore = countMaskDigits(raw.slice(0, caret), props.mask)
    const digits = stripMask(raw, props.mask)
    const masked = applyMask(digits, props.mask)
    target.value = masked
    const pos = caretFromDigits(masked, digitsBefore, props.mask)
    try {
      target.setSelectionRange(pos, pos)
    } catch {
      // Some input types have no selection API.
    }
    display.value = masked
    commit(digits)
  } else {
    display.value = raw
    commit(parse(raw))
  }

  resize()
}

function onInput(event: Event) {
  handleValue(event.target as HTMLInputElement | HTMLTextAreaElement)
}

function onBlur() {
  flush()
  if (!isNumber.value) return
  const value = parse(display.value)
  if (typeof value !== 'number') return
  const clamped = clamp(value)
  if (clamped !== value) {
    display.value = String(clamped)
    emit('update:modelValue', clamped)
  }
}

const length = computed(() => (props.mask ? stripMask(display.value, props.mask).length : display.value.length))
const showCounter = computed(() => props.counter && props.maxlength !== undefined)
const atLimit = computed(() => props.maxlength !== undefined && length.value >= props.maxlength)

function focus() {
  el.value?.focus()
}

function blur() {
  el.value?.blur()
}

function select() {
  el.value?.select()
}

/** Inserts text at the caret, replacing the selection, and keeps focus in the field. */
function insert(text: string) {
  const node = el.value
  if (!node) return
  const value = node.value
  const from = node.selectionStart ?? value.length
  const to = node.selectionEnd ?? value.length
  node.value = value.slice(0, from) + text + value.slice(to)
  const caret = from + text.length
  try {
    node.setSelectionRange(caret, caret)
  } catch {
    // number / email inputs have no selection API
  }
  handleValue(node)
  node.focus()
}

onMounted(() => {
  resize()
  if (props.autofocus) nextTick(focus)
})

onBeforeUnmount(flush)

defineExpose({ focus, blur, select, insert, flush, el })
</script>

<template>
  <UiField
    :id="id"
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
    :disabled="disabled"
    :size="size"
    :class="['nb-input', { 'nb-input--textarea': isTextarea }, rootClass()]"
    :style="rootStyle()"
  >
    <template
      v-if="$slots.label"
      #label
    >
      <slot name="label" />
    </template>

    <template
      v-if="$slots.prepend"
      #prepend
    >
      <slot name="prepend" />
    </template>

    <template #default="field">
      <textarea
        v-if="isTextarea"
        ref="el"
        v-bind="controlAttrs()"
        :id="field.id"
        class="nb-input__native"
        :class="{ 'nb-input__native--autogrow': autogrow }"
        :value="display"
        :name="name"
        :placeholder="placeholder"
        :rows="rows"
        :maxlength="maxlength"
        :readonly="readonly"
        :disabled="disabled"
        :required="required"
        :autofocus="autofocus"
        :aria-invalid="field.invalid || undefined"
        :aria-describedby="field.describedBy"
        @input="onInput"
        @blur="onBlur"
      />
      <input
        v-else
        ref="el"
        v-bind="controlAttrs()"
        :id="field.id"
        class="nb-input__native"
        :type="nativeType"
        :value="display"
        :name="name"
        :placeholder="placeholder"
        :maxlength="mask ? undefined : maxlength"
        :min="min"
        :max="max"
        :step="step"
        :inputmode="inputmode"
        :autocomplete="autocomplete"
        :readonly="readonly"
        :disabled="disabled"
        :required="required"
        :autofocus="autofocus"
        :aria-invalid="field.invalid || undefined"
        :aria-describedby="field.describedBy"
        @input="onInput"
        @blur="onBlur"
      />
    </template>

    <!-- A one-line input keeps its counter inside, after the text; a textarea gets it under the field,
         so the counter does not take a column of its width. -->
    <template
      v-if="$slots.append || (showCounter && !isTextarea)"
      #append
    >
      <slot name="append" />
      <span
        v-if="showCounter && !isTextarea"
        class="nb-input__counter"
        :class="{ 'nb-input__counter--limit': atLimit }"
      >{{ length }}/{{ maxlength }}</span>
    </template>

    <template
      v-if="showCounter && isTextarea"
      #below
    >
      <span
        class="nb-input__counter"
        :class="{ 'nb-input__counter--limit': atLimit }"
      >{{ length }}/{{ maxlength }}</span>
    </template>
  </UiField>
</template>
