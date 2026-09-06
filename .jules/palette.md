## 2025-05-18 - Accessibility and Focus States for Overlay Zoom Controls

**Learning:** Overlay zoom control bars often render custom icon-only buttons (`+`, `-`, reset) and custom dropdown triggers without explicit `aria-label`, `aria-haspopup`, or keyboard `focus-visible` styles, rendering zoom tools unusable or ambiguous for screen reader and keyboard navigation users.
**Action:** Always provide explicit `aria-label` screen reader text, `type="button"`, ARIA menu attributes (`aria-haspopup="true"`, `aria-expanded`, `role="menu"`), and standard focus ring classes (`focus:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:z-10`) on toolbar controls.
