<script setup lang="ts">
import { ref } from 'vue'
import { UiTabs, type Size, type TabsProps } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const variants = ['segmented', 'line'] as const
const sizes: Size[] = ['sm', 'md', 'lg']
const settings = ref({
  variant: 'segmented' as NonNullable<TabsProps['variant']>,
  size: 'md' as Size,
  block: false,
  disabled: false,
})

const options = [
  { value: 'play', label: 'Игра' },
  { value: 'vote', label: 'Голосование' },
  { value: 'skip', label: 'Пропуск', disabled: true },
  { value: 'result', label: 'Итоги' },
]
const tab = ref<string | number>('play')
const period = ref<string | number>('Неделя')
</script>

<template>
  <div class="pg-page">
    <h1>Tabs</h1>
    <p>←→ переключают сразу (с переходом по кругу), Home/End, выключенные пропускаются. Tab уходит в панель.</p>

    <div class="pg-settings">
      <PgSelect v-model="settings.variant" label="variant" :options="variants" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.block" label="block" />
        <PgCheck v-model="settings.disabled" label="disabled" />
      </div>
    </div>

    <UiTabs
      v-model="tab"
      :options="options"
      :variant="settings.variant"
      :size="settings.size"
      :block="settings.block"
      :disabled="settings.disabled"
      aria-label="Этапы раунда"
    >
      <template #default="{ option }">
        <p>Панель «{{ option?.label }}».</p>
      </template>
    </UiTabs>
    <pre class="pg-output">{{ JSON.stringify(tab) }}</pre>

    <h2>Строки, без панели</h2>
    <UiTabs v-model="period" :options="['День', 'Неделя', 'Всё время']" variant="line" aria-label="Период рейтинга" />
  </div>
</template>
