<script setup lang="ts">
import { computed, ref, resolveDynamicComponent, watch } from 'vue'
import { useUiConfig } from '../config'
import type { AvatarProps } from '../types'
import { cssSize } from '../utils/size'

defineOptions({ name: 'UiAvatar' })

const props = withDefaults(defineProps<AvatarProps>(), {
  src: undefined,
  size: 'md',
  shape: 'circle',
})

defineSlots<{
  /** Badge or status dot over the corner. */
  default?: () => unknown
}>()

const config = useUiConfig()

const failed = ref(false)
watch(() => props.src, () => (failed.value = false))
const showImage = computed(() => Boolean(props.src) && !failed.value)

const initials = computed(() => {
  const words = (props.name ?? '').trim().split(/\s+/).filter(Boolean)
  return words
    .slice(0, 2)
    .map((w) => Array.from(w)[0]!.toUpperCase())
    .join('')
})

// Same name, same color: players recognise each other between rounds.
const COLORS = ['yellow', 'red', 'blue', 'pink', 'green'] as const
const color = computed(() => {
  let hash = 0
  for (const ch of props.name ?? '') hash = (hash * 31 + ch.codePointAt(0)!) | 0
  return COLORS[Math.abs(hash) % COLORS.length]
})

const tag = computed(() => {
  if (props.to !== undefined) {
    const link = config.linkComponent
    return typeof link === 'string' ? resolveDynamicComponent(link) : link
  }
  return props.href !== undefined ? 'a' : 'span'
})

const linkAttrs = computed(() => {
  if (props.to !== undefined) return { to: props.to, target: props.target }
  if (props.href !== undefined) {
    return { href: props.href, target: props.target, rel: props.target === '_blank' ? 'noopener noreferrer' : undefined }
  }
  return {}
})

const isLink = computed(() => props.to !== undefined || props.href !== undefined)
const style = computed(() => ({ '--_size': cssSize(props.size, { sm: 32, md: 48, lg: 72 }) }))
</script>

<template>
  <component
    :is="tag"
    v-bind="linkAttrs"
    class="nb-avatar"
    :class="[`nb-avatar--${shape}`, `nb-avatar--${color}`, { 'nb-avatar--link': isLink }]"
    :style="style"
    :role="isLink ? undefined : 'img'"
    :aria-label="name || undefined"
  >
    <span class="nb-avatar__box">
      <img
        v-if="showImage"
        class="nb-avatar__img"
        :src="src!"
        alt=""
        loading="lazy"
        decoding="async"
        @error="failed = true"
      />
      <span
        v-else
        class="nb-avatar__initials"
        aria-hidden="true"
      >{{ initials }}</span>
    </span>
    <span
      v-if="isLink && name"
      class="nb-visually-hidden"
    >{{ name }}</span>
    <slot />
  </component>
</template>
