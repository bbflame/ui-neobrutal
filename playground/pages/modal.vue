<script setup lang="ts">
import { ref } from 'vue'
import { UiButton, UiInput, UiModal, useModalStack, type ModalType, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const types: ModalType[] = ['center', 'sheet']
const sizes: Size[] = ['sm', 'md', 'lg']

const settings = ref({
  title: 'Голосование',
  type: 'center' as ModalType,
  size: 'md' as Size,
  persistent: false,
  closable: true,
})

const open = ref(false)
const modals = useModalStack()
const winner = ref('пельмень')

const log = ref<string[]>([])
const push = (line: string) => (log.value = [line, ...log.value].slice(0, 6))
</script>

<template>
  <div class="pg-page">
    <h1>Modal</h1>

    <h2>v-model:open</h2>
    <div class="pg-settings">
      <UiInput v-model="settings.title" label="title" size="sm" />
      <PgSelect v-model="settings.type" label="type" :options="types" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.persistent" label="persistent" />
        <PgCheck v-model="settings.closable" label="closable" />
      </div>
    </div>
    <div class="pg-row">
      <UiButton @click="open = true">Открыть</UiButton>
    </div>

    <UiModal
      v-model:open="open"
      :title="settings.title"
      :aria-label="settings.title ? undefined : 'Модалка без заголовка'"
      :type="settings.type"
      :size="settings.size"
      :persistent="settings.persistent"
      :closable="settings.closable"
      @open="push('open')"
      @close="push('close')"
    >
      <p>Выбери лучшее слово раунда.</p>
      <p v-if="settings.persistent">Клик по фону и Escape не закрывают — панель трясётся.</p>
      <UiInput label="Фокус-ловушка: Tab не уходит наружу" />
      <template #footer="{ close }">
        <UiButton variant="secondary" @click="close">Отмена</UiButton>
        <UiButton @click="modals.open('result', { winner })">Голосовать</UiButton>
      </template>
    </UiModal>

    <h2>Именованные, через стек</h2>
    <div class="pg-settings">
      <UiInput v-model="winner" label="params.winner" size="sm" />
    </div>
    <div class="pg-row">
      <UiButton variant="secondary" @click="modals.open('result', { winner })">modals.open('result')</UiButton>
      <UiButton variant="secondary" @click="modals.open('first')">Стек из двух</UiButton>
    </div>

    <UiModal name="result" title="Итоги раунда" size="sm" @open="push('result: open')" @close="push('result: close')">
      <template #default="{ params }">
        Победило слово «{{ (params as { winner?: string } | undefined)?.winner }}»
      </template>
    </UiModal>

    <UiModal name="first" title="Первая">
      <p>Escape закроет только верхнюю.</p>
      <UiButton @click="modals.open('second')">Открыть вторую</UiButton>
    </UiModal>
    <UiModal name="second" title="Вторая" type="sheet">
      <UiButton variant="secondary" @click="modals.closeAll()">Закрыть все</UiButton>
    </UiModal>

    <pre class="pg-output">стек: {{ JSON.stringify(modals.stack.value) }}
события:
{{ log.join('\n') || '—' }}</pre>
  </div>
</template>
