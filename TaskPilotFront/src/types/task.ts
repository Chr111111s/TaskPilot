import { isCategorySummary, type CategorySummary } from './category'

export const TASK_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const
export const TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  PENDING: 'Pendiente',
  IN_PROGRESS: 'En progreso',
  COMPLETED: 'Completada',
  CANCELLED: 'Cancelada',
}

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  LOW: 'Baja',
  MEDIUM: 'Media',
  HIGH: 'Alta',
}

export interface Task {
  id: number
  title: string
  description: string | null
  dueDate: string | null
  priority: TaskPriority
  status: TaskStatus
  category: CategorySummary | null
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface TaskPage {
  content: Task[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === 'string' && (TASK_STATUSES as readonly string[]).includes(value)
}

export function isTaskPriority(value: unknown): value is TaskPriority {
  return typeof value === 'string' && (TASK_PRIORITIES as readonly string[]).includes(value)
}

export function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'number' &&
    typeof candidate.title === 'string' &&
    (candidate.description === null || typeof candidate.description === 'string') &&
    (candidate.dueDate === null || typeof candidate.dueDate === 'string') &&
    isTaskPriority(candidate.priority) &&
    isTaskStatus(candidate.status) &&
    (candidate.category === null || isCategorySummary(candidate.category)) &&
    (candidate.completedAt === null || typeof candidate.completedAt === 'string') &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.updatedAt === 'string'
  )
}

export function isTaskPage(value: unknown): value is TaskPage {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    Array.isArray(candidate.content) &&
    candidate.content.every(isTask) &&
    typeof candidate.page === 'number' &&
    typeof candidate.size === 'number' &&
    typeof candidate.totalElements === 'number' &&
    typeof candidate.totalPages === 'number'
  )
}
