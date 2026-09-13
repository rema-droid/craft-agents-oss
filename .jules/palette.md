## 2025-05-18 - Semantic Buttons in SimpleDropdown Triggers
**Learning:** Using pseudo-button elements (`<div role="button">`) as dropdown triggers in compound components like `SimpleDropdown` requires custom `onKeyDown` event handling and manual ARIA bindings, whereas native `<button type="button">` elements provide native keyboard activation (Enter/Space) and explicit screen reader support out of the box.
**Action:** Always prefer native `<button type="button">` with `aria-label`, `aria-haspopup="true"`, and `aria-expanded` attributes for dropdown menu triggers.
