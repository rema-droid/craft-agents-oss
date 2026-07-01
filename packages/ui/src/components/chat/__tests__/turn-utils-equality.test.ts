import { describe, expect, it } from 'bun:test'
import {
  isActivityEqual,
  areActivitiesEqual,
  isResponseEqual,
  isActivityGroupEqual,
  isTodoEqual,
  areTodosEqual,
  type ActivityItem,
  type ActivityGroup
} from '../turn-utils'
import type { ResponseContent, TodoItem } from '../TurnCard'

describe('turn-utils equality', () => {
  describe('isActivityEqual', () => {
    const activity1: ActivityItem = {
      id: '1',
      type: 'tool',
      status: 'completed',
      toolName: 'test',
      timestamp: 100,
      toolInput: { foo: 'bar' }
    }

    it('returns true for same reference', () => {
      expect(isActivityEqual(activity1, activity1)).toBe(true)
    })

    it('returns true for structurally identical objects', () => {
      const activity2: ActivityItem = { ...activity1, toolInput: { foo: 'bar' } }
      expect(isActivityEqual(activity1, activity2)).toBe(true)
    })

    it('returns false for different scalar properties', () => {
      const activity2: ActivityItem = { ...activity1, status: 'error' }
      expect(isActivityEqual(activity1, activity2)).toBe(false)
    })

    it('returns false for different toolInput content', () => {
      const activity2: ActivityItem = { ...activity1, toolInput: { foo: 'baz' } }
      expect(isActivityEqual(activity1, activity2)).toBe(false)
    })

    it('handles undefined/null', () => {
      expect(isActivityEqual(activity1, undefined)).toBe(false)
      expect(isActivityEqual(undefined, activity1)).toBe(false)
      expect(isActivityEqual(undefined, undefined)).toBe(true)
    })
  })

  describe('areActivitiesEqual', () => {
    const a1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 100 }
    const a2: ActivityItem = { id: '2', type: 'tool', status: 'completed', timestamp: 200 }

    it('returns true for equal arrays', () => {
      expect(areActivitiesEqual([a1, a2], [{ ...a1 }, { ...a2 }])).toBe(true)
    })

    it('returns false for different lengths', () => {
      expect(areActivitiesEqual([a1, a2], [a1])).toBe(false)
    })

    it('returns false if any element differs', () => {
      expect(areActivitiesEqual([a1, a2], [a1, { ...a2, status: 'error' }])).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const r1: ResponseContent = {
      text: 'hello',
      isStreaming: false,
      messageId: 'm1'
    }

    it('returns true for identical responses', () => {
      expect(isResponseEqual(r1, { ...r1 })).toBe(true)
    })

    it('returns false for different text', () => {
      expect(isResponseEqual(r1, { ...r1, text: 'world' })).toBe(false)
    })

    it('returns false for streaming state change', () => {
      expect(isResponseEqual(r1, { ...r1, isStreaming: true })).toBe(false)
    })
  })

  describe('isActivityGroupEqual', () => {
    const group1: ActivityGroup = {
      type: 'group',
      parent: { id: 'p1', type: 'tool', status: 'completed', timestamp: 100 },
      children: [{ id: 'c1', type: 'tool', status: 'completed', timestamp: 110 }],
      taskOutputData: { durationMs: 1000 }
    }

    it('returns true for identical groups', () => {
      const group2: ActivityGroup = {
        type: 'group',
        parent: { ...group1.parent },
        children: [{ ...group1.children[0] }],
        taskOutputData: { durationMs: 1000 }
      }
      expect(isActivityGroupEqual(group1, group2)).toBe(true)
    })

    it('returns false if parent differs', () => {
      const group2: ActivityGroup = { ...group1, parent: { ...group1.parent, status: 'error' } }
      expect(isActivityGroupEqual(group1, group2)).toBe(false)
    })

    it('returns false if taskOutputData differs', () => {
      const group2: ActivityGroup = { ...group1, taskOutputData: { durationMs: 2000 } }
      expect(isActivityGroupEqual(group1, group2)).toBe(false)
    })
  })

  describe('Todo equality', () => {
    const t1: TodoItem = { content: 'task 1', status: 'pending' }

    it('isTodoEqual returns true for identical todos', () => {
      expect(isTodoEqual(t1, { ...t1 })).toBe(true)
    })

    it('areTodosEqual returns true for identical arrays', () => {
      expect(areTodosEqual([t1], [{ ...t1 }])).toBe(true)
    })
  })
})
