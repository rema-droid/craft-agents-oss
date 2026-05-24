## 2026-05-24 - Enhancing Browser Controls Accessibility
**Learning:** Icon-only navigation buttons in high-density areas (like toolbars) often lack sufficient visual feedback for keyboard users and lack descriptive tooltips for mouse users. Ensuring `NavButton` internal components use `forwardRef` allows them to be wrapped by `TooltipTrigger` with `asChild`, maintaining a clean DOM and proper event handling.
**Action:** Always wrap icon-only buttons in tooltips and verify that `focus-visible` styles are not suppressed, especially when they are internal components of a larger UI block.
