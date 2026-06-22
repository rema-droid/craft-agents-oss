## 2025-05-23 - Chat Component Memoization Pattern
**Learning:** In this chat architecture, assistant turn data (activities and responses) are frequently re-instantiated with new object references during high-frequency streaming updates, even for turns that have already completed. React.memo's default shallow reference check fails to prevent re-renders of the entire turn history, leading to O(n) rendering cost per streaming token.

**Action:** Always use deep equality utilities (like areActivitiesEqual/isResponseEqual) for memoization of historical items in streaming lists. Use exhaustive scalar property checks for speed, falling back to JSON.stringify only for complex objects like tool inputs or annotations where content identity is more important than reference identity.
