<script setup lang="ts">
import { ref } from 'vue'
import { UiAvatar, UiButton, UiCluster, UiIcon, UiMenu, useNotify, type MenuEntry } from 'ui-neobrutal'
import PgSelect from '../components/PgSelect.vue'

const notify = useNotify()
const settings = ref({ side: 'bottom' as 'top' | 'bottom', align: 'end' as 'start' | 'center' | 'end' })
const last = ref('—')

const profile: MenuEntry[] = [
  { label: 'Профиль', icon: 'user', to: '/avatar' },
  { label: 'Мои столы', icon: 'users' },
  { label: 'Настройки', icon: 'settings' },
  { type: 'separator' },
  { type: 'label', label: 'Админка' },
  { label: 'Модерация', icon: 'eye', disabled: true },
  { type: 'separator' },
  { label: 'Выйти', icon: 'arrow-right', danger: true, onSelect: () => notify.info({ message: 'Вышли' }) },
]
const row: MenuEntry[] = [
  { label: 'Копировать ссылку', icon: 'copy' },
  { label: 'Поделиться', icon: 'share' },
  { label: 'Удалить', icon: 'trash', danger: true },
]
</script>

<template>
  <div class="pg-page">
    <h1>Menu</h1>
    <p>
      Кнопка-триггер получает ARIA и обработчики через <code>v-bind="props"</code>. ↑↓ по кругу, Home/End, буквы, Escape возвращает фокус,
      Tab закрывает. Пункты — кнопки, ссылки (<code>to</code>/<code>href</code>), разделители и подписи групп.
    </p>

    <div class="pg-settings">
      <PgSelect v-model="settings.side" label="side" :options="['bottom', 'top'] as const" />
      <PgSelect v-model="settings.align" label="align" :options="['start', 'center', 'end'] as const" />
    </div>

    <UiCluster gap="lg">
      <UiMenu :items="profile" :side="settings.side" :align="settings.align" @select="last = $event.label">
        <template #trigger="{ props, open }">
          <UiButton v-bind="props" variant="secondary" shape="pill">
            <UiAvatar name="Гоша Платонов" :size="24" />
            Гоша
            <UiIcon :name="open ? 'chevron-up' : 'chevron-down'" :size="16" />
          </UiButton>
        </template>
        <template #header>
          <strong>Гоша Платонов</strong><br>
          <small>Золотая лига · 1240</small>
        </template>
      </UiMenu>

      <UiMenu :items="row" :side="settings.side" :align="settings.align" aria-label="Действия со столом" @select="last = $event.label">
        <template #trigger="{ props }">
          <UiButton v-bind="props" variant="ghost" shape="circle" aria-label="Ещё">
            <UiIcon name="plus" />
          </UiButton>
        </template>
      </UiMenu>
    </UiCluster>
    <pre class="pg-output" style="margin-top: 24px">select: {{ last }}</pre>
  </div>
</template>
