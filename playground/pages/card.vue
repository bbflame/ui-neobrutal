<script setup lang="ts">
import { ref } from 'vue'
import { UiBadge, UiButton, UiCard, UiCluster, UiProgress, UiStat, type CardProps, type Space } from 'ui-neobrutal'
import PgSelect from '../components/PgSelect.vue'

const settings = ref({
  color: 'neutral' as NonNullable<CardProps['color']>,
  shadow: 'md' as NonNullable<CardProps['shadow']>,
  padding: 'lg' as Exclude<Space, number>,
})
const colors = ['neutral', 'paper', 'yellow', 'green', 'pink', 'blue', 'red'] as const
</script>

<template>
  <div class="pg-page">
    <h1>Card</h1>
    <p>Панель с заголовком, действиями и футером. Отступы — шаги <code>--nb-space-*</code>.</p>

    <div class="pg-settings">
      <PgSelect v-model="settings.color" label="color" :options="colors" />
      <PgSelect v-model="settings.shadow" label="shadow" :options="['none', 'sm', 'md', 'lg'] as const" />
      <PgSelect v-model="settings.padding" label="padding" :options="['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const" />
    </div>

    <UiCard
      tag="section"
      title="Неделя"
      :color="settings.color"
      :shadow="settings.shadow"
      :padding="settings.padding"
      style="max-width: 520px"
    >
      <template #actions>
        <UiBadge color="green" variant="outline">Рейтинговая</UiBadge>
      </template>
      <UiCluster gap="xl" align="start" style="margin-bottom: 20px">
        <UiStat label="Мастерство" :value="1240" :delta="12" />
        <UiStat label="Место" :value="14" unit="из 48" :delta="3" delta-format="arrow" />
      </UiCluster>
      <UiProgress label="Партий в зачёт" :value="7" :max="20" value-text="7 из 20" segmented />
      <template #footer>
        <UiButton size="sm" variant="secondary">Весь рейтинг</UiButton>
        <UiButton size="sm">Играть</UiButton>
      </template>
    </UiCard>
  </div>
</template>
