<script setup lang="ts">
import { computed, ref } from 'vue'
import { UiAvatar, UiBadge, UiButton, UiCluster, UiDelta, UiTable, type TableColumn, type TableSort } from 'ui-neobrutal'
import PgCheck from '../components/PgCheck.vue'
import PgSelect from '../components/PgSelect.vue'

interface Player {
  id: number
  place: number
  nick: string
  league: string
  score: number
  delta: number
  games: number
}

const NICKS = ['Борщ', 'Пельмень', 'Вареник', 'Сырник', 'Блин', 'Оладушек', 'Голубец', 'Шаверма', 'Хинкали', 'Чебурек', 'Манты', 'Плов']
const LEAGUES = ['Золото', 'Серебро', 'Бронза']
const rows: Player[] = Array.from({ length: 48 }, (_, i) => ({
  id: i + 1,
  place: i + 1,
  nick: `${NICKS[i % NICKS.length]} ${Math.floor(i / NICKS.length) + 1}`,
  league: LEAGUES[Math.min(Math.floor(i / 16), 2)]!,
  score: 2000 - i * 31 - (i % 3) * 7,
  delta: ((i * 7) % 11) - 5,
  games: 20 - (i % 9),
}))

const columns: TableColumn<Player>[] = [
  { key: 'place', label: 'Место', align: 'right', width: 72, sortable: true },
  { key: 'nick', label: 'Игрок', sortable: true },
  { key: 'league', label: 'Лига' },
  { key: 'score', label: 'Мастерство', align: 'right', sortable: true, sortFirst: 'desc', format: (v: unknown) => Number(v).toLocaleString('ru') },
  { key: 'delta', label: 'За неделю', align: 'right', sortable: true, sortFirst: 'desc' },
  { key: 'games', label: 'Партий', align: 'right', sortable: true, format: (v: unknown) => `${v} / 20` },
]

const settings = ref({
  own: 14 as number | string,
  density: 'normal' as 'normal' | 'compact',
  scroll: false,
  stickyTop: false,
  loading: false,
  empty: false,
})
const sort = ref<TableSort | null>({ key: 'place', dir: 'asc' })
const table = ref<{ scrollToRow: (key?: string | number) => void } | null>(null)
const shownRows = computed(() => (settings.value.empty ? [] : rows))
const leagueColor = (l: string) => (l === 'Золото' ? 'yellow' : l === 'Серебро' ? 'neutral' : 'pink')
</script>

<template>
  <div class="pg-page">
    <h1>Table</h1>
    <p>
      Рейтинг: липкая шапка, своя строка подсвечена (<code>highlight</code>), кнопка «к себе» появляется, пока своей строки не видно.
      Сортировка по клику в шапке (<code>v-model:sort</code>, или <code>manualSort</code> для сервера).
    </p>

    <div class="pg-settings">
      <PgSelect v-model="settings.density" label="density" :options="['normal', 'compact'] as const" />
      <div class="pg-settings__flags">
        <PgCheck v-model="settings.scroll" label="maxHeight (скролл внутри)" />
        <PgCheck v-model="settings.stickyTop" label="stickyTop: 40" />
        <PgCheck v-model="settings.loading" label="loading" />
        <PgCheck v-model="settings.empty" label="без строк" />
      </div>
    </div>

    <UiCluster style="margin-bottom: 16px">
      <UiButton size="sm" variant="secondary" @click="table?.scrollToRow()">scrollToRow()</UiButton>
    </UiCluster>

    <UiTable
      ref="table"
      v-model:sort="sort"
      :columns="columns"
      :rows="shownRows"
      :highlight="Number(settings.own)"
      :density="settings.density"
      :max-height="settings.scroll ? 420 : undefined"
      :sticky-top="settings.stickyTop ? 40 : undefined"
      :loading="settings.loading"
      caption="Рейтинг недели"
      empty-text="На этой неделе ещё никто не играл"
    >
      <template #cell-nick="{ row, highlighted }">
        <UiCluster :wrap="false">
          <UiAvatar :name="row.nick" :size="28" />
          <span>{{ row.nick }}<template v-if="highlighted"> (ты)</template></span>
        </UiCluster>
      </template>
      <template #cell-league="{ row }">
        <UiBadge :color="leagueColor(row.league)" size="sm">{{ row.league }}</UiBadge>
      </template>
      <template #cell-delta="{ row }">
        <UiDelta :value="row.delta" size="sm" />
      </template>
    </UiTable>
    <pre class="pg-output" style="margin-top: 24px">sort: {{ JSON.stringify(sort) }}</pre>
  </div>
</template>
