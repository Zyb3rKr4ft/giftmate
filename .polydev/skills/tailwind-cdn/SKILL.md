---
name: tailwind-cdn
description: Use when a page gets Tailwind CSS from a CDN script (no npm build, no Vite): plain HTML, PHP, Express, Django or Flask templates, or when the user says "Tailwind via CDN". Gives the v4 browser script, theme setup in a text/tailwindcss style block, and the v3 classes and config to avoid.
---

# Tailwind CSS v4 from a CDN (no build step)

## Add it

Put ONE script in `<head>` of the base layout:

```html
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
```

- Do NOT use `https://cdn.tailwindcss.com` (that is Tailwind v3) and do NOT write `tailwind.config = { ... }` or a `tailwind.config.js` (v3 only).
- If the project already has Tailwind through npm/Vite (a `package.json` with `tailwindcss`), follow that setup instead (`@import "tailwindcss";` in the CSS file) and do not add the CDN script.
- The CDN build compiles in the browser: fine for prototypes and small sites. For a production site suggest a build step.

## Customise the theme

Theme and custom utilities go in a style block of type `text/tailwindcss`, never in JavaScript:

```html
<style type="text/tailwindcss">
  @theme {
    --color-brand: oklch(0.62 0.19 264);
    --font-display: "Inter", sans-serif;
  }
  @utility card {
    @apply rounded-2xl border border-slate-200 bg-white p-5 shadow-sm;
  }
</style>
```

`--color-brand` gives `bg-brand`, `text-brand`, `border-brand`; `--font-display` gives `font-display`.

Dark mode follows the phone's setting (`dark:` classes) by default. For a manual toggle add
`@custom-variant dark (&:where(.dark, .dark *));` in the same block and put the `dark` class on `<html>`.

## v3 habits that are wrong in v4

| Old (v3) | Use (v4) |
|---|---|
| `bg-opacity-50`, `text-opacity-75` | `bg-black/50`, `text-white/75` |
| `flex-shrink-0`, `flex-grow` | `shrink-0`, `grow` |
| `bg-gradient-to-r` | `bg-linear-to-r` |
| `shadow-sm` / `shadow` | `shadow-xs` / `shadow-sm` |
| `rounded-sm` / `rounded` | `rounded-xs` / `rounded-sm` |
| `blur-sm` / `blur` | `blur-xs` / `blur-sm` |
| `outline-none` | `outline-hidden` |
| `ring` (3px) | `ring-3` |
| `bg-[--my-var]` | `bg-(--my-var)` |
| `!bg-red-500` | `bg-red-500!` |
| `overflow-ellipsis` | `text-ellipsis` |
| `w-9 h-9` | `size-9` |

Also different in v4:

- The default border colour is `currentColor`: always set one (`border border-slate-200`).
- Buttons keep the default cursor: add `cursor-pointer` where it matters.
- `hover:` styles apply only on devices that really hover. On a phone they do not fire, so never hide essential information or controls behind `hover:`; use `active:` or `focus-visible:` for touch feedback.
- Use `gap-*` for spacing between siblings instead of margins on each child.

## Phone-first

- Write the base classes for a narrow screen, then add `sm:`, `md:`, `lg:` for wider ones.
- Touch targets at least 44 px (`h-11`); page padding `px-4`.
- Use `min-h-dvh` instead of `min-h-screen` so mobile browser bars do not cut the page.
