import { describe, it, expect } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('turn-utils equality', () => {
  describe('isActivityEqual', () => {
    it('returns true for identical activity references', () => {
      const activity: ActivityItem = {
        id: '1',
        type: 'tool',
        status: 'completed',
        timestamp: 1000,
      }
      expect(isActivityEqual(activity, activity)).toBe(true)
    })

    it('returns true for structurally identical activities with different references', () => {
      const activity1: ActivityItem = {
        id: '1',
        type: 'tool',
        status: 'completed',
        timestamp: 1000,
        toolName: 'test',
        toolInput: { foo: 'bar' },
      }
      const activity2: ActivityItem = {
        id: '1',
        type: 'tool',
        status: 'completed',
        timestamp: 1000,
        toolName: 'test',
        toolInput: { foo: 'bar' },
      }
      expect(isActivityEqual(activity1, activity2)).toBe(true)
    })

    it('returns false if scalar properties differ', () => {
      const activity1: ActivityItem = {
        id: '1',
        type: 'tool',
        status: 'completed',
        timestamp: 1000,
      }
      const activity2: ActivityItem = {
        id: '1',
        type: 'tool',
        status: 'running',
        timestamp: 1000,
      }
      expect(isActivityEqual(activity1, activity2)).toBe(false)
    })

    it('returns false if toolInput differs', () => {
      const activity1: ActivityItem = {
        id: '1',
        type: 'tool',
        status: 'completed',
        timestamp: 1000,
        toolInput: { foo: 'bar' },
      }
      const activity2: ActivityItem = {
        id: '1',
        type: 'tool',
        status: 'completed',
        timestamp: 1000,
        toolInput: { foo: 'baz' },
      }
      expect(isActivityEqual(activity1, activity2)).toBe(false)
    })

    it('handles nested objects in toolInput', () => {
      const activity1: ActivityItem = {
        id: '1',
        type: 'tool',
        status: 'completed',
        timestamp: 1000,
        toolInput: { foo: { bar: 'baz' } },
      }
      const activity2: ActivityItem = {
        id: '1',
        type: 'tool',
        status: 'completed',
        timestamp: 1000,
        toolInput: { foo: { bar: 'baz' } },
      }
      expect(isActivityEqual(activity1, activity2)).toBe(true)
    })
  })

  describe('areActivitiesEqual', () => {
    it('returns true for undefined inputs', () => {
      expect(areActivitiesEqual(undefined, undefined)).toBe(true)
    })

    it('returns true for empty arrays', () => {
      expect(areActivitiesEqual([], [])).toBe(true)
    })

    it('returns false if lengths differ', () => {
      const activities1: ActivityItem[] = [{ id: '1', type: 'tool', status: 'completed', timestamp: 1000 }]
      const activities2: ActivityItem[] = []
      expect(areActivitiesEqual(activities1, activities2)).toBe(false)
    })

    it('returns true for structurally identical arrays', () => {
      const activities1: ActivityItem[] = [{ id: '1', type: 'tool', status: 'completed', timestamp: 1000 }]
      const activities2: ActivityItem[] = [{ id: '1', type: 'tool', status: 'completed', timestamp: 1000 }]
      expect(areActivitiesEqual(activities1, activities2)).toBe(true)
    })
  })

  describe('isResponseEqual', () => {
    it('returns true for identical response references', () => {
      const response: ResponseContent = {
        text: 'hello',
        isStreaming: false,
      }
      expect(isResponseEqual(response, response)).toBe(true)
    })

    it('returns true for structurally identical responses', () => {
      const response1: ResponseContent = {
        text: 'hello',
        isStreaming: false,
        messageId: 'msg1',
      }
      const response2: ResponseContent = {
        text: 'hello',
        isStreaming: false,
        messageId: 'msg1',
      }
      expect(isResponseEqual(response1, response2)).toBe(true)
    })

    it('returns false if text differs', () => {
      const response1: ResponseContent = { text: 'hello', isStreaming: false }
      const response2: ResponseContent = { text: 'world', isStreaming: false }
      expect(isResponseEqual(response1, response2)).toBe(false)
    })

    it('handles annotations deep equality', () => {
      const annotations = [{ id: 'a1', schemaVersion: 1, createdAt: 1, intent: 'highlight' as const, body: [], target: { source: { sessionId: 's1', messageId: 'm1' }, selectors: [] } }]
      const response1: ResponseContent = {
        text: 'hello',
        isStreaming: false,
        annotations: JSON.parse(JSON.stringify(annotations)),
      }
      const response2: ResponseContent = {
        text: 'hello',
        isStreaming: false,
        annotations: JSON.parse(JSON.stringify(annotations)),
      }
      expect(isResponseEqual(response1, response2)).toBe(true)
    })
  })
})
