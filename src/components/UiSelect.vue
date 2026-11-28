<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useAttrs, useId, watch, type StyleValue } from 'vue'
import { POPUP_Z_OFFSET, useUiConfig } from '../config'
import { useAnchor } from '../composables/anchor'
import type { SelectOption, SelectProps } from '../types'
import { same } from '../utils/equal'
import UiField from './UiField.vue'
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'UiSelect', inheritAttrs: false })

const props = withDefaults(defineProps<SelectProps>(), {
  modelValue: undefined,
  optionValue: 'value',
  optionLabel: 'label',
  optionDisabled: 'disabled',
  size: 'md',
  error: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  'change': [value: unknown, option: SelectOption | null]
}>()

defineSlots<{
  /** Content of each option in the list. */
  option?: (props: { option: SelectOption; label: string; selected: boolean }) => unknown
  prepend?: () => unknown
  append?: () => unknown
}>()

const config = useUiConfig()
const attrs = useAttrs()
const rootClass = () => attrs.class
const rootStyle = () => attrs.style as StyleValue
function triggerAttrs() {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
}

const uid = useId()
const listId = `nb-select-${uid}-list`
// Known here (not only inside UiField) so the list can be named by the trigger, label or not.
const triggerId = computed(() => props.id ?? `nb-select-${uid}-trigger`)
const optionId = (i: number) => `nb-select-${uid}-option-${i}`

interface Item {
  option: SelectOption
  value: unknown
  label: string
  disabled: boolean
}

const items = computed<Item[]>(() =>
  props.options.map((option) => {
    if (typeof option !== 'object' || option === null) {
      return { option, value: option, label: String(option), disabled: false }
    }
    return {
      option,
      value: option[props.optionValue],
      label: String(option[props.optionLabel] ?? ''),
      disabled: Boolean(option[props.optionDisabled]),
    }
  }),
)

const selectedIndex = computed(() => items.value.findIndex((item) => same(item.value, props.modelValue)))
const selected = computed(() => items.value[selectedIndex.value])
const hasValue = computed(() => selectedIndex.value !== -1)
const placeholderText = computed(() => props.placeholder ?? config.labels.selectPlaceholder)
const canClear = computed(() => props.clearable && hasValue.value && !props.disabled)

const open = ref(false)
const active = ref(-1)
const trigger = ref<HTMLButtonElement | null>(null)
const list = ref<HTMLElement | null>(null)

const { style: anchorStyle } = useAnchor(trigger, list, open, { side: () => 'bottom', offset: 6, matchWidth: true })
const listStyle = computed(() => ({ ...anchorStyle.value, zIndex: String(config.zIndex + POPUP_Z_OFFSET) }))

const enabled = (i: number) => i >= 0 && i < items.value.length && !items.value[i]!.disabled

function step(from: number, dir: 1 | -1): number {
  for (let i = from + dir; i >= 0 && i < items.value.length; i += dir) if (enabled(i)) return i
  return from
}
const first = () => step(-1, 1)
const last = () => step(items.value.length, -1)

function scrollActive() {
  void nextTick(() => {
    const el = list.value?.querySelector<HTMLElement>(`#${CSS.escape(optionId(active.value))}`)
    el?.scrollIntoView?.({ block: 'nearest' })
  })
}

function setActive(i: number) {
  active.value = i
  scrollActive()
}

function show(at?: number) {
  if (props.disabled || open.value) return
  open.value = true
  setActive(at ?? (enabled(selectedIndex.value) ? selectedIndex.value : first()))
}

function hide() {
  open.value = false
  active.value = -1
}

function pick(i: number) {
  if (!enabled(i)) return
  const item = items.value[i]!
  if (!same(item.value, props.modelValue)) {
    emit('update:modelValue', item.value)
    emit('change', item.value, item.option)
  }
  hide()
}

function clear() {
  emit('update:modelValue', null)
  emit('change', null, null)
  trigger.value?.focus()
}

// Typeahead: letters typed within half a second build a prefix.
let query = ''
let queryTimer: ReturnType<typeof setTimeout> | undefined
function typeahead(char: string) {
  clearTimeout(queryTimer)
  queryTimer = setTimeout(() => (query = ''), 500)
  // Repeating one letter cycles through the options starting with it.
  query = query === char ? char : query + char
  const q = query.toLocaleLowerCase()
  const from = active.value >= 0 ? active.value : selectedIndex.value
  const n = items.value.length
  const startAt = query.length === 1 ? from + 1 : Math.max(from, 0)
  for (let k = 0; k < n; k++) {
    const i = (startAt + k) % n
    if (enabled(i) && items.value[i]!.label.toLocaleLowerCase().startsWith(q)) return i
  }
  return -1
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled) return
  const { key, altKey } = event

  if (!open.value) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(key)) {
      event.preventDefault()
      if (key === 'Home') show(first())
      else if (key === 'End') show(last())
      else show()
      return
    }
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !altKey) {
      const i = typeahead(key)
      if (i !== -1) show(i)
    }
    return
  }

  switch (key) {
    case 'ArrowDown':
      event.preventDefault()
      setActive(step(active.value, 1))
      return
    case 'ArrowUp':
      event.preventDefault()
      if (altKey) pick(active.value)
      else setActive(step(active.value, -1))
      return
    case 'Home':
      event.preventDefault()
      setActive(first())
      return
    case 'End':
      event.preventDefault()
      setActive(last())
      return
    case 'PageDown':
    case 'PageUp': {
      event.preventDefault()
      let i = active.value
      for (let k = 0; k < 10; k++) i = step(i, key === 'PageDown' ? 1 : -1)
      setActive(i)
      return
    }
    case 'Enter':
    case ' ':
      event.preventDefault()
      pick(active.value)
      return
    case 'Escape':
      event.preventDefault()
      // Keep an enclosing modal open.
      event.stopPropagation()
      hide()
      return
    case 'Tab':
      // Native Tab moves focus on; the active option is taken on the way.
      pick(active.value)
      return
    default:
      if (key.length === 1 && !event.ctrlKey && !event.metaKey && !altKey) {
        const i = typeahead(key)
        if (i !== -1) setActive(i)
      }
  }
}

function onTriggerClick() {
  if (open.value) hide()
  else show()
}

// Close on a press anywhere outside the trigger and the list.
function onOutside(event: PointerEvent) {
  const target = event.target as Node
  if (trigger.value?.contains(target) || list.value?.contains(target)) return
  hide()
}
watch(open, (value) => {
  if (value) document.addEventListener('pointerdown', onOutside, true)
  else document.removeEventListener('pointerdown', onOutside, true)
})
onBeforeUnmount(() => {
  clearTimeout(queryTimer)
  document.removeEventListener('pointerdown', onOutside, true)
})

/** Hidden input value for native form submits: primitives as is, objects as JSON. */
const nativeValue = computed(() => {
  const v = props.modelValue
  if (v === null || v === undefined) return ''
  return typeof v === 'object' ? JSON.stringify(v) : String(v)
})

defineExpose({ focus: () => trigger.value?.focus(), open: show, close: hide, el: trigger })
</script>

<template>
  <UiField
    :id="triggerId"
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
    :disabled="disabled"
    :size="size"
    :class="['nb-select', { 'nb-select--open': open, 'nb-select--clearable': canClear }, rootClass()]"
    :style="rootStyle()"
  >
    <template
      v-if="$slots.prepend"
      #prepend
    >
      <slot name="prepend" />
    </template>

    <template #default="field">
      <!-- The clear button can't live inside the trigger (no nested buttons): it overlays it, left of the chevron. -->
      <span class="nb-select__box">
        <button
          ref="trigger"
          v-bind="triggerAttrs()"
          :id="field.id"
          type="button"
          class="nb-select__trigger"
          role="combobox"
          aria-haspopup="listbox"
          :aria-expanded="open"
          :aria-controls="listId"
          :aria-activedescendant="open && active >= 0 ? optionId(active) : undefined"
          :aria-invalid="field.invalid || undefined"
          :aria-required="required || undefined"
          :aria-describedby="field.describedBy"
          :disabled="disabled"
          @click="onTriggerClick"
          @keydown="onKeydown"
        >
          <span
            class="nb-select__value"
            :class="{ 'nb-select__value--placeholder': !hasValue }"
          >{{ hasValue ? selected!.label : placeholderText }}</span>
          <UiIcon
            name="chevron-down"
            :size="18"
            class="nb-select__chevron"
          />
        </button>
        <button
          v-if="canClear"
          type="button"
          class="nb-select__clear"
          :aria-label="config.labels.clear"
          @click="clear"
        >
          <UiIcon
            name="close"
            :size="16"
          />
        </button>
      </span>
      <input
        v-if="name"
        type="hidden"
        :name="name"
        :value="nativeValue"
      />
    </template>

    <template
      v-if="$slots.append"
      #append
    >
      <slot name="append" />
    </template>
  </UiField>

  <Teleport :to="config.teleportTo || 'body'">
    <ul
      v-if="open"
      :id="listId"
      ref="list"
      class="nb-select__list"
      :class="`nb-select__list--${size}`"
      role="listbox"
      :aria-labelledby="triggerId"
      tabindex="-1"
      :style="listStyle"
      @mousedown.prevent
    >
      <li
        v-for="(item, i) in items"
        :id="optionId(i)"
        :key="i"
        class="nb-select__option"
        :class="{
          'nb-select__option--active': i === active,
          'nb-select__option--selected': i === selectedIndex,
          'nb-select__option--disabled': item.disabled,
        }"
        role="option"
        :aria-selected="i === selectedIndex"
        :aria-disabled="item.disabled || undefined"
        @click="pick(i)"
        @mousemove="enabled(i) && active !== i && (active = i)"
      >
        <slot
          name="option"
          :option="item.option"
          :label="item.label"
          :selected="i === selectedIndex"
        >{{ item.label }}</slot>
      </li>
    </ul>
  </Teleport>
</template>
