import type { Task } from './task'

export interface CalendarDay {
  date: string
  taskCount: number
  tasks: Task[]
}

export interface Calendar {
  month: string
  from: string
  to: string
  taskCount: number
  days: CalendarDay[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function isCalendar(value: unknown): value is Calendar {
  if (!isRecord(value) || !Array.isArray(value.days)) {
    return false
  }

  return typeof value.month === 'string' && typeof value.taskCount === 'number' && value.days.every((day) => {
    if (!isRecord(day)) return false
    return typeof day.date === 'string' && typeof day.taskCount === 'number' && Array.isArray(day.tasks)
  })
}
