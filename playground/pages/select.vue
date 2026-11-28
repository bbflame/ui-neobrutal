<script setup lang="ts">
import { ref } from 'vue'
import { UiInput, UiSelect, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const sizes: Size[] = ['sm', 'md', 'lg']
const settings = ref({
  label: 'Длина раунда',
  hint: 'Можно печатать первые буквы',
  error: '',
  placeholder: '',
  size: 'md' as Size,
  clearable: true,
  required: false,
  disabled: false,
})

const rounds = [
  { value: 30, label: '30 секунд' },
  { value: 60, label: 'Минута' },
  { value: 90, label: 'Полторы минуты' },
  { value: 120, label: 'Две минуты', disabled: true },
  { value: 300, label: 'Пять минут' },
]
const model = ref<unknown>(60)
const changes = ref<string[]>([])

const languages = ['Русский', 'English', 'Українська', 'Қазақша', 'Deutsch', 'Español', 'Français', 'Italiano', 'Polski', 'Српски', 'Türkçe', 'Ελληνικά']
const language = ref<unknown>('Русский')
</script>

<template>
  <div class="pg-page">
    <h1>Select</h1>
    <p>Select-only combobox: ↑↓, Home/End, PageUp/PageDown, буквы, Enter/Space/Tab выбирают, Escape закрывает.</p>

    <div class="pg-settings">
      <UiInput v-model="settings.label" label="label" size="sm" />
      <UiInput v-model="settings.hint" label="hint" size="sm" />
      <UiInput v-model="settings.error" label="error" size="sm" />
      <UiInput v-model="settings.placeholder" label="placeholder" size="sm" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.clearable" label="clearable" />
        <PgCheck v-model="settings.required" label="required" />
        <PgCheck v-model="settings.disabled" label="disabled" />
      </div>
    </div>

    <div style="max-width: 360px; margin-bottom: 24px">
      <UiSelect
        v-model="model"
        :options="rounds"
        name="round"
        :label="settings.label"
        :hint="settings.hint"
        :error="settings.error"
        :placeholder="settings.placeholder || undefined"
        :size="settings.size"
        :clearable="settings.clearable"
        :required="settings.required"
        :disabled="settings.disabled"
        @change="(v, o) => (changes = [`${JSON.stringify(v)} ← ${JSON.stringify(o)}`, ...changes].slice(0, 4))"
      />
    </div>
    <pre class="pg-output">modelValue: {{ JSON.stringify(model) }}
change:
{{ changes.join('\n') || '—' }}</pre>

    <h2>Строки и свой шаблон опции</h2>
    <div style="max-width: 360px">
      <UiSelect v-model="language" :options="languages" label="Язык слов">
        <template #option="{ label, selected }">
          {{ label }} <strong v-if="selected">· сейчас</strong>
        </template>
      </UiSelect>
    </div>
  </div>
</template>
