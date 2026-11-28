<script setup lang="ts">
import { ref } from 'vue'
import { UiButton, UiConfirm, UiInput, useConfirm, useModalStack, useNotify } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'

const confirm = useConfirm()
const notify = useNotify()
const modals = useModalStack()

const settings = ref({ title: 'Удалить слово «пельмень»?', text: 'Голоса за него тоже пропадут.', fail: false })
const log = ref<string[]>([])
const push = (line: string) => (log.value = [line, ...log.value].slice(0, 5))

async function simple() {
  const ok = await confirm({ title: settings.value.title, text: settings.value.text })
  push(`confirm() → ${ok}`)
}

async function withAction() {
  const ok = await confirm({
    title: settings.value.title,
    text: 'Кнопка покажет загрузку, пока «сервер» думает.',
    confirmLabel: 'Удалить',
    action: () =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => {
          if (settings.value.fail) {
            notify.error('Сервер не ответил')
            reject(new Error('500'))
          } else resolve()
        }, 1500),
      ),
  })
  push(`confirm({ action }) → ${ok}`)
  if (ok) notify.success('Удалено')
}

// Component style, as in HuntWeb: a named UiConfirm with `loading` and `@result`.
const leaving = ref(false)
function onLeave(ok: boolean) {
  push(`@result → ${ok}`)
  if (!ok) return
  leaving.value = true
  setTimeout(() => (leaving.value = false), 1200)
}
</script>

<template>
  <div class="pg-page">
    <h1>Confirm</h1>

    <div class="pg-settings">
      <UiInput v-model="settings.title" label="title" size="sm" style="width: 320px" />
      <UiInput v-model="settings.text" label="text" size="sm" style="width: 320px" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.fail" label="action падает (диалог остаётся)" />
      </div>
    </div>

    <div class="pg-row">
      <UiButton @click="simple">await confirm()</UiButton>
      <UiButton variant="danger" @click="withAction">confirm({ action })</UiButton>
      <UiButton variant="secondary" @click="modals.open('leave')">Компонент + loading</UiButton>
    </div>

    <UiConfirm
      name="leave"
      title="Выйти из комнаты?"
      text="Игра продолжится без тебя."
      confirm-label="Выйти"
      variant="primary"
      :loading="leaving"
      @result="onLeave"
    />

    <pre class="pg-output">{{ log.join('\n') || '—' }}</pre>
  </div>
</template>
