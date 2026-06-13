import { describe, it, expect } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('turn-utils equality', () => {
  const activity1: ActivityItem = {
    id: '1',
    type: 'tool',
    status: 'completed',
    toolName: 'test',
    timestamp: 1000,
    toolInput: { foo: 'bar' }
  }

  const activity2: ActivityItem = {
    id: '1',
    type: 'tool',
    status: 'completed',
    toolName: 'test',
    timestamp: 1000,
    toolInput: { foo: 'bar' }
  }

  const activity3: ActivityItem = {
    id: '1',
    type: 'tool',
    status: 'running',
    toolName: 'test',
    timestamp: 1000,
    toolInput: { foo: 'bar' }
  }

  describe('isActivityEqual', () => {
    it('returns true for same reference', () => {
      expect(isActivityEqual(activity1, activity1)).toBe(true)
    })

    it('returns true for identical content', () => {
      expect(isActivityEqual(activity1, activity2)).toBe(true)
    })

    it('returns false for different content', () => {
      expect(isActivityEqual(activity1, activity3)).toBe(false)
    })

    it('returns true for different object references but identical toolInput', () => {
      const a = { ...activity1, toolInput: { foo: 'bar' } }
      const b = { ...activity1, toolInput: { foo: 'bar' } }
      expect(isActivityEqual(a, b)).toBe(true)
    })

    it('returns false for different toolInput content', () => {
      const a = { ...activity1, toolInput: { foo: 'bar' } }
      const b = { ...activity1, toolInput: { foo: 'baz' } }
      expect(isActivityEqual(a, b)).toBe(false)
    })
  })

  describe('areActivitiesEqual', () => {
    it('returns true for empty arrays', () => {
      expect(areActivitiesEqual([], [])).toBe(true)
    })

    it('returns true for identical arrays', () => {
      expect(areActivitiesEqual([activity1], [activity2])).toBe(true)
    })

    it('returns false for different length', () => {
      expect(areActivitiesEqual([activity1], [activity1, activity2])).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    const resp1: ResponseContent = {
      text: 'hello',
      isStreaming: false
    }
    const resp2: ResponseContent = {
      text: 'hello',
      isStreaming: false
    }
    const resp3: ResponseContent = {
      text: 'hello world',
      isStreaming: false
    }

    it('returns true for identical content', () => {
      expect(isResponseEqual(resp1, resp2)).toBe(true)
    })

    it('returns false for different text', () => {
      expect(isResponseEqual(resp1, resp3)).toBe(false)
    })
  })
})
