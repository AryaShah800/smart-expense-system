# Implementation Plan: "Tactile Fintech" UI Pass (`client/`)

Source of truth: `claude.md` at the repo root. This plan orders that spec into small, verifiable phases, one component or screen at a time.

## Status (2026-12-06): all phases 0–11 complete
- Gate: Vitest 134/134, `npm run typecheck`, `npm run build`, `npm run lint`, Playwright 6/6 (`e2e/visual/isolated-e2e.config.js`), Lighthouse login/signup perf 0.92/0.93, a11y/SEO 1.0, best-practices ≥ 0.96.
- Bundle (gzip): entry 197.6 → 235.5 KB (+38 KB, within the expected +35–45 KB for `motion`); all assets 600.0 → 666.4 KB.
- 11.2: the legacy `[data-theme="dark"] … !important` block in `theme.css` is gone; every component reads the dark tokens directly. Pixel diffs of all 48 screens showed two intended changes in dark mode: focused inputs now show the primary focus border (the override was hiding it), and settlement amounts match light mode.
- Screenshots: `ui-screenshots/before/` (pre-redesign) and `ui-screenshots/after/` (final), captured with `SHOT_LABEL=<label> npx playwright test -c visual/visual.config.js` from `e2e/`.
- Run Lighthouse locally with `--upload.target=filesystem`; the config's default target uploads to public storage.

## Baseline (audited 2026-12-06)

| Area | Current state | Gap vs. spec |
|---|---|---|
| Dependencies | `lucide-react` installed; **`motion` missing** | Install `motion` |
| Motion presets | No `src/lib/motion.ts` | Create it |
| Root | `main.tsx` has no `MotionConfig` | Wrap in `<MotionConfig reducedMotion="user">` |
| Shadows | `box-shadow` in 13 stylesheets; dark `--shadow` is `0 10px 25px rgba(0,0,0,0.4)` (the banned pattern), forced onto cards with `!important` | Replace with tonal elevation + hairline borders |
| Transitions | 50 × `transition: all` | Replace with targeted property transitions or Motion |
| Numbers | `tabular-nums` used once | Apply to all currency, percentage and table amounts |
| Modal / NotificationPanel | `if (!isOpen) return null`, so they snap closed | `AnimatePresence` enter + exit |
| Navbar dropdown | `{showDropdown && …}`, snaps | Animated popover |
| Nav active state | CSS `.active` class only | `layoutId` sliding pill |
| Budget bars | animate `width` inline | Spring `scaleX` (GPU-only) |
| SummaryCards | static `<strong>` amounts | Animated count-up + spotlight |
| Large files (>300 lines) | `Recurring.tsx` 538, `Dashboard.tsx` 419, `AddTransaction.tsx` 340, `AddExpenseModal.tsx` 334, `Budgets.tsx` 303 | Decompose before styling |
| Tailwind | `tailwindcss` in devDependencies | Do not introduce Tailwind classes (spec: CSS tokens only) |

### Test risks
- `Modal.test.tsx:9` and `DialogAccessibility.test.tsx:81,88` assert the dialog is gone **synchronously** after close. Exit animations would break these.
  **Mitigation:** in `src/test/setup.ts` set `MotionGlobalConfig.skipAnimations = true` so exits finish instantly in jsdom. No test assertions get weakened.
- Focus trapping and opener focus-return in `Modal.tsx` must keep working while the dialog is mounted during its exit animation.
- `Expenses.test.tsx` filter tests use `waitFor`, so they tolerate `popLayout` exits.

---

## Phase 0: Foundation (one PR)
1. `npm i motion` in `client/`.
2. Create `src/lib/motion.ts`: `snappy`, `smooth` and `pop` spring presets (exact values from the spec), plus shared variants: `staggerContainer` (`staggerChildren: 0.04`), `fadeUpItem` (`y: 10 → 0`, `opacity 0 → 1`), `pressable` (`whileHover {y:-2}`, `whileTap {scale:0.97}`).
3. Wrap the tree in `main.tsx` with `<MotionConfig reducedMotion="user">`.
4. Test setup: `MotionGlobalConfig.skipAnimations = true`.
5. **Verify:** `npm run test`, `npm run build`, `npm run typecheck`.

## Phase 1: Design tokens (`theme.css`)
1. Add surface tokens: `--surface-canvas`, `--surface-card`, `--surface-raised` (light + dark), plus `--hairline` (`1px solid var(--border)`).
2. Add semantic tokens: `--income` (emerald), `--expense` (coral/rose), `--warn` (amber), each with a `-soft` tint for backgrounds. Map the existing `--success`, `--danger` and `--warning` onto them so old CSS keeps working.
3. Replace the dark `--shadow` with a hairline/tonal value and remove the `box-shadow: var(--shadow) !important` override.
4. Add a `.num` utility (`font-variant-numeric: tabular-nums; letter-spacing: -0.01em`) and tight-tracking KPI/heading tokens.
5. **Verify:** check both themes visually; run Lighthouse a11y (contrast ≥ 0.9).

## Phase 2: Shared primitives (`src/components/ui/`)
Each primitive is small and presentational, with its own test where behaviour exists.
- `AnimatedNumber`: `useMotionValue` + `useSpring` + `useTransform`, formatted through the existing `formatCurrency` (`currencyFormatter.ts` stays unchanged). Exposes the final value as text for screen readers and tests.
- `PressableButton` / `PressableCard`: wrap `motion.button` / `motion.div` with the `pressable` preset.
- `SpotlightCard`: radial glow from pointer `useMotionValue` + `useMotionTemplate`; no-op on touch.
- `SegmentedTabs`: tab list with a `layoutId` sliding pill. Keeps the existing button semantics and `aria-pressed`/`aria-selected` already used by tests.
- `ProgressBar`: spring `scaleX` fill (`transform-origin: left`); tone shifts at 80% / 100% using the existing `budgetState()`.
- `SuccessPop`: spring checkmark pop for celebrations.

## Phase 3: Overlays (highest-visibility "snap" fixes)
1. **`Modal.tsx`**: keep the component API and all focus logic. Render inside `AnimatePresence`: backdrop opacity + blur fade, dialog `scale 0.96 → 1, y 12 → 0` with the `smooth` spring. Return focus to the opener on close.
2. **`NotificationPanel.tsx`**: same treatment (slide + fade), and keep the existing Escape handling and scroll lock.
3. **Navbar notification dropdown**: `AnimatePresence` popover; the bell nudges (rotate wiggle) when `unreadCount` increases; the badge uses the `pop` spring.
4. **Verify:** `Modal.test`, `DialogAccessibility.test`, `GroupsKeyboard.test`, the e2e modal flows, and a manual Tab/Shift+Tab/Escape pass.

## Phase 4: Navigation
1. `Navbar.tsx`: sliding `layoutId="nav-pill"` behind the active link; settings link loses its inline `style`.
2. `BottomNavigation.tsx`: sliding indicator (`layoutId="bottom-pill"`); the center Add button gets `pop` press and a plus icon that rotates on hover.
3. **Verify:** `Layout.test`, keyboard focus rings visible.

## Phase 5: Dashboard
1. **Decompose `Dashboard.tsx` (419 lines)** into presentational sections (e.g. `DashboardHeader`, `KpiRow`, `ChartsGrid`, `RecentTransactions`). Data hooks stay in the page, and this step changes no behaviour (run `Dashboard.test` before styling).
2. `SummaryCards.tsx`: balance is the hero card (larger, spotlight); income and expense are secondary cards with semantic accents. All three use `AnimatedNumber`. This breaks up the identical-card grid.
3. `BudgetOverview.tsx`: use `ProgressBar`; stagger-entrance the budget rows.
4. Dashboard cards enter with `staggerContainer`.
5. **Verify:** `Dashboard.test`, `BudgetOverview.test`, `ActionableInsights.test`.

## Phase 6: Expenses list
1. Type filter (`.type-segment-tabs`) becomes `SegmentedTabs`.
2. Rows use `layout` + `AnimatePresence mode="popLayout"` keyed by `_id`; all amounts get `.num`.
3. **Verify:** `Expenses.test` (filtering/deleting with `waitFor`).

## Phase 7: Budgets
1. Decompose `Budgets.tsx` (303 lines) into form card + list card.
2. Filter tabs become `SegmentedTabs`; bars become `ProgressBar`; rows stagger in.
3. **Verify:** `Budgets.test`.

## Phase 8: Recurring
1. Decompose `Recurring.tsx` (538 lines, the largest) into list, item and form subcomponents.
2. Layout-aware list with `popLayout`; pressable action buttons.

## Phase 9: Add Transaction
1. Decompose `AddTransaction.tsx` (340 lines).
2. On a successful submit, show `SuccessPop` (alongside the existing toast).
3. **Verify:** `AddTransaction.test`.

## Phase 10: Groups
1. Group cards become `SpotlightCard` + `PressableCard`; balances use `AnimatedNumber`.
2. Decompose `AddExpenseModal.tsx` (334 lines); group expense list uses `popLayout`.
3. `SettleUpModal.tsx`: settle success triggers `SuccessPop` (and optionally a tiny confetti burst built from CSS transforms, with no new library).
4. **Verify:** `SettleUpModal.test`, `GroupDetails.test`, `GroupsKeyboard.test`.

## Phase 11: Cleanup sweep and audit
1. Replace the remaining `transition: all` (50) with property-specific transitions.
2. Remove the remaining heavy `box-shadow` rules and the legacy `!important` dark overrides that the new tokens replace.
3. Grep for animated `width`/`height`/`top`/`left`/`margin` and convert them.
4. Emoji audit: no OS emoji used as UI icons.
5. Full gate: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, Playwright `e2e/`, and Lighthouse CI (all categories ≥ 0.9). Compare bundle size against the pre-Phase-0 build (expect about +35–45 KB gzip for `motion`; use `LazyMotion` + `m` if it hurts the performance score).

---

## Working rules (from `claude.md` §5)
- One phase or component per change; never a full-frontend rewrite.
- Decompose any file over 300 lines before adding motion.
- After every change: targeted Vitest, then `npm run build`.
- Never touch `hooks/queries.ts`, Redux slices, `currencyFormatter.ts` or `utils/` math. UI wraps them; it doesn't change them.
- Preserve every ARIA role, `aria-label`, focus trap and keyboard path.

## Suggested order and size
| Phase | Size | Depends on |
|---|---|---|
| 0 Foundation | S | — |
| 1 Tokens | M | 0 |
| 2 Primitives | M | 0, 1 |
| 3 Overlays | M | 2 |
| 4 Navigation | S | 2 |
| 5 Dashboard | L | 2 |
| 6 Expenses | M | 2 |
| 7 Budgets | M | 2 |
| 8 Recurring | L | 2 |
| 9 Add Transaction | M | 2 |
| 10 Groups | L | 2, 3 |
| 11 Sweep and audit | M | all |
