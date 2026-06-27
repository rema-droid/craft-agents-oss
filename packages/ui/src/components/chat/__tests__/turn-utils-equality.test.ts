import { describe, expect, it } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual, isActivityGroupEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent, ActivityGroup } from '../TurnCard'

describe('turn-utils equality', () => {
  describe('isActivityEqual', () => {
    const baseActivity: ActivityItem = {
      id: '1',
      type: 'tool',
      status: 'completed',
      toolName: 'test-tool',
      timestamp: 123456789,
      depth: 0,
    }

    it('returns true for identical references', () => {
      expect(isActivityEqual(baseActivity, baseActivity)).toBe(true)
    })

    it('returns true for structurally identical objects', () => {
      const activity2 = { ...baseActivity }
      expect(isActivityEqual(baseActivity, activity2)).toBe(true)
    })

    it('returns false for different scalar properties', () => {
      expect(isActivityEqual(baseActivity, { ...baseActivity, id: '2' })).toBe(false)
      expect(isActivityEqual(baseActivity, { ...baseActivity, status: 'running' })).toBe(false)
      expect(isActivityEqual(baseActivity, { ...baseActivity, timestamp: 987654321 })).toBe(false)
    })

    it('deep compares toolInput', () => {
      const a1 = { ...baseActivity, toolInput: { foo: 'bar' } }
      const a2 = { ...baseActivity, toolInput: { foo: 'bar' } }
      const a3 = { ...baseActivity, toolInput: { foo: 'baz' } }

      expect(isActivityEqual(a1, a2)).toBe(true)
      expect(isActivityEqual(a1, a3)).toBe(false)
    })

    it('deep compares toolDisplayMeta', () => {
      const meta = { displayName: 'Tool', category: 'native' as const }
      const a1 = { ...baseActivity, toolDisplayMeta: meta }
      const a2 = { ...baseActivity, toolDisplayMeta: { ...meta } }
      const a3 = { ...baseActivity, toolDisplayMeta: { ...meta, displayName: 'Other' } }

      expect(isActivityEqual(a1, a2)).toBe(true)
      expect(isActivityEqual(a1, a3)).toBe(false)
    })
  })

  describe('areActivitiesEqual', () => {
    const a1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 1, depth: 0 }
    const a2: ActivityItem = { id: '2', type: 'tool', status: 'completed', timestamp: 2, depth: 0 }

    it('returns true for identical arrays', () => {
      const arr = [a1, a2]
      expect(areActivitiesEqual(arr, arr)).toBe(true)
    })

    it('returns true for arrays with equal elements', () => {
      expect(areActivitiesEqual([a1, a2], [{ ...a1 }, { ...a2 }])).toBe(true)
    })

    it('returns false for different lengths', () => {
      expect(areActivitiesEqual([a1, a2], [a1])).toBe(false)
    })

    it('returns false if any element is different', () => {
      expect(areActivitiesEqual([a1, a2], [a1, { ...a2, status: 'error' }])).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const baseResponse: ResponseContent = {
      text: 'hello',
      isStreaming: false,
      messageId: 'msg1',
    }

    it('returns true for identical references', () => {
      expect(isResponseEqual(baseResponse, baseResponse)).toBe(true)
    })

    it('returns true for structurally identical objects', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse })).toBe(true)
    })

    it('returns false for different text', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, text: 'hi' })).toBe(false)
    })

    it('returns false for different streaming state', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, isStreaming: true })).toBe(false)
    })

    it('handles undefined values', () => {
      expect(isResponseEqual(undefined, undefined)).toBe(true)
      expect(isResponseEqual(baseResponse, undefined)).toBe(false)
      expect(isResponseEqual(undefined, baseResponse)).toBe(false)
    })

    it('deep compares annotations', () => {
      const ann = [{ id: 'ann1', schemaVersion: 1, createdAt: 1, intent: 'comment' as const, body: [], target: { source: { messageId: 'm1' }, selectors: [] } }]
      const r1 = { ...baseResponse, annotations: ann }
      const r2 = { ...baseResponse, annotations: [{ ...ann[0] }] }
      const r3 = { ...baseResponse, annotations: [] }

      expect(isResponseEqual(r1, r2)).toBe(true)
      expect(isResponseEqual(r1, r3)).toBe(false)
    })
  })

  describe('isActivityGroupEqual', () => {
    const parent: ActivityItem = { id: 'p1', type: 'tool', status: 'completed', timestamp: 1, depth: 0 }
    const child: ActivityItem = { id: 'c1', type: 'tool', status: 'completed', timestamp: 2, depth: 1, parentId: 'p1' }
    const group: ActivityGroup = {
      type: 'group',
      parent,
      children: [child],
      taskOutputData: { durationMs: 100 }
    }

    it('returns true for identical references', () => {
      expect(isActivityGroupEqual(group, group)).toBe(true)
    })

    it('returns true for structurally identical groups', () => {
      const group2: ActivityGroup = {
        type: 'group',
        parent: { ...parent },
        children: [{ ...child }],
        taskOutputData: { durationMs: 100 }
      }
      expect(isActivityGroupEqual(group, group2)).toBe(true)
    })

    it('returns false if parent is different', () => {
      const group2 = { ...group, parent: { ...parent, status: 'running' } } as ActivityGroup
      expect(isActivityGroupEqual(group, group2)).toBe(false)
    })

    it('returns false if children are different', () => {
      const group2 = { ...group, children: [] } as ActivityGroup
      expect(isActivityGroupEqual(group, group2)).toBe(false)
    })

    it('returns false if taskOutputData is different', () => {
      const group2 = { ...group, taskOutputData: { durationMs: 200 } } as ActivityGroup
      expect(isActivityGroupEqual(group, group2)).toBe(false)
    })
  })
})
