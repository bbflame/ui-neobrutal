<script setup lang="ts">
import { computed, nextTick, useId } from 'vue'
import type { SegmentedOption, SegmentedProps, SegmentedValue } from '../types'
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'UiSegmented' })

const props = withDefaults(defineProps<SegmentedProps>(), {
  modelValue: undefined,
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [value: SegmentedValue]
  'change': [value: SegmentedValue]
}>()

defineSlots<{
  /** Segment content instead of the plain label. */
  option?: (props: { option: SegmentedOption; checked: boolean }) => unknown
}>()

const uid = useId()
const labelId = `nb-segmented-${uid}-label`
const optionId = (i: number) => `nb-segmented-${uid}-option-${i}`

const options = computed<SegmentedOption[]>(() =>
  props.options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)),
)

const checkedIndex = computed(() => options.value.findIndex((o) => o.value === props.modelValue))
const enabled = (i: number) => !props.disabled && !options.value[i]?.disabled
// One focus stop: the checked segment, or the first enabled one when nothing is checked.
const focusIndex = computed(() =>
  checkedIndex.value !== -1 && enabled(checkedIndex.value)
    ? checkedIndex.value
    : options.value.findIndex((_, i) => enabled(i)),
)

function select(i: number) {
  if (!enabled(i)) return
  const { value } = options.value[i]!
  if (value !== props.modelValue) {
    emit('update:modelValue', value)
    emit('change', value)
  }
}

function move(from: number, dir: 1 | -1): number {
  const n = options.value.length
  for (let k = 1; k <= n; k++) {
    const i = (from + dir * k + n) % n
    if (enabled(i)) return i
  }
  return from
}

// Radio group keys: arrows check as they move, wrapping around.
function onKeydown(event: KeyboardEvent, i: number) {
  let next: number | undefined
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = move(i, 1)
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = move(i, -1)
  else if (event.key === 'Home') next = move(-1, 1)
  else if (event.key === 'End') next = move(options.value.length, -1)
  if (next === undefined) return
  event.preventDefault()
  select(next)
  void nextTick(() => document.getElementById(optionId(next))?.focus())
}

const nativeValue = computed(() => (props.modelValue === null || props.modelValue === undefined ? '' : String(props.modelValue)))
</script>

<template>
  <div
    class="nb-segmented"
    :class="[`nb-segmented--${size}`, { 'nb-segmented--block': block, 'nb-segmented--disabled': disabled }]"
  >
    <span
      v-if="label"
      :id="labelId"
      class="nb-segmented__label"
    >{{ label }}</span>
    <div
      class="nb-segmented__list"
      role="radiogroup"
      :aria-labelledby="label ? labelId : undefined"
      :aria-label="label ? undefined : ariaLabel"
      :aria-disabled="disabled || undefined"
    >
      <button
        v-for="(option, i) in options"
        :id="optionId(i)"
        :key="String(option.value)"
        type="button"
        role="radio"
        class="nb-segmented__option"
        :class="{ 'nb-segmented__option--checked': i === checkedIndex }"
        :aria-checked="i === checkedIndex"
        :tabindex="i === focusIndex ? 0 : -1"
        :disabled="!enabled(i)"
        @click="select(i)"
        @keydown="onKeydown($event, i)"
      >
        <slot
          name="option"
          :option="option"
          :checked="i === checkedIndex"
        >
          <UiIcon
            v-if="option.icon"
            :name="option.icon"
            :size="size === 'sm' ? 14 : 16"
          />
          {{ option.label }}
        </slot>
      </button>
    </div>
    <input
      v-if="name"
      type="hidden"
      :name="name"
      :value="nativeValue"
    />
  </div>
</template>
