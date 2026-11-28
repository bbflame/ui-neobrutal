import { computed } from 'vue'
import type { ChoiceValue } from '../types'
import { same } from '../utils/equal'

interface ChoiceProps {
  modelValue?: ChoiceValue | ChoiceValue[]
  value?: ChoiceValue
  trueValue?: ChoiceValue
  falseValue?: ChoiceValue
}

/**
 * Model of a single checkbox-like control: boolean, `trueValue`/`falseValue`,
 * or membership of `value` in an array model (a group of checkboxes sharing one `v-model`).
 */
export function useChoice(props: ChoiceProps, emit: (value: ChoiceValue | ChoiceValue[]) => void) {
  const isGroup = computed(() => Array.isArray(props.modelValue))

  const checked = computed(() => {
    const model = props.modelValue
    if (Array.isArray(model)) return model.some((item) => same(item, props.value))
    if (props.trueValue !== undefined) return same(model, props.trueValue)
    return Boolean(model)
  })

  function set(next: boolean) {
    const model = props.modelValue
    if (Array.isArray(model)) {
      const rest = model.filter((item) => !same(item, props.value))
      emit(next ? [...rest, props.value ?? null] : rest)
      return
    }
    if (next) emit(props.trueValue !== undefined ? props.trueValue : true)
    else emit(props.falseValue !== undefined ? props.falseValue : false)
  }

  return { checked, isGroup, set }
}
