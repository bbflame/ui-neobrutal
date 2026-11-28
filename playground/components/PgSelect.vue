<script setup lang="ts" generic="T extends string">
import { UiSelect } from 'ui-neobrutal'

defineProps<{ label: string; options: readonly T[]; disabled?: boolean }>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <UiSelect
    :model-value="model"
    :label="label"
    :options="options"
    :disabled="disabled"
    size="sm"
    @update:model-value="model = $event as T"
  />
</template>
