<script setup lang="ts">
import { ref } from 'vue'
import { UiAlert, UiButton, UiStack, type NotificationType } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const types: NotificationType[] = ['info', 'success', 'warning', 'error']
const settings = ref({ type: 'warning' as NotificationType, banner: false, closable: true, loading: false })
const visible = ref(true)
</script>

<template>
  <div class="pg-page">
    <h1>Alert</h1>
    <p>Встроенное сообщение на странице. Ошибки и предупреждения — <code>role="alert"</code>, остальное — <code>status</code>. <code>banner</code> — полоса во всю ширину.</p>

    <div class="pg-settings">
      <PgSelect v-model="settings.type" label="type" :options="types" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.banner" label="banner" />
        <PgCheck v-model="settings.closable" label="closable" />
        <PgCheck v-model="settings.loading" label="loading" />
      </div>
    </div>

    <UiAlert
      v-if="visible"
      :type="settings.type"
      :banner="settings.banner"
      :closable="settings.closable"
      :loading="settings.loading"
      title="Подтверди email"
      @close="visible = false"
    >
      Иначе итог недели не засчитается.
      <template #actions>
        <UiButton size="sm" variant="secondary">Отправить письмо</UiButton>
      </template>
    </UiAlert>
    <UiButton v-else size="sm" variant="secondary" @click="visible = true">Показать снова</UiButton>

    <h2>Варианты</h2>
    <UiStack>
      <UiAlert type="error" banner loading>Нет соединения, переподключаемся…</UiAlert>
      <UiAlert type="info" banner closable>Сезон закончится в воскресенье в 23:59</UiAlert>
      <UiAlert type="success" title="Итог недели засчитан">+12 мастерства, место 14 из 48.</UiAlert>
      <UiAlert type="error" title="Не удалось сохранить настройки стола" />
    </UiStack>
  </div>
</template>
