<script setup lang="ts">
import { ref } from 'vue'
import { UiCard, UiCluster, UiDelta, UiInput, UiStat, type DeltaFormat, type Size } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const settings = ref({ delta: 12 as string | number | null, format: 'signed' as DeltaFormat, invert: false, size: 'md' as Size })
const sizes: Size[] = ['sm', 'md', 'lg']
const formats: DeltaFormat[] = ['signed', 'arrow']
</script>

<template>
  <div class="pg-page">
    <h1>Stat / Delta</h1>
    <p><code>UiDelta</code> — изменение: «+12», «−5», «↑3». Стрелки читаются словами. <code>invert</code> — когда меньше лучше.</p>

    <div class="pg-settings">
      <UiInput v-model="settings.delta" label="delta" type="number" size="sm" />
      <PgSelect v-model="settings.format" label="format" :options="formats" />
      <PgSelect v-model="settings.size" label="size" :options="sizes" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.invert" label="invert" />
      </div>
    </div>

    <UiCluster gap="md">
      <UiDelta :value="Number(settings.delta) || 0" :format="settings.format" :invert="settings.invert" />
      <UiDelta :value="Number(settings.delta) || 0" :format="settings.format" :invert="settings.invert" size="sm" suffix="мастерства" />
    </UiCluster>

    <h2>Итоги недели</h2>
    <UiCard>
      <UiCluster gap="xl" align="start">
        <UiStat label="Мастерство" :value="1240" :delta="Number(settings.delta) || 0" :size="settings.size" />
        <UiStat label="Место" :value="14" unit="из 48" :delta="3" delta-format="arrow" :size="settings.size" hint="Лучше 71% игроков" />
        <UiStat label="Партий" :value="7" unit="/ 20" :size="settings.size" />
        <UiStat label="Среднее время" value="4,2 с" :delta="-0.3" delta-invert :size="settings.size" />
      </UiCluster>
    </UiCard>
  </div>
</template>
