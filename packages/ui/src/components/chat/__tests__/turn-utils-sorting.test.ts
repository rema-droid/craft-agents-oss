import { describe, test, expect } from 'bun:test'
import {
  isChronologicallySorted,
  isReverseChronologicallySorted,
  groupMessagesByTurn,
  type ActivityItem,
} from '../turn-utils'

describe('isChronologicallySorted & isReverseChronologicallySorted', () => {
  test('returns true for empty array and single element', () => {
    expect(isChronologicallySorted([])).toBe(true)
    expect(isChronologicallySorted([{ timestamp: 100 }])).toBe(true)
    expect(isReverseChronologicallySorted([])).toBe(true)
    expect(isReverseChronologicallySorted([{ timestamp: 100 }])).toBe(true)
  })

  test('correctly checks ascending chronological order', () => {
    const sorted = [{ timestamp: 100 }, { timestamp: 200 }, { timestamp: 300 }]
    const unsorted = [{ timestamp: 200 }, { timestamp: 100 }, { timestamp: 300 }]
    const duplicates = [{ timestamp: 100 }, { timestamp: 100 }, { timestamp: 200 }]

    expect(isChronologicallySorted(sorted)).toBe(true)
    expect(isChronologicallySorted(unsorted)).toBe(false)
    expect(isChronologicallySorted(duplicates)).toBe(true)
  })

  test('correctly checks descending reverse chronological order', () => {
    const reverseSorted = [{ timestamp: 300 }, { timestamp: 200 }, { timestamp: 100 }]
    const unsorted = [{ timestamp: 200 }, { timestamp: 300 }, { timestamp: 100 }]
    const duplicates = [{ timestamp: 200 }, { timestamp: 200 }, { timestamp: 100 }]

    expect(isReverseChronologicallySorted(reverseSorted)).toBe(true)
    expect(isReverseChronologicallySorted(unsorted)).toBe(false)
    expect(isReverseChronologicallySorted(duplicates)).toBe(true)
  })
})

describe('extractTodosFromActivities optimized single-pass scan', () => {
  test('extracts latest TodoWrite todos when multiple TodoWrite activities exist', () => {
    const activities: ActivityItem[] = [
      {
        id: '1',
        type: 'tool',
        status: 'completed',
        toolName: 'TodoWrite',
        content: 'success',
        toolInput: {
          todos: [{ content: 'First task', status: 'completed' }],
        },
        timestamp: 100,
      },
      {
        id: '2',
        type: 'tool',
        status: 'completed',
        toolName: 'Read',
        content: 'file data',
        timestamp: 150,
      },
      {
        id: '3',
        type: 'tool',
        status: 'completed',
        toolName: 'TodoWrite',
        content: 'success',
        toolInput: {
          todos: [
            { content: 'First task', status: 'completed' },
            { content: 'Second task', status: 'in_progress', activeForm: 'Working...' },
          ],
        },
        timestamp: 200,
      },
    ]

    const turn = groupMessagesByTurn([
      {
        id: 'msg1',
        role: 'user',
        content: 'Do tasks',
        timestamp: 50,
      },
      ...activities.map(a => ({
        id: a.id,
        role: 'tool' as const,
        content: a.content || '',
        toolName: a.toolName,
        toolStatus: a.status === 'completed' ? ('completed' as const) : undefined,
        toolInput: a.toolInput,
        timestamp: a.timestamp,
      })),
    ]).find(t => t.type === 'assistant')

    expect(turn).toBeDefined()
    if (turn?.type === 'assistant') {
      expect(turn.todos).toBeDefined()
      expect(turn.todos?.length).toBe(2)
      expect(turn.todos?.[1]?.content).toBe('Second task')
      expect(turn.todos?.[1]?.activeForm).toBe('Working...')
    }
  })
})
