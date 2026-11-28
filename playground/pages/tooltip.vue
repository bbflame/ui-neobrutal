<script setup lang="ts">
import { ref } from 'vue'
import { UiButton, UiIcon, UiInput, UiTooltip, type TooltipPlacement } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

const placements: TooltipPlacement[] = ['top', 'bottom', 'left', 'right']
const settings = ref({
  text: 'Пропустить ход: −1 очко',
  placement: 'top' as TooltipPlacement,
  delay: 300 as number | string | null,
  disabled: false,
})
</script>

<template>
  <div class="pg-page">
    <h1>Tooltip</h1>
    <p>Мышь — с задержкой, фокус — сразу, тап — переключает, Escape — прячет. Не помещается — переворачивается.</p>

    <div class="pg-settings">
      <UiInput v-model="settings.text" label="text" size="sm" />
      <PgSelect v-model="settings.placement" label="placement" :options="placements" />
      <UiInput v-model="settings.delay" label="delay, мс" type="number" size="sm" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.disabled" label="disabled" />
      </div>
    </div>

    <div class="tooltip-stage">
      <UiTooltip
        :text="settings.text"
        :placement="settings.placement"
        :delay="Number(settings.delay) || 0"
        :disabled="settings.disabled"
      >
        <UiButton variant="secondary">Наведи или Tab</UiButton>
      </UiTooltip>
    </div>

    <h2>Иконка-кнопка и богатое содержимое</h2>
    <div class="pg-row">
      <UiTooltip text="Удалить слово">
        <UiButton shape="circle" variant="danger" aria-label="Удалить слово">
          <UiIcon name="trash" :size="20" />
        </UiButton>
      </UiTooltip>
      <UiTooltip placement="bottom">
        <UiButton variant="ghost">Как считаются очки?</UiButton>
        <template #content>
          <strong>+3</strong> за лучшее слово, <strong>+1</strong> за каждый голос.
        </template>
      </UiTooltip>
    </div>
  </div>
</template>

<style scoped>
.tooltip-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  margin-bottom: 24px;
  border: var(--nb-border);
  border-radius: var(--nb-radius);
  background: var(--nb-surface);
}
</style>
