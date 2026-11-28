<script setup lang="ts">
import { ref } from 'vue'
import { UiAvatar, UiButton, UiCard, UiCluster, UiSkeleton, UiStack } from 'ui-neobrutal'

const loading = ref(true)
</script>

<template>
  <div class="pg-page">
    <h1>Skeleton</h1>
    <p>Скрыт от скринридеров: «занятость» сообщает контейнер через <code>aria-busy</code>. Пульс без градиентов.</p>
    <UiButton variant="secondary" size="sm" style="margin-bottom: 24px" @click="loading = !loading">
      {{ loading ? 'Загрузить' : 'Снова грузить' }}
    </UiButton>

    <UiCard style="max-width: 420px" :aria-busy="loading">
      <UiCluster v-if="loading" gap="md" :wrap="false">
        <UiSkeleton shape="circle" :height="56" />
        <UiStack gap="xs" style="flex: auto">
          <UiSkeleton width="50%" height="20" />
          <UiSkeleton :lines="2" />
        </UiStack>
      </UiCluster>
      <UiCluster v-else gap="md" :wrap="false">
        <UiAvatar name="Пельмень Борщевич" :size="56" />
        <UiStack gap="xs">
          <strong>Пельмень Борщевич</strong>
          <span>Золотая лига · 1240 мастерства · 14 место из 48</span>
        </UiStack>
      </UiCluster>
    </UiCard>

    <h2>Формы</h2>
    <UiCluster gap="lg" align="start">
      <UiSkeleton shape="rect" width="160" height="96" />
      <UiSkeleton shape="circle" :height="48" />
      <UiSkeleton :lines="3" width="240" />
    </UiCluster>
  </div>
</template>
