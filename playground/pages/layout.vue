<script setup lang="ts">
import { ref } from 'vue'
import { UiButton, UiCluster, UiStack, type ClusterProps, type Space, type StackProps } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const gaps = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const
const settings = ref({
  stackGap: 'md' as Exclude<Space, number>,
  stackAlign: 'stretch' as NonNullable<StackProps['align']>,
  clusterGap: 'sm' as Exclude<Space, number>,
  justify: 'start' as NonNullable<ClusterProps['justify']>,
  wrap: true,
})
const box = 'padding: 12px 16px; border: var(--nb-border); border-radius: var(--nb-radius); background: var(--nb-surface); font-weight: 700'
</script>

<template>
  <div class="pg-page">
    <h1>Layout</h1>
    <p><code>UiStack</code> — вертикальная колонка, <code>UiCluster</code> — ряд с переносом. Зазоры — токены <code>--nb-space-xs…xl</code> (4/8/16/24/40) или пиксели.</p>

    <div class="pg-settings">
      <PgSelect v-model="settings.stackGap" label="Stack gap" :options="gaps" />
      <PgSelect v-model="settings.stackAlign" label="Stack align" :options="['stretch', 'start', 'center', 'end'] as const" />
      <PgSelect v-model="settings.clusterGap" label="Cluster gap" :options="gaps" />
      <PgSelect v-model="settings.justify" label="Cluster justify" :options="['start', 'center', 'end', 'between'] as const" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.wrap" label="Cluster wrap" />
      </div>
    </div>

    <h2>Stack</h2>
    <UiStack :gap="settings.stackGap" :align="settings.stackAlign" style="max-width: 420px">
      <div :style="box">Раунд 1</div>
      <div :style="box">Раунд 2 — подлиннее</div>
      <div :style="box">Раунд 3</div>
    </UiStack>

    <h2>Cluster</h2>
    <UiCluster :gap="settings.clusterGap" :justify="settings.justify" :wrap="settings.wrap" style="max-width: 520px; padding: 12px; border: 2px dashed var(--nb-muted)">
      <UiButton size="sm">Играть</UiButton>
      <UiButton size="sm" variant="secondary">Пригласить</UiButton>
      <UiButton size="sm" variant="secondary">Правила</UiButton>
      <UiButton size="sm" variant="ghost">Настройки стола</UiButton>
      <UiButton size="sm" variant="danger">Выйти</UiButton>
    </UiCluster>
  </div>
</template>
