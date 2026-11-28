<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, useSlots, watch } from 'vue'
import { useUiConfig } from '../config'
import { getFocusable, useFocusTrap } from '../composables/focusTrap'
import { useModalStack } from '../composables/modalStack'
import { lockScroll, unlockScroll } from '../composables/scrollLock'
import type { ModalProps } from '../types'

defineOptions({ name: 'UiModal', inheritAttrs: false })

const props = withDefaults(defineProps<ModalProps>(), {
  // `undefined` (not `false`) tells controlled mode from stack mode.
  open: undefined,
  type: 'center',
  size: 'md',
  closable: true,
  to: undefined,
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  'open': [params: unknown]
  'close': []
}>()

defineSlots<{
  default?: (props: { close: () => void; params: unknown }) => unknown
  header?: (props: { close: () => void; titleId: string }) => unknown
  footer?: (props: { close: () => void; params: unknown }) => unknown
}>()

const slots = useSlots()
const stack = useModalStack()
const config = useUiConfig()
const uid = useId()

const key = computed(() => props.name ?? `nb-modal-${uid}`)
const titleId = `nb-modal-${uid}-title`

const isOpen = computed(() => stack.isOpen(key.value))
const isTop = computed(() => stack.isTop(key.value))
const params = computed(() => stack.params[key.value])
const zIndex = computed(() => config.zIndex + Math.max(stack.depth(key.value), 0))
// Empty string keeps it in place; no value uses the configured target.
const teleportTo = computed(() => props.to ?? config.teleportTo)
const closeLabel = computed(() => props.closeLabel ?? config.labels.close)
// With a custom header slot, put `:id="titleId"` on its heading.
const labelledBy = computed(() => (props.title || slots.header ? titleId : undefined))

const panel = ref<HTMLElement | null>(null)
const body = ref<HTMLElement | null>(null)

const trap = useFocusTrap(panel, {
  initialFocus: () => (body.value ? getFocusable(body.value)[0] : undefined),
  paused: () => !isTop.value,
})

// Controlled mode: mirror `open` into the stack.
watch(
  () => props.open,
  (value) => {
    if (value === undefined) return
    if (value && !stack.isOpen(key.value)) stack.open(key.value)
    if (!value && stack.isOpen(key.value)) stack.close(key.value)
  },
  { immediate: true },
)

let opened = false

function onKeydown(event: KeyboardEvent) {
  // Listeners of lower modals run first; only the top one reacts.
  if (event.key !== 'Escape' || !isTop.value || event.defaultPrevented) return
  event.preventDefault()
  requestClose()
}

function onOpened() {
  if (opened) return
  opened = true
  lockScroll()
  document.addEventListener('keydown', onKeydown)
  void trap.activate()
  emit('open', params.value)
}

function onClosed({ restoreFocus = true } = {}) {
  if (!opened) return
  opened = false
  unlockScroll()
  document.removeEventListener('keydown', onKeydown)
  trap.deactivate({ restore: restoreFocus })
  emit('close')
}

watch(
  isOpen,
  (value) => {
    if (value) onOpened()
    else onClosed()
    if (props.open !== undefined && props.open !== value) emit('update:open', value)
  },
  { flush: 'post' },
)

onMounted(() => {
  if (isOpen.value) onOpened()
})

onBeforeUnmount(() => {
  clearTimeout(shakeTimer)
  if (stack.isOpen(key.value)) stack.close(key.value)
  onClosed()
})

function close() {
  stack.close(key.value)
}

const shaking = ref(false)
let shakeTimer: ReturnType<typeof setTimeout> | undefined

function requestClose() {
  if (!props.persistent) {
    close()
    return
  }
  shaking.value = false
  clearTimeout(shakeTimer)
  // Restart the animation on repeated attempts.
  requestAnimationFrame(() => {
    clearTimeout(shakeTimer)
    shaking.value = true
    shakeTimer = setTimeout(() => {
      shaking.value = false
    }, 300)
  })
}

defineExpose({ close, isOpen })
</script>

<template>
  <Teleport
    :to="teleportTo || 'body'"
    :disabled="!teleportTo"
  >
    <Transition name="nb-modal">
      <div
        v-if="isOpen"
        v-bind="$attrs"
        class="nb-modal"
        :class="[
          `nb-modal--${type}`,
          `nb-modal--${size}`,
          { 'nb-modal--shake': shaking },
        ]"
        :style="{ zIndex }"
      >
        <div
          class="nb-modal__overlay"
          aria-hidden="true"
          @click="requestClose"
        />
        <div
          ref="panel"
          class="nb-modal__panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="labelledBy"
          :aria-label="labelledBy ? undefined : ariaLabel"
          tabindex="-1"
        >
          <header
            v-if="title || $slots.header || closable"
            class="nb-modal__header"
          >
            <slot
              name="header"
              :close="close"
              :titleId="titleId"
            >
              <h2
                v-if="title"
                :id="titleId"
                class="nb-modal__title"
              >
                {{ title }}
              </h2>
            </slot>
            <button
              v-if="closable"
              type="button"
              class="nb-modal__close"
              :aria-label="closeLabel"
              @click="close"
            />
          </header>

          <div
            ref="body"
            class="nb-modal__body"
          >
            <slot
              :close="close"
              :params="params"
            />
          </div>

          <footer
            v-if="$slots.footer"
            class="nb-modal__footer"
          >
            <slot
              name="footer"
              :close="close"
              :params="params"
            />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
