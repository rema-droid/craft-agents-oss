## 2025-05-20 - Accessible Overlay Header Triggers and Copy Buttons
**Learning:** Icon-only copy buttons and dual-trigger file path badges in overlay headers lack proper keyboard focus visible rings and accessible labels (`aria-label`) or standard `type="button"` attributes, leading to screen reader and keyboard accessibility gaps.
**Action:** Always wrap overlay header buttons with `type="button"`, dynamic `aria-label` attributes reflecting state (e.g. `title` vs `'Copied!'`), and explicit focus ring utility classes (`focus:outline-none focus-visible:ring-1 focus-visible:ring-ring`).
