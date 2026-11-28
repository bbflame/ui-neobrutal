<script setup lang="ts">
import { ref } from 'vue'
import { UiButton, UiInput, useNotify, type NotificationType } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const types: NotificationType[] = ['success', 'error', 'warning', 'info']
const notify = useNotify()

const settings = ref({
  type: 'success' as NotificationType,
  message: 'Слово принято',
  body: 'Ждём, пока походят остальные',
  duration: null as number | string | null,
  clickable: false,
})

function show() {
  const { type, message, body, duration, clickable } = settings.value
  notify.show({
    type,
    message,
    body: body || undefined,
    duration: duration === null || duration === '' ? undefined : Number(duration),
    onClick: clickable ? () => alert('onClick') : undefined,
  })
}
</script>

<template>
  <div class="pg-page">
    <h1>Notification</h1>
    <p>
      <code>&lt;UiNotifications /&gt;</code> один раз в корне, дальше <code>useNotify()</code>. Ошибки висят, пока не
      закроешь; остальные уходят через 5 с. Наведение или фокус ставят таймер на паузу. Максимум 4 одновременно.
    </p>

    <div class="pg-settings">
      <PgSelect v-model="settings.type" label="type" :options="types" />
      <UiInput v-model="settings.message" label="message" size="sm" />
      <UiInput v-model="settings.body" label="body" size="sm" />
      <UiInput v-model="settings.duration" label="duration, мс" hint="пусто — по умолчанию, 0 — висит" type="number" size="sm" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.clickable" label="onClick" />
      </div>
    </div>

    <div class="pg-row">
      <UiButton @click="show">Показать</UiButton>
      <UiButton variant="secondary" @click="notify.success('Готово')">success</UiButton>
      <UiButton variant="danger" @click="notify.error({ message: 'Сеть пропала', body: 'Проверь подключение' })">error</UiButton>
      <UiButton variant="secondary" @click="notify.warning('Осталось 10 секунд')">warning</UiButton>
      <UiButton variant="secondary" @click="notify.info('Новый раунд через минуту')">info</UiButton>
      <UiButton variant="ghost" @click="notify.clear()">Убрать все</UiButton>
    </div>
  </div>
</template>
