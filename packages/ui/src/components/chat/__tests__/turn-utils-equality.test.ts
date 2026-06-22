import { describe, expect, it } from 'bun:test'
import { areActivitiesEqual, isResponseEqual } from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('turn-utils equality', () => {
  describe('areActivitiesEqual', () => {
    it('returns true for identical references', () => {
      const activities: ActivityItem[] = [
        { id: '1', type: 'tool', status: 'completed', timestamp: 100 } as ActivityItem
      ]
      expect(areActivitiesEqual(activities, activities)).toBe(true)
    })

    it('returns true for identical content in different objects', () => {
      const a1: ActivityItem[] = [
        {
          id: '1',
          type: 'tool',
          status: 'completed',
          timestamp: 100,
          toolName: 'test',
          toolInput: { foo: 'bar' }
        } as ActivityItem
      ]
      const a2: ActivityItem[] = [
        {
          id: '1',
          type: 'tool',
          status: 'completed',
          timestamp: 100,
          toolName: 'test',
          toolInput: { foo: 'bar' }
        } as ActivityItem
      ]
      expect(areActivitiesEqual(a1, a2)).toBe(true)
    })

    it('returns false for different lengths', () => {
      const a1: ActivityItem[] = [{ id: '1' } as ActivityItem]
      const a2: ActivityItem[] = [{ id: '1' } as ActivityItem, { id: '2' } as ActivityItem]
      expect(areActivitiesEqual(a1, a2)).toBe(false)
    })

    it('returns false for different scalar properties', () => {
      const base = { id: '1', type: 'tool', status: 'completed', timestamp: 100 } as ActivityItem
      expect(areActivitiesEqual([base], [{ ...base, id: '2' }])).toBe(false)
      expect(areActivitiesEqual([base], [{ ...base, type: 'intermediate' }])).toBe(false)
      expect(areActivitiesEqual([base], [{ ...base, status: 'running' }])).toBe(false)
      expect(areActivitiesEqual([base], [{ ...base, timestamp: 200 }])).toBe(false)
    })

    it('returns false for different complex properties (JSON fallback)', () => {
      const base = {
        id: '1',
        type: 'tool',
        status: 'completed',
        timestamp: 100,
        toolInput: { foo: 'bar' }
      } as ActivityItem
      expect(areActivitiesEqual([base], [{ ...base, toolInput: { foo: 'baz' } }])).toBe(false)
    })

    it('handles all ActivityItem fields', () => {
      const full: ActivityItem = {
        id: '1',
        type: 'tool',
        status: 'completed',
        timestamp: 100,
        toolName: 'bash',
        toolUseId: 'use-1',
        intent: 'test intent',
        parentId: 'parent-1',
        taskId: 'task-1',
        elapsedSeconds: 5,
        messageId: 'msg-1',
        content: 'output',
        depth: 1,
        statusType: 'compacting',
        shellId: 'shell-1',
        isBackground: true,
        displayName: 'Friendly Name',
        error: 'oops',
        toolInput: { cmd: 'ls' },
        toolDisplayMeta: { category: 'native', displayName: 'Bash' },
        annotations: []
      }
      expect(areActivitiesEqual([full], [{ ...full }])).toBe(true)

      // Test each field specifically
      const fields: (keyof ActivityItem)[] = [
        'id', 'type', 'status', 'timestamp', 'toolName', 'toolUseId',
        'intent', 'parentId', 'taskId', 'elapsedSeconds', 'messageId',
        'content', 'depth', 'statusType', 'shellId', 'isBackground',
        'displayName', 'error'
      ]

      for (const field of fields) {
        const other = { ...full }
        if (typeof full[field] === 'string') {
          (other as any)[field] = (full[field] as string) + '_changed'
        } else if (typeof full[field] === 'number') {
          (other as any)[field] = (full[field] as number) + 1
        } else if (typeof full[field] === 'boolean') {
          (other as any)[field] = !full[field]
        }
        expect(areActivitiesEqual([full], [other])).toBe(false)
      }
    })
  })

  describe('isResponseEqual', () => {
    it('returns true for identical references', () => {
      const resp: ResponseContent = { text: 'hello', isStreaming: false }
      expect(isResponseEqual(resp, resp)).toBe(true)
    })

    it('returns true for both undefined/null', () => {
      expect(isResponseEqual(undefined, undefined)).toBe(true)
    })

    it('returns true for identical content', () => {
      const r1: ResponseContent = {
        text: 'hello',
        isStreaming: false,
        messageId: '1',
        annotations: [{ id: 'a1' } as any]
      }
      const r2: ResponseContent = {
        text: 'hello',
        isStreaming: false,
        messageId: '1',
        annotations: [{ id: 'a1' } as any]
      }
      expect(isResponseEqual(r1, r2)).toBe(true)
    })

    it('returns false if one is missing', () => {
      expect(isResponseEqual({ text: 'hi', isStreaming: false }, undefined)).toBe(false)
    })

    it('returns false for different text', () => {
      expect(isResponseEqual(
        { text: 'hi', isStreaming: false },
        { text: 'ho', isStreaming: false }
      )).toBe(false)
    })

    it('returns false for different streaming state', () => {
      expect(isResponseEqual(
        { text: 'hi', isStreaming: true },
        { text: 'hi', isStreaming: false }
      )).toBe(false)
    })

    it('returns false for different annotations', () => {
      expect(isResponseEqual(
        { text: 'hi', isStreaming: false, annotations: [{ id: '1' } as any] },
        { text: 'hi', isStreaming: false, annotations: [{ id: '2' } as any] }
      )).toBe(false)
    })
  })
})
