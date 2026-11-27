# ui-neobrutal

Vue 3 UI kit for WordJury: neo-brutalism (thick borders, hard offset shadows, flat colors) with Bauhaus details (circles, squares, primary colors).

The kit owns both look and behavior: focus trap, keyboard, ARIA and the modal stack are written here, not borrowed from a headless library. Runtime dependencies: none besides Vue.

## Status

`0.1.0` — skeleton and the first components:

| Component  | What it does |
| ---------- | ------------ |
| `UiButton` | Button, `<a>` or router link from one component; variants `primary` / `secondary` / `danger` / `ghost`, sizes, shapes `rect` / `pill` / `circle`, `loading`, `block` |
| `UiField`  | Label, hint, error and addons around any control; gives the control its `id`, `aria-describedby`, `aria-invalid` |
| `UiInput`  | Text, number, textarea; digit masks, debounce, length counter, autogrow, `insert()` at caret |
| `UiModal`  | Dialog or bottom sheet; `v-model:open` or a named modal in the stack; focus trap, Escape, scroll lock, `persistent` |

Composables and utilities are exported too: `useModalStack`, `useFocusTrap`, `lockScroll` / `unlockScroll`, `applyMask` / `stripMask`.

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
  },
})
```

The module auto-imports the components, links `to` buttons to `NuxtLink` and gives each request its own modal stack.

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

It validates on blur, then on every change once an error is shown.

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
pnpm test        # vitest + happy-dom
pnpm typecheck   # vue-tsc
pnpm build       # dist/: ES modules, .d.ts, styles.css
```

Commit `pnpm-lock.yaml` after the first install: CI runs `pnpm install --frozen-lockfile`.

## Next

Ported from HuntWeb UI, restyled: `Checkbox`, `Switch`, `Radio`, `Tabs`, `Toast`, `Tooltip` / `Popover` (with Floating UI for positioning), `Avatar`, `Loader`, `Pagination`, `Empty`. Then a playground page and visual regression screenshots.
