<script setup lang="ts">
import { ref } from 'vue'
import { UiCombobox, UiInput, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const sizes: Size[] = ['sm', 'md', 'lg']
const settings = ref({
  label: 'Язык',
  hint: 'Начни печатать',
  error: '',
  size: 'md' as Size,
  clearable: true,
  allowCustom: false,
  disabled: false,
})

const languages = [
  { value: 'ru', label: 'Русский' },
  { value: 'en', label: 'English' },
  { value: 'uk', label: 'Українська' },
  { value: 'kk', label: 'Қазақша' },
  { value: 'de', label: 'Deutsch' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'it', label: 'Italiano' },
  { value: 'pl', label: 'Polski', disabled: true },
  { value: 'tr', label: 'Türkçe' },
]
const model = ref<unknown>('ru')

// «Сервер»: категории ищутся с задержкой
const ALL = ['Кино', 'Книги', 'Комиксы', 'Космос', 'Кулинария', 'Музыка', 'Наука', 'Спорт', 'Игры', 'История', 'География', 'Животные']
const category = ref<unknown>(null)
const found = ref<string[]>(ALL)
const loading = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
function search(q: string) {
  clearTimeout(timer)
  loading.value = true
  timer = setTimeout(() => {
    found.value = ALL.filter((c) => c.toLowerCase().includes(q.trim().toLowerCase()))
    loading.value = false
  }, 400)
}
</script>

<template>
  <div class="pg-page">
    <h1>Combobox</h1>
    <p>Поле с фильтрацией: ↑↓, Enter выбирает, Escape отменяет ввод. Ушёл из поля с точным названием — выбрано; с чужим текстом — откат (или своё значение при <code>allowCustom</code>).</p>

    <div class="pg-settings">
      <UiInput v-model="settings.label" label="label" size="sm" />
      <UiInput v-model="settings.hint" label="hint" size="sm" />
      <UiInput v-model="settings.error" label="error" size="sm" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.clearable" label="clearable" />
        <PgCheck v-model="settings.allowCustom" label="allowCustom" />
        <PgCheck v-model="settings.disabled" label="disabled" />
      </div>
    </div>

    <div style="max-width: 360px; margin-bottom: 24px">
      <UiCombobox
        v-model="model"
        :options="languages"
        :label="settings.label"
        :hint="settings.hint"
        :error="settings.error"
        :size="settings.size"
        :clearable="settings.clearable"
        :allow-custom="settings.allowCustom"
        :disabled="settings.disabled"
        placeholder="Например, English"
        name="lang"
      />
    </div>
    <pre class="pg-output">modelValue: {{ JSON.stringify(model) }}</pre>

    <h2>Поиск на «сервере»: filter=false + @search + loading</h2>
    <div style="max-width: 360px">
      <UiCombobox
        v-model="category"
        :options="found"
        :filter="false"
        :loading="loading"
        label="Категория тем"
        clearable
        no-results-text="Такой категории нет"
        @search="search"
      />
    </div>
  </div>
</template>
