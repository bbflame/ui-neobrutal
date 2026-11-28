import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { useForm } from 'vee-validate'
import UiFormErrors from '../src/components/UiFormErrors.vue'
import UiInput from '../src/components/UiInput.vue'
import { UiForm, useUiField } from '../src/vee-validate'
import type { UiFormActions } from '../src/types'

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

const required = (v: unknown) => Boolean(v) || 'Обязательно'

function mountForm(onSubmit: (values: Record<string, unknown>, actions: UiFormActions) => unknown) {
  const Nick = defineComponent({
    setup() {
      const nick = useUiField<string>('nick', required)
      return () => h(UiInput, { ...nick.bind.value, label: 'Ник' })
    },
  })
  wrapper = mount(
    defineComponent({
      setup: () => () =>
        h(UiForm, { onSubmit }, {
          default: (form: { errors: string[]; title: string; submitting: boolean }) => [
            h(UiFormErrors, { errors: form.errors, title: form.title }),
            h(Nick),
            h('button', { type: 'submit', disabled: form.submitting }, 'Готово'),
          ],
        }),
    }),
    { attachTo: document.body },
  )
  return wrapper
}

describe('UiForm', () => {
  it('blocks an invalid submit and focuses the first invalid field', async () => {
    const onSubmit = vi.fn()
    mountForm(onSubmit)
    await wrapper!.find('form').trigger('submit')
    await flushPromises()
    await new Promise((r) => requestAnimationFrame(r))
    expect(onSubmit).not.toHaveBeenCalled()
    const input = wrapper!.find('input')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(input.element)
  })

  it('submits valid values and keeps submitting true until the handler settles', async () => {
    let done!: () => void
    const onSubmit = vi.fn(() => new Promise<void>((r) => (done = r)))
    mountForm(onSubmit)
    await wrapper!.find('input').setValue('кот')
    await wrapper!.find('form').trigger('submit')
    await flushPromises()
    expect(onSubmit).toHaveBeenCalledWith({ nick: 'кот' }, expect.objectContaining({ setErrors: expect.any(Function) }))
    expect(wrapper!.find('form').attributes('aria-busy')).toBe('true')
    expect(wrapper!.find('button').attributes('disabled')).toBeDefined()
    done()
    await flushPromises()
    expect(wrapper!.find('form').attributes('aria-busy')).toBeUndefined()
  })

  it('routes server errors to fields and to the errors box', async () => {
    mountForm((_values, { setErrors }) => setErrors({ nick: 'Занят', '': 'Слишком часто' }, 'Не получилось'))
    await wrapper!.find('input').setValue('кот')
    await wrapper!.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper!.find('.nb-field__error').text()).toBe('Занят')
    const box = wrapper!.find('.nb-form-errors')
    expect(box.attributes('role')).toBe('alert')
    expect(box.find('.nb-form-errors__title').text()).toBe('Не получилось')
    expect(box.text()).toContain('Слишком часто')
  })

  it('routes a server error to a registered field by its path, nested ones too', async () => {
    let actions!: UiFormActions
    const Nick = defineComponent({
      setup() {
        const nick = useUiField<string>('profile.nick')
        return () => h(UiInput, { ...nick.bind.value, label: 'Ник' })
      },
    })
    wrapper = mount(
      defineComponent({
        setup: () => () =>
          h(UiForm, { onSubmit: (_v: unknown, a: UiFormActions) => (actions = a) }, {
            default: (form: { errors: string[] }) => [h(UiFormErrors, { errors: form.errors }), h(Nick)],
          }),
      }),
      { attachTo: document.body },
    )
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    actions.setErrors({ 'profile.nick': 'Занят' })
    await flushPromises()
    expect(wrapper.find('.nb-field__error').text()).toBe('Занят')
    expect(wrapper.find('.nb-form-errors').exists()).toBe(false)
  })

  it('shares a form context created by the parent', async () => {
    const onSubmit = vi.fn()
    wrapper = mount(
      defineComponent({
        setup() {
          // The parent owns the form so it can call useUiField right here.
          useForm()
          const nick = useUiField<string>('nick', required)
          return () =>
            h(UiForm, { onSubmit }, { default: () => [h(UiInput, { ...nick.bind.value, label: 'Ник' })] })
        },
      }),
      { attachTo: document.body },
    )
    await wrapper.find('input').setValue('пёс')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(onSubmit).toHaveBeenCalledWith({ nick: 'пёс' }, expect.anything())
  })
})
