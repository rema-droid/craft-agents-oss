import { describe, it, expect } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('turn-utils equality', () => {
  describe('isActivityEqual', () => {
    const activity: ActivityItem = {
      id: '1',
      type: 'tool',
      status: 'completed',
      toolName: 'Read',
      timestamp: 1000,
      toolInput: { file_path: 'foo.txt' },
    }

    it('returns true for same reference', () => {
      expect(isActivityEqual(activity, activity)).toBe(true)
    })

    it('returns true for deep equal objects', () => {
      const other = { ...activity, toolInput: { file_path: 'foo.txt' } }
      expect(isActivityEqual(activity, other)).toBe(true)
    })

    it('returns false for different scalar property', () => {
      const other = { ...activity, status: 'running' as const }
      expect(isActivityEqual(activity, other)).toBe(false)
    })

    it('returns false for different toolInput', () => {
      const other = { ...activity, toolInput: { file_path: 'bar.txt' } }
      expect(isActivityEqual(activity, other)).toBe(false)
    })

    it('returns false for different annotations', () => {
      const activityWithAnn: ActivityItem = {
        ...activity,
        annotations: [{ id: 'a1', schemaVersion: 1, createdAt: 1, intent: 'highlight', body: [], target: { source: { sessionId: 's', messageId: 'm' }, selectors: [] } }]
      }
      const other = {
        ...activityWithAnn,
        annotations: [{ ...activityWithAnn.annotations![0], intent: 'comment' as const }]
      }
      expect(isActivityEqual(activityWithAnn, other)).toBe(false)
    })

    it('handles undefined/null', () => {
      expect(isActivityEqual(activity, undefined)).toBe(false)
      expect(isActivityEqual(undefined, activity)).toBe(false)
      expect(isActivityEqual(undefined, undefined)).toBe(true)
    })
  })

  describe('areActivitiesEqual', () => {
    const a1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 1000 }
    const a2: ActivityItem = { id: '2', type: 'tool', status: 'completed', timestamp: 1100 }

    it('returns true for empty arrays', () => {
      expect(areActivitiesEqual([], [])).toBe(true)
    })

    it('returns true for identical arrays', () => {
      expect(areActivitiesEqual([a1, a2], [a1, a2])).toBe(true)
    })

    it('returns true for deep equal arrays', () => {
      expect(areActivitiesEqual([a1, a2], [{ ...a1 }, { ...a2 }])).toBe(true)
    })

    it('returns false for different length', () => {
      expect(areActivitiesEqual([a1, a2], [a1])).toBe(false)
    })

    it('returns false if one item differs', () => {
      expect(areActivitiesEqual([a1, a2], [a1, { ...a2, status: 'error' }])).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const response: ResponseContent = {
      text: 'hello',
      isStreaming: false,
      messageId: 'm1',
    }

    it('returns true for same reference', () => {
      expect(isResponseEqual(response, response)).toBe(true)
    })

    it('returns true for deep equal objects', () => {
      expect(isResponseEqual(response, { ...response })).toBe(true)
    })

    it('returns false for different text', () => {
      expect(isResponseEqual(response, { ...response, text: 'hi' })).toBe(false)
    })

    it('returns false for different messageId', () => {
      expect(isResponseEqual(response, { ...response, messageId: 'm2' })).toBe(false)
    })

    it('returns false for different annotations', () => {
      const respWithAnn: ResponseContent = {
        ...response,
        annotations: [{ id: 'a1', schemaVersion: 1, createdAt: 1, intent: 'highlight', body: [], target: { source: { sessionId: 's', messageId: 'm' }, selectors: [] } }]
      }
      const other = {
        ...respWithAnn,
        annotations: [{ ...respWithAnn.annotations![0], intent: 'comment' as const }]
      }
      expect(isResponseEqual(respWithAnn, other)).toBe(false)
    })
  })
})
