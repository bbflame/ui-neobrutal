<script setup lang="ts">
import { UiConfirm, UiNotifications } from 'ui-neobrutal'
import { sectionPath, sections } from './sections'
</script>

<template>
  <div class="pg">
    <nav class="pg__menu" aria-label="Компоненты">
      <h1 class="pg__logo">ui-neobrutal</h1>
      <RouterLink v-for="name in sections" :key="name" :to="{ name: sectionPath(name) }" class="pg__link">
        {{ name }}
      </RouterLink>
    </nav>
    <main class="pg__content">
      <RouterView />
    </main>
    <!-- Hosts for useNotify() and useConfirm(): once per app -->
    <UiNotifications />
    <UiConfirm />
  </div>
</template>
