# ui-neobrutal

Vue 3 UI kit for WordJury: neo-brutalism (thick borders, hard offset shadows, flat colors) with Bauhaus details (circles, squares, primary colors).

The kit owns both look and behavior: focus trap, keyboard, ARIA and the modal stack are written here, not borrowed from a headless library. Runtime dependencies: none besides Vue.

## Status

`0.1.0` and unreleased:

| Component  | What it does |
| ---------- | ------------ |
| `UiButton` | Button, `<a>` or router link from one component; variants `primary` / `secondary` / `danger` / `ghost`, sizes, shapes `rect` / `pill` / `circle`, `loading` with a turning ring, `block` |
| `UiField`  | Label, hint, error and addons around any control; gives the control its `id`, `aria-describedby`, `aria-invalid` |
| `UiInput`  | Text, number, textarea; digit masks, debounce, length counter (under a textarea), autogrow, `insert()` at caret |
| `UiSelect` | Select-only combobox: arrows, Home/End, PageUp/PageDown, typeahead; object or primitive options, `clearable`, option slot |
| `UiCheckbox` | Boolean, `trueValue` / `falseValue`, or a group sharing one array `v-model`; `indeterminate` |
| `UiSwitch` | `role="switch"`; `loading` keeps it focusable and shows a loader in the thumb while saving |
| `UiTabs`   | Tabs with roving focus and automatic activation; `segmented` / `line`; panel slot |
| `UiTooltip` | On hover (delayed), focus and tap; Escape hides it; flips when it does not fit |
| `UiModal`  | Dialog or bottom sheet; `v-model:open` or a named modal in the stack; focus trap, Escape, scroll lock, `persistent` |
| `UiConfirm` | Yes/no dialog; `await useConfirm()({ title })`, optional async `action` with a loader |
| `UiNotifications` | Host for `useNotify()`: success / error / warning / info, pause on hover, errors stay until closed |
| `UiFormErrors` | Box for errors that belong to no single field |
| `UiForm`   | From `ui-neobrutal/vee-validate`: submit with validation, server errors routed to fields, focus on the first invalid field |
| `UiLoader` | Ring or Bauhaus shapes; a status with a name, or decorative inside controls |
| `UiIcon`   | Built-in stroke icons on a 24 grid, app icons through the `icons` option |
| `UiAvatar` | Picture with initials fallback, color picked from the name, optional link |
| `UiCombobox` | Editable combobox: filters as you type, `allowCustom`, `filter: false` + `@search` + `loading` for server search |
| `UiTagInput` | Chips from typed text: Enter / comma / paste, suggestions, `max`, `maxlength`, `validate`, duplicates rejected (`@reject`) |
| `UiSegmented` | Radio group as a segmented control; string, number or boolean values (`Да / Нет`, `RU / EN`) |
| `UiMenu` | Menu button: `#trigger="{ props }"`, roving focus, typeahead, links via `to` / `href`, separators, group labels, header slot |
| `UiTable` | Sticky header (to the page or inside `maxHeight`), own row `highlight` with a «to my row» button, sorting (`v-model:sort`, `manualSort`), skeleton rows, `cell-*` / `head-*` slots |
| `UiAlert` | Inline message or full-width `banner`; `loading` for «reconnecting», actions slot, `closable` |
| `UiBadge` | Labels and chips: 7 colors, `solid` / `outline`, `pill`, `removable` |
| `UiStat` / `UiDelta` | A number with label and unit; change as `+12` / `−5` or `↑3` (read as «up 3»), `invert` when lower is better |
| `UiProgress` | Progress bar with label and value text, `segmented` ticks, indeterminate |
| `UiSkeleton` | Text lines, rect, circle placeholders; decorative, pair with `aria-busy` |
| `UiCard` | Panel with title, actions, footer; colors, shadow, padding steps |
| `UiStack` / `UiCluster` | Column and wrapping row with `--nb-space-*` gaps |

Composables and utilities are exported too: `useModalStack`, `useNotify`, `useConfirm`, `useFocusTrap`, `useAnchor`, `useOutsidePress`, `lockScroll` / `unlockScroll`, `applyMask` / `stripMask`.

Notifications and confirms need their hosts once in the app root:

```vue
<UiNotifications />
<UiConfirm />
```

## Install

The package is not published. From the app:

```bash
# while developing both side by side
pnpm add ui-neobrutal@link:../ui-neobrutal

# or from GitHub (the package builds itself in `prepare`)
pnpm add github:bbflame/ui-neobrutal
```

pnpm 10 does not run dependency build scripts by default. For the GitHub install, allow it in the app's `package.json`:

```json
{ "pnpm": { "onlyBuiltDependencies": ["ui-neobrutal"] } }
```

### Nuxt

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['ui-neobrutal/nuxt'],
  uiNeobrutal: {
    prefix: 'Ui',          // UiButton, UiInput…
    css: true,             // adds ui-neobrutal/styles.css
    labels: { close: 'Закрыть' },
    form: true,            // auto-imports UiForm from ui-neobrutal/vee-validate
    teleportTo: '#teleports', // default; the only teleport target Nuxt renders on the server
  },
})
```

The module auto-imports the components, links `to` buttons to `NuxtLink` and gives each request its own modal stack and notifier.

### Plain Vue

```ts
import { createApp } from 'vue'
import { UiNeobrutal } from 'ui-neobrutal'
import 'ui-neobrutal/styles.css'

createApp(App).use(UiNeobrutal, { labels: { close: 'Закрыть' } }).mount('#app')
```

### Fonts

Fonts are not bundled. The tokens expect **Unbounded** (display) and **Onest** (body), both with Cyrillic; anything else falls back to `system-ui`. Load them in the app, or override `--nb-font-display` / `--nb-font-body`.

## Usage

```vue
<script setup lang="ts">
const word = ref('')
const voteOpen = ref(false)
</script>

<template>
  <UiInput
    v-model="word"
    label="Твоё слово"
    hint="Одно слово, без пробелов"
    :maxlength="24"
    counter
    autofocus
  />
  <UiButton :disabled="!word" @click="voteOpen = true">Отправить</UiButton>

  <UiModal v-model:open="voteOpen" title="Голосование">
    Выбери лучшее слово раунда.
    <template #footer="{ close }">
      <UiButton variant="secondary" @click="close">Отмена</UiButton>
      <UiButton>Голосовать</UiButton>
    </template>
  </UiModal>
</template>
```

Named modals, opened from anywhere:

```ts
const modals = useModalStack()
modals.open('result', { winner: 'пельмень' })
```

```vue
<UiModal name="result" title="Итоги раунда" v-slot="{ params }">
  Победило слово «{{ params.winner }}»
</UiModal>
```

### vee-validate

Optional. `useUiField` returns a binding to spread on `UiInput`:

```ts
import { useUiField } from 'ui-neobrutal/vee-validate'

const nick = useUiField<string>('nick', (v) => (v?.length ?? 0) >= 3 || 'Минимум 3 символа')
```

```vue
<UiInput v-bind="nick.bind.value" label="Ник" />
```

It validates on blur, then on every change once an error is shown. It works the same on `UiSelect`, `UiCheckbox` and `UiSwitch` (use `useUiField<boolean>` for the last two).

`UiForm` wraps the fields. If the component that calls `useUiField` also calls vee-validate's `useForm()`, the form uses that context:

```vue
<UiForm v-slot="form" @submit="save">
  <UiFormErrors :errors="form.errors" :title="form.title" />
  <UiInput v-bind="nick.bind.value" label="Ник" />
  <UiButton type="submit" :loading="form.submitting">Создать</UiButton>
</UiForm>
```

`save(values, { setErrors, reset })` may return a promise: `submitting` stays true until it settles. `setErrors({ nick: 'Занят', '': 'Слишком часто' }, 'Не получилось')` puts known keys on their fields and the rest into `UiFormErrors`.

## Theming

Everything is a CSS custom property in [`src/styles/tokens.css`](src/styles/tokens.css). Override on `:root` or on any wrapper:

```css
:root {
  --nb-color-primary: var(--nb-pink);
  --nb-border-width: 4px;
  --nb-shadow-x: 6px;
  --nb-shadow-y: 6px;
}
```

Class names follow BEM with the `nb-` prefix (`nb-button--primary`, `nb-field__control`), so app styles can target any part.

## Rules for components

- No `v-html`. Text from props and slots is rendered as text: players type the words.
- Every interactive part works from the keyboard and has an accessible name.
- Volume comes from borders and hard shadows; no blur, no gradients.
- `prefers-reduced-motion` turns transitions off.
- Each component has tests for behavior, ARIA and edge cases.

## Development

```bash
pnpm install
pnpm dev         # playground on http://localhost:5173
pnpm test        # vitest + happy-dom
pnpm typecheck   # vue-tsc
pnpm build       # dist/: ES modules, .d.ts, styles.css
```

### Playground

`playground/` is a small Vite app for trying components by hand, like a storybook. Each component gets a page with a settings panel that drives its props, a live instance and the emitted values. It imports the kit from `src/`, so edits hot-reload.

A new section is one line in `playground/sections.ts` plus `playground/pages/<name>.vue`. `vue-router` is a dev dependency for the playground only; the kit itself still depends on nothing but Vue.

Commit `pnpm-lock.yaml` after the first install: CI runs `pnpm install --frozen-lockfile`.

### Table: sticky header and wide tables

By default the header sticks to the page (`stickyTop` leaves room for an app bar), so the table wrapper has no overflow and a table wider than its container overflows it. For wide admin tables pass `maxHeight` (the table scrolls inside, both ways) or `:sticky-header="false"` (it scrolls sideways).

```vue
<UiTable :columns="columns" :rows="rating" :highlight="me.id" :sticky-top="64" caption="Рейтинг недели">
  <template #cell-delta="{ row }"><UiDelta :value="row.delta" size="sm" /></template>
</UiTable>
```

## Next

`Radio`, `Popover`, `Pagination`, `Empty`. Then visual regression screenshots of the playground pages.

Popups are positioned by the kit's own `useAnchor` (flip and clamp), not Floating UI, so the kit still depends on nothing but Vue.
