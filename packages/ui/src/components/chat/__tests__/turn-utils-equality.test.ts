/**
 * Tests for deep equality utilities in turn-utils.ts
 */

import { describe, it, expect } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('turn-utils equality', () => {
  describe('isActivityEqual', () => {
    it('returns true for identical references', () => {
      const act: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123 }
      expect(isActivityEqual(act, act)).toBe(true)
    })

    it('returns true for different objects with same properties', () => {
      const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123 }
      const act2: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123 }
      expect(isActivityEqual(act1, act2)).toBe(true)
    })

    it('returns true for activities with identical toolInput objects content', () => {
      const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: { foo: 'bar' } }
      const act2: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: { foo: 'bar' } }
      expect(isActivityEqual(act1, act2)).toBe(true)
    })

    it('returns false when scalar properties differ', () => {
      const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123 }
      const act2: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 456 }
      expect(isActivityEqual(act1, act2)).toBe(false)
    })

    it('returns false when toolInput differs', () => {
      const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: { foo: 'bar' } }
      const act2: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: { foo: 'baz' } }
      expect(isActivityEqual(act1, act2)).toBe(false)
    })

    it('handles all ActivityItem fields', () => {
      const act1: ActivityItem = {
        id: '1',
        type: 'tool',
        status: 'completed',
        toolName: 'Read',
        toolUseId: 'tu1',
        content: 'content',
        intent: 'intent',
        messageId: 'm1',
        displayName: 'Display',
        timestamp: 123,
        error: 'error',
        parentId: 'p1',
        depth: 1,
        statusType: 'st1',
        taskId: 't1',
        shellId: 's1',
        elapsedSeconds: 10,
        isBackground: true,
        toolInput: { a: 1 },
        annotations: [{ id: 'ann1' } as any],
        toolDisplayMeta: { displayName: 'Meta' } as any
      }
      const act2 = { ...act1, toolInput: { a: 1 }, annotations: [{ id: 'ann1' } as any], toolDisplayMeta: { displayName: 'Meta' } as any }
      expect(isActivityEqual(act1, act2)).toBe(true)

      expect(isActivityEqual(act1, { ...act1, id: '2' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, type: 'status' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, status: 'error' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, toolName: 'Write' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, toolUseId: 'tu2' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, content: 'other' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, intent: 'other' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, messageId: 'm2' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, displayName: 'Other' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, timestamp: 456 })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, error: 'other' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, parentId: 'p2' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, depth: 2 })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, statusType: 'st2' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, taskId: 't2' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, shellId: 's2' })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, elapsedSeconds: 20 })).toBe(false)
      expect(isActivityEqual(act1, { ...act1, isBackground: false })).toBe(false)
    })
  })

  describe('areActivitiesEqual', () => {
    it('returns true for undefined inputs', () => {
      expect(areActivitiesEqual(undefined, undefined)).toBe(true)
    })

    it('returns false if one is undefined', () => {
      expect(areActivitiesEqual([], undefined)).toBe(false)
      expect(areActivitiesEqual(undefined, [])).toBe(false)
    })

    it('returns true for different arrays with same content', () => {
      const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123 }
      const act2: ActivityItem = { id: '2', type: 'tool', status: 'completed', timestamp: 456 }
      expect(areActivitiesEqual([act1, act2], [act1, act2])).toBe(true)
      expect(areActivitiesEqual([act1, act2], [{ ...act1 }, { ...act2 }])).toBe(true)
    })

    it('returns false for arrays with different length', () => {
      const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123 }
      expect(areActivitiesEqual([act1], [act1, act1])).toBe(false)
    })

    it('returns false if any item differs', () => {
      const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123 }
      const act2: ActivityItem = { id: '2', type: 'tool', status: 'completed', timestamp: 456 }
      expect(areActivitiesEqual([act1, act2], [act1, { ...act2, status: 'error' }])).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    it('returns true for undefined inputs', () => {
      expect(isResponseEqual(undefined, undefined)).toBe(true)
    })

    it('returns false if one is undefined', () => {
      expect(isResponseEqual({ text: 'a', isStreaming: false }, undefined)).toBe(false)
      expect(isResponseEqual(undefined, { text: 'a', isStreaming: false })).toBe(false)
    })

    it('returns true for different objects with same content', () => {
      const resp1: ResponseContent = { text: 'hello', isStreaming: false }
      const resp2: ResponseContent = { text: 'hello', isStreaming: false }
      expect(isResponseEqual(resp1, resp2)).toBe(true)
    })

    it('returns false when text differs', () => {
      const resp1: ResponseContent = { text: 'hello', isStreaming: false }
      const resp2: ResponseContent = { text: 'world', isStreaming: false }
      expect(isResponseEqual(resp1, resp2)).toBe(false)
    })

    it('returns true for same annotations content', () => {
      const resp1: ResponseContent = { text: 'hello', isStreaming: false, annotations: [{ id: 'a1' } as any] }
      const resp2: ResponseContent = { text: 'hello', isStreaming: false, annotations: [{ id: 'a1' } as any] }
      expect(isResponseEqual(resp1, resp2)).toBe(true)
    })

    it('handles all ResponseContent fields', () => {
      const resp1: ResponseContent = {
        text: 'hello',
        isStreaming: false,
        streamStartTime: 123,
        isPlan: true,
        messageId: 'm1',
        annotations: [{ id: 'a1' } as any]
      }
      const resp2 = { ...resp1, annotations: [{ id: 'a1' } as any] }
      expect(isResponseEqual(resp1, resp2)).toBe(true)

      expect(isResponseEqual(resp1, { ...resp1, text: 'world' })).toBe(false)
      expect(isResponseEqual(resp1, { ...resp1, isStreaming: true })).toBe(false)
      expect(isResponseEqual(resp1, { ...resp1, streamStartTime: 456 })).toBe(false)
      expect(isResponseEqual(resp1, { ...resp1, isPlan: false })).toBe(false)
      expect(isResponseEqual(resp1, { ...resp1, messageId: 'm2' })).toBe(false)
      expect(isResponseEqual(resp1, { ...resp1, annotations: [{ id: 'a2' } as any] })).toBe(false)
    })
  })
})
