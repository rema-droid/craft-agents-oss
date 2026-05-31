/**
 * Tests for deep comparison utilities in turn-utils.ts
 */

import { describe, it, expect } from 'bun:test'
import {
  isActivityEqual,
  areActivitiesEqual,
  isResponseEqual,
} from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('turn-utils comparison utilities', () => {
  const baseActivity: ActivityItem = {
    id: '1',
    type: 'tool',
    status: 'completed',
    toolName: 'Read',
    timestamp: 12345,
    toolInput: { file_path: 'foo.txt' },
  }

  describe('isActivityEqual', () => {
    it('returns true for identical objects', () => {
      expect(isActivityEqual(baseActivity, { ...baseActivity })).toBe(true)
    })

    it('returns true for same reference', () => {
      expect(isActivityEqual(baseActivity, baseActivity)).toBe(true)
    })

    it('returns false for different id', () => {
      expect(isActivityEqual(baseActivity, { ...baseActivity, id: '2' })).toBe(false)
    })

    it('returns false for different status', () => {
      expect(isActivityEqual(baseActivity, { ...baseActivity, status: 'running' })).toBe(false)
    })

    it('returns false for different toolInput', () => {
      expect(isActivityEqual(baseActivity, { ...baseActivity, toolInput: { file_path: 'bar.txt' } })).toBe(false)
    })

    it('returns false for different complex toolInput', () => {
      const a = { ...baseActivity, toolInput: { a: { b: 1 } } }
      const b = { ...baseActivity, toolInput: { a: { b: 2 } } }
      expect(isActivityEqual(a, b)).toBe(false)
    })

    it('returns false for different annotations', () => {
      const a = { ...baseActivity, annotations: [{ id: 'ann1' } as any] }
      const b = { ...baseActivity, annotations: [{ id: 'ann2' } as any] }
      expect(isActivityEqual(a, b)).toBe(false)
    })
  })

  describe('areActivitiesEqual', () => {
    it('returns true for empty arrays', () => {
      expect(areActivitiesEqual([], [])).toBe(true)
    })

    it('returns true for identical arrays', () => {
      const arr1 = [baseActivity]
      const arr2 = [{ ...baseActivity }]
      expect(areActivitiesEqual(arr1, arr2)).toBe(true)
    })

    it('returns false for different lengths', () => {
      expect(areActivitiesEqual([baseActivity], [])).toBe(false)
    })

    it('returns false if any item differs', () => {
      const arr1 = [baseActivity]
      const arr2 = [{ ...baseActivity, id: '2' }]
      expect(areActivitiesEqual(arr1, arr2)).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const baseResponse: ResponseContent = {
      text: 'Hello world',
      isStreaming: false,
      messageId: 'msg1',
    }

    it('returns true for identical objects', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse })).toBe(true)
    })

    it('returns true for both undefined', () => {
      expect(isResponseEqual(undefined, undefined)).toBe(true)
    })

    it('returns false if one is undefined', () => {
      expect(isResponseEqual(baseResponse, undefined)).toBe(false)
      expect(isResponseEqual(undefined, baseResponse)).toBe(false)
    })

    it('returns false for different text', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, text: 'Goodbye' })).toBe(false)
    })

    it('returns false for different streaming state', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, isStreaming: true })).toBe(false)
    })
  })
})
