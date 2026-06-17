/**
 * Tests for deep equality functions in turn-utils.ts
 */

import { describe, it, expect } from 'bun:test'
import {
  isActivityEqual,
  areActivitiesEqual,
  isResponseEqual,
} from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('Equality Helpers', () => {
  describe('isActivityEqual', () => {
    const baseActivity: ActivityItem = {
      id: '1',
      type: 'tool',
      status: 'completed',
      timestamp: 1000,
      toolName: 'Read',
      toolUseId: 'tu1',
      content: 'hello',
      depth: 0,
    }

    it('returns true for same reference', () => {
      expect(isActivityEqual(baseActivity, baseActivity)).toBe(true)
    })

    it('returns true for identical content', () => {
      const a = { ...baseActivity }
      const b = { ...baseActivity }
      expect(isActivityEqual(a, b)).toBe(true)
    })

    it('returns false for different scalar properties', () => {
      expect(isActivityEqual(baseActivity, { ...baseActivity, id: '2' })).toBe(false)
      expect(isActivityEqual(baseActivity, { ...baseActivity, status: 'error' })).toBe(false)
      expect(isActivityEqual(baseActivity, { ...baseActivity, timestamp: 2000 })).toBe(false)
    })

    it('returns true for identical toolInput (deep check)', () => {
      const a = { ...baseActivity, toolInput: { foo: 'bar', nested: { x: 1 } } }
      const b = { ...baseActivity, toolInput: { foo: 'bar', nested: { x: 1 } } }
      expect(isActivityEqual(a, b)).toBe(true)
    })

    it('returns false for different toolInput', () => {
      const a = { ...baseActivity, toolInput: { foo: 'bar' } }
      const b = { ...baseActivity, toolInput: { foo: 'baz' } }
      expect(isActivityEqual(a, b)).toBe(false)
    })
  })

  describe('areActivitiesEqual', () => {
    const activity1 = { id: '1', type: 'tool', status: 'completed', timestamp: 1000 } as ActivityItem
    const activity2 = { id: '2', type: 'tool', status: 'completed', timestamp: 2000 } as ActivityItem

    it('returns true for same reference', () => {
      const activities = [activity1, activity2]
      expect(areActivitiesEqual(activities, activities)).toBe(true)
    })

    it('returns true for identical arrays', () => {
      expect(areActivitiesEqual([activity1, activity2], [activity1, activity2])).toBe(true)
    })

    it('returns false for different lengths', () => {
      expect(areActivitiesEqual([activity1], [activity1, activity2])).toBe(false)
    })

    it('returns false for different contents', () => {
      expect(areActivitiesEqual([activity1], [activity2])).toBe(false)
    })

    it('handles undefined', () => {
      expect(areActivitiesEqual(undefined, undefined)).toBe(true)
      expect(areActivitiesEqual([], undefined)).toBe(false)
      expect(areActivitiesEqual(undefined, [])).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const baseResponse: ResponseContent = {
      text: 'hello',
      isStreaming: false,
    }

    it('returns true for same reference', () => {
      expect(isResponseEqual(baseResponse, baseResponse)).toBe(true)
    })

    it('returns true for identical content', () => {
      const a = { ...baseResponse }
      const b = { ...baseResponse }
      expect(isResponseEqual(a, b)).toBe(true)
    })

    it('returns false for different text', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, text: 'world' })).toBe(false)
    })

    it('returns false for different streaming state', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, isStreaming: true })).toBe(false)
    })

    it('handles undefined', () => {
      expect(isResponseEqual(undefined, undefined)).toBe(true)
      expect(isResponseEqual(baseResponse, undefined)).toBe(false)
      expect(isResponseEqual(undefined, baseResponse)).toBe(false)
    })
  })
})
