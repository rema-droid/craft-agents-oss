## 2025-05-20 - Focus Ring Indicators on Diff Viewer Controls
**Learning:** Control buttons with muted opacity (e.g., `opacity-70 hover:opacity-100`) retain reduced opacity and lack clear visual boundaries when focused via keyboard `Tab` navigation if `focus-visible` ring and opacity utilities are omitted.
**Action:** Always complement hover opacity effects with `focus-visible:opacity-100` and standard focus ring indicators (`focus:outline-none focus-visible:ring-1 focus-visible:ring-ring`) on icon buttons.
