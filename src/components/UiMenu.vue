<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { POPUP_Z_OFFSET, useUiConfig } from '../config'
import { useAnchor } from '../composables/anchor'
import { useOutsidePress } from '../composables/outside'
import type { MenuEntry, MenuItem, MenuProps, MenuTriggerProps } from '../types'
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'UiMenu' })

const props = withDefaults(defineProps<MenuProps>(), {
  side: 'bottom',
  align: 'start',
})

const emit = defineEmits<{
  select: [item: MenuItem]
  open: []
  close: []
}>()

defineSlots<{
  /** The button that opens the menu. Bind `props` on it: `<UiButton v-bind="props">`. */
  trigger: (scope: { props: MenuTriggerProps; open: boolean }) => unknown
  /** Item content instead of icon + label. */
  item?: (scope: { item: MenuItem }) => unknown
  /** Above the items: who is signed in, for a profile menu. Not focusable. */
  header?: () => unknown
}>()

const config = useUiConfig()
const uid = useId()
const triggerId = `nb-menu-${uid}-trigger`
const menuId = `nb-menu-${uid}`

const open = ref(false)
const wrapper = ref<HTMLElement | null>(null)
const menu = ref<HTMLElement | null>(null)
// Client only: the teleported menu would not hydrate.
const mounted = ref(false)
onMounted(() => (mounted.value = true))

const trigger = computed(() => (wrapper.value?.firstElementChild as HTMLElement | null) ?? null)

const { style: anchorStyle } = useAnchor(trigger, menu, open, {
  side: () => props.side,
  align: () => props.align,
  offset: 6,
})
const menuStyle = computed(() => ({ ...anchorStyle.value, zIndex: String(config.zIndex + POPUP_Z_OFFSET) }))

const isItem = (entry: MenuEntry): entry is MenuItem => !('type' in entry)
const linkComponent = computed(() => config.linkComponent)

const itemEls = () => Array.from(menu.value?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [])

function focusAt(which: 'first' | 'last' | number) {
  const els = itemEls()
  if (!els.length) return
  const i = which === 'first' ? 0 : which === 'last' ? els.length - 1 : (which + els.length) % els.length
  els[i]!.focus()
}

function show(focus: 'first' | 'last' = 'first') {
  if (props.disabled) return
  if (!open.value) {
    open.value = true
    emit('open')
  }
  void nextTick(() => focusAt(focus))
}

function hide(returnFocus = true) {
  if (!open.value) return
  open.value = false
  emit('close')
  if (returnFocus) trigger.value?.focus()
}

function onTriggerClick() {
  if (open.value) hide()
  else show()
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    show('first')
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    show('last')
  }
}

const triggerProps = computed<MenuTriggerProps>(() => ({
  'id': triggerId,
  'aria-haspopup': 'menu',
  'aria-expanded': open.value,
  'aria-controls': open.value ? menuId : undefined,
  'disabled': props.disabled || undefined,
  'onClick': onTriggerClick,
  'onKeydown': onTriggerKeydown,
}))

function choose(item: MenuItem) {
  if (item.disabled) return
  item.onSelect?.()
  emit('select', item)
  hide()
}

let query = ''
let queryTimer: ReturnType<typeof setTimeout> | undefined

function onMenuKeydown(event: KeyboardEvent) {
  const els = itemEls()
  const current = els.indexOf(document.activeElement as HTMLElement)
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      focusAt(current + 1)
      return
    case 'ArrowUp':
      event.preventDefault()
      focusAt(current - 1)
      return
    case 'Home':
      event.preventDefault()
      focusAt('first')
      return
    case 'End':
      event.preventDefault()
      focusAt('last')
      return
    case 'Escape':
      event.preventDefault()
      // Keep an enclosing modal open.
      event.stopPropagation()
      hide()
      return
    case 'Tab':
      // Focus goes back to the trigger first, so Tab continues from there and not from the end of <body>.
      hide()
      return
    default:
      if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key !== ' ') {
        clearTimeout(queryTimer)
        queryTimer = setTimeout(() => (query = ''), 500)
        query += event.key.toLocaleLowerCase()
        const n = els.length
        for (let k = 1; k <= n; k++) {
          const el = els[(current + k) % n]!
          if ((el.textContent ?? '').trim().toLocaleLowerCase().startsWith(query)) {
            el.focus()
            break
          }
        }
      }
  }
}

function onItemKeydown(event: KeyboardEvent, item: MenuItem) {
  // Links follow on Enter natively; Space has to be handled for both.
  if (event.key === ' ' || (event.key === 'Enter' && !item.to && !item.href)) {
    event.preventDefault()
    if (event.key === ' ' && (item.to || item.href)) (event.currentTarget as HTMLElement).click()
    else choose(item)
  }
}

useOutsidePress(open, () => [wrapper.value, menu.value], () => hide(false))
onBeforeUnmount(() => clearTimeout(queryTimer))

defineExpose({ open: show, close: hide })
</script>

<template>
  <span
    ref="wrapper"
    class="nb-menu-anchor"
  >
    <slot
      name="trigger"
      :props="triggerProps"
      :open="open"
    />
  </span>
  <Teleport
    v-if="mounted"
    :to="config.teleportTo || 'body'"
  >
    <div
      v-if="open"
      :id="menuId"
      ref="menu"
      class="nb-menu"
      role="menu"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabel ? undefined : triggerId"
      :style="menuStyle"
      @keydown="onMenuKeydown"
    >
      <div
        v-if="$slots.header"
        class="nb-menu__header"
        role="presentation"
      >
        <slot name="header" />
      </div>
      <template
        v-for="(entry, i) in items"
        :key="i"
      >
        <div
          v-if="!isItem(entry) && entry.type === 'separator'"
          class="nb-menu__separator"
          role="separator"
        />
        <div
          v-else-if="!isItem(entry)"
          class="nb-menu__group"
          role="presentation"
        >
          {{ entry.label }}
        </div>
        <component
          :is="entry.disabled ? 'button' : entry.to ? linkComponent : entry.href ? 'a' : 'button'"
          v-else
          :to="entry.to && !entry.disabled ? entry.to : undefined"
          :href="!entry.to && entry.href && !entry.disabled ? entry.href : undefined"
          :target="entry.href ? entry.target : undefined"
          :rel="entry.href && entry.target === '_blank' ? 'noopener noreferrer' : undefined"
          :type="entry.disabled || (!entry.to && !entry.href) ? 'button' : undefined"
          class="nb-menu__item"
          :class="{ 'nb-menu__item--danger': entry.danger, 'nb-menu__item--disabled': entry.disabled }"
          role="menuitem"
          tabindex="-1"
          :aria-disabled="entry.disabled || undefined"
          @click="choose(entry)"
          @keydown="onItemKeydown($event, entry)"
        >
          <slot
            name="item"
            :item="entry"
          >
            <UiIcon
              v-if="entry.icon"
              :name="entry.icon"
              :size="18"
              class="nb-menu__icon"
            />
            <span class="nb-menu__label">{{ entry.label }}</span>
          </slot>
        </component>
      </template>
    </div>
  </Teleport>
</template>
