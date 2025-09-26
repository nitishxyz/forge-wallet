# Mobile UI Kit — Source of Truth

This folder contains the mobile UI kit for Forge Wallet. It defines a small set of themed, composable primitives and a handful of higher‑level UI patterns. The kit is built on top of `react-native-unistyles` and a tokenized theme so design decisions remain consistent and easy to evolve.


## Overview

- Theming: Dark/Light themes powered by Unistyles + a typed token system.
- Primitives: Small, flexible building blocks (Box, Text, Button, Input, Switch, Divider, NumberInput, ProgressBar, Icon, Blur views).
- Variants: Most primitives expose consistent props like `size`, `mode`, `variant`, spacing, rounding, etc. that map directly to theme tokens.
- Composition: Higher-level components (buttons, headers, overlays, etc.) are composed from primitives and follow the same prop conventions.

Import primitives via the barrel:

```ts
import { Box, Text, Button, Input, Switch, Divider, NumberInput, ProgressBar, Icon } from "@/primitives";
```


## Project Setup and Providers

- Unistyles configuration lives in `src/utils/unistyles.ts` and is imported in `apps/mobile/index.ts`.
- Theme tokens are defined in `src/config/sizing.ts` and `src/config/theme.ts`.
- Theme runtime + persistence:
  - `src/services/theme.ts`: saves user preference (`light` | `dark` | `system`) in SecureStore and resolves system fallback.
  - `src/providers/theme-context.tsx`: exposes `currentTheme`, `changeTheme`, and `isThemeReady`; syncs Unistyles at runtime.
  - `src/providers/theme-provider.tsx`: bridges our theme into React Navigation.

Recommended app wrapper:

```tsx
// Example: wrap the app with core providers (navigation, theme, overlays, etc.)
import { RootProvider } from "@/providers/root-provider";

export default function App() {
  return (
    <RootProvider>
      {/* your app */}
    </RootProvider>
  );
}
```


## Theme System

Files:
- `src/config/theme.ts`: Builds `lightTheme` and `darkTheme` using `generateColorTheme`.
- `src/utils/colors.ts`: Generates color scales, semantic surface colors, and borders.
- `src/config/sizing.ts`: Design tokens: `sizing`, `spacing`, `radius`, `typography`, `layout`.

Key concepts:
- Base palette: `primary`, `brand`, `secondary`, `success`, `warning`, `error`, `neutral`, `contrast`, `disabled` (each expanded to `50–900`, and semantic `lightest → darkest`, plus `hover`, `pressed`).
- Text: `theme.colors.text.{default, subtle, emphasis}` always readable in both themes.
- Surfaces: `theme.colors.background.{plain, default, dim, subtle, hover, pressed, emphasis, lightest → darkest, inverse}` plus `theme.colors.border.{default, subtle, strong, focus}`.
- Tokens: consistent scales used everywhere
  - `spacing`: `xs → tera` for margins/gaps/padding
  - `radius`: `none → full`
  - `typography`: `size`, `leading`, `weight`, `family`
  - `layout.maxWidth`: simple responsive breakpoints for width constraints

Changing the theme:

```ts
import { useTheme } from "@/providers/theme-context";

const { currentTheme, changeTheme } = useTheme();
await changeTheme(currentTheme === "dark" ? "light" : "dark");
```

Adding/adjusting colors: update `base`, `text`, and `surfaces` in `src/config/theme.ts`. All components pick up changes automatically via tokens.


## Conventions and Props

Shared, predictable props across primitives:
- `size`: visual scale, typically `sm | md | lg` (or larger for typography/NumberInput).
- `mode`: semantic color intent, e.g. `brand | secondary | success | warning | error | subtle | disabled`.
- `variant`: visual style, e.g. `filled | outline | ghost | minimal`.
- Rounding: `rounded="none | sm | md | lg | xl | full"`.
- Spacing: `m, mt, mb, ml, mr, p, pt, pb, pl, pr`, and `gap` use `spacing` tokens.
- Disabled state: handled via `mode="disabled"` or `disabled` prop, depending on the component.

Under the hood, primitives are styled with `StyleSheet.create` variants from Unistyles, so props map directly to theme tokens and stay consistent.


## Primitives

### Box
Layout container with backgrounds, borders, spacing, shadows and simple animations.

```tsx
<Box
  background="subtle"
  border="thin"
  rounded="lg"
  p="md"
  gap="sm"
>
  <Text weight="semibold">Title</Text>
  <Text mode="subtle">Supporting content</Text>
</Box>
```

Props highlights:
- `background`: `plain | dim | subtle | emphasis | base | inverse | light(er|est) | dark(er|est)`
- `border`: `none | subtle | thin | thick`
- `shadow`: `none | sm | md | lg` (suppressed in dark mode by default)
- Layout: `direction`, `justifyContent`, `alignItems`, `center`, `flex`, `gap`
- Safe area: `safeArea`, `safeAreaTop`, `safeAreaBottom`
- Animation: `animation` and `animationConfig`


### Text
Typography with size/weight/leading and semantic modes.

```tsx
<Text size="lg" weight="bold">Heading</Text>
<Text mode="subtle">Secondary text</Text>
<Text inverse>On colored surface</Text>
```


### Button
Pressable with haptics and compound content. Includes `Button.Text` and `Button.Icon` subcomponents.

```tsx
<Button size="md" rounded="md" mode="brand" onPress={onPress}>
  <Button.Icon>{({ size, color }) => (
    // Any icon set
    <Feather name="send" size={size} color={color} />
  )}</Button.Icon>
  <Button.Text weight="semibold">Send</Button.Text>
</Button>

// Outline / Ghost
<Button variant="outline" mode="warning"><Button.Text>Warn</Button.Text></Button>
<Button variant="ghost" mode="subtle"><Button.Text>Ghost</Button.Text></Button>

// Haptics
<Button haptics={{ in: "selection", out: "impactLight" }}>
  <Button.Text>Tap</Button.Text>
</Button>
```


### Input
Text input with left/right accessories that follow the component’s size/mode.

```tsx
<Input
  placeholder="Search"
  size="md"
  variant="outline"
  leftAccessory={
    <Input.Accessory>
      {({ size, color }) => <Feather name="search" size={size} color={color} />}
    </Input.Accessory>
  }
  rightAccessory={
    <Input.Accessory onPress={() => setValue("")}>Clear</Input.Accessory>
  }
/>
```


### Switch
Animated toggle with semantic color modes and optional haptics.

```tsx
<Switch value={enabled} onPress={() => setEnabled((v) => !v)} mode="success" />
```


### Divider
Simple line divider with direction, thickness, variant and color.

```tsx
<Divider size="medium" variant="dashed" color="subtle" />
```


### NumberInput
Numeric entry optimized for large numeric values and currency-like inputs.

```tsx
<NumberInput
  value={amount}
  onChangeText={setAmount}
  size="giga"
  prefix="$"
  placeholder="0"
/>
```


### ProgressBar
Animated progress bar with size, mode and variant.

```tsx
<ProgressBar progress={42} mode="brand" size="md" />
```


### Icon
Unstyled wrapper to normalize icon size and theme color usage.

```tsx
<Icon icon={Feather} name="arrow-right" size="md" color="brand" />
```


### Blur/Glass Primitives
- `BlurView`: theme-aware blur using `expo-blur`.
- `BlurGradientBox`: glassmorphic background (gradient + blur) that composes `Box`.

```tsx
<BlurGradientBox rounded="xl" p="lg" shadow="md">
  <Text weight="semibold">Frosted card</Text>
</BlurGradientBox>
```


## Higher-level Components

This folder also includes composed UI like headers, overlays, modals, cards, etc. They should:
- Compose primitives (`@/primitives`).
- Expose a minimal, semantic API (e.g. `title`, `onPress`).
- Reuse shared prop names (`size`, `variant`, `mode`, spacing, `rounded`).

Examples:
- `ui/buttons/*` contains different button styles (round, action, theme switcher).
- `ui/headers/*` implements page-specific headers using primitives.
- `ui/sonner-*` overlays reuse tokens for color/spacing.


## Creating New Components

1) Start with a primitive when possible. If new, create a file in `primitives/`.
2) Define styles with `StyleSheet.create((theme, rt) => ({ ... }))`.
3) Use `variants` to map props to tokens and avoid inline styling.
4) Prefer `mode` for color intent; add to `config/theme.ts` if you need new semantic colors.
5) Keep names consistent: `size`, `mode`, `variant`, `rounded`, spacing props.
6) Compose via children or dedicated subcomponents for complex content (e.g., `Button.Text`).


## Dark Mode

- Dark/light are first-class; `ThemeContext` syncs RN Appearance + Unistyles.
- All primitives derive colors from tokens; contrast is handled internally so text/icons are readable in both themes.
- A sample switcher is in `ui/buttons/theme-switcher.tsx`:

```tsx
const { currentTheme, changeTheme } = useTheme();
await changeTheme(currentTheme === "dark" ? "light" : "dark");
```


## Notes and Tips

- Prefer importing from `@/primitives` to keep imports stable.
- Always use theme tokens (`theme.spacing`, `theme.radius`, `theme.colors`, `theme.typography`).
- If you need new tokens, add them to `src/config/sizing.ts` or `src/config/theme.ts` rather than hardcoding values.
- Haptics: Buttons and Switch support simple haptic configs via `haptics` props.
- Borders: Use `border` props from primitives or `theme.colors.border.{...}`.
- Surfaces: Use `background` prop names to communicate surface elevation/intent.


## File Map (selected)

- `primitives/`
  - `box.tsx`, `text.tsx`, `button.tsx`, `input.tsx`, `switch.tsx`, `divider.tsx`, `number-input.tsx`, `progress-bar.tsx`, `icon.tsx`, `blur-view.tsx`, `blur-gradient-box.tsx`
- `buttons/`
  - `action-button.tsx`, `round-button.tsx`, `theme-switcher.tsx`, etc.
- `headers/`, `typography/`, `sheet-navigator/`: composed patterns built from primitives.

This README is the source of truth for the mobile UI kit. As you add or adjust primitives, please update this document so product, design, and engineering stay aligned.
