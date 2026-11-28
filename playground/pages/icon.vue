<script setup lang="ts">
import { ref } from 'vue'
import { builtinIcons, UiIcon, UiInput } from 'ui-neobrutal'

const names = Object.keys(builtinIcons)
const size = ref<number | string | null>(24)
const filter = ref('')
const copied = ref('')

function copy(name: string) {
  void navigator.clipboard?.writeText(`<UiIcon name="${name}" />`)
  copied.value = name
}
</script>

<template>
  <div class="pg-page">
    <h1>Icon</h1>
    <p>
      Встроенный набор в сетке 24×24, толстая линия под стать рамкам. Свои иконки — опцией <code>icons</code> плагина:
      строка = контурный path, <code>{ d, fill: true }</code> = залитый.
    </p>

    <div class="pg-settings">
      <UiInput v-model="filter" label="Поиск" size="sm" type="search" />
      <UiInput v-model="size" label="size, px" size="sm" type="number" :min="12" :max="96" />
    </div>

    <div class="icons">
      <button
        v-for="name in names.filter((n) => n.includes(filter))"
        :key="name"
        type="button"
        class="icons__item"
        :class="{ 'icons__item--copied': copied === name }"
        @click="copy(name)"
      >
        <UiIcon :name="name" :size="Number(size) || 24" />
        <code>{{ name }}</code>
      </button>
    </div>
    <p v-if="copied" class="pg-output">скопировано: &lt;UiIcon name="{{ copied }}" /&gt;</p>
  </div>
</template>

<style scoped>
.icons {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
  margin-bottom: 24px;
}

.icons__item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  padding: 16px 8px;
  border: var(--nb-border);
  border-radius: var(--nb-radius);
  background: var(--nb-surface);
  color: var(--nb-ink);
  cursor: pointer;
}

.icons__item:hover,
.icons__item--copied {
  background: var(--nb-color-primary);
}

.icons__item:focus-visible {
  outline: var(--nb-focus-width) solid var(--nb-color-focus);
  outline-offset: 2px;
}
</style>
