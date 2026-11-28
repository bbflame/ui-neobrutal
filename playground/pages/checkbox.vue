<script setup lang="ts">
import { computed, ref } from 'vue'
import { UiCheckbox, UiInput, type ChoiceValue, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const sizes: Size[] = ['sm', 'md', 'lg']
const settings = ref({
  label: 'Играть анонимно',
  hint: 'Другие игроки не увидят ник',
  error: '',
  size: 'md' as Size,
  required: false,
  disabled: false,
})
const single = ref<ChoiceValue | ChoiceValue[]>(false)
const mode = ref<ChoiceValue | ChoiceValue[]>('public')

const all = ['Существительные', 'Глаголы', 'Прилагательные', 'Наречия']
const picked = ref<ChoiceValue[]>(['Глаголы'])
const allState = computed(() => (picked.value.length === all.length ? true : picked.value.length ? null : false))
function toggleAll(value: unknown) {
  picked.value = value ? [...all] : []
}
</script>

<template>
  <div class="pg-page">
    <h1>Checkbox</h1>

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

    <div class="pg-stage">
      <UiCheckbox
        v-model="single"
        :label="settings.label"
        :hint="settings.hint"
        :error="settings.error"
        :size="settings.size"
        :required="settings.required"
        :disabled="settings.disabled"
      />
    </div>
    <pre class="pg-output">{{ JSON.stringify(single) }}</pre>

    <h2>trueValue / falseValue</h2>
    <UiCheckbox v-model="mode" true-value="private" false-value="public" label="Закрытая комната" />
    <pre class="pg-output" style="margin-top: 12px">{{ JSON.stringify(mode) }}</pre>

    <h2>Группа и «выбрать всё» (indeterminate)</h2>
    <div class="group">
      <UiCheckbox
        :model-value="allState === true"
        :indeterminate="allState === null"
        label="Все части речи"
        @update:model-value="toggleAll"
      />
      <UiCheckbox v-for="item in all" :key="item" v-model="picked" :value="item" :label="item" class="group__item" />
    </div>
    <pre class="pg-output">{{ JSON.stringify(picked) }}</pre>
  </div>
</template>

<style scoped>
.group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.group__item {
  margin-left: 32px;
}
</style>
