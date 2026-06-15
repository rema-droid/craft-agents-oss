import { describe, it, expect } from 'bun:test'
import { isActivityEqual, areActivitiesEqual, isResponseEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('turn-utils equality', () => {
  describe('isActivityEqual', () => {
    it('returns true for identical references', () => {
      const act: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123 }
      expect(isActivityEqual(act, act)).toBe(true)
    })

    it('returns true for structurally identical activities', () => {
      const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: { foo: 'bar' } }
      const act2: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: { foo: 'bar' } }
      expect(isActivityEqual(act1, act2)).toBe(true)
    })

    it('returns false when simple fields differ', () => {
      const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123 }
      const act2: ActivityItem = { id: '1', type: 'tool', status: 'running', timestamp: 123 }
      expect(isActivityEqual(act1, act2)).toBe(false)
    })

    it('returns false when toolInput differs', () => {
      const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: { foo: 'bar' } }
      const act2: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: { foo: 'baz' } }
      expect(isActivityEqual(act1, act2)).toBe(false)
    })

    it('handles undefined toolInput correctly', () => {
        const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: undefined }
        const act2: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: undefined }
        expect(isActivityEqual(act1, act2)).toBe(true)
    })

    it('returns false when one has toolInput and other doesn\'t', () => {
        const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: { foo: 'bar' } }
        const act2: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 123, toolInput: undefined }
        expect(isActivityEqual(act1, act2)).toBe(false)
    })
  })

  describe('areActivitiesEqual', () => {
    it('returns true for identical references', () => {
      const acts: ActivityItem[] = [{ id: '1', type: 'tool', status: 'completed', timestamp: 123 }]
      expect(areActivitiesEqual(acts, acts)).toBe(true)
    })

    it('returns true for both undefined', () => {
      expect(areActivitiesEqual(undefined, undefined)).toBe(true)
    })

    it('returns false if one is undefined', () => {
      expect(areActivitiesEqual([], undefined)).toBe(false)
      expect(areActivitiesEqual(undefined, [])).toBe(false)
    })

    it('returns true for structurally identical arrays', () => {
      const acts1: ActivityItem[] = [{ id: '1', type: 'tool', status: 'completed', timestamp: 123 }]
      const acts2: ActivityItem[] = [{ id: '1', type: 'tool', status: 'completed', timestamp: 123 }]
      expect(areActivitiesEqual(acts1, acts2)).toBe(true)
    })

    it('returns false if lengths differ', () => {
      const acts1: ActivityItem[] = [{ id: '1', type: 'tool', status: 'completed', timestamp: 123 }]
      const acts2: ActivityItem[] = []
      expect(areActivitiesEqual(acts1, acts2)).toBe(false)
    })
  })

  describe('isResponseEqual', () => {
    it('returns true for identical references', () => {
      const resp: ResponseContent = { text: 'hello', isStreaming: false }
      expect(isResponseEqual(resp, resp)).toBe(true)
    })

    it('returns true for both undefined', () => {
      expect(isResponseEqual(undefined, undefined)).toBe(true)
    })

    it('returns true for structurally identical responses', () => {
      const resp1: ResponseContent = { text: 'hello', isStreaming: false, annotations: [{ id: 'a1', schemaVersion: 1, createdAt: 1, intent: 'highlight', body: [], target: { source: { messageId: 'm1' }, selectors: [] } }] }
      const resp2: ResponseContent = { text: 'hello', isStreaming: false, annotations: [{ id: 'a1', schemaVersion: 1, createdAt: 1, intent: 'highlight', body: [], target: { source: { messageId: 'm1' }, selectors: [] } }] }
      expect(isResponseEqual(resp1, resp2)).toBe(true)
    })

    it('returns false if text differs', () => {
      const resp1: ResponseContent = { text: 'hello', isStreaming: false }
      const resp2: ResponseContent = { text: 'world', isStreaming: false }
      expect(isResponseEqual(resp1, resp2)).toBe(false)
    })

    it('returns false if annotations differ', () => {
      const resp1: ResponseContent = { text: 'hello', isStreaming: false, annotations: [{ id: 'a1', schemaVersion: 1, createdAt: 1, intent: 'highlight', body: [], target: { source: { messageId: 'm1' }, selectors: [] } }] }
      const resp2: ResponseContent = { text: 'hello', isStreaming: false, annotations: [{ id: 'a2', schemaVersion: 1, createdAt: 1, intent: 'highlight', body: [], target: { source: { messageId: 'm1' }, selectors: [] } }] }
      expect(isResponseEqual(resp1, resp2)).toBe(false)
    })
  })
})
