import { describe, expect, it } from 'bun:test'
import { areActivitiesEqual, isResponseEqual, isActivityEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('Turn Utilities Equality Functions', () => {
  describe('isActivityEqual', () => {
    const activity1: ActivityItem = {
      id: '1',
      type: 'tool',
      status: 'completed',
      toolName: 'testTool',
      timestamp: 1000,
      toolInput: { arg: 'val' }
    }

    it('should return true for identical references', () => {
      expect(isActivityEqual(activity1, activity1)).toBe(true)
    })

    it('should return true for identical content with different references', () => {
      const activity2 = { ...activity1, toolInput: { arg: 'val' } }
      expect(isActivityEqual(activity1, activity2)).toBe(true)
    })

    it('should return false for different scalar properties', () => {
      const activity2 = { ...activity1, status: 'error' as const }
      expect(isActivityEqual(activity1, activity2)).toBe(false)
    })

    it('should return false for different toolInput', () => {
      const activity2 = { ...activity1, toolInput: { arg: 'new-val' } }
      expect(isActivityEqual(activity1, activity2)).toBe(false)
    })

    it('should handle complex nested toolInput', () => {
      const a1: ActivityItem = { ...activity1, toolInput: { a: { b: 1 } } }
      const a2: ActivityItem = { ...activity1, toolInput: { a: { b: 1 } } }
      const a3: ActivityItem = { ...activity1, toolInput: { a: { b: 2 } } }
      expect(isActivityEqual(a1, a2)).toBe(true)
      expect(isActivityEqual(a1, a3)).toBe(false)
    })
  })

  describe('areActivitiesEqual', () => {
    const activities: ActivityItem[] = [
      { id: '1', type: 'tool', status: 'completed', timestamp: 1000 },
      { id: '2', type: 'tool', status: 'completed', timestamp: 2000 }
    ]

    it('should return true for identical arrays', () => {
      expect(areActivitiesEqual(activities, activities)).toBe(true)
    })

    it('should return true for different arrays with identical content', () => {
      const activities2 = [...activities.map(a => ({ ...a }))]
      expect(areActivitiesEqual(activities, activities2)).toBe(true)
    })

    it('should return false for different lengths', () => {
      expect(areActivitiesEqual(activities, [activities[0]!])).toBe(false)
    })

    it('should return false if any item differs', () => {
      const activities2 = [...activities.map(a => ({ ...a }))]
      activities2[1]!.status = 'error'
      expect(areActivitiesEqual(activities, activities2)).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const response1: ResponseContent = {
      text: 'hello',
      isStreaming: false,
      messageId: 'msg1'
    }

    it('should return true for identical references', () => {
      expect(isResponseEqual(response1, response1)).toBe(true)
    })

    it('should return true for identical content', () => {
      const response2 = { ...response1 }
      expect(isResponseEqual(response1, response2)).toBe(true)
    })

    it('should return false for different text', () => {
      const response2 = { ...response1, text: 'hello world' }
      expect(isResponseEqual(response1, response2)).toBe(false)
    })

    it('should handle undefined', () => {
      expect(isResponseEqual(undefined, undefined)).toBe(true)
      expect(isResponseEqual(response1, undefined)).toBe(false)
      expect(isResponseEqual(undefined, response1)).toBe(false)
    })

    it('should handle annotations', () => {
      const r1: ResponseContent = { ...response1, annotations: [{ id: 'a1' } as any] }
      const r2: ResponseContent = { ...response1, annotations: [{ id: 'a1' } as any] }
      const r3: ResponseContent = { ...response1, annotations: [{ id: 'a2' } as any] }
      expect(isResponseEqual(r1, r2)).toBe(true)
      expect(isResponseEqual(r1, r3)).toBe(false)
    })
  })
})
