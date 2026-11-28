<script setup lang="ts">
import { onMounted, ref } from 'vue'

const palette = ['--nb-ink', '--nb-paper', '--nb-surface', '--nb-muted', '--nb-yellow', '--nb-red', '--nb-blue', '--nb-pink', '--nb-green']
const roles = ['--nb-color-primary', '--nb-color-secondary', '--nb-color-danger', '--nb-color-focus', '--nb-color-error']
const shadows = ['--nb-shadow-sm', '--nb-shadow', '--nb-shadow-lg']

// Resolved values, so an override on :root shows up here.
const values = ref<Record<string, string>>({})
onMounted(() => {
  const style = getComputedStyle(document.documentElement)
  for (const name of [...palette, ...roles, ...shadows, '--nb-radius', '--nb-border-width']) {
    values.value[name] = style.getPropertyValue(name).trim()
  }
})
</script>

<template>
  <div class="pg-page">
    <h1>Tokens</h1>
    <p>Всё из <code>src/styles/tokens.css</code>. Переопредели на <code>:root</code> или на обёртке.</p>

    <h2>Палитра</h2>
    <div class="tokens">
      <div v-for="name in palette" :key="name" class="tokens__swatch">
        <div class="tokens__color" :style="{ background: `var(${name})` }" />
        <code>{{ name }}</code>
        <small>{{ values[name] }}</small>
      </div>
    </div>

    <h2>Роли</h2>
    <div class="tokens">
      <div v-for="name in roles" :key="name" class="tokens__swatch">
        <div class="tokens__color" :style="{ background: `var(${name})` }" />
        <code>{{ name }}</code>
      </div>
    </div>

    <h2>Тени</h2>
    <div class="tokens">
      <div v-for="name in shadows" :key="name" class="tokens__swatch">
        <div class="tokens__color" :style="{ background: 'var(--nb-surface)', boxShadow: `var(${name})` }" />
        <code>{{ name }}</code>
      </div>
    </div>

    <h2>Шрифты</h2>
    <p style="font: var(--nb-weight-bold) 32px var(--nb-font-display); margin: 0 0 8px">Unbounded — Съешь же ещё</p>
    <p style="font: 18px var(--nb-font-body); margin: 0">Onest — этих мягких французских булок, да выпей чаю.</p>
  </div>
</template>

<style scoped>
.tokens {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 20px;
}

.tokens__swatch {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tokens__color {
  height: 72px;
  border: var(--nb-border);
  border-radius: var(--nb-radius);
  margin-bottom: 6px;
}

.tokens__swatch small {
  color: var(--nb-muted);
}
</style>
