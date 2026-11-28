<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { FormContextKey, useForm, type GenericObject } from 'vee-validate'
import type { FormErrorsInput, UiFormActions } from '../types'

defineOptions({ name: 'UiForm' })

const props = defineProps<{
  /**
   * Called with valid values. Bound with `@submit`. Return a promise to keep `submitting` true until it settles.
   * (A prop rather than an emit, so the form can wait for it.)
   */
  onSubmit?: (values: GenericObject, actions: UiFormActions) => unknown
  /** Called when client-side validation fails. Bound with `@invalid`. */
  onInvalid?: () => void
  /** Asks before closing the tab while the form has unsaved changes. */
  guardLeave?: boolean
  /** Used only when the form creates its own vee-validate context. */
  validationSchema?: Record<string, unknown>
  initialValues?: GenericObject
}>()

defineSlots<{
  default?: (props: { errors: string[]; title: string; submitting: boolean; dirty: boolean }) => unknown
}>()

// A parent that called useForm() (to use useUiField next to it) already provides a context: share it.
const form =
  inject(FormContextKey, undefined)
  ?? useForm({ validationSchema: props.validationSchema, initialValues: props.initialValues })

const el = ref<HTMLFormElement | null>(null)
const errors = shallowRef<string[]>([])
const title = ref('')

const submitting = computed(() => form.isSubmitting.value)
const dirty = computed(() => form.meta.value.dirty)

/** First invalid control gets focus (it carries the message), else the errors box comes into view. */
function revealError() {
  requestAnimationFrame(() => {
    const field = el.value?.querySelector<HTMLElement>('[aria-invalid="true"]')
    if (field) {
      field.focus({ preventScroll: true })
      field.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
      return
    }
    el.value?.querySelector('.nb-form-errors')?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  })
}

/** A field registered with vee-validate (`useField`), even if its value was never set. */
function isField(key: string): boolean {
  if (!key) return false
  // Present at runtime on both the injected and the useForm() context; the public type omits it.
  const ctx = form as unknown as { getPathState?: (path: string) => unknown }
  return ctx.getPathState ? ctx.getPathState(key) !== undefined : key in form.values
}

function setErrors(input: FormErrorsInput, heading = '') {
  title.value = heading
  if (Array.isArray(input)) {
    errors.value = input
  } else {
    const general: string[] = []
    for (const [key, value] of Object.entries(input)) {
      if (value === undefined) continue
      const list = Array.isArray(value) ? value : [value]
      if (isField(key)) form.setFieldError(key, list)
      else general.push(...list.map((msg) => (key ? `${key}: ${msg}` : msg)))
    }
    errors.value = general
  }
  revealError()
}

function reset() {
  errors.value = []
  title.value = ''
  el.value?.reset()
  form.resetForm()
}

const submit = form.handleSubmit(
  async (values) => {
    errors.value = []
    title.value = ''
    await props.onSubmit?.(values, { setErrors, reset })
  },
  () => {
    props.onInvalid?.()
    revealError()
  },
)

function onBeforeUnload(event: BeforeUnloadEvent) {
  if (!dirty.value || submitting.value) return
  event.preventDefault()
  // Older browsers need a return value to show the prompt.
  event.returnValue = ''
}

onMounted(() => {
  if (props.guardLeave) window.addEventListener('beforeunload', onBeforeUnload)
})
onBeforeUnmount(() => window.removeEventListener('beforeunload', onBeforeUnload))

defineExpose({ submit, reset, setErrors, validate: form.validate, form })
</script>

<template>
  <form
    ref="el"
    class="nb-form"
    novalidate
    :aria-busy="submitting || undefined"
    @submit.prevent="submit"
  >
    <slot
      :errors="errors"
      :title="title"
      :submitting="submitting"
      :dirty="dirty"
    />
  </form>
</template>
