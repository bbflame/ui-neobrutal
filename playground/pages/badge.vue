<script setup lang="ts">
import { ref } from 'vue'
import { UiBadge, UiCluster, type BadgeProps, type UiColor } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const colors: UiColor[] = ['neutral', 'yellow', 'red', 'blue', 'green', 'pink', 'ink']
const settings = ref({
  variant: 'solid' as NonNullable<BadgeProps['variant']>,
  size: 'md' as NonNullable<BadgeProps['size']>,
  shape: 'rect' as NonNullable<BadgeProps['shape']>,
  removable: false,
  icon: false,
})
const topics = ref(['Кино', 'Спорт', 'Наука', 'Еда'])
</script>

<template>
  <div class="pg-page">
    <h1>Badge</h1>
    <p>Метки и чипы: лиги, «рейтинговая», категории тем. <code>removable</code> делает чип с кнопкой удаления.</p>

    <div class="pg-settings">
      <PgSelect v-model="settings.variant" label="variant" :options="['solid', 'outline'] as const" />
      <PgSelect v-model="settings.size" label="size" :options="['sm', 'md'] as const" />
      <PgSelect v-model="settings.shape" label="shape" :options="['rect', 'pill'] as const" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.removable" label="removable" />
        <PgCheck v-model="settings.icon" label="icon" />
      </div>
    </div>

    <UiCluster>
      <UiBadge
        v-for="color in colors"
        :key="color"
        :color="color"
        :variant="settings.variant"
        :size="settings.size"
        :shape="settings.shape"
        :removable="settings.removable"
        :icon="settings.icon ? 'star' : undefined"
      >{{ color }}</UiBadge>
    </UiCluster>

    <h2>Как в игре</h2>
    <UiCluster>
      <UiBadge color="yellow" icon="trophy">Золотая лига</UiBadge>
      <UiBadge color="green" variant="outline">Рейтинговая</UiBadge>
      <UiBadge variant="outline">Вне зачёта</UiBadge>
      <UiBadge color="ink" size="sm">ADMIN</UiBadge>
    </UiCluster>

    <h2>Чипы</h2>
    <UiCluster>
      <UiBadge
        v-for="(topic, i) in topics"
        :key="topic"
        shape="pill"
        color="pink"
        removable
        @remove="topics.splice(i, 1)"
      >{{ topic }}</UiBadge>
    </UiCluster>
  </div>
</template>
