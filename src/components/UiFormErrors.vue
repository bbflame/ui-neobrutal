<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useUiConfig } from '../config'

defineOptions({ name: 'UiFormErrors' })

const props = defineProps<{
  /** Messages that belong to no single field (server errors, cross-field rules). */
  errors?: readonly string[] | null
  /** Heading. Defaults to `labels.formErrors`. */
  title?: string | null
}>()

const config = useUiConfig()
const list = computed(() => (props.errors ?? []).filter(Boolean))
const root = ref<HTMLElement | null>(null)

// New errors after a submit: bring the box into view for sighted keyboard users too.
watch(
  list,
  (now, before) => {
    if (now.length && now.join() !== before?.join()) root.value?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  },
  { flush: 'post' },
)
</script>

<template>
  <div
    v-if="list.length"
    ref="root"
    class="nb-form-errors"
    role="alert"
  >
    <p class="nb-form-errors__title">
      {{ title || config.labels.formErrors }}
    </p>
    <ul
      v-if="list.length > 1"
      class="nb-form-errors__list"
    >
      <li
        v-for="(error, i) in list"
        :key="i"
      >
        {{ error }}
      </li>
    </ul>
    <p
      v-else
      class="nb-form-errors__single"
    >
      {{ list[0] }}
    </p>
  </div>
</template>
