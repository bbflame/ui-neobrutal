<script setup lang="ts">
import { ref } from 'vue'
import { UiInput, UiTagInput, type Size, type TagRejectReason } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const sizes: Size[] = ['sm', 'md', 'lg']
const settings = ref({
  label: 'Свои темы',
  hint: 'Enter или запятая добавляют тему; Backspace дважды удаляет последнюю',
  max: 8 as string | number,
  size: 'md' as Size,
  suggestions: true,
  disabled: false,
})

const topics = ref(['Кино', 'Пельмени'])
const SUGGESTIONS = ['Кино', 'Книги', 'Комиксы', 'Космос', 'Кулинария', 'Музыка', 'Наука', 'Спорт', 'Игры', 'История']
const error = ref('')
const REASONS: Record<TagRejectReason, string> = {
  duplicate: 'Такая тема уже есть',
  max: 'Больше тем нельзя',
  invalid: '',
}
function onReject(tag: string, reason: TagRejectReason, message?: string) {
  error.value = `«${tag}»: ${message ?? REASONS[reason]}`
}
const validate = (tag: string) => (tag.length < 3 ? 'слишком короткая' : true)
</script>

<template>
  <div class="pg-page">
    <h1>Tag Input</h1>
    <p>←→ ходят по чипам, Delete/Backspace удаляют фокусный. Вставка «a, b; c» добавляет три. Ушёл из поля — набранное добавляется.</p>

    <div class="pg-settings">
      <UiInput v-model="settings.label" label="label" size="sm" />
      <UiInput v-model="settings.max" label="max" type="number" size="sm" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.suggestions" label="suggestions" />
        <PgCheck v-model="settings.disabled" label="disabled" />
      </div>
    </div>

    <div style="max-width: 480px; margin-bottom: 24px">
      <UiTagInput
        v-model="topics"
        :label="settings.label"
        :hint="settings.hint"
        :error="error"
        :max="Number(settings.max) || undefined"
        :maxlength="24"
        :size="settings.size"
        :suggestions="settings.suggestions ? SUGGESTIONS : undefined"
        :disabled="settings.disabled"
        :validate="validate"
        placeholder="Например, космос"
        name="topics"
        @reject="onReject"
        @add="error = ''"
        @remove="error = ''"
      />
    </div>
    <pre class="pg-output">{{ JSON.stringify(topics) }}</pre>
  </div>
</template>
