## 2026-07-08 - Deep Equality for Chat Activity Memoization

**Learning:** In this codebase, the `groupMessagesByTurn` utility recreates `Turn` objects and their associated `ActivityItem` and `ResponseContent` objects on every session update (e.g., when a new message arrives or a message is streaming). Standard `React.memo` reference checks on these props are insufficient, causing all historical `TurnCard` components to re-render, leading to O(N) performance degradation in long chat sessions.

**Action:** Implement and use deep equality comparators (e.g., `areActivityArraysEqual`, `areResponseContentsEqual`) in `React.memo` for components that receive these frequently-recreated objects as props. For small nested objects like `toolInput` or `annotations`, `JSON.stringify` is a pragmatic way to perform deep equality checks without significant overhead.
