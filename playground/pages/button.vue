<script setup lang="ts">
import { computed, ref } from 'vue'
import { UiButton, UiInput, type ButtonShape, type ButtonVariant, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const variants: ButtonVariant[] = ['primary', 'secondary', 'danger', 'ghost']
const sizes: Size[] = ['sm', 'md', 'lg']
const shapes: ButtonShape[] = ['rect', 'pill', 'circle']
const kinds = ['button', 'href', 'to'] as const

const settings = ref({
  text: 'Отправить',
  kind: 'button' as (typeof kinds)[number],
  href: 'https://example.com',
  to: '/input',
  variant: 'primary' as ButtonVariant,
  size: 'md' as Size,
  shape: 'rect' as ButtonShape,
  block: false,
  loading: false,
  disabled: false,
})

const link = computed(() => {
  const { kind, href, to } = settings.value
  if (kind === 'href') return { href, target: '_blank' }
  if (kind === 'to') return { to }
  return {}
})

const clicks = ref(0)
</script>

<template>
  <div class="pg-page">
    <h1>Button</h1>

    <div class="pg-settings">
      <UiInput v-model="settings.text" label="Текст" size="sm" />
      <PgSelect v-model="settings.kind" label="Рендерит" :options="kinds" />
      <UiInput v-if="settings.kind === 'href'" v-model="settings.href" label="href" size="sm" />
      <UiInput v-if="settings.kind === 'to'" v-model="settings.to" label="to" size="sm" />
      <PgSelect v-model="settings.variant" label="variant" :options="variants" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <PgSelect v-model="settings.shape" label="shape" :options="shapes" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.block" label="block" />
        <PgCheck v-model="settings.loading" label="loading" />
        <PgCheck v-model="settings.disabled" label="disabled" />
      </div>
    </div>

    <div class="pg-stage">
      <UiButton
        v-bind="link"
        :variant="settings.variant"
        :size="settings.size"
        :shape="settings.shape"
        :block="settings.block"
        :loading="settings.loading"
        :disabled="settings.disabled"
        :aria-label="settings.shape === 'circle' ? settings.text : undefined"
        @click="clicks++"
      >
        {{ settings.shape === 'circle' ? settings.text.slice(0, 1) : settings.text }}
      </UiButton>
    </div>
    <pre class="pg-output">click: {{ clicks }}</pre>

    <h2>Все варианты</h2>
    <div class="pg-grid">
      <span />
      <span v-for="size in sizes" :key="size" class="pg-grid__head">{{ size }}</span>
      <template v-for="variant in variants" :key="variant">
        <span class="pg-grid__head">{{ variant }}</span>
        <UiButton v-for="size in sizes" :key="size" :variant="variant" :size="size">Голосовать</UiButton>
      </template>
    </div>

    <h2>Формы и состояния</h2>
    <div class="pg-row">
      <UiButton shape="pill">Pill</UiButton>
      <UiButton shape="circle" aria-label="Добавить">+</UiButton>
      <UiButton loading>Loading</UiButton>
      <UiButton disabled>Disabled</UiButton>
      <UiButton href="https://example.com" target="_blank" variant="secondary">Ссылка &lt;a&gt;</UiButton>
      <UiButton to="/modal" variant="ghost">RouterLink → Modal</UiButton>
    </div>
  </div>
</template>
