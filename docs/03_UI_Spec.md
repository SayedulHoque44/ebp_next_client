# 03 — UI Spec

## Rule: tokens only
- Tokens live in `styles/globals.css` (`:root` + Tailwind v4 `@theme inline`). There is **no** `tailwind.config.*`.
- New code uses token utilities only (`bg-primary-500`, `text-gray-700`, `shadow-soft`, `rounded-4xl`). **No raw hex in components.**
- Legacy: about 100 raw hex values already exist in `components/**` (e.g. `text-[#9D5425]`). Do not add more. Replace them only when you are already editing that line.
- antd components use antd's default theme. There is no `ConfigProvider` theme override. Don't add one without updating this file.

## Colors
### Base / neutrals
| Token | Hex | Usage |
|---|---|---|
| `--background` / `bg-background` | `#ffffff` | page background |
| `--foreground` / `text-foreground` | `#171717` | body text |
| `P-Black` | `#121113` | legacy brand dark |
| `P-gry` | `#c3c4c8` | legacy brand grey |
| `gray-50…950` | `#f9fafb` `#f3f4f6` `#e5e7eb` `#d1d5db` `#9ca3af` `#6b7280` `#4b5563` `#374151` `#1f2937` `#111827` `#030712` | text ≥ `gray-600` on white for AA body text |

### Brand
| Token | Hex | Usage |
|---|---|---|
| `P-primary` = `primary-500` | `#8319f4` | brand purple, primary CTA, glow shadows |
| `primary-50/100/200/300/400` | `#faf5ff` `#f3e8ff` `#e9d5ff` `#d8b4fe` `#c084fc` | tints, hover backgrounds |
| `primary-600/700/800/900/950` | `#7c3aed` `#6d28d9` `#5b21b6` `#4c1d95` `#2e1065` | hover/active, text on light |
| `accent-50…950` (sky) | `#f0f9ff` … `#0ea5e9` (500) … `#082f49` | secondary highlights |
| `--bg-gradient-primary` | `#8319f4 → #7c3aed` 135° | hero/CTA gradients |

### Semantic (Tailwind default scales, redeclared)
| Scale | 500 | 600 | Usage |
|---|---|---|---|
| `success` | `#22c55e` | `#16a34a` | correct answer, paid |
| `warning` | `#f59e0b` | `#d97706` | maintenance, caution |
| `error` | `#ef4444` | `#dc2626` | wrong answer, destructive |

Contrast: white text on `primary-500` is about 6:1 (passes AA). White on `success-500`/`warning-500` fails AA for small text, so use the 600–700 shades for text-bearing buttons.

## Typography
| Role | Family (CSS var) | Source |
|---|---|---|
| sans (default body) | `--font-lexend`, `--font-noto-sans-bengali`, system-ui | `next/font/google` in `app/layout.tsx` |
| display | same stack as sans | `font-display` |
| bengali | Noto Sans Bengali first | `font-bengali` — use on Bengali-heavy text |

The scale uses Tailwind defaults (`text-xs` 12/16 … `text-4xl` 36/40), with a line-height of 1.1 for `text-5xl`–`text-9xl` (48–128px). Tracking is the Tailwind default.
Shared wrappers: `components/ui/Typography.tsx`, `components/shared/SectionHeader.tsx`.

## Spacing & layout
- Unit: Tailwind 4px scale, plus `spacing-18` (4.5rem), `spacing-88` (22rem) and `spacing-128` (32rem).
- Container: `components/ui/Container.tsx` → `max-w-[2530px] mx-auto px-2 sm:px-4 md:px-8 lg:px-16 xl:px-28`.
- Breakpoints: Tailwind defaults (sm 640, md 768, lg 1024, xl 1280, 2xl 1536).
- Radii: Tailwind defaults + `rounded-4xl` (2rem) and `rounded-5xl` (2.5rem).
- Shadows: `shadow-soft`, `shadow-medium`, `shadow-large`, `shadow-glow` (purple 0.3), `shadow-glow-lg`.
- Section spacing/background: `components/features/Home/config/sectionStyles.ts`, `waveConfigs.ts`, `SectionWrapper`/`SectionWithWave`.
- Minimum width 390px with **no horizontal scroll**. Check every changed page at 390px.

## Theme
**Light only.** `providers/ThemeProvider.tsx` (next-themes) exists but is **not mounted**, and no `dark:` classes are used. Dark mode is a Non-Goal for public pages (01_PRD #5).

## Motion
- Tokens: `animate-fade-in` (0.5s ease-in-out), `animate-slide-up`/`slide-down` (0.5s ease-out), `animate-scale-in` (0.3s ease-out), `animate-bounce-gentle` (2s ∞), `animate-pulse-glow` (2s ∞).
- Libraries: framer-motion (components), AOS (home sections, `Home/common/AOSProvider.tsx`), swiper (sliders).
- **Mandatory for new/changed animation:** respect `prefers-reduced-motion` (`useReducedMotion()` from framer-motion or `motion-safe:`/`motion-reduce:` utilities). Today only `PinnedBlog` does this. Existing gaps are tracked in 06_Plan.

## Components & states
| Component | Location | States |
|---|---|---|
| Button | `components/ui/Button.tsx` | variants `primary` `secondary` `outline` `ghost` `danger`(error) `success` `warning` `link`; sizes `sm` h-8, `md` h-10, `lg` h-12, `xl` h-14, `icon` 40×40; hover (darker gradient + shadow), focus `ring-2 ring-offset-2`, disabled `opacity-50 cursor-not-allowed`, `loading`, ripple |
| Form fields | `components/shared/Form/EBFrom.tsx`, `EBInput`, `EBFSelect`, `EBFTextarea` (react-hook-form + zod) | default / focus / invalid (zod message below) / disabled |
| Cards | `components/shared/ModernCard.tsx`, feature cards | hover lift/shadow |
| Modals | `components/shared/GenericModal`, antd `Modal`/`Drawer` | Drawer: use `size`, not the deprecated `width` |
| Confirm dialogs | sweetalert2 (`Swal.fire`) — legacy | — |
| Toasts | `utils/toast.ts` → `successToast` / `errorToast` (sonner) | **use these**; `react-hot-toast` is legacy and its Toaster is not mounted, so its toasts never render (06_Plan 4.15) |
| Skeletons | `components/shared/SkeletonLoader/*` | loading |
| Infinite lists | `components/shared/InfiniteScroll.tsx` + `lib/hooks/useApiInfiniteQuery.ts` (example: `Dashboard/RipassoErrori`) | loading more / error with retry / end message |
| Quiz | `components/shared/QuizScreen/QuizPlayModal.tsx`, `QuizResult.tsx` | — |

## Accessibility checklist (WCAG 2.1 AA)
- [ ] Text contrast ≥ 4.5:1 (≥ 3:1 for large text/UI).
- [ ] Every interactive element is keyboard reachable with a visible focus ring.
- [ ] Images have meaningful `alt` (decorative → `alt=""`).
- [ ] Form errors are linked to their fields and announced as text, not colour alone.
- [ ] Correct/incorrect quiz feedback uses an icon or text as well as colour.
- [ ] `lang` attributes: root is `en`. Wrap long Bengali passages in `lang="bn"`.
- [ ] Reduced-motion respected (see Motion).
- [ ] Known deviation: `MainLayouts` disables right-click (content protection, owner decision).
