# Palette's Journal - UX & Accessibility Learnings

## 2025-05-14 - Icon-only Button Accessibility
**Learning:** Icon-only buttons often rely solely on `title` attributes for description. While `title` can be helpful for sighted users on hover, it is not consistently announced by all screen readers. Using `aria-label` ensures that the button's purpose is explicitly communicated to assistive technologies.
**Action:** Always include an explicit `aria-label` on icon-only buttons, even if a `title` is present.

## 2025-05-14 - Keyboard Interaction for Custom Interactive Elements
**Learning:** Custom elements (like `<span>` or `<div>`) used as buttons need `tabIndex={0}` and `onKeyDown` handlers for Enter and Space to be truly keyboard accessible. Native `<button>` elements are preferred when possible, but if custom elements are used for layout reasons, they must be augmented.
**Action:** Add `tabIndex={0}` and `onKeyDown` (Enter/Space) to non-native interactive elements.
