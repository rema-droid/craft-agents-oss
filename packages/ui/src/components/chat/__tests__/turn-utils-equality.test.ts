import { describe, expect, it } from 'bun:test'
import type { ActivityItem, ResponseContent } from '../TurnCard'
import { isActivityEqual, areActivitiesEqual, isResponseEqual } from '../turn-utils'

describe('turn-utils equality', () => {
  const baseActivity: ActivityItem = {
    id: '1',
    type: 'tool',
    status: 'completed',
    toolName: 'read',
    timestamp: 1000,
    toolInput: { path: 'test.txt' }
  }

  describe('isActivityEqual', () => {
    it('returns true for same reference', () => {
      expect(isActivityEqual(baseActivity, baseActivity)).toBe(true)
    })

    it('returns true for identical content', () => {
      const a2 = { ...baseActivity, toolInput: { path: 'test.txt' } }
      expect(isActivityEqual(baseActivity, a2)).toBe(true)
    })

    it('returns false for different scalar property', () => {
      const a2 = { ...baseActivity, status: 'error' as const }
      expect(isActivityEqual(baseActivity, a2)).toBe(false)
    })

    it('returns false for different toolInput', () => {
      const a2 = { ...baseActivity, toolInput: { path: 'other.txt' } }
      expect(isActivityEqual(baseActivity, a2)).toBe(false)
    })

    it('returns true for same complex objects but different references', () => {
      const a1 = { ...baseActivity, toolDisplayMeta: { displayName: 'test', category: 'native' as const } }
      const a2 = { ...baseActivity, toolDisplayMeta: { displayName: 'test', category: 'native' as const } }
      expect(isActivityEqual(a1, a2)).toBe(true)
    })
  })

  describe('areActivitiesEqual', () => {
    it('returns true for undefined/undefined', () => {
      expect(areActivitiesEqual(undefined, undefined)).toBe(true)
    })

    it('returns false for undefined/array', () => {
      expect(areActivitiesEqual(undefined, [])).toBe(false)
    })

    it('returns true for identical arrays', () => {
      expect(areActivitiesEqual([baseActivity], [{ ...baseActivity }])).toBe(true)
    })

    it('returns false for different lengths', () => {
      expect(areActivitiesEqual([baseActivity], [baseActivity, baseActivity])).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const baseResponse: ResponseContent = {
      text: 'hello',
      isStreaming: false
    }

    it('returns true for same content', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse })).toBe(true)
    })

    it('returns false for different text', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, text: 'hi' })).toBe(false)
    })

    it('returns false for different streaming state', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, isStreaming: true })).toBe(false)
    })

    it('handles annotations deep equality', () => {
      const r1 = { ...baseResponse, annotations: [{ id: 'a1', schemaVersion: 1 } as any] }
      const r2 = { ...baseResponse, annotations: [{ id: 'a1', schemaVersion: 1 } as any] }
      expect(isResponseEqual(r1, r2)).toBe(true)

      const r3 = { ...baseResponse, annotations: [{ id: 'a2', schemaVersion: 1 } as any] }
      expect(isResponseEqual(r1, r3)).toBe(false)
    })
  })
})
