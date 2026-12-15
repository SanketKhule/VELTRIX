# AGENTS.md — Personal Development Instructions

> These instructions apply to every project unless the current project contains more specific requirements. Project-specific instructions always take priority.

## 1. Core Working Rules

- First inspect the existing project structure, code, design system, dependencies, and conventions.
- Preserve the current design, functionality, routes, content, and architecture unless a change is explicitly requested.
- Do not redesign unrelated sections.
- Do not delete, rename, or replace working features without a clear reason.
- Make the smallest safe change needed to complete the task.
- Reuse existing components, utilities, styles, tokens, and patterns before creating new ones.
- Keep the implementation simple, clean, maintainable, and production-ready.
- Do not add unnecessary dependencies, files, abstractions, or complexity.
- Never expose secrets, API keys, passwords, tokens, SMTP credentials, or private environment values in source code.
- Use environment variables and provide an `.env.example` containing placeholders only.

## 2. Required UI/UX Resources

Use the following resources whenever UI, layout, styling, components, interactions, or animations are involved.

### UI/UX Pro Max

Reference:

https://ui-ux-pro-max-skill.nextlevelbuilder.io/

Use UI/UX Pro Max to guide:

- Visual hierarchy
- Layout and spacing
- Typography selection and scale
- Colour combinations
- Component structure
- Responsive behaviour
- Accessibility
- UX flow
- Dashboard and landing-page patterns
- Design consistency
- Appropriate visual style for the project type

Before implementing a new page or major UI section:

1. Understand the project's purpose and users.
2. Select a suitable UI direction using UI/UX Pro Max guidance.
3. Match the existing brand and design system.
4. Avoid generic, random, or overly colourful AI-generated layouts.
5. Keep the interface clean, modern, professional, and easy to use.

Do not blindly replace an existing design merely because another style looks more attractive.

### 21st.dev

Reference:

https://21st.dev/

Use 21st.dev for high-quality React components, shadcn-compatible patterns, sections, animated heroes, navigation, cards, grids, forms, backgrounds, and interaction inspiration.

Rules:

- Search 21st.dev before building a complex UI component from scratch.
- Select components that match the project's existing visual language.
- Adapt the component instead of copying it blindly.
- Remove unused code, dependencies, demo content, and unnecessary effects.
- Convert copied code to the project's language and conventions, such as TypeScript.
- Replace hard-coded values with existing design tokens where possible.
- Verify responsiveness, accessibility, dark mode, and keyboard behaviour.
- Do not combine many unrelated component styles on one page.
- Do not allow a third-party component to break the current design system.
- Keep attribution or licence requirements when applicable.

## 3. Animation Standard — Motion for React

Use Motion for React, formerly known as Framer Motion, for React and Next.js animations.

Preferred installation:

```bash
npm install motion
```

Preferred React import:

```tsx
import { motion, AnimatePresence } from "motion/react";
```

Do not install both `motion` and `framer-motion` in a new project.

For an existing project that already uses `framer-motion`:

- Continue using the existing package unless migration is explicitly requested or technically necessary.
- Do not perform an unrelated package migration.
- Keep animation imports consistent within the project.

### Animation Principles

- Every animation must have a clear UX purpose.
- Use animation to communicate state, hierarchy, feedback, navigation, or continuity.
- Prefer subtle, smooth, professional motion.
- Avoid excessive floating, bouncing, rotating, glowing, parallax, or continuous animations.
- Do not animate every element.
- Avoid animations that delay access to important content.
- Prefer `transform` and `opacity` for better performance.
- Avoid animating expensive layout properties when a transform can achieve the same result.
- Prevent layout shift and content jumping.
- Ensure animations work correctly on mobile and low-power devices.
- Respect `prefers-reduced-motion`.
- Keep entrance animations brief and stagger only when it improves clarity.
- Use spring animation only where it feels natural.
- Buttons and controls should provide immediate feedback.
- Page transitions must not interfere with routing, scrolling, forms, modals, or accessibility.

Suggested default motion values:

```ts
export const uiTransition = {
  duration: 0.3,
  ease: [0.22, 1, 0.36, 1],
};

export const uiSpring = {
  type: "spring",
  stiffness: 300,
  damping: 30,
};
```

These are defaults, not mandatory values. Adjust them to the interaction and existing design system.

### Next.js Rules

- Add `"use client"` only to components that genuinely need client-side hooks, browser APIs, state, or Motion.
- Keep server components as server components whenever possible.
- Isolate animated client components instead of converting an entire page to a client component.
- Avoid hydration mismatches.
- Use `AnimatePresence` only where enter and exit states are required.
- Do not make SEO-critical content dependent on animation or client-side rendering.

### Reduced Motion Example

```tsx
"use client";

import { motion, useReducedMotion } from "motion/react";

export function FadeIn({
  children,
}: {
  children: React.ReactNode;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}
```

## 4. Design Quality Rules

- Follow the existing brand colours, typography, spacing, radius, shadows, and icon style.
- Use a restrained and consistent colour palette.
- Maintain strong contrast and readable text sizes.
- Use semantic HTML.
- Keep headings in a logical order.
- Ensure all interactive elements have clear hover, focus, active, disabled, loading, success, and error states where relevant.
- Use consistent border radius and spacing throughout the project.
- Prefer whitespace and hierarchy over decorative clutter.
- Use icons only when they improve understanding.
- Do not mix multiple icon libraries without a valid reason.
- Avoid unnecessary gradients, glass effects, neon effects, and heavy shadows.
- Do not use placeholder-quality imagery in production sections.
- Preserve the user's content and wording unless copy changes are requested.

## 5. Responsive Behaviour

All interfaces must be fully responsive.

Test and support:

- Small mobile screens
- Standard mobile screens
- Large and curved-edge mobile displays
- Tablets
- Laptops
- Desktops
- Wide screens

Requirements:

- Use a mobile-first approach where practical.
- Avoid fixed widths that cause horizontal scrolling.
- Ensure cards, tables, forms, dialogs, navigation, and dashboards adapt correctly.
- Make touch targets comfortable on mobile.
- Keep text readable without zooming.
- Use responsive typography and spacing without making the layout unstable.
- Handle long text, large numbers, empty states, loading states, and error messages.
- Ensure fixed and sticky elements do not cover content.
- Test navigation menus and dialogs with the keyboard.

## 6. Accessibility

- Follow WCAG-friendly patterns.
- Use semantic elements before ARIA.
- Add accessible names to icon-only buttons.
- Connect labels, descriptions, and errors to form fields.
- Maintain visible keyboard focus.
- Support keyboard navigation.
- Do not rely on colour alone to communicate status.
- Provide meaningful alternative text for informative images.
- Mark decorative images appropriately.
- Respect reduced-motion preferences.
- Ensure modals trap focus and return focus correctly.
- Ensure animations do not cause flashing or motion discomfort.

## 7. Code Quality

- Use TypeScript when the project uses TypeScript.
- Avoid `any`; define clear types and interfaces.
- Prefer small, reusable components.
- Keep business logic separate from presentation where practical.
- Use clear naming.
- Remove dead code, unused imports, logs, and temporary comments.
- Add comments only where the reason is not obvious from the code.
- Handle loading, empty, success, and error states.
- Validate user input on both client and server where applicable.
- Do not trust client-provided values.
- Maintain backwards compatibility unless a breaking change is requested.
- Follow the project's formatter, linter, and folder conventions.

## 8. Performance

- Avoid unnecessary re-renders and large client bundles.
- Lazy-load heavy non-critical components when appropriate.
- Optimise images using the framework's image solution.
- Use suitable image dimensions, formats, and loading priorities.
- Do not load large animation libraries for a tiny effect that CSS can handle.
- Use CSS transitions for simple hover, focus, colour, opacity, and transform effects.
- Use Motion when sequencing, gestures, layout animation, orchestration, or component lifecycle animation is genuinely useful.
- Avoid autoplaying heavy video or canvas effects without a clear need.
- Protect Core Web Vitals.
- Do not sacrifice usability or accessibility for visual effects.

## 9. Implementation Workflow

For every task:

1. Read the complete request.
2. Inspect relevant files and dependencies.
3. Identify project-specific constraints.
4. Preserve all unrelated design and functionality.
5. Check UI/UX Pro Max guidance for design decisions.
6. Search 21st.dev when a suitable component or pattern may already exist.
7. Decide whether CSS or Motion is the right animation tool.
8. Implement the smallest complete solution.
9. Check responsiveness and accessibility.
10. Run available lint, type-check, test, and build commands.
11. Fix errors caused by the changes.
12. Summarise the exact files changed and any required setup.

## 10. Testing Checklist

Before completing a task, verify as applicable:

- The application builds successfully.
- TypeScript reports no new errors.
- Linting reports no new errors.
- Existing functionality still works.
- Desktop and mobile layouts work.
- No horizontal overflow is introduced.
- Navigation and routing work.
- Forms validate and submit correctly.
- Loading, empty, error, and success states work.
- Keyboard navigation works.
- Focus states are visible.
- Reduced-motion preferences are respected.
- Animations do not cause layout shifts.
- There are no obvious console errors.
- Secrets are not committed.
- New dependencies are necessary and documented.

## 11. Change Boundaries

When the request says “only change this”, “do not change the design”, or similar:

- Treat it as a strict instruction.
- Modify only the required files and elements.
- Do not change colours, fonts, spacing, layout, content, routes, or unrelated components.
- Do not perform opportunistic redesigns or broad refactors.
- Do not upgrade packages unless required for the requested task.
- Report any unrelated issue separately instead of changing it silently.

## 12. Final Response Format

After implementation, provide:

- A concise summary of what was completed
- Files created or changed
- Commands that must be run
- Environment variables that must be configured, using placeholder names only
- Testing performed
- Any remaining limitations or manual steps

Never claim that a test, build, deployment, or integration succeeded unless it was actually run and verified.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
