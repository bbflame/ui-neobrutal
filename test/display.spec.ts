import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import UiAlert from '../src/components/UiAlert.vue'
import UiBadge from '../src/components/UiBadge.vue'
import UiCard from '../src/components/UiCard.vue'
import UiCluster from '../src/components/UiCluster.vue'
import UiDelta from '../src/components/UiDelta.vue'
import UiProgress from '../src/components/UiProgress.vue'
import UiSkeleton from '../src/components/UiSkeleton.vue'
import UiStack from '../src/components/UiStack.vue'
import UiStat from '../src/components/UiStat.vue'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

describe('UiBadge', () => {
  it('renders text with color, variant and shape classes', () => {
    wrapper = mount(UiBadge, { props: { color: 'blue', variant: 'outline', shape: 'pill' }, slots: { default: 'Лига А' } })
    expect(wrapper.text()).toBe('Лига А')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['nb-badge--blue', 'nb-badge--outline', 'nb-badge--pill']))
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('names the remove button after its text and emits remove', async () => {
    wrapper = mount(UiBadge, { props: { removable: true }, slots: { default: 'Кино' } })
    const button = wrapper.find('button')
    expect(button.attributes('aria-label')).toBe('Remove Кино')
    await button.trigger('click')
    expect(wrapper.emitted('remove')).toHaveLength(1)
  })

  it('takes an explicit remove label', () => {
    wrapper = mount(UiBadge, { props: { removable: true, removeLabel: 'Убрать' }, slots: { default: 'Кино' } })
    expect(wrapper.find('button').attributes('aria-label')).toBe('Убрать')
  })
})

describe('UiDelta', () => {
  it('signs numbers with a real minus and colors by trend', () => {
    wrapper = mount(UiDelta, { props: { value: 12 } })
    expect(wrapper.text()).toBe('+12')
    expect(wrapper.classes()).toContain('nb-delta--good')
    wrapper.unmount()
    wrapper = mount(UiDelta, { props: { value: -5 } })
    expect(wrapper.text()).toBe('−5')
    expect(wrapper.classes()).toContain('nb-delta--bad')
  })

  it('arrows hide the glyph from assistive tech and read a word instead', () => {
    wrapper = mount(UiDelta, { props: { value: 3, format: 'arrow' } })
    expect(wrapper.find('.nb-delta__value').text()).toBe('↑3')
    expect(wrapper.find('.nb-delta__value').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.nb-visually-hidden').text()).toBe('up 3')
  })

  it('invert flips the colors, not the sign', () => {
    wrapper = mount(UiDelta, { props: { value: 4, invert: true } })
    expect(wrapper.text()).toBe('+4')
    expect(wrapper.classes()).toContain('nb-delta--bad')
  })

  it('zero is neutral', () => {
    wrapper = mount(UiDelta, { props: { value: 0, suffix: 'очков' } })
    expect(wrapper.classes()).toContain('nb-delta--zero')
    expect(wrapper.find('.nb-delta__value').text()).toBe('0')
    expect(wrapper.find('.nb-delta__suffix').text()).toBe('очков')
  })
})

describe('UiStat', () => {
  it('shows label, value, unit and a delta', () => {
    wrapper = mount(UiStat, { props: { label: 'Место', value: 14, unit: 'из 48', delta: 3, deltaFormat: 'arrow' } })
    expect(wrapper.find('.nb-stat__label').text()).toBe('Место')
    expect(wrapper.find('.nb-stat__value').text()).toBe('14')
    expect(wrapper.find('.nb-stat__unit').text()).toBe('из 48')
    expect(wrapper.find('.nb-delta__value').text()).toBe('↑3')
  })

  it('has no delta when it is null', () => {
    wrapper = mount(UiStat, { props: { label: 'Мастерство', value: 1200 } })
    expect(wrapper.find('.nb-delta').exists()).toBe(false)
  })
})

describe('UiProgress', () => {
  it('is a labelled progressbar with a value text', () => {
    wrapper = mount(UiProgress, { props: { label: 'Партий в зачёт', value: 7, max: 20 } })
    const bar = wrapper.find('[role="progressbar"]')
    expect(bar.attributes('aria-valuenow')).toBe('7')
    expect(bar.attributes('aria-valuemax')).toBe('20')
    expect(bar.attributes('aria-valuetext')).toBe('7 of 20')
    expect(bar.attributes('aria-labelledby')).toBe(wrapper.find('.nb-progress__label').attributes('id'))
    expect(wrapper.find('.nb-progress__fill').attributes('style')).toContain('width: 35%')
  })

  it('clamps the value and is indeterminate without one', () => {
    wrapper = mount(UiProgress, { props: { value: 30, max: 20, valueText: 'всё' } })
    expect(wrapper.find('[role="progressbar"]').attributes('aria-valuenow')).toBe('20')
    expect(wrapper.find('[role="progressbar"]').attributes('aria-valuetext')).toBe('всё')
    wrapper.unmount()
    wrapper = mount(UiProgress, { props: { value: null } })
    expect(wrapper.find('[role="progressbar"]').attributes('aria-valuenow')).toBeUndefined()
    expect(wrapper.classes()).toContain('nb-progress--indeterminate')
  })

  it('draws a tick between units when segmented', () => {
    wrapper = mount(UiProgress, { props: { value: 2, max: 5, segmented: true } })
    expect(wrapper.findAll('.nb-progress__tick')).toHaveLength(4)
  })
})

describe('UiAlert', () => {
  it('errors interrupt, info waits', () => {
    wrapper = mount(UiAlert, { props: { type: 'error', title: 'Нет соединения' } })
    expect(wrapper.attributes('role')).toBe('alert')
    wrapper.unmount()
    wrapper = mount(UiAlert, { props: { type: 'info' }, slots: { default: 'Подтверди email' } })
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.text()).toContain('Подтверди email')
  })

  it('shows a loader instead of the icon and closes', async () => {
    wrapper = mount(UiAlert, { props: { loading: true, closable: true, banner: true } })
    expect(wrapper.find('.nb-loader').exists()).toBe(true)
    expect(wrapper.find('.nb-icon').exists()).toBe(true) // the close icon only
    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.classes()).toContain('nb-alert--banner')
    await wrapper.find('.nb-alert__close').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('icon false removes it', () => {
    wrapper = mount(UiAlert, { props: { icon: false } })
    expect(wrapper.find('.nb-alert__icon').exists()).toBe(false)
  })
})

describe('UiSkeleton', () => {
  it('is hidden from assistive tech and sizes from props', () => {
    wrapper = mount(UiSkeleton, { props: { shape: 'circle', height: 32 } })
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('style')).toContain('width: 32px')
    expect(wrapper.attributes('style')).toContain('height: 32px')
  })

  it('renders lines', () => {
    wrapper = mount(UiSkeleton, { props: { lines: 3 } })
    expect(wrapper.findAll('.nb-skeleton')).toHaveLength(3)
  })
})

describe('layout', () => {
  it('UiCard renders title, actions, body and footer', () => {
    wrapper = mount(UiCard, {
      props: { title: 'Рейтинг', tag: 'section', padding: 'md' },
      slots: { default: 'тело', actions: '<button>Все</button>', footer: 'низ' },
    })
    expect(wrapper.element.tagName).toBe('SECTION')
    expect(wrapper.find('h3').text()).toBe('Рейтинг')
    expect(wrapper.find('.nb-card__actions button').exists()).toBe(true)
    expect(wrapper.find('.nb-card__footer').text()).toBe('низ')
    expect(wrapper.attributes('style')).toContain('--_pad: var(--nb-space-md)')
  })

  it('UiStack and UiCluster set the gap from a step or pixels', () => {
    wrapper = mount(UiStack, { props: { gap: 'lg', tag: 'ul' } })
    expect(wrapper.element.tagName).toBe('UL')
    expect(wrapper.attributes('style')).toContain('--_gap: var(--nb-space-lg)')
    wrapper.unmount()
    wrapper = mount(UiCluster, { props: { gap: 12, justify: 'between', wrap: false } })
    expect(wrapper.attributes('style')).toContain('--_gap: 12px')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['nb-cluster--justify-between', 'nb-cluster--nowrap']))
  })
})
