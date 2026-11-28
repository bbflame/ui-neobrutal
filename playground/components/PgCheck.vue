<script setup lang="ts">
import { UiCheckbox } from 'ui-neobrutal'

defineProps<{ label: string; disabled?: boolean }>()
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <UiCheckbox
    :model-value="model"
    :label="label"
    :disabled="disabled"
    size="sm"
    @update:model-value="model = Boolean($event)"
  />
</template>
