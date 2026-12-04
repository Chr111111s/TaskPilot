import { isTaskPriority, isTaskStatus, type TaskPriority, type TaskStatus } from './task'

export const GOAL_PERIODS = ['DAILY', 'WEEKLY', 'MONTHLY'] as const
export const GOAL_STATUSES = ['ACTIVE', 'COMPLETED', 'PAUSED', 'CANCELLED'] as const

export type GoalPeriod = (typeof GOAL_PERIODS)[number]
export type GoalStatus = (typeof GOAL_STATUSES)[number]

export const GOAL_PERIOD_LABELS: Record<GoalPeriod, string> = {
  DAILY: 'Diaria',
  WEEKLY: 'Semanal',
  MONTHLY: 'Mensual',
}

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  ACTIVE: 'Activa',
  COMPLETED: 'Completada',
  PAUSED: 'En pausa',
  CANCELLED: 'Cancelada',
}

export interface GoalTask {
  id: number
  title: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
}

export interface Goal {
  id: number
  title: string
  description: string | null
  periodType: GoalPeriod
  startDate: string
  endDate: string
  status: GoalStatus
  completedAt: string | null
  progress: number
  totalTasks: number
  completedTasks: number
  overdue: boolean
  tasks: GoalTask[]
  createdAt: string
  updatedAt: string
}

export interface GoalInput {
  title: string
  description: string
  periodType: GoalPeriod
  startDate: string
  endDate: string
}

export function isGoalPeriod(value: unknown): value is GoalPeriod {
  return typeof value === 'string' && (GOAL_PERIODS as readonly string[]).includes(value)
}

export function isGoalStatus(value: unknown): value is GoalStatus {
  return typeof value === 'string' && (GOAL_STATUSES as readonly string[]).includes(value)
}

function isGoalTask(value: unknown): value is GoalTask {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'number' &&
    typeof candidate.title === 'string' &&
    isTaskStatus(candidate.status) &&
    isTaskPriority(candidate.priority) &&
    (candidate.dueDate === null || typeof candidate.dueDate === 'string')
  )
}

export function isGoal(value: unknown): value is Goal {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'number' &&
    typeof candidate.title === 'string' &&
    (candidate.description === null || typeof candidate.description === 'string') &&
    isGoalPeriod(candidate.periodType) &&
    typeof candidate.startDate === 'string' &&
    typeof candidate.endDate === 'string' &&
    isGoalStatus(candidate.status) &&
    (candidate.completedAt === null || typeof candidate.completedAt === 'string') &&
    typeof candidate.progress === 'number' &&
    typeof candidate.totalTasks === 'number' &&
    typeof candidate.completedTasks === 'number' &&
    typeof candidate.overdue === 'boolean' &&
    Array.isArray(candidate.tasks) &&
    candidate.tasks.every(isGoalTask) &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.updatedAt === 'string'
  )
}

export function isGoalList(value: unknown): value is Goal[] {
  return Array.isArray(value) && value.every(isGoal)
}
