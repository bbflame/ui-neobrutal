<script setup lang="ts">
import { ref } from 'vue'
import { useForm } from 'vee-validate'
import { UiButton, UiCheckbox, UiFormErrors, UiInput, UiSelect, UiSwitch, useNotify } from 'ui-neobrutal'
import { UiForm, useUiField } from 'ui-neobrutal/vee-validate'
import type { GenericObject } from 'vee-validate'
import type { UiFormActions } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'

// The page owns the form so useUiField can sit right here; UiForm picks up the same context.
useForm()
const nick = useUiField<string>('nick', (v) => (v?.length ?? 0) >= 3 || 'Минимум 3 символа')
const word = useUiField<string>('word', (v) => (!!v && !/\s/.test(v)) || 'Одно слово, без пробелов')
const round = useUiField<unknown>('round', (v) => v != null || 'Выбери длину раунда')
const rules = useUiField<boolean>('rules', (v) => v === true || 'Нужно согласиться с правилами')
const sound = useUiField<boolean>('sound', undefined, { initialValue: true })

const server = ref({ fieldError: true, generalError: true, slow: true })
const notify = useNotify()

async function onSubmit(values: GenericObject, { setErrors, reset }: UiFormActions) {
  await new Promise((r) => setTimeout(r, server.value.slow ? 1200 : 0))
  const errors: Record<string, string> = {}
  if (server.value.fieldError) errors.nick = 'Этот ник уже занят'
  if (server.value.generalError) errors[''] = 'Слишком много попыток, подожди минуту'
  if (Object.keys(errors).length) {
    setErrors(errors, 'Сервер не принял форму')
    return
  }
  notify.success({ message: 'Отправлено', body: JSON.stringify(values) })
  reset()
}
</script>

<template>
  <div class="pg-page">
    <h1>Form</h1>
    <p>
      <code>UiForm</code> из <code>ui-neobrutal/vee-validate</code>. Клиентская ошибка — фокус на первое невалидное поле.
      Ошибки сервера: известные ключи — в поля, остальное — в <code>UiFormErrors</code>.
    </p>

    <div class="pg-settings">
      <div class="pg-settings__flags">
        <PgCheck v-model="server.fieldError" label="сервер: ошибка поля nick" />
        <PgCheck v-model="server.generalError" label="сервер: общая ошибка" />
        <PgCheck v-model="server.slow" label="медленный сервер" />
      </div>
    </div>

    <UiForm v-slot="form" guard-leave class="demo-form" @submit="onSubmit">
      <UiFormErrors :errors="form.errors" :title="form.title" />
      <UiInput v-bind="nick.bind.value" label="Ник" required />
      <UiInput v-bind="word.bind.value" label="Первое слово" hint="Его увидят все" required />
      <UiSelect
        v-bind="round.bind.value"
        label="Раунд"
        :options="[{ value: 30, label: '30 секунд' }, { value: 60, label: 'Минута' }]"
        required
      />
      <UiSwitch v-bind="sound.bind.value" label="Звук" />
      <UiCheckbox v-bind="rules.bind.value" label="Согласен с правилами" required />
      <div class="pg-row">
        <UiButton type="submit" :loading="form.submitting">Создать комнату</UiButton>
      </div>
      <pre class="pg-output">dirty: {{ form.dirty }}, submitting: {{ form.submitting }}</pre>
    </UiForm>
  </div>
</template>

<style scoped>
.demo-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
  max-width: 420px;
}
</style>
