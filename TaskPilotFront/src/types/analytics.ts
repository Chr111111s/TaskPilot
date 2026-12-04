import { isTask, type Task } from './task'
import { isGoal, type Goal } from './goal'

export interface DailyActivity {
  date: string
  created: number
  completed: number
  due: number
}

export interface CategoryActivity {
  categoryId: number | null
  name: string
  color: string | null
  total: number
  completed: number
}

export interface Dashboard {
  date: string
  totalToday: number
  completedToday: number
  pendingToday: number
  overdueToday: number
  dailyCompletionRate: number
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  overdueTasks: number
  priorityTasks: Task[]
  weeklyGoals: Goal[]
  monthlyGoals: Goal[]
}

export interface DailyReport {
  date: string
  scheduled: number
  completed: number
  pending: number
  overdue: number
  completionRate: number
  goals: Goal[]
}

export interface WeeklyReport {
  startDate: string
  endDate: string
  completed: number
  pending: number
  overdue: number
  completionRate: number
  days: DailyActivity[]
  goals: Goal[]
}

export interface MonthlyReport {
  startDate: string
  endDate: string
  created: number
  completed: number
  pending: number
  overdue: number
  completionRate: number
  days: DailyActivity[]
  categories: CategoryActivity[]
  goals: Goal[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isDailyActivity(value: unknown): value is DailyActivity {
  return (
    isRecord(value) &&
    typeof value.date === 'string' &&
    typeof value.created === 'number' &&
    typeof value.completed === 'number' &&
    typeof value.due === 'number'
  )
}

function isCategoryActivity(value: unknown): value is CategoryActivity {
  return (
    isRecord(value) &&
    (value.categoryId === null || typeof value.categoryId === 'number') &&
    typeof value.name === 'string' &&
    (value.color === null || typeof value.color === 'string') &&
    typeof value.total === 'number' &&
    typeof value.completed === 'number'
  )
}

function isGoalList(value: unknown): value is Goal[] {
  return Array.isArray(value) && value.every(isGoal)
}

export function isDashboard(value: unknown): value is Dashboard {
  return (
    isRecord(value) &&
    typeof value.date === 'string' &&
    typeof value.totalToday === 'number' &&
    typeof value.completedToday === 'number' &&
    typeof value.pendingToday === 'number' &&
    typeof value.overdueToday === 'number' &&
    typeof value.dailyCompletionRate === 'number' &&
    typeof value.totalTasks === 'number' &&
    typeof value.completedTasks === 'number' &&
    typeof value.pendingTasks === 'number' &&
    typeof value.overdueTasks === 'number' &&
    Array.isArray(value.priorityTasks) &&
    value.priorityTasks.every(isTask) &&
    isGoalList(value.weeklyGoals) &&
    isGoalList(value.monthlyGoals)
  )
}

export function isDailyReport(value: unknown): value is DailyReport {
  return (
    isRecord(value) &&
    typeof value.date === 'string' &&
    typeof value.scheduled === 'number' &&
    typeof value.completed === 'number' &&
    typeof value.pending === 'number' &&
    typeof value.overdue === 'number' &&
    typeof value.completionRate === 'number' &&
    isGoalList(value.goals)
  )
}

export function isWeeklyReport(value: unknown): value is WeeklyReport {
  return (
    isRecord(value) &&
    typeof value.startDate === 'string' &&
    typeof value.endDate === 'string' &&
    typeof value.completed === 'number' &&
    typeof value.pending === 'number' &&
    typeof value.overdue === 'number' &&
    typeof value.completionRate === 'number' &&
    Array.isArray(value.days) &&
    value.days.every(isDailyActivity) &&
    isGoalList(value.goals)
  )
}

export function isMonthlyReport(value: unknown): value is MonthlyReport {
  return (
    isRecord(value) &&
    typeof value.startDate === 'string' &&
    typeof value.endDate === 'string' &&
    typeof value.created === 'number' &&
    typeof value.completed === 'number' &&
    typeof value.pending === 'number' &&
    typeof value.overdue === 'number' &&
    typeof value.completionRate === 'number' &&
    Array.isArray(value.days) &&
    value.days.every(isDailyActivity) &&
    Array.isArray(value.categories) &&
    value.categories.every(isCategoryActivity) &&
    isGoalList(value.goals)
  )
}
