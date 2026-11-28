<script setup lang="ts" generic="Row extends object = Record<string, unknown>">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useUiConfig } from '../config'
import type { SortDir, TableColumn, TableProps, TableSort } from '../types'
import { cssLength } from '../utils/size'
import UiButton from './UiButton.vue'
import UiIcon from './UiIcon.vue'
import UiSkeleton from './UiSkeleton.vue'

defineOptions({ name: 'UiTable' })

const props = withDefaults(defineProps<TableProps<Row>>(), {
  rowKey: 'id',
  highlight: null,
  stickyHeader: true,
  sort: undefined,
  skeletonRows: 5,
  density: 'normal',
  jumpButton: true,
})

const emit = defineEmits<{
  'update:sort': [sort: TableSort | null]
}>()

defineSlots<
  {
    /** Shown when there are no rows and it is not loading. */
    empty?: () => unknown
    /** Under the table: «Показать ещё», pagination. */
    footer?: () => unknown
  } & {
    [key: `cell-${string}`]: ((props: { row: Row; value: unknown; index: number; highlighted: boolean }) => unknown) | undefined
  } & {
    [key: `head-${string}`]: ((props: { column: TableColumn<Row> }) => unknown) | undefined
  }
>()

const config = useUiConfig()

/** Field of a row by column key. Rows may be interfaces, so they are read as plain records here. */
const field = (row: Row, key: string): unknown => (row as Record<string, unknown>)[key]

const keyOf = (row: Row): string | number =>
  typeof props.rowKey === 'function' ? props.rowKey(row) : (field(row, props.rowKey) as string | number)

const highlighted = computed(() => {
  const h = props.highlight
  if (h === null || h === undefined) return new Set<string | number>()
  return new Set<string | number>(Array.isArray(h) ? h : [h as string | number])
})
const isOwn = (row: Row) => highlighted.value.has(keyOf(row))

// Sort: controlled through v-model:sort, or kept here when the parent does not bind it.
const innerSort = ref<TableSort | null>(null)
const currentSort = computed(() => (props.sort !== undefined ? props.sort : innerSort.value))

function nextSort(column: TableColumn<Row>) {
  const first: SortDir = column.sortFirst ?? 'asc'
  const cur = currentSort.value
  const dir: SortDir = cur?.key === column.key ? (cur.dir === 'asc' ? 'desc' : 'asc') : first
  const sort = { key: column.key, dir }
  innerSort.value = sort
  emit('update:sort', sort)
}

function compare(a: unknown, b: unknown): number {
  const empty = (v: unknown) => v === null || v === undefined || v === ''
  if (empty(a) || empty(b)) return empty(a) === empty(b) ? 0 : empty(a) ? 1 : -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

const sortedRows = computed(() => {
  const sort = currentSort.value
  if (!sort || props.manualSort) return props.rows
  const column = props.columns.find((c) => c.key === sort.key)
  if (!column) return props.rows
  const get = column.sortBy ?? ((row: Row) => field(row, column.key))
  const sign = sort.dir === 'asc' ? 1 : -1
  return [...props.rows].sort((a, b) => {
    const va = get(a)
    const vb = get(b)
    // Empty values stay last in both directions.
    const emptyA = va === null || va === undefined || va === ''
    const emptyB = vb === null || vb === undefined || vb === ''
    if (emptyA || emptyB) return compare(va, vb)
    return sign * compare(va, vb)
  })
})

const ariaSort = (column: TableColumn<Row>) => {
  if (!column.sortable) return undefined
  const sort = currentSort.value
  if (sort?.key !== column.key) return 'none'
  return sort.dir === 'asc' ? 'ascending' : 'descending'
}

const cellText = (column: TableColumn<Row>, row: Row) => {
  const value = field(row, column.key)
  if (column.format) return column.format(value, row)
  return value === null || value === undefined ? '' : String(value)
}

const showSkeleton = computed(() => props.loading && props.rows.length === 0)
const showEmpty = computed(() => !props.loading && props.rows.length === 0)

const rootStyle = computed(() => ({
  '--_sticky-top': cssLength(props.stickyTop) ?? '0px',
  'maxHeight': cssLength(props.maxHeight),
}))

// «To my row»: the button shows while the highlighted row is out of view, pointing where it is.
const root = ref<HTMLElement | null>(null)
const ownRow = ref<HTMLElement | null>(null)
const ownOut = ref<'up' | 'down' | null>(null)
const firstOwnKey = computed(() => {
  const row = sortedRows.value.find(isOwn)
  return row === undefined ? undefined : keyOf(row)
})
const rowEl = (key: string | number) =>
  Array.from(root.value?.querySelectorAll<HTMLElement>('tbody > tr[data-row-key]') ?? []).find(
    (el) => el.dataset.rowKey === String(key),
  ) ?? null

let observer: IntersectionObserver | undefined
function observe() {
  observer?.disconnect()
  ownOut.value = null
  if (!props.jumpButton || !ownRow.value || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry) return
      if (entry.isIntersecting) ownOut.value = null
      else {
        const rootTop = entry.rootBounds?.top ?? 0
        ownOut.value = entry.boundingClientRect.top < rootTop ? 'up' : 'down'
      }
    },
    { root: props.maxHeight ? root.value : null, threshold: 0.5 },
  )
  observer.observe(ownRow.value)
}
// Rows are rendered by then; re-find the row when it moves (sorting) or another one is highlighted.
watch(
  [firstOwnKey, sortedRows, () => props.loading],
  () => {
    const key = firstOwnKey.value
    const el = key === undefined ? null : rowEl(key)
    if (el !== ownRow.value) {
      ownRow.value = el
      observe()
    }
  },
  { flush: 'post' },
)
onMounted(() => {
  const key = firstOwnKey.value
  ownRow.value = key === undefined ? null : rowEl(key)
  observe()
})
onBeforeUnmount(() => observer?.disconnect())

function scrollToRow(key?: string | number) {
  const target = key ?? firstOwnKey.value
  const el = target === undefined ? null : rowEl(target)
  if (!el) return
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView?.({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
  // Focus moves too, so a screen reader lands on the row.
  el.focus({ preventScroll: true })
}

defineExpose({ scrollToRow, el: root })
</script>

<template>
  <div
    ref="root"
    class="nb-table"
    :class="[
      `nb-table--${density}`,
      { 'nb-table--sticky': stickyHeader, 'nb-table--scroll': maxHeight !== undefined },
    ]"
    :style="rootStyle"
  >
    <table
      class="nb-table__table"
      :aria-busy="loading || undefined"
    >
      <caption
        v-if="caption"
        :class="captionVisible ? 'nb-table__caption' : 'nb-visually-hidden'"
      >
        {{ caption }}
      </caption>
      <colgroup v-if="columns.some((c) => c.width !== undefined)">
        <col
          v-for="column in columns"
          :key="column.key"
          :style="{ width: cssLength(column.width) }"
        />
      </colgroup>
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            class="nb-table__th"
            :class="[`nb-table__cell--${column.align ?? 'left'}`, { 'nb-table__th--sorted': currentSort?.key === column.key }]"
            :aria-sort="ariaSort(column)"
          >
            <button
              v-if="column.sortable"
              type="button"
              class="nb-table__sort"
              @click="nextSort(column)"
            >
              <slot
                :name="`head-${column.key}`"
                :column="column"
              >
                <span :class="{ 'nb-visually-hidden': column.hideLabel }">{{ column.label }}</span>
              </slot>
              <UiIcon
                :name="currentSort?.key === column.key && currentSort.dir === 'desc' ? 'chevron-down' : 'chevron-up'"
                :size="14"
                class="nb-table__sort-icon"
              />
            </button>
            <slot
              v-else
              :name="`head-${column.key}`"
              :column="column"
            >
              <span :class="{ 'nb-visually-hidden': column.hideLabel }">{{ column.label }}</span>
            </slot>
          </th>
        </tr>
      </thead>
      <tbody>
        <template v-if="showSkeleton">
          <tr
            v-for="i in skeletonRows"
            :key="`skeleton-${i}`"
            class="nb-table__row"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              class="nb-table__td"
            >
              <UiSkeleton :width="column.align === 'right' ? '50%' : '70%'" />
            </td>
          </tr>
        </template>
        <tr v-else-if="showEmpty">
          <td
            class="nb-table__td nb-table__empty"
            :colspan="columns.length"
          >
            <slot name="empty">
              {{ emptyText ?? config.labels.empty }}
            </slot>
          </td>
        </tr>
        <template v-else>
          <tr
            v-for="(row, index) in sortedRows"
            :key="keyOf(row)"
            class="nb-table__row"
            :class="{ 'nb-table__row--own': isOwn(row) }"
            :data-row-key="keyOf(row)"
            :aria-current="isOwn(row) || undefined"
            :tabindex="isOwn(row) ? -1 : undefined"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              class="nb-table__td"
              :class="`nb-table__cell--${column.align ?? 'left'}`"
            >
              <slot
                :name="`cell-${column.key}`"
                :row="row"
                :value="field(row, column.key)"
                :index="index"
                :highlighted="isOwn(row)"
              >
                {{ cellText(column, row) }}
              </slot>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
    <div
      v-if="$slots.footer"
      class="nb-table__footer"
    >
      <slot name="footer" />
    </div>
    <div
      v-if="jumpButton && ownOut"
      class="nb-table__jump"
      :class="`nb-table__jump--${ownOut}`"
    >
      <UiButton
        size="sm"
        shape="pill"
        class="nb-table__jump-button"
        @click="scrollToRow()"
      >
        <UiIcon
          :name="ownOut === 'up' ? 'chevron-up' : 'chevron-down'"
          :size="16"
        />
        {{ jumpLabel ?? config.labels.jumpToRow }}
      </UiButton>
    </div>
  </div>
</template>
