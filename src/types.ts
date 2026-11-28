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
  /** Teleport target. Default: `teleportTo` from the config. An empty string renders in place. */
  to?: string
}

/** Pixel size or one of the kit sizes. */
export type SizeOrPx = Size | number

export interface LoaderProps {
  /** `spinner`: a turning ring. `shapes`: circle, square and triangle hopping in turn. */
  type?: 'spinner' | 'shapes'
  size?: SizeOrPx
  /** Accessible name. Defaults to `labels.loading`. */
  label?: string
  /** Hidden from assistive tech: for loaders inside a control that already says it is busy. */
  decorative?: boolean
  /** `center`: block, centered. `overlay`: covers the nearest positioned ancestor. */
  position?: 'inline' | 'center' | 'overlay'
}

/** Stroke path on a 24×24 grid, or a filled one. Rendered through `d` only, never as markup. */
export type IconDefinition = string | { d: string; fill?: boolean }

export interface IconProps {
  name: string
  /** Pixels. */
  size?: number
  /** Accessible name. Without it the icon is decorative and hidden from assistive tech. */
  label?: string
}

export interface AvatarProps {
  src?: string | null
  /** Person's name: alt text and initials when there is no picture. */
  name?: string
  size?: SizeOrPx
  shape?: 'circle' | 'square'
  to?: LinkTo
  href?: string
  target?: string
}

/** Value a checkbox or switch writes to its model. */
export type ChoiceValue = string | number | boolean | null | Record<string, unknown>

export interface CheckboxProps {
  /** `boolean`, `trueValue`/`falseValue`, or an array of `value`s for a group. */
  modelValue?: ChoiceValue | ChoiceValue[]
  /** Item value when the model is an array. */
  value?: ChoiceValue
  trueValue?: ChoiceValue
  falseValue?: ChoiceValue
  id?: string
  name?: string
  label?: string
  hint?: string
  error?: string | null | false
  required?: boolean
  disabled?: boolean
  size?: Size
  /** Mixed state for "select all". Cleared by the next click. */
  indeterminate?: boolean
}

export interface SwitchProps extends Omit<CheckboxProps, 'indeterminate' | 'value'> {
  /** Shows a loader in the thumb and blocks toggling, for settings saved on the server. */
  loading?: boolean
}

export type SelectOption = string | number | Record<string, unknown>

export interface SelectProps extends FieldProps {
  modelValue?: unknown
  options: readonly SelectOption[]
  /** Key of the value in object options. Primitive options are their own value. */
  optionValue?: string
  /** Key of the text in object options. */
  optionLabel?: string
  /** Key of a boolean that disables an option. */
  optionDisabled?: string
  name?: string
  placeholder?: string
  /** Shows a button that sets the model to `null`. */
  clearable?: boolean
}

export interface TabOption {
  value: string | number
  label: string
  disabled?: boolean
}

export interface TabsProps {
  modelValue?: string | number
  options: readonly (TabOption | string)[]
  /** `segmented`: one bordered strip. `line`: separate tabs on a rule. */
  variant?: 'segmented' | 'line'
  size?: Size
  /** Tabs share the full width. */
  block?: boolean
  disabled?: boolean
  /** Accessible name of the tab list. */
  ariaLabel?: string
}

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface TooltipProps {
  /** Tooltip text. Or use the `content` slot. */
  text?: string
  placement?: TooltipPlacement
  /** Delay before showing on hover, ms. Focus shows it at once. */
  delay?: number
  disabled?: boolean
  /** Wrapper element around the activator. */
  tag?: string
}

export type NotificationType = 'success' | 'error' | 'warning' | 'info'

export interface NotificationOptions {
  message: string
  body?: string
  type?: NotificationType
  /** ms; `0` keeps it until closed. Defaults: 5000, errors stay. */
  duration?: number
  /** Clicking the notification. It closes afterwards. */
  onClick?: () => void
  onClose?: () => void
}

export interface ConfirmOptions {
  title: string
  text?: string
  confirmLabel?: string
  cancelLabel?: string
  /** Confirm button variant. */
  variant?: ButtonVariant
  /**
   * Runs on confirm while the button shows a loader; the dialog closes when it settles.
   * If it throws, the dialog stays open and the promise from `confirm()` keeps waiting.
   */
  action?: () => unknown
}

/** Server errors: per field (`{ nick: 'Taken' }`), or a plain list for the whole form. */
export type FormErrorsInput = Record<string, string | string[] | undefined> | string[]

export interface UiFormActions {
  /** Field keys go to their fields; unknown keys and lists go to the form errors box. */
  setErrors: (errors: FormErrorsInput, title?: string) => void
  reset: () => void
}

/** Kit colors for badges, cards and progress fills. */
export type UiColor = 'neutral' | 'yellow' | 'red' | 'blue' | 'green' | 'pink' | 'ink'

export interface BadgeProps {
  color?: UiColor
  /** `solid`: filled. `outline`: white with a colored marker. */
  variant?: 'solid' | 'outline'
  size?: 'sm' | 'md'
  shape?: 'rect' | 'pill'
  /** Icon name in front of the text. */
  icon?: string
  /** Shows a remove button (chips). Emits `remove`. */
  removable?: boolean
  /** Accessible name of the remove button. Default: `labels.remove` + the text. */
  removeLabel?: string
  disabled?: boolean
}

export type SegmentedValue = string | number | boolean

export interface SegmentedOption {
  value: SegmentedValue
  label: string
  icon?: string
  disabled?: boolean
}

export interface SegmentedProps {
  modelValue?: SegmentedValue | null
  options: readonly (SegmentedOption | string)[]
  /** Visible label in front of the control; also its accessible name. */
  label?: string
  /** Accessible name when there is no visible label. */
  ariaLabel?: string
  size?: Size
  /** Segments share the full width. */
  block?: boolean
  disabled?: boolean
  /** Hidden input for native form submits. */
  name?: string
}

export interface ComboboxProps extends FieldProps {
  modelValue?: unknown
  options: readonly SelectOption[]
  optionValue?: string
  optionLabel?: string
  optionDisabled?: string
  name?: string
  placeholder?: string
  clearable?: boolean
  readonly?: boolean
  /** Typed text that matches no option becomes the value (a string). */
  allowCustom?: boolean
  /** Local filtering. `false` shows `options` as given: filter them yourself on `search`. */
  filter?: ((option: SelectOption, query: string, label: string) => boolean) | false
  /** Shows a loader in the list, for options fetched on `search`. */
  loading?: boolean
  /** Text when nothing matches. Default `labels.noResults`. */
  noResultsText?: string
}

export interface TagInputProps extends FieldProps {
  modelValue?: string[]
  placeholder?: string
  /** One hidden input per tag with this name. */
  name?: string
  /** Offered while typing; picked with arrows and Enter. */
  suggestions?: readonly string[]
  /** Most tags; shows a `n/max` counter. */
  max?: number
  /** Longest tag, characters. */
  maxlength?: number
  /** Same tag twice, compared case-insensitively. Default `false`. */
  allowDuplicates?: boolean
  readonly?: boolean
  /** Return an error text to reject a tag (shown through `reject`). */
  validate?: (tag: string) => string | true
}

export type TagRejectReason = 'duplicate' | 'max' | 'invalid'

export type DeltaFormat = 'signed' | 'arrow'

export interface DeltaProps {
  value: number
  /** `signed`: +12 / −5. `arrow`: ↑3 / ↓2, for places. */
  format?: DeltaFormat
  /** Lower is better (rank number, time): flips the colors, not the sign. */
  invert?: boolean
  /** Text after the number: «+12 мастерства». */
  suffix?: string
  size?: 'sm' | 'md'
}

export interface StatProps {
  label: string
  value?: string | number
  /** Small text after the value: «из 48». */
  unit?: string
  hint?: string
  /** Change shown next to the value. */
  delta?: number | null
  deltaFormat?: DeltaFormat
  deltaInvert?: boolean
  size?: Size
}

export interface ProgressProps {
  /** `null` makes it indeterminate. */
  value?: number | null
  max?: number
  label?: string
  /** Accessible name when there is no visible label. */
  ariaLabel?: string
  /** Text on the right and for assistive tech. Default «7 of 20». */
  valueText?: string
  /** Hides the visible value text (assistive tech still gets it). */
  hideValue?: boolean
  color?: Exclude<UiColor, 'neutral'>
  size?: Size
  /** Draws a tick between units: «7 из 20» as 20 cells. Up to 50. */
  segmented?: boolean
}

export type SortDir = 'asc' | 'desc'

export interface TableSort {
  key: string
  dir: SortDir
}

export type TableRow = Record<string, unknown>

export interface TableColumn<Row = TableRow> {
  key: string
  label: string
  align?: 'left' | 'center' | 'right'
  /** CSS width: `80` is px. */
  width?: string | number
  sortable?: boolean
  /** Direction of the first click. Default `asc`. */
  sortFirst?: SortDir
  /** Value to sort by, when not `row[key]`. */
  sortBy?: (row: Row) => unknown
  /** Cell text, when not `row[key]`. Or use the `cell-<key>` slot. */
  format?: (value: unknown, row: Row) => string
  /** Header text for assistive tech only (avatar or action columns). */
  hideLabel?: boolean
}

export interface TableProps<Row = TableRow> {
  columns: readonly TableColumn<Row>[]
  rows: readonly Row[]
  /** Key of the row id, or a function. Default `id`. */
  rowKey?: string | ((row: Row) => string | number)
  /** Row key (or keys) to highlight: the player's own row. */
  highlight?: string | number | readonly (string | number)[] | null
  /** Accessible name of the table. Visually hidden unless `captionVisible`. */
  caption?: string
  captionVisible?: boolean
  /** Header sticks while scrolling. Default `true`. */
  stickyHeader?: boolean
  /** Distance from the viewport top for the sticky header (an app bar above it). `64` is px. */
  stickyTop?: string | number
  /** Scrolls inside the table instead of the page. `480` is px. */
  maxHeight?: string | number
  /** `v-model:sort`. */
  sort?: TableSort | null
  /** Do not sort rows here, only emit `update:sort` (server sorting). */
  manualSort?: boolean
  loading?: boolean
  /** Skeleton rows while `loading` with no rows. */
  skeletonRows?: number
  density?: 'compact' | 'normal'
  /** Floating «to my row» button when the highlighted row is out of view. Default `true`. */
  jumpButton?: boolean
  jumpLabel?: string
  /** Text when there are no rows. Or use the `empty` slot. */
  emptyText?: string
}

export interface AlertProps {
  type?: NotificationType
  title?: string
  /** Icon name, or `false` for none. Default: by type. */
  icon?: string | false
  /** Shows a loader instead of the icon: «переподключаемся». */
  loading?: boolean
  closable?: boolean
  closeLabel?: string
  /** Full-width colored strip for the top of a page. */
  banner?: boolean
}

export interface MenuItem {
  label: string
  icon?: string
  to?: LinkTo
  href?: string
  target?: string
  danger?: boolean
  disabled?: boolean
  onSelect?: () => void
}

export interface MenuSeparator {
  type: 'separator'
}

export interface MenuGroupLabel {
  type: 'label'
  label: string
}

export type MenuEntry = MenuItem | MenuSeparator | MenuGroupLabel

/** Bound on the menu trigger: `<UiButton v-bind="props">`. */
export interface MenuTriggerProps {
  'id': string
  'aria-haspopup': 'menu'
  'aria-expanded': boolean
  'aria-controls': string | undefined
  'disabled': boolean | undefined
  'onClick': () => void
  'onKeydown': (event: KeyboardEvent) => void
}

export interface MenuProps {
  items: readonly MenuEntry[]
  side?: 'top' | 'bottom'
  align?: 'start' | 'center' | 'end'
  /** Accessible name of the menu. Default: the trigger's text. */
  ariaLabel?: string
  disabled?: boolean
}

export interface SkeletonProps {
  shape?: 'text' | 'rect' | 'circle'
  /** CSS width: `120` is px. Default: full width (text, rect) or the height (circle). */
  width?: string | number
  height?: string | number
  /** Text lines; the last one is shorter. */
  lines?: number
}

/** Spacing step (`--nb-space-*`) or pixels. */
export type Space = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number

export interface CardProps {
  tag?: string
  title?: string
  /** Heading element of the title. */
  titleTag?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p'
  padding?: Space
  color?: Exclude<UiColor, 'ink'> | 'paper'
  shadow?: 'none' | 'sm' | 'md' | 'lg'
}

export interface StackProps {
  tag?: string
  gap?: Space
  align?: 'stretch' | 'start' | 'center' | 'end'
}

export interface ClusterProps {
  tag?: string
  gap?: Space
  align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch'
  justify?: 'start' | 'center' | 'end' | 'between'
  /** Default `true`. */
  wrap?: boolean
}
