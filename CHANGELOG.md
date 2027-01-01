# Changelog

## Unreleased

### Fixed

- `Accordion` button is named by its `title`. Before, every accordion had `aria-label="Toggle"`, so a screen reader announced the same name for all of them and never the title on screen. Props and markup are unchanged. Tests that look the button up by the name `Toggle` have to use the title.
- `STATUS_TYPE` is now a value in the published package: it is exported from `colibri-ui` and `colibri-ui/Status`. Before, the types declared an enum while the build had no module for it, so an import type-checked and failed at runtime. It is a `const` object now (`STATUS_TYPE.SUCCESS` is `"success"`), and `Status` `type` accepts the plain strings without casts. New type `StatusType`; `STATUS_TYPE` stays usable as a type name. Enum-only features (`const enum` inlining, reverse mapping) are gone.
- `Sheet` and `Drawer` no longer move focus to the first field, unlock page scroll for a moment or return focus to the opener when the parent re-renders with a new `onOpenChange`, `onClose` or `onEscKeyDown`. Effects read the latest callbacks from refs; Escape calls the latest one.
- `Modal.Header` close button stays at the end of the line in RTL: with `dir="rtl"` it is on the left. Before, it stuck to the title. LTR does not change.
- `ColorPicker` custom color dialog: the close button takes its accessible name from the new label `close` (default `"Close modal"`, as before). Before, it was always in English. The key is optional in `ColorPickerLabels`.

### Added

- `ColorPicker` takes `showPalette` (default `true`). With `false` the trigger opens the custom color dialog right away, without the preset palette, for places that already show quick colors next to it. A custom trigger that is not a native button, for example `<span role="button">`, is in the Tab order and opens the dialog with Enter and Space. Turning `showPalette` off closes an open palette, so it does not reopen by itself when turned on again.
- `Slider` takes `fullWidth`: a horizontal slider stretches to the parent width. It has no effect on a vertical slider.
- `List` and `ListItem` take `renderLink`: a custom link for items with `href`, for example `next/link`, so navigation does not reload the page. `List` sets it for all items, `ListItem` overrides it for one. It gets the props the `<a>` got before (`href`, `className`, `children`, `onClick`, `tabIndex`, `aria-disabled`, `aria-current`, other anchor props); a disabled item gets no `href`. Without `renderLink` the item is still `<a href>`. Types `ListRenderLink` and `ListLinkProps`.
- `Drawer` and `Sheet` take `onClosed`: called once the closing animation has finished and the panel with its content is removed.
- `Typography` `size` takes sizes per breakpoint, mobile first: `size={{ base: "xs", sm: "m" }}` is `xs` below `sm` (40rem) and `m` from it. `base` applies to every width, a breakpoint from its width up (`BREAKPOINTS`); any size name works at any breakpoint, and the sizes' own mobile steps (`h1`…`h5`, `display-*`) still apply inside them. A breakpoint size replaces the previous one completely: weight and letter spacing it does not set come from the parent, not from the smaller size; an explicit `fontWeight` still wins. A plain string works as before. Type `TypographyResponsiveSize`.

- `Typography` takes `lines`: the text is limited to that many lines and the last one ends with an ellipsis.
- Theme tokens `font-size-h{1…5}-mobile` and `line-height-h{1…5}-mobile`.
- `Typography` sizes `display-s`, `display-m` and `display-l` for hero headings above `h1`: 56/64, 72/80 and 88/96 px (font size / line height), and 40/48, 48/56 and 56/64 px below `md` (48rem). They use their own tokens `font-size-display-{s,m,l}`, `line-height-display-{s,m,l}` and the `-mobile` pairs; `display-sm`…`display-xl` and their tokens do not change.
- Icons `Book`, `Bug`, `Comment`, `Console`, `Cookie`, `Copyright`, `CurrencyGbp`, `Github` and `SignIn`. All take the text color (`currentColor`) except `Bug`, which keeps its own colors.

### Changed

- `Slider` is never wider than its parent (`max-width: 100%`): in a narrower container the track shrinks instead of overflowing. The default length (`20rem`, `16rem` for `s`, `24rem` for `l`) does not change.
- A horizontal `Slider` whose ticks have labels, or with `showValue`, now includes the captions in its size: it reserves space below the track for the caption line (1.75rem) and `--slider-caption-inset` (`var(--space-4)`) on each side, so the edge labels no longer stick out. The overall length stays the same and the track gets shorter by the insets. Wrappers like `px-4 pb-4` added to make room for the captions can be removed.
- **Breaking:** icon `Exit` is renamed to `SignOut`.
- **Breaking:** icons `Plus` (was 18×18) and `ArrowNext` (was 10×16) are now 24×24 by default, like the other icons.
- Icons `Bug`, `Cart`, `Copy`, `Plus` and `User` keep about 2px of padding inside the 24px box, like the other icons; `Pipette` is centered. `Cart` has a square `viewBox`.
- **Breaking:** components set no `data-testid` of their own, and every component puts the `data-testid` it is given on its root element (type `TestIdProps`). Fields (`Input`, `TextArea`, `Autocomplete`, `NumberInput`, `CodeField`, `Dropzone`) put it on the native control, as before. Removed defaults: `Button` (`button`), `MenuItem` (`menuitem`), `TextArea` (`textarea`), `Select` (`base-input`), `Avatar` (`avatar`), `Badge` (`badge`, on the count), `Chip` (`chip`), `Dropdown` (`popper-container`, `overlay-container`). Find these by role or text instead (`getByRole("menuitem")`, `getByRole("menu")` for an open `Dropdown`).
- **Breaking:** `Chip` `testID`, `InputRadio` `testid` and `RadioGroup` `Radio` `testId` are replaced by `data-testid`.
- `Accordion`, `Checkbox`, `ColorPicker`, `Counter`, `Datepicker`, `DotsLoader`, `Grid`, `Menu`, `Modal` (on the dialog), `MultiSelect`, `Select`, `Separator`, `SkeletonRect`, `SkeletonText`, `Status`, `TimeSelect` and `FormField` now take `data-testid`; before, it was dropped.
- `Dropdown` and `Tooltip` have no root of their own: their `data-testid` names the floating panel, which is in the DOM only while open (type `PopupTestIdProps`). The trigger is your element and keeps its own `data-testid`: `<Dropdown data-testid="sort-menu" overlay={…}><Button data-testid="sort">Sort</Button></Dropdown>`.
- `Typography` sizes `h1`…`h5` get smaller below `md` (48rem): 32/40, 28/36, 24/32, 20/28 and 18/26 px (font size / line height). From 48rem up they stay the same. `h6` and `xs`/`s`/`m`/`l` do not change.
- `Typography` sets the font family by size: `xs`/`s`/`m`/`l` and `text-*` use `--font-family-body`; `h1`…`h6`, `heading-*` and `display-*` use `--font-family-display`. Without `size` the font is inherited, as before.

### Fixed

- `Input` and `TextArea` with `disabled` now disable the native `<input>` / `<textarea>`. Before, `disabled` only styled the field and covered it with a click-blocking layer: the field was still reachable with Tab, editable from the keyboard and announced as enabled by screen readers.

## 0.8.82

### Fixed

- A modal `Sheet` now joins the same stack as `Modal` while it is open, so only the topmost layer reacts to Escape and Tab. Before, a `Sheet` opened over a `Modal` closed both on Escape, and the `Modal` focus trap pulled Tab focus out of the `Sheet`. A non-modal `Sheet` does not join the stack and leaves Escape to an open `Modal`.
- `Modal` and `Sheet` ignore an Escape that another layer already handled (`event.defaultPrevented`), and `Modal` now calls `preventDefault()` on the Escape that closes it.

## 1.0.0 (unreleased)

Release this as a major version: the breakpoint change below is breaking.

### Breaking changes

Breakpoints now use one fixed set of values in `rem`, the same as the Tailwind CSS defaults (Tailwind is not a dependency). See the "Breakpoints" section in the README.

| Name  | Value   | px   |
| ----- | ------- | ---- |
| `sm`  | `40rem` | 640  |
| `md`  | `48rem` | 768  |
| `lg`  | `64rem` | 1024 |
| `xl`  | `80rem` | 1280 |
| `2xl` | `96rem` | 1536 |

- Removed `xs` (320px) and `hd` (2560px).
- Changed the values of `sm`, `md`, `lg` and `xl`; added `2xl`.
- The default export `Breakpoints` from `Theme/breakpoints` (with `values`, `up`, `under`, `between`) is replaced by `BREAKPOINTS` and `media`.
- `under` is renamed to `down`.
- `media.*` returns a bare range query, for example `(width >= 48rem)`, without the `@media ` prefix and without the `isMedia` argument. `between` takes two arguments instead of a tuple.
- Queries use range syntax: `up` is `(width >= X)` instead of `(min-width: Xpx)`; `down` is `(width < X)` instead of `(max-width: X - 1px)`.
- `useMediaSizes` passes `media` to a callback instead of the old `Breakpoints` object.
- `Modal` switches between the mobile and desktop layouts at `lg` (1024px) instead of 1075px.

### ⚠️ Same names, different sizes: no type error

`sm`, `md`, `lg` and `xl` still exist, so code like `bp.up("md")` keeps compiling, but the edge moves silently. Map by value, not by name:

| Old call      | Old edge | Same call now   | Use instead  | New edge |
| ------------- | -------- | --------------- | ------------ | -------- |
| `up("sm")`    | 680px    | 640px (−40px)   | `up("sm")`   | 640px    |
| `up("md")`    | 1075px   | 768px (−307px)  | `up("lg")`   | 1024px   |
| `up("lg")`    | 1450px   | 1024px (−426px) | `up("xl")`   | 1280px   |
| `up("xl")`    | 1920px   | 1280px (−640px) | `up("2xl")`  | 1536px   |
| `under("md")` | < 1075px | —               | `down("lg")` | < 1024px |

The same mapping applies to `down` / `between` and to `useMediaSizes` callbacks.

### Changed

- `useMediaSizes` is built on `useSyncExternalStore`. It returns `false` on the server and during hydration and the real value right after, so the first client render matches the server render. It subscribes to `matchMedia` once per query instead of on every render.

### Fixed

- The ESM build did not emit the public entries' `index.js` correctly: `esm/Theme/index.js` exported only `THEMES` (not `BREAKPOINTS` / `media`), and 13 entries (`Autocomplete`, `Calendar`, `Card`, `CodeField`, `Drawer`, `Dropzone`, `Editable`, `Icons`, `List`, `NumberInput`, `Progress`, `Rating`, `Slider`) had no `esm/<Entry>/index.js` at all, so `colibri-ui/<Entry>` failed in bundlers that use the `module` field. Every public entry is now a Rollup input, and `yarn build` checks the built CJS and ESM entries against their `.d.ts`.

### Added

- `BREAKPOINTS`, `media` and the `BreakpointName` and `Media` types are exported from the package root and from `colibri-ui/Theme`.
- A stylelint rule and a test reject `min-width` / `max-width` and width values outside the table in the kit CSS.

### Migration

| Old                                                      | New                                               |
| -------------------------------------------------------- | ------------------------------------------------- |
| `import Breakpoints from "colibri-ui/Theme/breakpoints"` | `import { BREAKPOINTS, media } from "colibri-ui"` |
| `Breakpoints.values.xs` (320)                            | removed: base styles, below `sm`                  |
| `Breakpoints.values.sm` (680)                            | `BREAKPOINTS.sm` (40rem, 640px)                   |
| `Breakpoints.values.md` (1075)                           | `BREAKPOINTS.lg` (64rem, 1024px)                  |
| `Breakpoints.values.lg` (1450)                           | `BREAKPOINTS.xl` (80rem, 1280px)                  |
| `Breakpoints.values.xl` (1920)                           | `BREAKPOINTS["2xl"]` (96rem, 1536px)              |
| `Breakpoints.values.hd` (2560)                           | removed: use `2xl`                                |
| `Breakpoints.up("md")`                                   | `` `@media ${media.up("lg")}` ``                  |
| `Breakpoints.up("md", false)`                            | `media.up("lg")`                                  |
| `Breakpoints.under("md")`                                | `` `@media ${media.down("lg")}` ``                |
| `Breakpoints.between(["sm", "md"])`                      | `` `@media ${media.between("sm", "lg")}` ``       |
| `useMediaSizes((bp) => bp.up("md"))`                     | `useMediaSizes((bp) => bp.up("lg"))`              |
| `@media (min-width: 1075px)`                             | `@media (width >= 64rem)`                         |
| `@media (max-width: 1074px)`                             | `@media (width < 64rem)`                          |

The old names no longer match the old sizes: old `md` (1075px) is closest to new `lg`, not new `md` (768px). Map by value, not by name.
