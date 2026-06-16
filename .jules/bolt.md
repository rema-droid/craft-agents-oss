## 2026-06-16 - TurnCard Redundant Re-renders
**Learning:** Historical `TurnCard` components in the chat transcript re-render on every token update of the *current* turn because the `activities` array reference changes, even if content is identical. Reference equality in `React.memo` is insufficient here.
**Action:** Use deep equality checks (`areActivitiesEqual`, `isResponseEqual`) in `TurnCard`'s memo comparator, with `JSON.stringify` fallback for complex nested objects like `toolInput` and `annotations`.
