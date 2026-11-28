import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import UiAvatar from '../src/components/UiAvatar.vue'

describe('UiAvatar', () => {
  it('shows initials and is an image named after the person', () => {
    const wrapper = mount(UiAvatar, { props: { name: 'анна петрова' } })
    expect(wrapper.find('.nb-avatar__initials').text()).toBe('АП')
    expect(wrapper.attributes('role')).toBe('img')
    expect(wrapper.attributes('aria-label')).toBe('анна петрова')
  })

  it('picks the same color for the same name', () => {
    const color = (name: string) => mount(UiAvatar, { props: { name } }).classes().find((c) => /^nb-avatar--(yellow|red|blue|pink|green)$/.test(c))
    expect(color('Пельмень')).toBeDefined()
    expect(color('Пельмень')).toBe(color('Пельмень'))
  })

  it('shows the picture and falls back to initials when it fails', async () => {
    const wrapper = mount(UiAvatar, { props: { name: 'Кот', src: '/cat.png' } })
    const img = wrapper.find('img')
    expect(img.attributes('src')).toBe('/cat.png')
    expect(img.attributes('alt')).toBe('')
    await img.trigger('error')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('.nb-avatar__initials').text()).toBe('К')
  })

  it('becomes a link with a hidden name', () => {
    const wrapper = mount(UiAvatar, { props: { name: 'Кот', href: '/u/cat', size: 24 } })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.find('.nb-visually-hidden').text()).toBe('Кот')
    expect(wrapper.attributes('style')).toContain('--_size: 24px')
  })
})
