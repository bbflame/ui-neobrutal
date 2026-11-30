import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import UiButton from '../src/components/UiButton.vue'
import UiIcon from '../src/components/UiIcon.vue'
import UiLoader from '../src/components/UiLoader.vue'
import { defaultConfig, UI_CONFIG_KEY } from '../src/config'

describe('UiLoader', () => {
  it('is a status with an accessible name', () => {
    const wrapper = mount(UiLoader)
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.find('.nb-visually-hidden').text()).toBe('Loading')
    expect(wrapper.find('.nb-loader__ring').exists()).toBe(true)
  })

  it('takes the label from props or config', () => {
    expect(mount(UiLoader, { props: { label: 'Считаем голоса' } }).text()).toContain('Считаем голоса')
    const wrapper = mount(UiLoader, {
      global: { provide: { [UI_CONFIG_KEY]: { ...defaultConfig, labels: { ...defaultConfig.labels, loading: 'Загрузка' } } } },
    })
    expect(wrapper.text()).toContain('Загрузка')
  })

  it('is hidden from assistive tech when decorative', () => {
    const wrapper = mount(UiLoader, { props: { decorative: true } })
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.nb-visually-hidden').exists()).toBe(false)
  })

  it('renders the shapes variant and sizes in px', () => {
    const wrapper = mount(UiLoader, { props: { type: 'shapes', size: 40 } })
    expect(wrapper.findAll('.nb-loader__shape')).toHaveLength(3)
    expect(wrapper.attributes('style')).toContain('--_size: 40px')
    expect(mount(UiLoader, { props: { size: 'lg' } }).attributes('style')).toContain('--_size: 56px')
  })

  it('animates the loading button with a decorative loader', () => {
    const wrapper = mount(UiButton, { props: { loading: true }, slots: { default: 'Отправить' } })
    const loader = wrapper.findComponent(UiLoader)
    expect(loader.exists()).toBe(true)
    expect(loader.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('aria-busy')).toBe('true')
  })
})

describe('UiIcon', () => {
  it.each(['menu', 'volume-on', 'volume-off'])('has the built-in icon %s', (name) => {
    const wrapper = mount(UiIcon, { props: { name } })
    expect(wrapper.find('path').attributes('d')).toBeTruthy()
  })

  it('draws a built-in icon, decorative by default', () => {
    const wrapper = mount(UiIcon, { props: { name: 'check' } })
    expect(wrapper.element.tagName.toLowerCase()).toBe('svg')
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('path').attributes('d')).toBe('M4 12.5l5 5L20 6.5')
    expect(wrapper.find('path').attributes('stroke')).toBe('currentColor')
  })

  it('gets role img and a name with a label', () => {
    const wrapper = mount(UiIcon, { props: { name: 'trash', label: 'Удалить' } })
    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('Удалить')
    expect(wrapper.attributes('aria-hidden')).toBeUndefined()
  })

  it('uses app icons from config, filled ones too', () => {
    const wrapper = mount(UiIcon, {
      props: { name: 'dot', size: 16 },
      global: { provide: { [UI_CONFIG_KEY]: { ...defaultConfig, icons: { dot: { d: 'M12 8a4 4 0 1 0 0 8', fill: true } } } } },
    })
    expect(wrapper.attributes('width')).toBe('16')
    expect(wrapper.find('path').attributes('fill')).toBe('currentColor')
  })

  it('renders nothing for an unknown icon', () => {
    const wrapper = mount(UiIcon, { props: { name: 'nope' } })
    expect(wrapper.find('svg').exists()).toBe(false)
  })
})
