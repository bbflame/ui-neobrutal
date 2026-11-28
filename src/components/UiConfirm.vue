<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, watch } from 'vue'
import { useUiConfig } from '../config'
import { CONFIRM_NAME, type ConfirmParams } from '../composables/confirm'
import { useModalStack } from '../composables/modalStack'
import type { ButtonVariant } from '../types'
import UiButton from './UiButton.vue'
import UiModal from './UiModal.vue'

defineOptions({ name: 'UiConfirm' })

const props = withDefaults(
  defineProps<{
    /** Stack name. `useConfirm()` opens `confirm`. */
    name?: string
    /** Props are defaults; options passed to `useConfirm()` win. */
    title?: string
    text?: string
    confirmLabel?: string
    cancelLabel?: string
    variant?: ButtonVariant
    /** Keeps the dialog open with a loader on confirm until it turns false. */
    loading?: boolean
  }>(),
  { name: CONFIRM_NAME, variant: 'danger' },
)

const emit = defineEmits<{
  result: [value: boolean]
}>()

const config = useUiConfig()
const stack = useModalStack()

// The stack drops params as soon as the modal closes, before its `close` event and leave transition:
// keep the last ones so the answer still reaches `resolve` and the text does not vanish mid-animation.
const params = shallowRef<Partial<ConfirmParams> | undefined>()
watch(
  () => stack.params[props.name] as Partial<ConfirmParams> | undefined,
  (value) => {
    if (value) params.value = value
  },
  { immediate: true },
)
const title = computed(() => params.value?.title ?? props.title ?? '')
const text = computed(() => params.value?.text ?? props.text)
const confirmLabel = computed(() => params.value?.confirmLabel ?? props.confirmLabel ?? config.labels.confirm)
const cancelLabel = computed(() => params.value?.cancelLabel ?? props.cancelLabel ?? config.labels.cancel)
const variant = computed(() => params.value?.variant ?? props.variant)

const running = ref(false)
const busy = computed(() => running.value || props.loading)

let answered = false
watch(
  () => stack.isOpen(props.name),
  (open) => {
    if (open) {
      answered = false
      running.value = false
      // Opened by name without params: forget the previous `useConfirm()` call.
      if (!stack.params[props.name]) params.value = undefined
    }
  },
)

function answer(value: boolean) {
  if (answered) return
  answered = true
  params.value?.resolve?.(value)
  emit('result', value)
}

async function onConfirm() {
  if (busy.value) return
  const action = params.value?.action
  if (action) {
    running.value = true
    try {
      await action()
    } catch {
      // The app reports the failure; the dialog stays for another try.
      running.value = false
      return
    }
    running.value = false
  }
  answer(true)
  // The parent may set `loading` in its result handler: close once it drops.
  await nextTick()
  if (!props.loading) {
    stack.close(props.name)
    return
  }
  const stop = watch(
    () => props.loading,
    (loading) => {
      if (loading) return
      stop()
      stack.close(props.name)
    },
  )
}

function onCancel() {
  if (busy.value) return
  answer(false)
  stack.close(props.name)
}

// Escape, the close button and the overlay all count as "no".
function onClose() {
  answer(false)
}
</script>

<template>
  <UiModal
    :name="name"
    :title="title"
    size="sm"
    class="nb-confirm"
    :persistent="busy"
    :closable="!busy"
    @close="onClose"
  >
    <p
      v-if="text"
      class="nb-confirm__text"
    >
      {{ text }}
    </p>
    <!-- Actions sit in the body so the focus trap lands on Cancel first: the safe choice. -->
    <div class="nb-confirm__actions">
      <UiButton
        variant="secondary"
        :disabled="busy"
        @click="onCancel"
      >
        {{ cancelLabel }}
      </UiButton>
      <UiButton
        :variant="variant"
        :loading="busy"
        @click="onConfirm"
      >
        {{ confirmLabel }}
      </UiButton>
    </div>
  </UiModal>
</template>
