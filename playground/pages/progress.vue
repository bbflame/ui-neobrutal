<script setup lang="ts">
import { ref } from 'vue'
import { UiButton, UiCluster, UiProgress, UiStack, type ProgressProps, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const colors = ['yellow', 'green', 'blue', 'red', 'pink', 'ink'] as const
const sizes: Size[] = ['sm', 'md', 'lg']
const settings = ref({
  color: 'yellow' as NonNullable<ProgressProps['color']>,
  size: 'md' as Size,
  segmented: true,
  indeterminate: false,
  hideValue: false,
})
const value = ref(7)
</script>

<template>
  <div class="pg-page">
    <h1>Progress</h1>
    <p><code>role="progressbar"</code> с <code>aria-valuetext</code>. <code>value: null</code> — неопределённый.</p>

    <div class="pg-settings">
      <PgSelect v-model="settings.color" label="color" :options="colors" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.segmented" label="segmented" />
        <PgCheck v-model="settings.indeterminate" label="indeterminate" />
        <PgCheck v-model="settings.hideValue" label="hideValue" />
      </div>
    </div>

    <UiStack style="max-width: 480px">
      <UiProgress
        label="Партий в зачёт"
        :value="settings.indeterminate ? null : value"
        :max="20"
        :value-text="`${value} из 20`"
        :color="settings.color"
        :size="settings.size"
        :segmented="settings.segmented"
        :hide-value="settings.hideValue"
      />
      <UiCluster>
        <UiButton size="sm" variant="secondary" :disabled="value <= 0" @click="value--">−1</UiButton>
        <UiButton size="sm" variant="secondary" :disabled="value >= 20" @click="value++">+1</UiButton>
      </UiCluster>
      <UiProgress label="До следующей лиги" :value="62" color="green" value-text="62%" />
      <UiProgress :value="null" aria-label="Загрузка" size="sm" color="blue" hide-value />
    </UiStack>
  </div>
</template>
