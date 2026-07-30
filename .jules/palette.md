# Palette's Journal - Critical UX and Accessibility Learnings

## 2025-03-04 - Standardizing Focus States and Keyboard Accessibility for Dynamic UI Components

**Learning:**
In custom-designed interface elements like navigation button groupings (e.g., `BrowserControls.tsx`), popup selection buttons (e.g., `AcceptPlanDropdown.tsx`), and inline semantic spans (e.g., clickable `InlineFileBadge` in `UserMessageBubble.tsx`), legacy focus-suppressed classes (like `focus-visible:ring-0`) or missing `tabIndex`/`onKeyDown` attributes introduce critical keyboard navigation dead-ends. Standardizing interactive custom elements with standard focus indicators (`focus-visible:ring-1 focus-visible:ring-ring focus:outline-none`) and explicit ARIA properties improves screen reader compatibility and fully integrates keyboard-only workflows.

**Action:**
- Always replace occurrences of `focus-visible:ring-0` with standard visible focus rings on interactive elements.
- When making `span` or `div` elements clickable, always define `role="button"`, provide a valid `tabIndex={0}`, and map an `onKeyDown` handler to handle Space and Enter triggers.
- For dropdown/popup controls, always bind `aria-haspopup="true"`, `aria-expanded={isOpen}`, and standard focus behaviors to ensure predictable screen reader announcements.
