# BRIFAN TECH — UI/UX Pro Max Design Standard

This document is the design baseline for BRIFAN TECH. Follow it whenever creating or modifying UI.

## Product identity
- Product: BRIFAN TECH, Spanish-first platform to explore, learn, and share technology.
- Voice: clear, welcoming, technical but accessible, concise.
- Preserve the existing red/electric-blue/dark identity; do not replace it with a generic SaaS theme.
- Keep UI purposeful. Avoid generic AI-looking layouts, excessive gradients, excessive glassmorphism, decorative charts, and unnecessary motion.

## Design principles
1. User goal first: every screen must have a clear primary task and hierarchy.
2. Consistency: reuse established tokens, components, patterns, and spacing.
3. Readability: strong contrast, comfortable line length, clear type hierarchy.
4. Responsive by default: mobile, tablet, desktop; no horizontal overflow.
5. Accessible interaction: keyboard focus, semantic controls, labels, touch-friendly targets, reduced-motion support.
6. Feedback: all interactive controls communicate loading, success, empty, disabled, and error states where relevant.
7. Performance: animation must not impair scrolling, input, or page loading.
8. Data integrity: visual changes must not break Supabase auth, RLS, existing schemas, or established product flows.

## Visual direction
- Base: dark navy/charcoal surfaces; layered panels only where hierarchy is useful.
- Accent: electric blue for primary interaction and technical emphasis; brand red for key accents and alerts, not every element.
- Text: high-contrast neutral palette; muted text remains readable.
- Typography: use existing font assets/configuration where available; otherwise choose a coherent sans-serif scale. Avoid many font families.
- Shape: consistent radius scale; avoid making every panel a card.
- Borders and shadows: subtle, functional, not everywhere.
- Iconography: Lucide React; consistent size/stroke and no emoji replacing UI icons.
- Motion: short, purposeful transitions; respect prefers-reduced-motion.
- Imagery: technology imagery should be relevant and optimized; avoid random stock art.

## UX patterns
- Navigation must show current location and expose essential routes.
- Search, filters, categories, and sorting should be discoverable and usable.
- Content pages should prioritize title, metadata, reading structure, and related content.
- Community actions (comments, bookmarks, profile) must have clear labels and feedback.
- Forms must validate inline, preserve input on recoverable errors, and show submit state.
- Empty states explain what happened and provide a meaningful next action.
- Mobile layouts must simplify hierarchy, not merely shrink desktop UI.

## Implementation workflow
Before coding:
1. Inspect the current route, components, styles, assets, and dependencies.
2. Identify user goals, current usability issues, and constraints.
3. Define or reuse design tokens and existing components.
4. State the scope and avoid unrelated rewrites.

During coding:
1. Prefer small, focused changes and reusable components.
2. Keep existing behavior and data contracts.
3. Do not add dependencies unless justified.
4. Do not introduce fake functionality or decorative controls that do nothing.
5. Use responsive CSS and accessible semantics.

After coding:
1. Run the project's available build/type checks.
2. Review mobile and desktop behavior.
3. Check contrast, keyboard focus, empty/error/loading states, and console errors when tools permit.
4. Summarize changed files, verification, and any remaining limitations.

## Design review checklist
- [ ] Clear page purpose and primary action
- [ ] Consistent tokens, spacing, typography, and iconography
- [ ] Good contrast and readable hierarchy
- [ ] Responsive at mobile/tablet/desktop
- [ ] No overflow or clipped content
- [ ] Keyboard focus and semantic labels
- [ ] Loading, empty, error, success, and disabled states where applicable
- [ ] Reduced-motion support
- [ ] No dead controls
- [ ] Existing auth, Supabase, and product flows preserved
- [ ] Build/type checks pass

## Project-specific boundaries
- BRIFAN TECH uses React 19, TypeScript, Vite, Tailwind CSS 4, Supabase, and Lucide React (as currently declared).
- Do not change database schemas, migrations, RLS, authentication, or storage policies as part of visual work unless explicitly requested and separately reviewed.
- Avoid sweeping redesigns. Work page-by-page and test each change.
