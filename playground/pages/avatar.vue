<script setup lang="ts">
import { ref } from 'vue'
import { UiAvatar, UiInput, type Size } from 'ui-neobrutal'
import PgSelect from '../components/PgSelect.vue'

const sizes: Size[] = ['sm', 'md', 'lg']
const shapes = ['circle', 'square'] as const
const settings = ref({
  name: 'Анна Петрова',
  src: '',
  size: 'lg' as Size,
  shape: 'circle' as (typeof shapes)[number],
})

const players = ['Пельмень', 'Борщ', 'Кот Учёный', 'Вареник', 'Сырник', 'Оливье', 'Квас', 'Блин']
</script>

<template>
  <div class="pg-page">
    <h1>Avatar</h1>

    <div class="pg-settings">
      <UiInput v-model="settings.name" label="name" size="sm" />
      <UiInput v-model="settings.src" label="src" hint="битая ссылка → инициалы" size="sm" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <PgSelect v-model="settings.shape" label="shape" :options="shapes" />
    </div>

    <div class="pg-stage">
      <UiAvatar :name="settings.name" :src="settings.src || undefined" :size="settings.size" :shape="settings.shape" />
      <UiAvatar :name="settings.name" :size="settings.size" :shape="settings.shape" to="/avatar">
        <span class="badge">3</span>
      </UiAvatar>
    </div>

    <h2>Игроки: цвет зависит от имени</h2>
    <div class="pg-row">
      <UiAvatar v-for="p in players" :key="p" :name="p" />
    </div>
  </div>
</template>

<style scoped>
.badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 22px;
  height: 22px;
  border: 2px solid var(--nb-ink);
  border-radius: 11px;
  background: var(--nb-red);
  color: #fff;
  font: 800 12px/18px var(--nb-font-display);
  text-align: center;
}
</style>
