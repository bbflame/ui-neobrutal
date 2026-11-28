<script setup lang="ts">
import { computed, ref, useAttrs, useId, watch, type StyleValue } from 'vue'
import { POPUP_Z_OFFSET, useUiConfig } from '../config'
import { useAnchor } from '../composables/anchor'
import { useListNav } from '../composables/listNav'
import { useOutsidePress } from '../composables/outside'
import type { ComboboxProps, SelectOption } from '../types'
import { same } from '../utils/equal'
import UiField from './UiField.vue'
import UiIcon from './UiIcon.vue'
import UiLoader from './UiLoader.vue'

defineOptions({ name: 'UiCombobox', inheritAttrs: false })

const props = withDefaults(defineProps<ComboboxProps>(), {
  modelValue: undefined,
  optionValue: 'value',
  optionLabel: 'label',
  optionDisabled: 'disabled',
  size: 'md',
  error: undefined,
  filter: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  'change': [value: unknown, option: SelectOption | null]
  /** Text typed into the input; fetch options here when `filter` is `false`. */
  'search': [query: string]
}>()

defineSlots<{
  option?: (props: { option: SelectOption; label: string; selected: boolean; query: string }) => unknown
  empty?: (props: { query: string }) => unknown
  prepend?: () => unknown
  append?: () => unknown
}>()

const config = useUiConfig()
const attrs = useAttrs()
function inputAttrs() {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
}

const uid = useId()
const listId = `nb-combobox-${uid}-list`
const inputId = computed(() => props.id ?? `nb-combobox-${uid}-input`)
const optionId = (i: number) => `nb-combobox-${uid}-option-${i}`

interface Item {
  option: SelectOption
  value: unknown
  label: string
  disabled: boolean
}

const toItem = (option: SelectOption): Item =>
  typeof option !== 'object' || option === null
    ? { option, value: option, label: String(option), disabled: false }
    : {
        option,
        value: option[props.optionValue],
        label: String(option[props.optionLabel] ?? ''),
        disabled: Boolean(option[props.optionDisabled]),
      }

const allItems = computed(() => props.options.map(toItem))
const selected = computed(() => allItems.value.find((item) => same(item.value, props.modelValue)))

/** Text that stands for the current value. */
function valueText(): string {
  if (selected.value) return selected.value.label
  const v = props.modelValue
  return props.allowCustom && v !== null && v !== undefined ? String(v) : ''
}

const text = ref(valueText())
// True once the user has typed since the list opened: only then the list is filtered.
const dirty = ref(false)
const open = ref(false)

const query = computed(() => (dirty.value ? text.value.trim() : ''))

const defaultFilter = (_: SelectOption, q: string, label: string) =>
  label.toLocaleLowerCase().includes(q.toLocaleLowerCase())

const items = computed(() => {
  const q = query.value
  if (!q || props.filter === false) return allItems.value
  const fn = props.filter ?? defaultFilter
  return allItems.value.filter((item) => fn(item.option, q, item.label))
})

const selectedIndex = computed(() => items.value.findIndex((item) => same(item.value, props.modelValue)))

const input = ref<HTMLInputElement | null>(null)
const control = ref<HTMLElement | null>(null)
const popup = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)

const enabled = (i: number) => i >= 0 && i < items.value.length && !items.value[i]!.disabled
const { active, step, first, last, setActive } = useListNav(() => items.value.length, enabled, optionId, list)

const { style: anchorStyle } = useAnchor(control, popup, open, { side: () => 'bottom', offset: 6, matchWidth: true })
const popupStyle = computed(() => ({ ...anchorStyle.value, zIndex: String(config.zIndex + POPUP_Z_OFFSET) }))

// The value changed from outside (or options arrived): show its text unless the user is typing.
watch([() => props.modelValue, allItems], () => {
  if (!dirty.value) text.value = valueText()
})

// Typing re-targets the first match, so Enter takes what is on top.
watch(items, () => {
  if (open.value && dirty.value) setActive(first())
})

const canClear = computed(() => props.clearable && !props.disabled && !props.readonly && text.value !== '')
const showEmpty = computed(() => !props.loading && items.value.length === 0)

function show(at?: number) {
  if (props.disabled || props.readonly || open.value) return
  open.value = true
  setActive(at ?? (enabled(selectedIndex.value) ? selectedIndex.value : -1))
}

function hide() {
  open.value = false
  active.value = -1
}

function commit(value: unknown, option: SelectOption | null) {
  if (!same(value, props.modelValue)) {
    emit('update:modelValue', value)
    emit('change', value, option)
  }
}

function pick(i: number) {
  if (!enabled(i)) return
  const item = items.value[i]!
  dirty.value = false
  text.value = item.label
  commit(item.value, item.option)
  hide()
}

/** Leaves editing: typed text becomes the value, a match, `null`, or is reverted. */
function settle() {
  if (!dirty.value) return
  dirty.value = false
  const typed = text.value.trim()
  if (!typed) {
    text.value = ''
    commit(null, null)
    return
  }
  const match = allItems.value.find((item) => !item.disabled && item.label.toLocaleLowerCase() === typed.toLocaleLowerCase())
  if (match) {
    text.value = match.label
    commit(match.value, match.option)
  } else if (props.allowCustom) {
    text.value = typed
    commit(typed, null)
  } else {
    text.value = valueText()
  }
}

function onInput(event: Event) {
  text.value = (event.target as HTMLInputElement).value
  dirty.value = true
  emit('search', text.value)
  if (!open.value) show()
  setActive(first())
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled || props.readonly) return
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (event.altKey) show()
      else if (!open.value) show(enabled(selectedIndex.value) ? selectedIndex.value : first())
      else setActive(active.value === -1 ? first() : step(active.value, 1))
      return
    case 'ArrowUp':
      event.preventDefault()
      if (!open.value) show(last())
      else if (event.altKey) hide()
      else setActive(step(active.value, -1))
      return
    case 'Enter':
      if (open.value && active.value >= 0) {
        event.preventDefault()
        pick(active.value)
      } else if (dirty.value) {
        // Keep the form from submitting half-typed text; take it as the value first.
        event.preventDefault()
        settle()
        hide()
      }
      return
    case 'Escape':
      if (open.value) {
        event.preventDefault()
        event.stopPropagation()
        hide()
        if (dirty.value) {
          dirty.value = false
          text.value = valueText()
        }
      }
      return
    case 'Tab':
      hide()
  }
}

function onBlur() {
  hide()
  settle()
}

function onClick() {
  if (open.value) hide()
  else show()
}

function onChevron() {
  if (props.disabled || props.readonly) return
  input.value?.focus()
  if (open.value) hide()
  else show()
}

function clear() {
  dirty.value = false
  text.value = ''
  emit('search', '')
  commit(null, null)
  input.value?.focus()
}

useOutsidePress(open, () => [control.value, popup.value], hide)

const nativeValue = computed(() => {
  const v = props.modelValue
  if (v === null || v === undefined) return ''
  return typeof v === 'object' ? JSON.stringify(v) : String(v)
})

defineExpose({ focus: () => input.value?.focus(), open: () => show(), close: hide, el: input })
</script>

<template>
  <UiField
    :id="inputId"
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
    :disabled="disabled"
    :size="size"
    :class="['nb-combobox', { 'nb-combobox--open': open }, attrs.class]"
    :style="attrs.style as StyleValue"
  >
    <template
      v-if="$slots.prepend"
      #prepend
    >
      <slot name="prepend" />
    </template>

    <template #default="field">
      <span
        ref="control"
        class="nb-combobox__box"
      >
        <input
          ref="input"
          v-bind="inputAttrs()"
          :id="field.id"
          class="nb-input__native nb-combobox__input"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          autocomplete="off"
          :aria-expanded="open"
          :aria-controls="listId"
          :aria-activedescendant="open && active >= 0 ? optionId(active) : undefined"
          :aria-invalid="field.invalid || undefined"
          :aria-required="required || undefined"
          :aria-describedby="field.describedBy"
          :value="text"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readonly"
          @input="onInput"
          @keydown="onKeydown"
          @blur="onBlur"
          @click="onClick"
        />
        <button
          v-if="canClear"
          type="button"
          class="nb-select__clear nb-combobox__clear"
          :aria-label="config.labels.clear"
          @mousedown.prevent
          @click="clear"
        >
          <UiIcon
            name="close"
            :size="16"
          />
        </button>
        <!-- Pointer convenience only: the input already opens the list from the keyboard. -->
        <span
          class="nb-combobox__chevron"
          aria-hidden="true"
          @mousedown.prevent="onChevron"
        >
          <UiIcon
            name="chevron-down"
            :size="18"
            class="nb-select__chevron"
          />
        </span>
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
    <div
      v-if="open"
      ref="popup"
      class="nb-select__list nb-combobox__popup"
      :class="`nb-select__list--${size}`"
      :style="popupStyle"
      @mousedown.prevent
    >
      <ul
        :id="listId"
        ref="list"
        class="nb-combobox__list"
        role="listbox"
        :aria-labelledby="inputId"
        :aria-busy="loading || undefined"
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
            :query="query"
          >{{ item.label }}</slot>
        </li>
      </ul>
      <div
        v-if="loading"
        class="nb-combobox__status"
      >
        <UiLoader :size="18" />
      </div>
      <div
        v-else-if="showEmpty"
        class="nb-combobox__status"
        role="status"
      >
        <slot
          name="empty"
          :query="query"
        >{{ noResultsText ?? config.labels.noResults }}</slot>
      </div>
    </div>
  </Teleport>
</template>
