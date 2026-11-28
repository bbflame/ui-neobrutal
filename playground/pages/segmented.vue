<script setup lang="ts">
import { ref } from 'vue'
import { UiSegmented, UiStack, type SegmentedValue, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const sizes: Size[] = ['sm', 'md', 'lg']
const settings = ref({ size: 'md' as Size, block: false, disabled: false })
const rated = ref<SegmentedValue | null>(true)
const lang = ref<SegmentedValue | null>('RU')
const view = ref<SegmentedValue | null>('week')
</script>

<template>
  <div class="pg-page">
    <h1>Segmented</h1>
    <p>Радиогруппа: стрелки выбирают сразу (по кругу), Home/End. Значения — строки, числа или <code>boolean</code>.</p>

    <div class="pg-settings">
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.block" label="block" />
        <PgCheck v-model="settings.disabled" label="disabled" />
      </div>
    </div>

    <UiStack gap="lg" align="start" :style="settings.block ? 'max-width: 420px' : ''">
      <UiSegmented
        v-model="rated"
        label="Рейтинговая"
        :options="[{ value: true, label: 'Да' }, { value: false, label: 'Нет' }]"
        :size="settings.size"
        :block="settings.block"
        :disabled="settings.disabled"
        name="rated"
      />
      <UiSegmented v-model="lang" aria-label="Язык слов" :options="['RU', 'EN']" :size="settings.size" :block="settings.block" :disabled="settings.disabled" />
      <UiSegmented
        v-model="view"
        aria-label="Период"
        :options="[
          { value: 'day', label: 'День', icon: 'clock' },
          { value: 'week', label: 'Неделя' },
          { value: 'season', label: 'Сезон', disabled: true },
          { value: 'all', label: 'Всё время' },
        ]"
        :size="settings.size"
        :block="settings.block"
        :disabled="settings.disabled"
      />
    </UiStack>
    <pre class="pg-output" style="margin-top: 24px">{{ JSON.stringify({ rated, lang, view }) }}</pre>
  </div>
</template>
