import { describe, expect, test } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('TurnCard Equality Utilities', () => {
  describe('isActivityEqual', () => {
    const baseActivity: ActivityItem = {
      id: '1',
      type: 'tool',
      status: 'completed',
      timestamp: 1000,
      toolName: 'test-tool',
      content: 'test content',
    }

    test('returns true for same object identity', () => {
      expect(isActivityEqual(baseActivity, baseActivity)).toBe(true)
    })

    test('returns true for identical content with different identity', () => {
      const a = { ...baseActivity }
      const b = { ...baseActivity }
      expect(isActivityEqual(a, b)).toBe(true)
    })

    test('returns false for different scalar properties', () => {
      expect(isActivityEqual(baseActivity, { ...baseActivity, id: '2' })).toBe(false)
      expect(isActivityEqual(baseActivity, { ...baseActivity, status: 'running' })).toBe(false)
      expect(isActivityEqual(baseActivity, { ...baseActivity, content: 'other' })).toBe(false)
    })

    test('returns true for identical complex fields (toolInput)', () => {
      const a: ActivityItem = { ...baseActivity, toolInput: { foo: 'bar' } }
      const b: ActivityItem = { ...baseActivity, toolInput: { foo: 'bar' } }
      expect(isActivityEqual(a, b)).toBe(true)
    })

    test('returns false for different complex fields (toolInput)', () => {
      const a: ActivityItem = { ...baseActivity, toolInput: { foo: 'bar' } }
      const b: ActivityItem = { ...baseActivity, toolInput: { foo: 'baz' } }
      expect(isActivityEqual(a, b)).toBe(false)
    })

    test('returns true for identical annotations', () => {
      const annotations = [{ id: 'ann1', schemaVersion: 1 } as any]
      const a: ActivityItem = { ...baseActivity, annotations }
      const b: ActivityItem = { ...baseActivity, annotations: [...annotations] }
      expect(isActivityEqual(a, b)).toBe(true)
    })
  })

  describe('areActivitiesEqual', () => {
    const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 1000 }
    const act2: ActivityItem = { id: '2', type: 'tool', status: 'completed', timestamp: 1100 }

    test('returns true for empty arrays', () => {
      expect(areActivitiesEqual([], [])).toBe(true)
    })

    test('returns true for identical arrays', () => {
      expect(areActivitiesEqual([act1, act2], [act1, act2])).toBe(true)
      expect(areActivitiesEqual([act1, act2], [{ ...act1 }, { ...act2 }])).toBe(true)
    })

    test('returns false for different lengths', () => {
      expect(areActivitiesEqual([act1], [act1, act2])).toBe(false)
    })

    test('returns false for different content', () => {
      expect(areActivitiesEqual([act1], [act2])).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const baseResponse: ResponseContent = {
      text: 'hello',
      isStreaming: false,
    }

    test('returns true for identical content', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse })).toBe(true)
    })

    test('returns false for different text', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, text: 'world' })).toBe(false)
    })

    test('returns true for identical annotations', () => {
      const annotations = [{ id: 'ann1' } as any]
      expect(isResponseEqual(
        { ...baseResponse, annotations },
        { ...baseResponse, annotations: [{ id: 'ann1' } as any] }
      )).toBe(true)
    })

    test('handles undefined', () => {
      expect(isResponseEqual(undefined, undefined)).toBe(true)
      expect(isResponseEqual(baseResponse, undefined)).toBe(false)
      expect(isResponseEqual(undefined, baseResponse)).toBe(false)
    })
  })
})
