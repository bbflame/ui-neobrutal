import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'
import { useField } from 'vee-validate'
import type { InputValue } from './types'

export { default as UiForm } from './components/UiForm.vue'
export type { FormErrorsInput, UiFormActions } from './types'

type Rules<T> = Parameters<typeof useField<T>>[1]
type FieldOptions<T> = Parameters<typeof useField<T>>[2]

export interface UiFieldBinding<T> {
  'name': string
  'modelValue': T
  'error': string | undefined
  /** Takes `unknown`: controls emit wider values than `T` (UiInput emits `string | number | null`); the rules validate them. */
  'onUpdate:modelValue': (value: unknown) => void
  'onBlur': (event?: Event) => void
}

/**
 * vee-validate field ready to spread on `UiInput` (or any control with the same props):
 *
 * ```vue
 * const nick = useUiField<string>('nick', (v) => (v?.length ?? 0) >= 3 || 'At least 3 characters')
 * <UiInput v-bind="nick.bind.value" label="Nickname" />
 * ```
 *
 * Validates on blur; once the field shows an error, it revalidates on every change.
 */
export function useUiField<T = InputValue>(
  name: MaybeRefOrGetter<string>,
  rules?: Rules<T>,
  options?: FieldOptions<T>,
) {
  const field = useField<T>(name, rules, { validateOnValueUpdate: false, ...options })

  const bind: ComputedRef<UiFieldBinding<T>> = computed(() => ({
    'name': toValue(name),
    'modelValue': field.value.value,
    'error': field.errorMessage.value,
    'onUpdate:modelValue': (value: unknown) => field.handleChange(value, Boolean(field.errorMessage.value)),
    'onBlur': (event?: Event) => field.handleBlur(event, true),
  }))

  return { ...field, bind }
}
