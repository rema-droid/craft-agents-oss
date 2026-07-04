import { describe, it, expect } from 'bun:test'
import { isActivityEqual, isActivityGroupEqual, areResponseContentsEqual } from '../turn-utils'
import type { ActivityItem, ActivityGroup } from '../TurnCard'

describe('turn-utils-equality', () => {
  describe('isActivityEqual', () => {
    const activity: ActivityItem = {
      id: '1',
      type: 'tool',
      status: 'completed',
      timestamp: 1000,
      toolName: 'test-tool',
      content: 'result',
      toolInput: { arg: 1 }
    }

    it('returns true for same identity', () => {
      expect(isActivityEqual(activity, activity)).toBe(true)
    })

    it('returns true for same values', () => {
      expect(isActivityEqual(activity, { ...activity })).toBe(true)
    })

    it('returns false for different status', () => {
      expect(isActivityEqual(activity, { ...activity, status: 'running' })).toBe(false)
    })

    it('returns false for different toolInput', () => {
      expect(isActivityEqual(activity, { ...activity, toolInput: { arg: 2 } })).toBe(false)
    })

    it('handles complex nested objects via JSON.stringify', () => {
      const a1 = { ...activity, toolInput: { nested: { a: 1 } } }
      const a2 = { ...activity, toolInput: { nested: { a: 1 } } }
      expect(isActivityEqual(a1, a2)).toBe(true)
    })
  })

  describe('isActivityGroupEqual', () => {
    const group: ActivityGroup = {
      type: 'group',
      parent: { id: 'p1', type: 'tool', status: 'completed', timestamp: 1000, toolName: 'Task' },
      children: [
        { id: 'c1', type: 'tool', status: 'completed', timestamp: 1100, toolName: 'Read' }
      ],
      taskOutputData: { durationMs: 100 }
    }

    it('returns true for same values', () => {
      expect(isActivityGroupEqual(group, { ...group })).toBe(true)
    })

    it('returns false for different child count', () => {
      expect(isActivityGroupEqual(group, { ...group, children: [] })).toBe(false)
    })

    it('returns false for different child status', () => {
      const differentChild = { ...group.children[0], status: 'running' } as ActivityItem
      expect(isActivityGroupEqual(group, { ...group, children: [differentChild] })).toBe(false)
    })
  })

  describe('areResponseContentsEqual', () => {
    it('returns true for both undefined', () => {
      expect(areResponseContentsEqual(undefined, undefined)).toBe(true)
    })

    it('returns false if one is undefined', () => {
      expect(areResponseContentsEqual({ text: 'hi', isStreaming: false }, undefined)).toBe(false)
    })

    it('returns true for same values', () => {
      const r1 = { text: 'hi', isStreaming: false, annotations: [{ id: 'a1' } as any] }
      const r2 = { text: 'hi', isStreaming: false, annotations: [{ id: 'a1' } as any] }
      expect(areResponseContentsEqual(r1, r2)).toBe(true)
    })

    it('returns false for different text', () => {
      expect(areResponseContentsEqual({ text: 'a', isStreaming: false }, { text: 'b', isStreaming: false })).toBe(false)
    })
  })
})
