export type Size = 'sm' | 'md' | 'lg'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
export type ButtonShape = 'rect' | 'pill' | 'circle'

/** Anything a router link accepts: a path or a route location object. */
export type LinkTo = string | Record<string, unknown>

export interface ButtonProps {
  /** Native button type. Ignored for links. */
  type?: 'button' | 'submit' | 'reset'
  /** Router location: renders the configured link component (RouterLink, NuxtLink). */
  to?: LinkTo
  /** Plain URL: renders an `<a>`. */
  href?: string
  target?: string
  /** Defaults to `noopener noreferrer` when `target="_blank"`. */
  rel?: string
  variant?: ButtonVariant
  size?: Size
  /** `circle` is meant for icon-only buttons: give them an `aria-label`. */
  shape?: ButtonShape
  /** Full width. */
  block?: boolean
  loading?: boolean
  disabled?: boolean
}

export interface FieldProps {
  /** Id of the control. Generated when omitted. */
  id?: string
  label?: string
  hint?: string
  /** Error text. Rendered as text, never as HTML. */
  error?: string | null | false
  required?: boolean
  disabled?: boolean
  size?: Size
}

export interface FieldSlotProps {
  id: string
  describedBy: string | undefined
  invalid: boolean
  disabled: boolean
  required: boolean
}

export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'search'
  | 'tel'
  | 'url'
  | 'textarea'

export type InputValue = string | number | null

export interface InputProps extends FieldProps {
  modelValue?: InputValue
  type?: InputType
  name?: string
  placeholder?: string
  /** `#` is a digit, `?#` an optional digit, everything else is a literal. Example: `+7 (###) ###-##-##`. */
  mask?: string
  /** Delay before `update:modelValue`, in ms. Pending value is flushed on blur. */
  debounce?: number
  maxlength?: number
  min?: number
  max?: number
  step?: number | 'any'
  autofocus?: boolean
  readonly?: boolean
  autocomplete?: string
  inputmode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search'
  /** Textarea rows. */
  rows?: number
  /** Textarea grows with its content. */
  autogrow?: boolean
  /** Shows `length/maxlength`. Needs `maxlength`. */
  counter?: boolean
}

export type ModalType = 'center' | 'sheet'

export interface ModalProps {
  /** Opens the modal through the modal stack: `useModalStack().open(name, params)`. */
  name?: string
  /** Controlled mode: use with `v-model:open`. */
  open?: boolean
  title?: string
  /** Accessible name when there is no visible title. */
  ariaLabel?: string
  type?: ModalType
  size?: Size
  /** Overlay click and Escape do not close it; the panel shakes instead. */
  persistent?: boolean
  /** Shows the close button. */
  closable?: boolean
  closeLabel?: string
  /** Teleport target. */
  to?: string
}
