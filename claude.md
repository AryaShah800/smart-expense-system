# CLAUDE.md — Smart Expense System (`client/`)

This file is the source of truth for all frontend UI, layout, and motion work in `smart-expense-system`. Read this entire file before editing any component, page, or stylesheet in `client/`.

---

## 1. Project Context & Guardrails

- **Stack:** React + TypeScript + Vite (`client/`), TanStack Query (`src/hooks/queries.ts`), Redux Toolkit (`src/store/`), Socket.io (`src/api/socket.ts`), Vitest + Testing Library, Playwright (`e2e/`), and Lighthouse CI (`client/lighthouserc.cjs`).
- **Styling System:** The app currently uses CSS custom properties in `client/src/styles/theme.css` and page-scoped stylesheets in `client/src/styles/`. Do **not** randomly mix in conflicting CSS frameworks unless explicitly asked. Extend `theme.css` tokens cleanly and keep styles modular.
- **Logic Protection Rule:** Never break existing API hooks (`src/hooks/queries.ts`), Redux slices, currency formatting (`src/utils/currencyFormatter.ts`), or split/budget math (`src/utils/`). When redesigning a large page (e.g., `Dashboard.tsx`, `Recurring.tsx`, `Expenses.tsx`), extract presentational UI into smaller components first so business logic stays untouched.
- **Test & Accessibility Protection:** Existing tests (`DialogAccessibility.test.tsx`, `Modal.test.tsx`, `Layout.test.tsx`, `GroupsKeyboard.test.tsx`, and `e2e/`) must continue to pass. Preserve ARIA roles, `aria-label`s, focus trapping in `Modal.tsx`, and keyboard navigation.

---

## 2. Visual Direction: "Tactile Fintech"

We are **not** building a flat, generic admin template. We are building a crisp, tactile, joyful personal finance app (inspired by **Linear**, **Stripe**, **Copilot Money**, and **Apple Wallet**).

### Hard Aesthetic Rules
- **Surface Hierarchy:** Use subtle tonal elevation (canvas -> card -> elevated popover) with crisp `1px solid` hairline borders. **Ban** heavy, muddy `box-shadow: 0 10px 25px rgba(0,0,0,0.15)` drop shadows.
- **Color Discipline:**
  - 90%+ neutral surfaces and crisp text contrast.
  - 1 primary brand accent for active states and primary CTAs.
  - Semantic colors **only** for financial meaning: Income/Positive (emerald), Expense/Alert (coral/rose), Warning/Near-Budget (amber). Never use random rainbow colors on cards.
- **Typography & Numbers:**
  - All currency figures, percentages, and table amounts **must** use `font-variant-numeric: tabular-nums;` so numbers never jitter when animating or scanning vertically.
  - Clear hierarchy: tight letter-spacing on large KPI figures and headings, muted uppercase or small metadata labels for secondary info.
- **Iconography:** Use consistent stroke-weight icons (e.g., `lucide-react` at `1.75px` stroke). Never use raw OS emojis as primary UI icons.
- **Banned "AI Slop" Patterns:**
  - No generic purple-to-blue gradients on buttons or headers.
  - No static, lifeless grids where every card looks identical.
  - No abrupt show/hide snapping (`{isOpen && <div />}` without exit animations).
  - No linear CSS `transition: all 0.2s ease` as a substitute for real motion physics.

---

## 3. Motion & Interaction Engine (`motion/react`)

Every interactive element should feel physical, responsive, and fun to use.

### Required Dependencies
Before building new interactive UI, check `client/package.json`. If missing, ask to install or install:
- `motion` (import from `motion/react`) for spring physics, shared layouts, gestures, and exit animations.
- `lucide-react` (if not already present) for crisp, uniform icons.

### Standard Physics Presets
Define reusable motion constants in `client/src/lib/motion.ts` and import them everywhere so the whole app feels cohesive:
- **Snappy UI (buttons, toggles, tabs, pills):** `{ type: "spring", stiffness: 420, damping: 28, mass: 0.8 }`
- **Smooth Surfaces (modals, drawers, cards, panels):** `{ type: "spring", stiffness: 300, damping: 28, mass: 0.9 }`
- **Playful Pop (badges, settlement celebrations, floating action buttons):** `{ type: "spring", stiffness: 500, damping: 20 }`

### Mandatory Interactive Mechanics
Implement these exact patterns across the app instead of generic fades:

1. **Shared-Element Sliding Indicators (`layoutId`):**
   - Active navigation items (`Navbar.tsx`, `BottomNavigation.tsx`), filter tabs (`Expenses.tsx`, `Budgets.tsx`), and time-range selectors must use a sliding `motion.div` with `layoutId` so the active pill glides smoothly between items.
2. **Tactile Press & Hover Feedback:**
   - Primary buttons and interactive cards must respond physically: `whileHover={{ y: -2 }}` and `whileTap={{ scale: 0.97 }}`.
   - Icon buttons should have subtle micro-motion (e.g., plus icon rotating slightly on hover, bell icon nudging on unread notifications).
3. **Animated Financial Numbers:**
   - KPI figures in `SummaryCards.tsx`, budget progress totals, and group balances should smoothly count up/transition using Motion `useMotionValue` + `useSpring` + `useTransform` whenever values load or change.
4. **Staggered Entrances & Layout-Aware Lists:**
   - Dashboard cards, expense rows, and budget bars must enter with subtle stagger (`staggerChildren: 0.04`, `y: 10 -> 0`, `opacity: 0 -> 1`).
   - Filtered or updated lists (transactions, recurring items, group expenses) must use `layout` and `AnimatePresence mode="popLayout"` so rows smoothly glide into place when added, deleted, or filtered.
5. **Interactive Cards (Spotlight / Tilt):**
   - Hero KPI cards and Group cards should include a subtle cursor-tracking radial spotlight glow (`useMotionValue` + `useMotionTemplate` on `onMouseMove`) that reacts to the user's pointer without hurting readability.
6. **Fluid Modals & Drawers (`AnimatePresence`):**
   - `Modal.tsx` and `NotificationPanel.tsx` must animate both **in and out** with backdrop blur fade + spring scale/slide (`scale: 0.96 -> 1, y: 12 -> 0`).
7. **Playful Progress & Feedback:**
   - Budget progress bars (`BudgetOverview.tsx`, `Budgets.tsx`) must animate their fill width with spring physics and shift tone smoothly as spending approaches 80% / 100%.
   - Key user wins (settling up a group debt in `SettleUpModal.tsx`, adding a transaction) should trigger a crisp micro-celebration (spring checkmark pop or subtle confetti burst).

---

## 4. Performance & Accessibility Rules

- **GPU-Only Animation:** Only animate `transform` (`x`, `y`, `scale`, `rotate`), `opacity`, and `clip-path`. Never animate `width`, `height`, `top`, `left`, or `margin` directly (use `layout` prop or `scaleX` for progress bars).
- **Reduced Motion:** Wrap the app root in `<MotionConfig reducedMotion="user">` so users with OS-level "Reduce Motion" enabled automatically get instant, comfortable transitions.
- **Lighthouse Budget:** Keep bundle size lean. Do not import heavy 3D/WebGL libraries for simple 2D dashboard interactions.

---

## 5. How Claude Must Work in This Repo

1. **One Screen or Component at a Time:** Never rewrite the entire frontend in one pass. Focus on one target (e.g., `SummaryCards.tsx` or `Navbar.tsx`) and make it feel extraordinary.
2. **Decompose Before Styling:** If a page file is over 300 lines (like `Dashboard.tsx` or `Recurring.tsx`), split the visual sections into clean subcomponents before adding animations.
3. **Verify After Every Change:**
   - Run `npm run test` (or targeted Vitest tests) in `client/` to ensure no accessibility or component tests broke.
   - Run `npm run build` to verify zero TypeScript errors.
4. **Visual Iteration:** If the user shares a screenshot, critique specific spacing, contrast, and hierarchy flaws first, then fix them directly.