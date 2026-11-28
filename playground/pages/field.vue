<script setup lang="ts">
import { ref } from 'vue'
import { UiField, UiInput, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const sizes: Size[] = ['sm', 'md', 'lg']

const settings = ref({
  label: 'Раунд',
  hint: 'Сколько секунд на ход',
  error: '',
  size: 'md' as Size,
  required: false,
  disabled: false,
})

const value = ref('60')
</script>

<template>
  <div class="pg-page">
    <h1>Field</h1>
    <p>Обёртка вокруг любого контрола: отдаёт ему <code>id</code>, <code>aria-describedby</code>, <code>aria-invalid</code>.</p>

    <div class="pg-settings">
      <UiInput v-model="settings.label" label="label" size="sm" />
      <UiInput v-model="settings.hint" label="hint" size="sm" />
      <UiInput v-model="settings.error" label="error" size="sm" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.required" label="required" />
        <PgCheck v-model="settings.disabled" label="disabled" />
      </div>
    </div>

    <div style="max-width: 360px">
      <UiField
        v-slot="{ id, describedBy, invalid, disabled, required }"
        :label="settings.label"
        :hint="settings.hint"
        :error="settings.error"
        :size="settings.size"
        :required="settings.required"
        :disabled="settings.disabled"
      >
        <select
          :id="id"
          v-model="value"
          class="pg-select"
          :aria-describedby="describedBy"
          :aria-invalid="invalid || undefined"
          :disabled="disabled"
          :required="required"
        >
          <option value="30">30</option>
          <option value="60">60</option>
          <option value="90">90</option>
        </select>
      </UiField>
    </div>
    <pre class="pg-output">{{ value }}</pre>
  </div>
</template>
