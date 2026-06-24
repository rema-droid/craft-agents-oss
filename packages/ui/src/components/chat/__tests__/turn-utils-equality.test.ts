import { describe, it, expect } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual, isActivityGroupEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent, ActivityGroup } from '../TurnCard'

describe('turn-utils equality', () => {
  const baseActivity: ActivityItem = {
    id: '1',
    type: 'tool',
    status: 'completed',
    toolName: 'test-tool',
    timestamp: 123456789,
    toolInput: { foo: 'bar' }
  }

  describe('isActivityEqual', () => {
    it('should return true for identical activities', () => {
      const a = { ...baseActivity }
      const b = { ...baseActivity }
      expect(isActivityEqual(a, b)).toBe(true)
    })

    it('should return false for different IDs', () => {
      const a = { ...baseActivity, id: '1' }
      const b = { ...baseActivity, id: '2' }
      expect(isActivityEqual(a, b)).toBe(false)
    })

    it('should return false for different toolInput content', () => {
      const a = { ...baseActivity, toolInput: { foo: 'bar' } }
      const b = { ...baseActivity, toolInput: { foo: 'baz' } }
      expect(isActivityEqual(a, b)).toBe(false)
    })

    it('should return true for identical toolInput objects with different references', () => {
      const a = { ...baseActivity, toolInput: { foo: 'bar' } }
      const b = { ...baseActivity, toolInput: { foo: 'bar' } }
      expect(isActivityEqual(a, b)).toBe(true)
    })
  })

  describe('areActivitiesEqual', () => {
    it('should return true for identical activity arrays', () => {
      const a = [baseActivity]
      const b = [{ ...baseActivity }]
      expect(areActivitiesEqual(a, b)).toBe(true)
    })

    it('should return false for different lengths', () => {
      const a = [baseActivity]
      const b = [baseActivity, baseActivity]
      expect(areActivitiesEqual(a, b)).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const baseResponse: ResponseContent = {
      text: 'hello',
      isStreaming: false,
      messageId: 'msg-1'
    }

    it('should return true for identical responses', () => {
      const a = { ...baseResponse }
      const b = { ...baseResponse }
      expect(isResponseEqual(a, b)).toBe(true)
    })

    it('should return false for different text', () => {
      const a = { ...baseResponse, text: 'hello' }
      const b = { ...baseResponse, text: 'world' }
      expect(isResponseEqual(a, b)).toBe(false)
    })

    it('should handle undefined', () => {
      expect(isResponseEqual(undefined, undefined)).toBe(true)
      expect(isResponseEqual(baseResponse, undefined)).toBe(false)
      expect(isResponseEqual(undefined, baseResponse)).toBe(false)
    })
  })

  describe('isActivityGroupEqual', () => {
    const baseGroup: ActivityGroup = {
      type: 'group',
      parent: baseActivity,
      children: [baseActivity]
    }

    it('should return true for identical groups', () => {
      const a = { ...baseGroup }
      const b = { ...baseGroup, parent: { ...baseActivity }, children: [{ ...baseActivity }] }
      expect(isActivityGroupEqual(a, b)).toBe(true)
    })

    it('should return false if child activity changes', () => {
      const a = { ...baseGroup }
      const b = { ...baseGroup, children: [{ ...baseActivity, id: 'changed' }] }
      expect(isActivityGroupEqual(a, b)).toBe(false)
    })
  })
})
