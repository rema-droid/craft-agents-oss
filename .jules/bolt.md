## 2025-05-14 - Redundant TurnCard Re-renders
**Learning:** React components in chat histories (like TurnCard) often re-render when the parent state updates, even if their own content hasn't changed. This is because complex props like 'activities' and 'response' often have new object identities on every parent render despite identical content.
**Action:** Use React.memo with custom deep equality comparators (areActivitiesEqual, isResponseEqual) for components that render expensive data structures or appear in long lists.
