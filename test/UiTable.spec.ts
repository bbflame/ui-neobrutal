import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import UiTable from '../src/components/UiTable.vue'
import type { TableColumn } from '../src/types'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

const COLUMNS: TableColumn[] = [
  { key: 'place', label: '#', align: 'right', sortable: true },
  { key: 'nick', label: 'Игрок', sortable: true },
  { key: 'score', label: 'Очки', align: 'right', sortable: true, sortFirst: 'desc', format: (v) => `${v} pts` },
]
const ROWS = [
  { id: 1, place: 1, nick: 'борщ', score: 300 },
  { id: 2, place: 2, nick: 'Арбуз', score: 250 },
  { id: 3, place: 3, nick: 'вареник', score: null },
]

function mountIt(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  wrapper = mount(UiTable, {
    attachTo: document.body,
    props: { columns: COLUMNS, rows: ROWS, caption: 'Рейтинг недели', ...props } as never,
    slots: slots as never,
  })
  return wrapper
}

const cells = (col: number) => wrapper!.findAll('tbody tr').map((tr) => tr.findAll('td')[col]!.text())

describe('UiTable', () => {
  it('renders a captioned table with formatted cells', () => {
    mountIt()
    expect(wrapper!.find('caption').text()).toBe('Рейтинг недели')
    expect(wrapper!.find('caption').classes()).toContain('nb-visually-hidden')
    expect(wrapper!.findAll('th').map((th) => th.attributes('scope'))).toEqual(['col', 'col', 'col'])
    expect(cells(2)).toEqual(['300 pts', '250 pts', 'null pts'])
  })

  it('sorts locally: first click direction per column, aria-sort, empties last', async () => {
    mountIt({ columns: COLUMNS.map((c) => (c.key === 'score' ? { ...c, format: undefined } : c)) })
    const th = () => wrapper!.findAll('th')
    expect(th()[2]!.attributes('aria-sort')).toBe('none')
    await th()[2]!.find('button').trigger('click')
    expect(th()[2]!.attributes('aria-sort')).toBe('descending')
    expect(cells(1)).toEqual(['борщ', 'Арбуз', 'вареник'])
    await th()[2]!.find('button').trigger('click')
    expect(cells(1)).toEqual(['Арбуз', 'борщ', 'вареник'])
    await th()[1]!.find('button').trigger('click')
    expect(cells(1)).toEqual(['Арбуз', 'борщ', 'вареник'])
    expect(wrapper!.emitted('update:sort')!.at(-1)).toEqual([{ key: 'nick', dir: 'asc' }])
  })

  it('manualSort only emits', async () => {
    mountIt({ manualSort: true, sort: { key: 'place', dir: 'asc' } })
    await wrapper!.findAll('th')[0]!.find('button').trigger('click')
    expect(wrapper!.emitted('update:sort')!.at(-1)).toEqual([{ key: 'place', dir: 'desc' }])
    expect(cells(0)).toEqual(['1', '2', '3'])
  })

  it('highlights the own row and marks it current', () => {
    mountIt({ highlight: 2 })
    const own = wrapper!.findAll('tbody tr')[1]!
    expect(own.classes()).toContain('nb-table__row--own')
    expect(own.attributes('aria-current')).toBe('true')
    expect(own.attributes('tabindex')).toBe('-1')
  })

  it('scrollToRow scrolls and focuses the own row', async () => {
    mountIt({ highlight: 3 })
    const own = wrapper!.findAll('tbody tr')[2]!.element as HTMLElement
    own.scrollIntoView = vi.fn()
    ;(wrapper!.vm as unknown as { scrollToRow: () => void }).scrollToRow()
    expect(own.scrollIntoView).toHaveBeenCalled()
    expect(document.activeElement).toBe(own)
  })

  it('cell and head slots', () => {
    mountIt({}, {
      'cell-nick': ({ row, highlighted }: { row: { nick: string }; highlighted: boolean }) => h('b', `${row.nick}${highlighted ? '*' : ''}`),
      'head-nick': () => 'Ник',
    })
    expect(wrapper!.findAll('tbody b').map((b) => b.text())).toEqual(['борщ', 'Арбуз', 'вареник'])
    expect(wrapper!.findAll('th')[1]!.text()).toContain('Ник')
  })

  it('skeleton rows while loading, then the empty text', async () => {
    mountIt({ rows: [], loading: true, skeletonRows: 3 })
    expect(wrapper!.find('table').attributes('aria-busy')).toBe('true')
    expect(wrapper!.findAll('tbody tr')).toHaveLength(3)
    expect(wrapper!.findAll('.nb-skeleton')).toHaveLength(9)
    await wrapper!.setProps({ loading: false, emptyText: 'Пока никого' })
    expect(wrapper!.find('.nb-table__empty').text()).toBe('Пока никого')
    expect(wrapper!.find('.nb-table__empty').attributes('colspan')).toBe('3')
  })

  describe('jump button', () => {
    let callback: IntersectionObserverCallback | undefined
    beforeEach(() => {
      vi.stubGlobal(
        'IntersectionObserver',
        class {
          constructor(cb: IntersectionObserverCallback) {
            callback = cb
          }
          observe() {}
          disconnect() {}
        },
      )
    })
    afterEach(() => vi.unstubAllGlobals())

    it('appears while the own row is out of view, pointing at it', async () => {
      mountIt({ highlight: 3 })
      expect(wrapper!.find('.nb-table__jump').exists()).toBe(false)
      callback!(
        [{ isIntersecting: false, boundingClientRect: { top: 2000 }, rootBounds: { top: 0 } } as never],
        {} as IntersectionObserver,
      )
      await nextTick()
      expect(wrapper!.find('.nb-table__jump').classes()).toContain('nb-table__jump--down')
      expect(wrapper!.find('.nb-table__jump button').text()).toBe('To my row')
      callback!([{ isIntersecting: true } as never], {} as IntersectionObserver)
      await nextTick()
      expect(wrapper!.find('.nb-table__jump').exists()).toBe(false)
    })
  })
})
