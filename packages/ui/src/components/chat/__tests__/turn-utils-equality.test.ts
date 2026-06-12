import { describe, expect, it } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('turn-utils equality', () => {
  const baseActivity: ActivityItem = {
    id: '1',
    type: 'tool',
    status: 'completed',
    timestamp: 1000,
    toolName: 'test-tool',
    toolUseId: 'use-1',
    content: 'result',
    depth: 0,
  }

  describe('isActivityEqual', () => {
    it('returns true for same reference', () => {
      expect(isActivityEqual(baseActivity, baseActivity)).toBe(true)
    })

    it('returns true for identical properties', () => {
      const activity2 = { ...baseActivity }
      expect(isActivityEqual(baseActivity, activity2)).toBe(true)
    })

    it('returns false for different scalar properties', () => {
      expect(isActivityEqual(baseActivity, { ...baseActivity, status: 'running' })).toBe(false)
      expect(isActivityEqual(baseActivity, { ...baseActivity, content: 'new-result' })).toBe(false)
    })

    it('handles deep comparison for complex fields', () => {
      const act1 = { ...baseActivity, toolInput: { a: 1, b: [1, 2] } }
      const act2 = { ...baseActivity, toolInput: { a: 1, b: [1, 2] } }
      const act3 = { ...baseActivity, toolInput: { a: 1, b: [1, 3] } }

      expect(isActivityEqual(act1, act2)).toBe(true)
      expect(isActivityEqual(act1, act3)).toBe(false)
    })
  })

  describe('areActivitiesEqual', () => {
    it('returns true for undefined inputs', () => {
      expect(areActivitiesEqual(undefined, undefined)).toBe(true)
    })

    it('returns false if one is undefined', () => {
      expect(areActivitiesEqual([baseActivity], undefined)).toBe(false)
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
      isStreaming: false,
      messageId: 'msg-1',
    }

    it('returns true for same reference', () => {
      expect(isResponseEqual(baseResponse, baseResponse)).toBe(true)
    })

    it('returns true for identical properties', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse })).toBe(true)
    })

    it('returns false for different text', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, text: 'hi' })).toBe(false)
    })

    it('handles deep comparison for annotations', () => {
      const resp1 = { ...baseResponse, annotations: [{ id: 'ann-1', schemaVersion: 1 } as any] }
      const resp2 = { ...baseResponse, annotations: [{ id: 'ann-1', schemaVersion: 1 } as any] }
      const resp3 = { ...baseResponse, annotations: [{ id: 'ann-2', schemaVersion: 1 } as any] }

      expect(isResponseEqual(resp1, resp2)).toBe(true)
      expect(isResponseEqual(resp1, resp3)).toBe(false)
    })
  })
})
