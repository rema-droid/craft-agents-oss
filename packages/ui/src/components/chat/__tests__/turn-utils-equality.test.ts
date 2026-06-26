import { describe, expect, it } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual, isActivityGroupEqual } from '../turn-utils'
import type { ActivityItem, ActivityGroup } from '../turn-utils'

describe('turn-utils equality', () => {
  const baseActivity: ActivityItem = {
    id: '1',
    type: 'tool',
    status: 'completed',
    timestamp: 1000,
    toolName: 'testTool',
    depth: 0,
  }

  describe('isActivityEqual', () => {
    it('returns true for identical objects', () => {
      expect(isActivityEqual(baseActivity, baseActivity)).toBe(true)
    })

    it('returns true for structurally equal objects', () => {
      const a = { ...baseActivity }
      const b = { ...baseActivity }
      expect(isActivityEqual(a, b)).toBe(true)
    })

    it('returns false for different ids', () => {
      const a = { ...baseActivity, id: '1' }
      const b = { ...baseActivity, id: '2' }
      expect(isActivityEqual(a, b)).toBe(false)
    })

    it('returns false for different status', () => {
      const a = { ...baseActivity, status: 'completed' as const }
      const b = { ...baseActivity, status: 'running' as const }
      expect(isActivityEqual(a, b)).toBe(false)
    })

    it('compares toolInput deeply', () => {
      const a = { ...baseActivity, toolInput: { foo: 'bar' } }
      const b = { ...baseActivity, toolInput: { foo: 'bar' } }
      const c = { ...baseActivity, toolInput: { foo: 'baz' } }
      expect(isActivityEqual(a, b)).toBe(true)
      expect(isActivityEqual(a, c)).toBe(false)
    })

    it('handles undefined/null', () => {
      expect(isActivityEqual(baseActivity, undefined)).toBe(false)
      expect(isActivityEqual(undefined, baseActivity)).toBe(false)
      expect(isActivityEqual(undefined, undefined)).toBe(true)
    })
  })

  describe('areActivitiesEqual', () => {
    it('returns true for equal arrays', () => {
      const a = [baseActivity]
      const b = [{ ...baseActivity }]
      expect(areActivitiesEqual(a, b)).toBe(true)
    })

    it('returns false for different lengths', () => {
      const a = [baseActivity]
      const b = [baseActivity, baseActivity]
      expect(areActivitiesEqual(a, b)).toBe(false)
    })

    it('returns false if any item differs', () => {
      const a = [baseActivity]
      const b = [{ ...baseActivity, id: '2' }]
      expect(areActivitiesEqual(a, b)).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const baseResponse = {
      text: 'hello',
      isStreaming: false,
      messageId: 'm1',
    }

    it('returns true for structurally equal responses', () => {
      const a = { ...baseResponse }
      const b = { ...baseResponse }
      expect(isResponseEqual(a, b)).toBe(true)
    })

    it('returns false if text differs', () => {
      const a = { ...baseResponse, text: 'hello' }
      const b = { ...baseResponse, text: 'world' }
      expect(isResponseEqual(a, b)).toBe(false)
    })

    it('compares annotations deeply', () => {
      const a = { ...baseResponse, annotations: [{ id: 'a1' } as any] }
      const b = { ...baseResponse, annotations: [{ id: 'a1' } as any] }
      const c = { ...baseResponse, annotations: [{ id: 'a2' } as any] }
      expect(isResponseEqual(a, b)).toBe(true)
      expect(isResponseEqual(a, c)).toBe(false)
    })
  })

  describe('isActivityGroupEqual', () => {
    const group1: ActivityGroup = {
      type: 'group',
      parent: baseActivity,
      children: [baseActivity],
    }

    it('returns true for structurally equal groups', () => {
      const a = { ...group1 }
      const b = { ...group1, parent: { ...baseActivity }, children: [{ ...baseActivity }] }
      expect(isActivityGroupEqual(a, b)).toBe(true)
    })

    it('returns false if parent differs', () => {
      const a = { ...group1 }
      const b = { ...group1, parent: { ...baseActivity, id: '99' } }
      expect(isActivityGroupEqual(a, b)).toBe(false)
    })
  })
})
