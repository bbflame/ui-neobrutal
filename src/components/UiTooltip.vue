<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { POPUP_Z_OFFSET, useUiConfig } from '../config'
import { useAnchor } from '../composables/anchor'
import type { TooltipProps } from '../types'

defineOptions({ name: 'UiTooltip' })

const props = withDefaults(defineProps<TooltipProps>(), {
  placement: 'top',
  delay: 300,
  tag: 'span',
})

const slots = defineSlots<{
  /** The activator. Its first element gets `aria-describedby`; it should be focusable. */
  default?: () => unknown
  /** Rich content instead of `text`. Plain content only: a tooltip is not interactive. */
  content?: () => unknown
}>()

const config = useUiConfig()
const tooltipId = `nb-tooltip-${useId()}`

const wrapper = ref<HTMLElement | null>(null)
const tip = ref<HTMLElement | null>(null)
const open = ref(false)
// Client only: on the server there is no layout to anchor to, and a teleported node would not hydrate.
const mounted = ref(false)

const activator = computed(() => (wrapper.value?.firstElementChild as HTMLElement | null) ?? wrapper.value)
const hasContent = computed((): boolean => !props.disabled && Boolean(props.text || slots.content))

const { style: anchorStyle, side } = useAnchor(activator, tip, open, { side: () => props.placement, offset: 10 })
const tipStyle = computed(() => ({ ...anchorStyle.value, zIndex: String(config.zIndex + POPUP_Z_OFFSET + 1) }))

/** Grace period after the pointer leaves, so it can travel onto the tooltip (WCAG 1.4.13: hoverable). */
const HIDE_DELAY = 150

let timer: ReturnType<typeof setTimeout> | undefined
function show(delay: number) {
  if (!hasContent.value) return
  clearTimeout(timer)
  if (open.value) return
  timer = setTimeout(() => (open.value = true), delay)
}
function hide() {
  clearTimeout(timer)
  open.value = false
}
function hideSoon() {
  clearTimeout(timer)
  if (!open.value) return
  timer = setTimeout(hide, HIDE_DELAY)
}

// WCAG 1.4.13: dismissable with Escape without moving the pointer or focus.
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    event.stopPropagation()
    hide()
  }
}

const onEnter = (e: PointerEvent) => e.pointerType === 'mouse' && show(props.delay)
const onLeave = (e: PointerEvent) => e.pointerType === 'mouse' && hideSoon()
// The pointer on the tooltip itself keeps it open; leaving it starts the same grace period.
const onTipEnter = (e: PointerEvent) => e.pointerType === 'mouse' && clearTimeout(timer)
const onTipLeave = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return
  // Back on a focused activator: focus keeps it open.
  if (document.activeElement === activator.value) return
  hideSoon()
}
// Touch: a tap toggles it.
const onTap = (e: PointerEvent) => {
  if (e.pointerType === 'mouse') return
  if (open.value) hide()
  else show(0)
}
const onFocusIn = () => show(0)
const onFocusOut = () => hide()

let bound: HTMLElement | null = null
function bind() {
  const el = activator.value
  if (!el || el === bound) return
  unbind()
  bound = el
  el.addEventListener('pointerenter', onEnter)
  el.addEventListener('pointerleave', onLeave)
  el.addEventListener('pointerup', onTap)
  el.addEventListener('focusin', onFocusIn)
  el.addEventListener('focusout', onFocusOut)
  el.addEventListener('keydown', onKeydown)
}
function unbind() {
  if (!bound) return
  bound.removeEventListener('pointerenter', onEnter)
  bound.removeEventListener('pointerleave', onLeave)
  bound.removeEventListener('pointerup', onTap)
  bound.removeEventListener('focusin', onFocusIn)
  bound.removeEventListener('focusout', onFocusOut)
  bound.removeEventListener('keydown', onKeydown)
  bound.removeAttribute('aria-describedby')
  bound = null
}

// The description is linked only while there is something to describe.
watch(
  [activator, hasContent],
  ([el, has]) => {
    if (!el) return
    bind()
    if (has) el.setAttribute('aria-describedby', tooltipId)
    else {
      el.removeAttribute('aria-describedby')
      hide()
    }
  },
  { flush: 'post' },
)

// Scrolling the page away from the activator hides it, like a native title would.
function onScroll() {
  if (open.value && document.activeElement !== activator.value) hide()
}
watch(open, (value) => {
  if (value) window.addEventListener('scroll', onScroll, true)
  else window.removeEventListener('scroll', onScroll, true)
})

onMounted(() => {
  mounted.value = true
  bind()
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  unbind()
  window.removeEventListener('scroll', onScroll, true)
})

defineExpose({ show: () => show(0), hide })
</script>

<template>
  <component
    :is="tag"
    ref="wrapper"
    class="nb-tooltip-anchor"
  >
    <slot />
  </component>
  <Teleport
    v-if="mounted"
    :to="config.teleportTo || 'body'"
  >
    <!-- Kept in the DOM (hidden) so aria-describedby always resolves. -->
    <div
      v-if="hasContent"
      :id="tooltipId"
      ref="tip"
      role="tooltip"
      class="nb-tooltip"
      :class="[`nb-tooltip--${side}`, { 'nb-tooltip--open': open }]"
      :style="tipStyle"
      :hidden="!open"
      @pointerenter="onTipEnter"
      @pointerleave="onTipLeave"
    >
      <slot name="content">{{ text }}</slot>
    </div>
  </Teleport>
</template>
