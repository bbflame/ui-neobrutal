import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import UiButton from '../src/components/UiButton.vue'
import { defaultConfig, UI_CONFIG_KEY, type UiConfig } from '../src/config'

const FakeLink = defineComponent({
  props: { to: { type: [String, Object], required: true } },
  setup(props, { slots }) {
    return () => h('a', { 'href': String(props.to), 'data-fake-link': '' }, slots.default?.())
  },
})

const withLink: UiConfig = { ...defaultConfig, linkComponent: FakeLink }

describe('UiButton', () => {
  it('renders a button with type="button" by default', () => {
    const wrapper = mount(UiButton, { slots: { default: 'Голосовать' } })
    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.attributes('type')).toBe('button')
    expect(wrapper.text()).toBe('Голосовать')
  })

  it('applies variant, size and shape classes', () => {
    const wrapper = mount(UiButton, { props: { variant: 'danger', size: 'lg', shape: 'circle', block: true } })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['nb-button', 'nb-button--danger', 'nb-button--lg', 'nb-button--circle', 'nb-button--block']),
    )
  })

  it('emits click', async () => {
    const wrapper = mount(UiButton)
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('is disabled and busy while loading', async () => {
    const wrapper = mount(UiButton, { props: { loading: true }, slots: { default: 'Готово' } })
    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.find('.nb-button__spinner').exists()).toBe(true)
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('renders <a> for href and adds a safe rel for _blank', () => {
    const wrapper = mount(UiButton, { props: { href: 'https://wordjury.com', target: '_blank' } })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('https://wordjury.com')
    expect(wrapper.attributes('rel')).toBe('noopener noreferrer')
  })

  it('renders a disabled link without href and blocks clicks', async () => {
    const wrapper = mount(UiButton, { props: { href: '/rules', disabled: true } })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    expect(wrapper.attributes('tabindex')).toBe('-1')
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('uses the configured link component for "to"', async () => {
    const wrapper = mount(UiButton, {
      props: { to: '/play' },
      slots: { default: 'Играть' },
      global: { provide: { [UI_CONFIG_KEY as symbol]: withLink } },
    })
    const link = wrapper.find('[data-fake-link]')
    expect(link.exists()).toBe(true)
    expect(link.attributes('href')).toBe('/play')
    expect(link.classes()).toContain('nb-button')
    await link.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('does not render the link component when a "to" link is disabled', () => {
    const wrapper = mount(UiButton, {
      props: { to: '/play', disabled: true },
      global: { provide: { [UI_CONFIG_KEY as symbol]: withLink } },
    })
    expect(wrapper.find('[data-fake-link]').exists()).toBe(false)
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('renders start and end slots', () => {
    const wrapper = mount(UiButton, {
      slots: {
        start: () => h('i', { class: 'icon-start' }),
        default: () => 'Ok',
        end: () => h('i', { class: 'icon-end' }),
      },
    })
    expect(wrapper.find('.icon-start').exists()).toBe(true)
    expect(wrapper.find('.icon-end').exists()).toBe(true)
  })
})
