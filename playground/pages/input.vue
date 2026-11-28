<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { UiButton, UiInput, type InputType, type InputValue, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const types: InputType[] = ['text', 'email', 'password', 'number', 'search', 'tel', 'url', 'textarea']
const sizes: Size[] = ['sm', 'md', 'lg']

const settings = ref({
  type: 'text' as InputType,
  label: 'Твоё слово',
  hint: 'Одно слово, без пробелов',
  error: '',
  placeholder: '',
  mask: '',
  debounce: null as InputValue,
  maxlength: 24 as InputValue,
  min: null as InputValue,
  max: null as InputValue,
  rows: 3 as InputValue,
  size: 'md' as Size,
  counter: true,
  autogrow: false,
  autofocus: false,
  required: false,
  readonly: false,
  disabled: false,
})

const num = (v: InputValue) => (typeof v === 'number' ? v : undefined)
const isNumber = computed(() => settings.value.type === 'number')
const isTextarea = computed(() => settings.value.type === 'textarea')

const model = ref<InputValue>('пельмень')
const changes = ref<string[]>([])
const input = ref<InstanceType<typeof UiInput> | null>(null)

// Remount on every settings change, like the HuntWeb storybook: autofocus, mask and type apply on mount.
const mountKey = ref(0)
watch(settings, () => mountKey.value++, { deep: true })

function onUpdate(value: InputValue) {
  changes.value = [`${JSON.stringify(value)} (${value === null ? 'null' : typeof value})`, ...changes.value].slice(0, 5)
}

const presets = [
  { label: 'Телефон', apply: () => Object.assign(settings.value, { type: 'tel', mask: '+7 (###) ###-##-##', maxlength: null, counter: false }) },
  { label: 'Число 5–100', apply: () => Object.assign(settings.value, { type: 'number', mask: '', min: 5, max: 100, counter: false }) },
  { label: 'Textarea', apply: () => Object.assign(settings.value, { type: 'textarea', mask: '', autogrow: true, maxlength: 200 }) },
]
</script>

<template>
  <div class="pg-page">
    <h1>Input</h1>

    <div class="pg-row">
      <UiButton v-for="preset in presets" :key="preset.label" variant="secondary" size="sm" @click="preset.apply">
        {{ preset.label }}
      </UiButton>
    </div>

    <div class="pg-settings">
      <PgSelect v-model="settings.type" label="type" :options="types" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <UiInput v-model="settings.label" label="label" size="sm" />
      <UiInput v-model="settings.hint" label="hint" size="sm" />
      <UiInput v-model="settings.error" label="error" size="sm" />
      <UiInput v-model="settings.placeholder" label="placeholder" size="sm" />
      <UiInput v-model="settings.mask" label="mask" hint="# цифра, ?# необязательная" size="sm" />
      <UiInput v-model="settings.debounce" type="number" label="debounce, мс" size="sm" />
      <UiInput v-model="settings.maxlength" type="number" label="maxlength" size="sm" />
      <UiInput v-model="settings.min" type="number" label="min" size="sm" :disabled="!isNumber" />
      <UiInput v-model="settings.max" type="number" label="max" size="sm" :disabled="!isNumber" />
      <UiInput v-model="settings.rows" type="number" label="rows" size="sm" :disabled="!isTextarea" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.counter" label="counter" />
        <PgCheck v-model="settings.autogrow" label="autogrow" :disabled="!isTextarea" />
        <PgCheck v-model="settings.autofocus" label="autofocus" />
        <PgCheck v-model="settings.required" label="required" />
        <PgCheck v-model="settings.readonly" label="readonly" />
        <PgCheck v-model="settings.disabled" label="disabled" />
      </div>
    </div>

    <div class="pg-row">
      <UiButton size="sm" @click="model = 'новое значение'">Задать значение</UiButton>
      <UiButton size="sm" variant="secondary" @click="model = null">Очистить</UiButton>
      <UiButton size="sm" variant="secondary" @click="input?.insert('🙂')">insert() у каретки</UiButton>
      <UiButton size="sm" variant="ghost" @click="input?.focus()">focus()</UiButton>
    </div>

    <div style="max-width: 420px; margin-bottom: 24px">
      <UiInput
        :key="mountKey"
        ref="input"
        v-model="model"
        name="word"
        :type="settings.type"
        :size="settings.size"
        :label="settings.label"
        :hint="settings.hint"
        :error="settings.error"
        :placeholder="settings.placeholder"
        :mask="settings.mask || undefined"
        :debounce="num(settings.debounce)"
        :maxlength="num(settings.maxlength)"
        :min="num(settings.min)"
        :max="num(settings.max)"
        :rows="num(settings.rows)"
        :counter="settings.counter"
        :autogrow="settings.autogrow"
        :autofocus="settings.autofocus"
        :required="settings.required"
        :readonly="settings.readonly"
        :disabled="settings.disabled"
        @update:model-value="onUpdate"
      />
    </div>

    <pre class="pg-output">modelValue: {{ JSON.stringify(model) }}
последние update:modelValue:
{{ changes.join('\n') || '—' }}</pre>
  </div>
</template>
