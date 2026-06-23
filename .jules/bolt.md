## 2025-05-15 - React.memo Optimization in TurnCard

**Learning:** Deep equality checks for complex props (activities, response) in `TurnCard` significantly reduce redundant re-renders during high-frequency chat updates. Parent components often re-instantiate these arrays/objects even when content is identical, which previously forced a full re-render of the TurnCard and its markdown children. While `JSON.stringify` has overhead, it is orders of magnitude cheaper than a full React render cycle for these components.

**Action:** Use `areActivitiesEqual` and `isResponseEqual` for `TurnCard` memoization. Consider a specialized deep-equal utility if `JSON.stringify` performance becomes a bottleneck for very large message histories.
