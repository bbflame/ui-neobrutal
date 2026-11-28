<script setup lang="ts">
import { computed } from 'vue'
import { POPUP_Z_OFFSET, useUiConfig } from '../config'
import { useNotify, type NotificationItem } from '../composables/notifier'
import UiIcon from './UiIcon.vue'

defineOptions({ name: 'UiNotifications' })

const props = withDefaults(
  defineProps<{
    /** Teleport target. Default: `teleportTo` from the config. An empty string renders in place. */
    to?: string
  }>(),
  { to: undefined },
)

const config = useUiConfig()
const notify = useNotify()
const teleportTo = computed(() => props.to ?? config.teleportTo)

const ICONS = { success: 'check', error: 'alert', warning: 'alert', info: 'info' } as const

// Two live regions that are always present: errors interrupt, the rest wait their turn.
// The items carry no role of their own, otherwise some screen readers announce them twice.
const regions = computed(() => [
  { live: 'assertive' as const, items: notify.items.value.filter((i) => i.type === 'error') },
  { live: 'polite' as const, items: notify.items.value.filter((i) => i.type !== 'error') },
])

function activate(item: NotificationItem) {
  item.onClick?.()
  notify.dismiss(item.id)
}
</script>

<template>
  <Teleport
    :to="teleportTo || 'body'"
    :disabled="!teleportTo"
  >
    <section
      class="nb-notifications"
      :aria-label="config.labels.notifications"
      :style="{ zIndex: config.zIndex + POPUP_Z_OFFSET + 10 }"
    >
      <TransitionGroup
        v-for="region in regions"
        :key="region.live"
        tag="div"
        name="nb-notification"
        class="nb-notifications__region"
        :class="`nb-notifications__region--${region.live}`"
        :aria-live="region.live"
      >
        <div
          v-for="item in region.items"
          :key="item.id"
          class="nb-notification"
          :class="`nb-notification--${item.type}`"
          @pointerenter="notify.pause(item.id)"
          @pointerleave="notify.resume(item.id)"
          @focusin="notify.pause(item.id)"
          @focusout="notify.resume(item.id)"
        >
          <span class="nb-notification__icon">
            <UiIcon
              :name="ICONS[item.type]"
              :size="20"
            />
          </span>
          <component
            :is="item.onClick ? 'button' : 'div'"
            :type="item.onClick ? 'button' : undefined"
            class="nb-notification__content"
            @click="item.onClick && activate(item)"
          >
            <span class="nb-notification__message">{{ item.message }}</span>
            <span
              v-if="item.body"
              class="nb-notification__body"
            >{{ item.body }}</span>
          </component>
          <button
            type="button"
            class="nb-notification__close"
            :aria-label="config.labels.close"
            @click="notify.dismiss(item.id)"
          >
            <UiIcon
              name="close"
              :size="16"
            />
          </button>
        </div>
      </TransitionGroup>
    </section>
  </Teleport>
</template>
