import { describe, it, expect } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('turn-utils deep equality', () => {
  describe('isActivityEqual', () => {
    const baseActivity: ActivityItem = {
      id: '1',
      type: 'tool',
      status: 'completed',
      timestamp: 1000,
      toolName: 'read',
      toolInput: { file_path: 'foo.txt' },
      content: 'hello',
      depth: 0,
    }

    it('returns true for identical objects', () => {
      expect(isActivityEqual(baseActivity, { ...baseActivity })).toBe(true)
    })

    it('returns true for objects with deep equal toolInput but different references', () => {
      const a = { ...baseActivity, toolInput: { file_path: 'foo.txt' } }
      const b = { ...baseActivity, toolInput: { file_path: 'foo.txt' } }
      expect(isActivityEqual(a, b)).toBe(true)
    })

    it('returns false for different scalar properties', () => {
      expect(isActivityEqual(baseActivity, { ...baseActivity, status: 'error' })).toBe(false)
      expect(isActivityEqual(baseActivity, { ...baseActivity, content: 'different' })).toBe(false)
      expect(isActivityEqual(baseActivity, { ...baseActivity, timestamp: 2000 })).toBe(false)
    })

    it('returns false for different toolInput content', () => {
      const a = { ...baseActivity, toolInput: { file_path: 'foo.txt' } }
      const b = { ...baseActivity, toolInput: { file_path: 'bar.txt' } }
      expect(isActivityEqual(a, b)).toBe(false)
    })

    it('returns false for different error message', () => {
      const a = { ...baseActivity, status: 'error' as const, error: 'err1' }
      const b = { ...baseActivity, status: 'error' as const, error: 'err2' }
      expect(isActivityEqual(a, b)).toBe(false)
    })
  })

  describe('areActivitiesEqual', () => {
    const activity1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 1000 }
    const activity2: ActivityItem = { id: '2', type: 'tool', status: 'completed', timestamp: 2000 }

    it('returns true for identical arrays', () => {
      expect(areActivitiesEqual([activity1, activity2], [activity1, activity2])).toBe(true)
    })

    it('returns false for different lengths', () => {
      expect(areActivitiesEqual([activity1], [activity1, activity2])).toBe(false)
    })

    it('returns false if any element is different', () => {
      expect(areActivitiesEqual([activity1], [{ ...activity1, status: 'running' }])).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const baseResponse: ResponseContent = {
      text: 'hello world',
      isStreaming: false,
      messageId: 'msg1',
    }

    it('returns true for identical responses', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse })).toBe(true)
    })

    it('returns false for different text', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, text: 'hi' })).toBe(false)
    })

    it('returns false for different streaming state', () => {
      expect(isResponseEqual(baseResponse, { ...baseResponse, isStreaming: true })).toBe(false)
    })

    it('returns false for different annotations', () => {
      const a = { ...baseResponse, annotations: [{ id: 'a1' } as any] }
      const b = { ...baseResponse, annotations: [{ id: 'a2' } as any] }
      expect(isResponseEqual(a, b)).toBe(false)
    })

    it('returns true for deep equal annotations', () => {
      const a = { ...baseResponse, annotations: [{ id: 'a1' } as any] }
      const b = { ...baseResponse, annotations: [{ id: 'a1' } as any] }
      expect(isResponseEqual(a, b)).toBe(true)
    })
  })
})
