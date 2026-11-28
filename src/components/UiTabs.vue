<script setup lang="ts">
import { computed, nextTick, useId } from 'vue'
import type { TabOption, TabsProps } from '../types'

defineOptions({ name: 'UiTabs' })

const props = withDefaults(defineProps<TabsProps>(), {
  modelValue: undefined,
  variant: 'segmented',
  size: 'md',
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  'change': [value: string | number]
}>()

const slots = defineSlots<{
  /** Panel of the selected tab. Rendered as its tabpanel. */
  default?: (props: { value: string | number | undefined; option: TabOption | undefined }) => unknown
  /** Tab content instead of the plain label. */
  tab?: (props: { option: TabOption; selected: boolean }) => unknown
}>()

// Without a panel the tabs control nothing: it is a single-choice switch, exposed as a radio group.
const isRadio = () => !slots.default

const uid = useId()
const tabId = (i: number) => `nb-tabs-${uid}-tab-${i}`
const panelId = `nb-tabs-${uid}-panel`

const tabs = computed<TabOption[]>(() =>
  props.options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)),
)

const selectedIndex = computed(() => {
  const i = tabs.value.findIndex((t) => t.value === props.modelValue)
  // Nothing selected yet: the first enabled tab takes the focus stop.
  return i === -1 ? tabs.value.findIndex((t) => !t.disabled) : i
})
const selected = computed(() => tabs.value[selectedIndex.value])
// A tab list always shows some tab; a radio group may honestly have nothing checked (it still keeps the focus stop).
const isOn = (i: number) => (isRadio() ? tabs.value[i]?.value === props.modelValue : i === selectedIndex.value)

const enabled = (i: number) => !props.disabled && !tabs.value[i]?.disabled

function select(i: number) {
  if (!enabled(i)) return
  const { value } = tabs.value[i]!
  if (value !== props.modelValue) {
    emit('update:modelValue', value)
    emit('change', value)
  }
}

function move(from: number, dir: 1 | -1): number {
  const n = tabs.value.length
  for (let k = 1; k <= n; k++) {
    const i = (from + dir * k + n) % n
    if (enabled(i)) return i
  }
  return from
}

// Automatic activation: arrows select as they move, wrapping around.
function onKeydown(event: KeyboardEvent, i: number) {
  let next: number | undefined
  // A radio group also takes the vertical arrows.
  const vertical = isRadio()
  if (event.key === 'ArrowRight' || (vertical && event.key === 'ArrowDown')) next = move(i, 1)
  else if (event.key === 'ArrowLeft' || (vertical && event.key === 'ArrowUp')) next = move(i, -1)
  else if (event.key === 'Home') next = move(-1, 1)
  else if (event.key === 'End') next = move(tabs.value.length, -1)
  if (next === undefined) return
  event.preventDefault()
  select(next)
  // By id: refs collected in a v-for are not guaranteed to follow `options` order.
  void nextTick(() => document.getElementById(tabId(next))?.focus())
}
</script>

<template>
  <div
    class="nb-tabs"
    :class="[`nb-tabs--${variant}`, `nb-tabs--${size}`, { 'nb-tabs--block': block, 'nb-tabs--disabled': disabled }]"
  >
    <div
      class="nb-tabs__list"
      :role="isRadio() ? 'radiogroup' : 'tablist'"
      :aria-label="ariaLabel"
    >
      <button
        v-for="(tab, i) in tabs"
        :id="tabId(i)"
        :key="tab.value"
        type="button"
        class="nb-tabs__tab"
        :class="{ 'nb-tabs__tab--selected': isOn(i) }"
        :role="isRadio() ? 'radio' : 'tab'"
        :aria-selected="isRadio() ? undefined : i === selectedIndex"
        :aria-checked="isRadio() ? isOn(i) : undefined"
        :aria-controls="isRadio() ? undefined : panelId"
        :tabindex="i === selectedIndex ? 0 : -1"
        :disabled="!enabled(i)"
        @click="select(i)"
        @keydown="onKeydown($event, i)"
      >
        <slot
          name="tab"
          :option="tab"
          :selected="isOn(i)"
        >{{ tab.label }}</slot>
      </button>
    </div>
    <div
      v-if="$slots.default"
      :id="panelId"
      class="nb-tabs__panel"
      role="tabpanel"
      :aria-labelledby="selectedIndex >= 0 ? tabId(selectedIndex) : undefined"
      tabindex="0"
    >
      <slot
        :value="selected?.value"
        :option="selected"
      />
    </div>
  </div>
</template>
