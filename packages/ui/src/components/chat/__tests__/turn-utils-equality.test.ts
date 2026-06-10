/**
 * Tests for deep equality utilities in turn-utils.ts
 */

import { describe, it, expect } from 'bun:test'
import {
  isActivityEqual,
  areActivitiesEqual,
  isResponseEqual,
} from '../turn-utils'
import type { ActivityItem, ResponseContent } from '../TurnCard'

describe('isActivityEqual', () => {
  const base: ActivityItem = {
    id: '1',
    type: 'tool',
    status: 'completed',
    toolName: 'Read',
    timestamp: 1000,
  }

  it('returns true for same reference', () => {
    expect(isActivityEqual(base, base)).toBe(true)
  })

  it('returns true for identical content', () => {
    expect(isActivityEqual(base, { ...base })).toBe(true)
  })

  it('returns false for different scalar property', () => {
    expect(isActivityEqual(base, { ...base, status: 'running' })).toBe(false)
  })

  it('handles toolInput equality', () => {
    const a = { ...base, toolInput: { file: 'test.ts' } }
    const b = { ...base, toolInput: { file: 'test.ts' } }
    const c = { ...base, toolInput: { file: 'other.ts' } }

    expect(isActivityEqual(a, b)).toBe(true)
    expect(isActivityEqual(a, c)).toBe(false)
  })

  it('handles annotations equality', () => {
    const a = { ...base, annotations: [{ id: 'ann1' } as any] }
    const b = { ...base, annotations: [{ id: 'ann1' } as any] }
    const c = { ...base, annotations: [{ id: 'ann2' } as any] }

    expect(isActivityEqual(a, b)).toBe(true)
    expect(isActivityEqual(a, c)).toBe(false)
  })
})

describe('areActivitiesEqual', () => {
  const act1: ActivityItem = { id: '1', type: 'tool', status: 'completed', timestamp: 1000 }
  const act2: ActivityItem = { id: '2', type: 'tool', status: 'completed', timestamp: 2000 }

  it('returns true for identical arrays', () => {
    expect(areActivitiesEqual([act1, act2], [act1, act2])).toBe(true)
  })

  it('returns false for different lengths', () => {
    expect(areActivitiesEqual([act1], [act1, act2])).toBe(false)
  })

  it('returns false if any item differs', () => {
    expect(areActivitiesEqual([act1], [{ ...act1, status: 'error' }])).toBe(false)
  })

  it('handles undefined', () => {
    expect(areActivitiesEqual(undefined, undefined)).toBe(true)
    expect(areActivitiesEqual([], undefined)).toBe(false)
  })
})

describe('isResponseEqual', () => {
  const base: ResponseContent = {
    text: 'Hello',
    isStreaming: false,
  }

  it('returns true for identical content', () => {
    expect(isResponseEqual(base, { ...base })).toBe(true)
  })

  it('returns false for different text', () => {
    expect(isResponseEqual(base, { ...base, text: 'Hi' })).toBe(false)
  })

  it('handles annotations', () => {
    const a = { ...base, annotations: [{ id: 'ann1' } as any] }
    const b = { ...base, annotations: [{ id: 'ann1' } as any] }

    expect(isResponseEqual(a, b)).toBe(true)
  })
})
