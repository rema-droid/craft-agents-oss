import { describe, it, expect } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('turn-utils equality', () => {
  describe('isActivityEqual', () => {
    const baseActivity: ActivityItem = {
      id: '1',
      type: 'tool',
      status: 'completed',
      timestamp: 1000,
      toolName: 'testTool',
      toolInput: { foo: 'bar' }
    }

    it('returns true for same reference', () => {
      expect(isActivityEqual(baseActivity, baseActivity)).toBe(true)
    })

    it('returns true for structurally equal activities', () => {
      const activity2 = { ...baseActivity, toolInput: { foo: 'bar' } }
      expect(isActivityEqual(baseActivity, activity2)).toBe(true)
    })

    it('returns false if scalar property differs', () => {
      const activity2 = { ...baseActivity, id: '2' }
      expect(isActivityEqual(baseActivity, activity2)).toBe(false)
    })

    it('returns false if toolInput differs deep', () => {
      const activity2 = { ...baseActivity, toolInput: { foo: 'baz' } }
      expect(isActivityEqual(baseActivity, activity2)).toBe(false)
    })

    it('handles complex toolInput objects', () => {
      const a1 = { ...baseActivity, toolInput: { nested: { a: 1 } } }
      const a2 = { ...baseActivity, toolInput: { nested: { a: 1 } } }
      const a3 = { ...baseActivity, toolInput: { nested: { a: 2 } } }
      expect(isActivityEqual(a1, a2)).toBe(true)
      expect(isActivityEqual(a1, a3)).toBe(false)
    })
  })

  describe('areActivitiesEqual', () => {
    const a1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 1000 }
    const a2: ActivityItem = { id: '2', type: 'tool', status: 'completed', timestamp: 1001 }

    it('returns true for same references', () => {
      const arr = [a1, a2]
      expect(areActivitiesEqual(arr, arr)).toBe(true)
    })

    it('returns true for equal arrays of activities', () => {
      expect(areActivitiesEqual([a1, a2], [{ ...a1 }, { ...a2 }])).toBe(true)
    })

    it('returns false for different lengths', () => {
      expect(areActivitiesEqual([a1, a2], [a1])).toBe(false)
    })

    it('returns false if any activity differs', () => {
      expect(areActivitiesEqual([a1, a2], [a1, { ...a2, status: 'error' as any }])).toBe(false)
    })

    it('handles undefined inputs', () => {
      expect(areActivitiesEqual(undefined, undefined)).toBe(true)
      expect(areActivitiesEqual([], undefined)).toBe(false)
      expect(areActivitiesEqual(undefined, [])).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const baseResponse: ResponseContent = {
      text: 'hello',
      isStreaming: false,
      messageId: 'm1'
    }

    it('returns true for same reference', () => {
      expect(isResponseEqual(baseResponse, baseResponse)).toBe(true)
    })

    it('returns true for structurally equal responses', () => {
      const r2 = { ...baseResponse }
      expect(isResponseEqual(baseResponse, r2)).toBe(true)
    })

    it('returns false if text differs', () => {
      const r2 = { ...baseResponse, text: 'world' }
      expect(isResponseEqual(baseResponse, r2)).toBe(false)
    })

    it('handles annotations deep equality', () => {
      const r1 = { ...baseResponse, annotations: [{ id: 'a1', schemaVersion: 1 } as any] }
      const r2 = { ...baseResponse, annotations: [{ id: 'a1', schemaVersion: 1 } as any] }
      const r3 = { ...baseResponse, annotations: [{ id: 'a2', schemaVersion: 1 } as any] }

      expect(isResponseEqual(r1, r2)).toBe(true)
      expect(isResponseEqual(r1, r3)).toBe(false)
    })

    it('handles undefined inputs', () => {
      expect(isResponseEqual(undefined, undefined)).toBe(true)
      expect(isResponseEqual(baseResponse, undefined)).toBe(false)
    })
  })
})
