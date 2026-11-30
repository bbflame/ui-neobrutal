# Changelog

## Unreleased

- Icons: `menu`, `volume-on`, `volume-off`.
- `UiField`: `below` slot under the control, aligned to the end.
- `UiInput`: a textarea's length counter goes under the field (`below`) instead of an addon column that took its width on narrow screens; one-line inputs keep the counter inside.
- New components: `UiBadge`, `UiSegmented`, `UiCombobox`, `UiTagInput`, `UiStat`, `UiDelta`, `UiProgress`, `UiTable`, `UiAlert`, `UiMenu`, `UiSkeleton`, `UiCard`, `UiStack`, `UiCluster`.
- Tokens: spacing steps `--nb-space-xs…xl` (4/8/16/24/40).
- Config labels: `remove`, `noResults`, `jumpToRow`, `empty`, `increase`, `decrease`, `of`. The Nuxt module's `labels` option takes any of `UiLabels`.
- `useAnchor`: `align` (`start` / `center` / `end`) for top and bottom popups. New `useOutsidePress`.
- New components: `UiLoader`, `UiIcon`, `UiAvatar`, `UiCheckbox`, `UiSwitch`, `UiSelect`, `UiTabs`, `UiTooltip`, `UiNotifications` (+ `useNotify`), `UiConfirm` (+ `useConfirm`), `UiFormErrors`; `UiForm` in `ui-neobrutal/vee-validate`.
- `UiButton` loading: a turning ring (`UiLoader`) instead of a square that turned in 90° steps and so looked still; a loading button keeps its colors.
- Config: `icons`, more `labels` (`loading`, `confirm`, `cancel`, `clear`, `selectPlaceholder`, `formErrors`, `notifications`).
- `useAnchor`: positioning for popups without a runtime dependency.
- Nuxt module: auto-imports the new components; `form: true` adds `UiForm`.
- Playground (`pnpm dev`): a page per component with a settings panel, plus a tokens page.
- `useUiField` binding: `onUpdate:modelValue` takes `unknown`, so it spreads onto `UiInput` (which emits `string | number | null`) without a type error.
- Nuxt module: `dist/nuxt.d.ts` is emitted again.
- Config `teleportTo` (default `body`) for modals, popups and notifications; the Nuxt module sets `#teleports`, the only target Nuxt renders on the server. `UiTooltip` renders its tooltip only after mount. Fixes hydration mismatches on SSR pages.
- `UiTabs`: arrow keys focus the tab by id (v-for refs could be out of order after the options changed). Without a panel it is a `radiogroup` of `radio`s, with nothing checked until a value is set.
- `UiNotifications`: two always-present live regions, polite and assertive (errors); items have no `role`, so they are not announced twice.
- `UiSelect`: the list is named by the trigger (`aria-labelledby`), so it has a name without `label`.
- `UiTooltip`: hoverable (WCAG 1.4.13): it hides after a short delay that the pointer on the tooltip cancels.
- `UiForm.setErrors`: matches errors to registered vee-validate fields, so nested paths like `profile.nick` reach their field.

## 0.1.0

- Project skeleton: Vite library build (ES modules, types, single `styles.css`), Vitest with happy-dom, vue-tsc, GitHub Actions CI.
- Design tokens for neo-brutalism with Bauhaus details.
- `UiButton`, `UiField`, `UiInput`, `UiModal`.
- `useModalStack`, `useFocusTrap`, scroll lock, digit masks.
- Optional vee-validate adapter (`ui-neobrutal/vee-validate`) and Nuxt module (`ui-neobrutal/nuxt`).
