<script setup lang="ts">
import { ref } from 'vue'
import { UiInput, UiSwitch, useNotify, type ChoiceValue, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const sizes: Size[] = ['sm', 'md', 'lg']
const settings = ref({
  label: 'Звук',
  hint: '',
  error: '',
  size: 'md' as Size,
  loading: false,
  disabled: false,
})
const sound = ref<ChoiceValue | ChoiceValue[]>(true)

// Saved on the server: the switch waits with a loader, then flips (or not).
const notify = useNotify()
const hints = ref<ChoiceValue | ChoiceValue[]>(false)
const saving = ref(false)
const fail = ref(false)
function saveHints(value: ChoiceValue | ChoiceValue[]) {
  saving.value = true
  setTimeout(() => {
    saving.value = false
    if (fail.value) {
      notify.error({ message: 'Не сохранилось', body: 'Сервер ответил 500, попробуй ещё раз' })
      return
    }
    hints.value = value
    notify.success('Сохранено')
  }, 1200)
}
</script>

<template>
  <div class="pg-page">
    <h1>Switch</h1>

    <div class="pg-settings">
      <UiInput v-model="settings.label" label="label" size="sm" />
      <UiInput v-model="settings.hint" label="hint" size="sm" />
      <UiInput v-model="settings.error" label="error" size="sm" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.loading" label="loading" />
        <PgCheck v-model="settings.disabled" label="disabled" />
      </div>
    </div>

    <div class="pg-stage">
      <UiSwitch
        v-model="sound"
        :label="settings.label"
        :hint="settings.hint"
        :error="settings.error"
        :size="settings.size"
        :loading="settings.loading"
        :disabled="settings.disabled"
      />
    </div>
    <pre class="pg-output">{{ JSON.stringify(sound) }}</pre>

    <h2>Сохранение на сервере</h2>
    <div class="pg-row" style="align-items: center">
      <UiSwitch :model-value="hints" :loading="saving" label="Подсказки в игре" @update:model-value="saveHints" />
      <PgCheck v-model="fail" label="сервер падает" />
    </div>
  </div>
</template>
