---
paths:
  - "apps/mobile/**"
  - "packages/ui/**"
---

<!-- Generated from .cursor/rules/nativewind-pressable-shadow.mdc by scripts/claude-rules.mjs; edit the source, then run it with --write. -->

# NativeWind shadows on `Pressable`

## Do not

- Put NativeWind **`shadow-*`** utilities (`shadow-sm`, `shadow`, `shadow-md`, …) on **`Pressable`** from `react-native`.
- Toggle **`shadow-*` in `className`** on press/selection (e.g. selected row gets `shadow-sm`)—same failure mode.

## Why

Inside **expo-router** screens, this triggers a NativeWind CSS-interop race on press:

`Couldn't find a navigation context. Have you wrapped your app with 'NavigationContainer'?`

References: [expo/expo#38191](https://github.com/expo/expo/issues/38191), [nativewind/nativewind#1536](https://github.com/nativewind/nativewind/issues/1536).

Canonical workaround in repo: [`packages/ui/src/primitives/SegmentedControl.tsx`](../../packages/ui/src/primitives/SegmentedControl.tsx).

## Do instead

**Option A — `StyleSheet` on `Pressable` `style` (preferred for selectable rows):**

```tsx
const styles = StyleSheet.create({
  selectedShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
});

<Pressable
  style={selected ? styles.selectedShadow : undefined}
  className={selected ? 'border-primary bg-card' : 'border-border bg-card/70'}
/>
```

**Option B — shadow on a wrapping `View`**, not on `Pressable`:

```tsx
<View className="rounded-xl shadow-sm">
  <Pressable className="rounded-xl border px-3 py-3" />
</View>
```

## Review checklist

Before shipping UI with tappable/selectable cards:

- [ ] No `shadow-*` in any `Pressable` `className` (search `Pressable` + `shadow` in the diff).
- [ ] Selection state uses `StyleSheet` shadow or a parent `View` shadow.
- [ ] Match rows, segmented controls, and list tiles follow the same pattern.
