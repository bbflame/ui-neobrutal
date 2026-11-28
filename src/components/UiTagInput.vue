<script setup lang="ts">
import { computed, nextTick, ref, useAttrs, useId, type StyleValue } from 'vue'
import { POPUP_Z_OFFSET, useUiConfig } from '../config'
import { useAnchor } from '../composables/anchor'
import { useListNav } from '../composables/listNav'
import { useOutsidePress } from '../composables/outside'
import type { TagInputProps, TagRejectReason } from '../types'
import UiBadge from './UiBadge.vue'
import UiField from './UiField.vue'

defineOptions({ name: 'UiTagInput', inheritAttrs: false })

const props = withDefaults(defineProps<TagInputProps>(), {
  modelValue: () => [],
  size: 'md',
  error: undefined,
  suggestions: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  'add': [tag: string]
  'remove': [tag: string, index: number]
  /** A tag was not added. `message` is the text from `validate`. */
  'reject': [tag: string, reason: TagRejectReason, message?: string]
}>()

defineSlots<{
  /** Content of a chip. */
  tag?: (props: { tag: string; index: number }) => unknown
  suggestion?: (props: { suggestion: string; query: string }) => unknown
}>()

const config = useUiConfig()
const attrs = useAttrs()
function inputAttrs() {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
}

const uid = useId()
const inputId = computed(() => props.id ?? `nb-tags-${uid}-input`)
const listId = `nb-tags-${uid}-list`
const optionId = (i: number) => `nb-tags-${uid}-option-${i}`

const tags = computed(() => props.modelValue ?? [])
const text = ref('')
// Backspace on an empty input first marks the last chip, the second press removes it.
const armed = ref(false)

const full = computed(() => props.max !== undefined && tags.value.length >= props.max)
const has = (tag: string) => tags.value.some((t) => t.toLocaleLowerCase() === tag.toLocaleLowerCase())

const hasSuggestions = computed(() => props.suggestions !== undefined)
const filtered = computed(() => {
  const q = text.value.trim().toLocaleLowerCase()
  return (props.suggestions ?? []).filter((s) => !has(s) && (!q || s.toLocaleLowerCase().includes(q))).slice(0, 50)
})

const open = ref(false)
const input = ref<HTMLInputElement | null>(null)
const control = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)
const showList = computed(() => open.value && filtered.value.length > 0 && !full.value)

const { active, step, first, last, setActive } = useListNav(
  () => filtered.value.length,
  () => true,
  optionId,
  list,
)

const { style: anchorStyle } = useAnchor(control, list, showList, { side: () => 'bottom', offset: 6, matchWidth: true })
const listStyle = computed(() => ({ ...anchorStyle.value, zIndex: String(config.zIndex + POPUP_Z_OFFSET) }))

/** Adds tags (one typed, or several pasted), writing the model once. Returns how many were added. */
function addMany(parts: string[]): number {
  const next = [...tags.value]
  for (const raw of parts) {
    let tag = raw.trim().replace(/\s+/g, ' ')
    if (!tag) continue
    if (props.maxlength) tag = tag.slice(0, props.maxlength)
    if (props.max !== undefined && next.length >= props.max) {
      emit('reject', tag, 'max')
      continue
    }
    if (!props.allowDuplicates && next.some((t) => t.toLocaleLowerCase() === tag.toLocaleLowerCase())) {
      emit('reject', tag, 'duplicate')
      continue
    }
    const verdict = props.validate?.(tag) ?? true
    if (verdict !== true) {
      emit('reject', tag, 'invalid', verdict)
      continue
    }
    next.push(tag)
  }
  const added = next.slice(tags.value.length)
  if (added.length) {
    emit('update:modelValue', next)
    for (const tag of added) emit('add', tag)
  }
  return added.length
}

const add = (raw: string) => addMany([raw]) > 0

function remove(index: number, refocus = true) {
  const tag = tags.value[index]
  if (tag === undefined || props.disabled || props.readonly) return
  emit('update:modelValue', tags.value.filter((_, i) => i !== index))
  emit('remove', tag, index)
  armed.value = false
  if (refocus) input.value?.focus()
}

function submitText() {
  if (add(text.value)) text.value = ''
}

function pick(i: number) {
  const suggestion = filtered.value[i]
  if (suggestion === undefined) return
  if (add(suggestion)) text.value = ''
  setActive(-1)
}

const SEPARATOR = /[,;\n]/

function onInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  armed.value = false
  // A typed comma ends the tag.
  if (SEPARATOR.test(value)) {
    const parts = value.split(SEPARATOR)
    const rest = parts.pop() ?? ''
    addMany(parts)
    text.value = rest
    ;(event.target as HTMLInputElement).value = rest
  } else {
    text.value = value
  }
  open.value = true
  setActive(-1)
}

function onPaste(event: ClipboardEvent) {
  const pasted = event.clipboardData?.getData('text') ?? ''
  if (!SEPARATOR.test(pasted)) return
  event.preventDefault()
  addMany((text.value + pasted).split(SEPARATOR))
  text.value = ''
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled || props.readonly) return
  const listOpen = showList.value
  switch (event.key) {
    case 'Enter':
      // Never submit the form from here: Enter is "add".
      event.preventDefault()
      if (listOpen && active.value >= 0) pick(active.value)
      else submitText()
      return
    case 'ArrowDown':
      if (!hasSuggestions.value) return
      event.preventDefault()
      open.value = true
      void nextTick(() => setActive(active.value === -1 ? first() : step(active.value, 1)))
      return
    case 'ArrowUp':
      if (!listOpen) return
      event.preventDefault()
      setActive(active.value === -1 ? last() : step(active.value, -1))
      return
    case 'Escape':
      if (listOpen) {
        event.preventDefault()
        event.stopPropagation()
        open.value = false
        setActive(-1)
      } else if (armed.value) {
        armed.value = false
      }
      return
    case 'Backspace':
      if (text.value || !tags.value.length) return
      event.preventDefault()
      if (armed.value) remove(tags.value.length - 1)
      else armed.value = true
      return
    case 'ArrowLeft':
      if (text.value || !tags.value.length || (input.value?.selectionStart ?? 0) > 0) return
      event.preventDefault()
      focusChip(tags.value.length - 1)
      return
    default:
      armed.value = false
  }
}

function focusChip(i: number) {
  const buttons = control.value?.querySelectorAll<HTMLButtonElement>('.nb-badge__remove')
  const button = buttons?.[i]
  if (button) button.focus()
  else input.value?.focus()
}

// Arrows walk the chips' remove buttons; Delete and Backspace remove the focused one.
function onChipKeydown(event: KeyboardEvent, i: number) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    focusChip(Math.max(i - 1, 0))
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    if (i + 1 < tags.value.length) focusChip(i + 1)
    else input.value?.focus()
  } else if (event.key === 'Backspace' || event.key === 'Delete') {
    event.preventDefault()
    const next = event.key === 'Backspace' ? i - 1 : i
    remove(i, false)
    void nextTick(() => (next >= 0 && next < tags.value.length ? focusChip(next) : input.value?.focus()))
  }
}

function onBlur() {
  open.value = false
  armed.value = false
  setActive(-1)
  // Typed but not confirmed: take it, as people expect from a field they just left.
  if (text.value.trim()) submitText()
}

function onControlPointer(event: PointerEvent) {
  // A press on the empty part of the field focuses the input.
  if (event.target === control.value) {
    event.preventDefault()
    input.value?.focus()
    open.value = true
  }
}

useOutsidePress(open, () => [control.value, list.value], () => (open.value = false))

defineExpose({ focus: () => input.value?.focus(), add, el: input })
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
    :class="['nb-tag-input', { 'nb-tag-input--full': full }, attrs.class]"
    :style="attrs.style as StyleValue"
  >
    <template #default="field">
      <div
        ref="control"
        class="nb-tag-input__box"
        @pointerdown="onControlPointer"
      >
        <span
          v-for="(tag, i) in tags"
          :key="`${i}-${tag}`"
          class="nb-tag-input__tag"
          @keydown="onChipKeydown($event, i)"
        >
          <UiBadge
            :size="size === 'lg' ? 'md' : 'sm'"
            :removable="!readonly"
            :disabled="disabled"
            :remove-label="`${config.labels.remove} ${tag}`"
            :class="{ 'nb-tag-input__chip--armed': armed && i === tags.length - 1 }"
            @remove="remove(i)"
          >
            <slot
              name="tag"
              :tag="tag"
              :index="i"
            >{{ tag }}</slot>
          </UiBadge>
        </span>
        <input
          ref="input"
          v-bind="inputAttrs()"
          :id="field.id"
          class="nb-tag-input__input"
          type="text"
          autocomplete="off"
          :role="hasSuggestions ? 'combobox' : undefined"
          :aria-autocomplete="hasSuggestions ? 'list' : undefined"
          :aria-expanded="hasSuggestions ? showList : undefined"
          :aria-controls="hasSuggestions ? listId : undefined"
          :aria-activedescendant="showList && active >= 0 ? optionId(active) : undefined"
          :aria-invalid="field.invalid || undefined"
          :aria-required="required || undefined"
          :aria-describedby="field.describedBy"
          :value="text"
          :placeholder="tags.length ? undefined : placeholder"
          :maxlength="maxlength"
          :disabled="disabled"
          :readonly="readonly || full"
          enterkeyhint="enter"
          @input="onInput"
          @paste="onPaste"
          @keydown="onKeydown"
          @focus="open = true"
          @blur="onBlur"
        />
      </div>
      <template v-if="name">
        <input
          v-for="(tag, i) in tags"
          :key="i"
          type="hidden"
          :name="name"
          :value="tag"
        />
      </template>
    </template>

    <template
      v-if="max !== undefined"
      #append
    >
      <span
        class="nb-input__counter"
        :class="{ 'nb-input__counter--limit': full }"
      >{{ tags.length }}/{{ max }}</span>
    </template>
  </UiField>

  <Teleport
    v-if="hasSuggestions"
    :to="config.teleportTo || 'body'"
  >
    <ul
      v-if="showList"
      :id="listId"
      ref="list"
      class="nb-select__list"
      :class="`nb-select__list--${size}`"
      role="listbox"
      :aria-labelledby="inputId"
      :style="listStyle"
      @mousedown.prevent
    >
      <li
        v-for="(suggestion, i) in filtered"
        :id="optionId(i)"
        :key="suggestion"
        class="nb-select__option"
        :class="{ 'nb-select__option--active': i === active }"
        role="option"
        :aria-selected="i === active"
        @click="pick(i)"
        @mousemove="active !== i && (active = i)"
      >
        <slot
          name="suggestion"
          :suggestion="suggestion"
          :query="text.trim()"
        >{{ suggestion }}</slot>
      </li>
    </ul>
  </Teleport>
</template>
