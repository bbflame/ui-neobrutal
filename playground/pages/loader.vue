<script setup lang="ts">
import { ref } from 'vue'
import { UiButton, UiInput, UiLoader, type LoaderProps, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const types = ['spinner', 'shapes'] as const
const sizes: Size[] = ['sm', 'md', 'lg']
const positions = ['inline', 'center', 'overlay'] as const

const settings = ref({
  type: 'spinner' as NonNullable<LoaderProps['type']>,
  size: 'md' as Size,
  position: 'inline' as NonNullable<LoaderProps['position']>,
  label: '',
  text: '',
  decorative: false,
})

const saving = ref(false)
function save() {
  saving.value = true
  setTimeout(() => (saving.value = false), 2000)
}
</script>

<template>
  <div class="pg-page">
    <h1>Loader</h1>

    <div class="pg-settings">
      <PgSelect v-model="settings.type" label="type" :options="types" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <PgSelect v-model="settings.position" label="position" :options="positions" />
      <UiInput v-model="settings.label" label="label (для скринридера)" size="sm" />
      <UiInput v-model="settings.text" label="слот" size="sm" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.decorative" label="decorative" />
      </div>
    </div>

    <div class="loader-stage">
      <UiLoader
        :type="settings.type"
        :size="settings.size"
        :position="settings.position"
        :label="settings.label || undefined"
        :decorative="settings.decorative"
      >
        <template v-if="settings.text" #default>{{ settings.text }}</template>
      </UiLoader>
    </div>

    <h2>В кнопке</h2>
    <div class="pg-row">
      <UiButton :loading="saving" @click="save">Сохранить</UiButton>
      <UiButton :loading="saving" variant="secondary" size="sm" @click="save">Сохранить</UiButton>
      <UiButton :loading="saving" variant="danger" size="lg" @click="save">Удалить</UiButton>
      <UiButton loading shape="circle" aria-label="Обновить">↻</UiButton>
    </div>

    <h2>Размеры</h2>
    <div class="pg-row" style="align-items: center">
      <UiLoader v-for="size in sizes" :key="size" :size="size" />
      <UiLoader v-for="size in sizes" :key="`s-${size}`" type="shapes" :size="size" />
      <UiLoader :size="80">42%</UiLoader>
    </div>
  </div>
</template>

<style scoped>
.loader-stage {
  position: relative;
  min-height: 160px;
  padding: 24px;
  margin-bottom: 24px;
  border: var(--nb-border);
  border-radius: var(--nb-radius);
  background: var(--nb-surface);
}
</style>
