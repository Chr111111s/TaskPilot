import { API_BASE_URL, authHeaders, toApiError } from './api'
import {
  isDailyReport,
  isDashboard,
  isMonthlyReport,
  isWeeklyReport,
  type DailyReport,
  type Dashboard,
  type MonthlyReport,
  type WeeklyReport,
} from '../types/analytics'
import { isTaskPage, type TaskPage, type TaskPriority, type TaskStatus } from '../types/task'

export interface HistoryQuery {
  from?: string
  to?: string
  categoryId?: number
  status?: TaskStatus
  priority?: TaskPriority
  search?: string
  page: number
  size: number
}

export async function fetchDashboard(
  token: string,
  date?: string,
  signal?: AbortSignal,
): Promise<Dashboard> {
  const query = date ? `?date=${encodeURIComponent(date)}` : ''
  return parsePayload(
    await request(token, `${API_BASE_URL}/dashboard${query}`, signal),
    isDashboard,
  )
}

export async function fetchDailyReport(
  token: string,
  date?: string,
  signal?: AbortSignal,
): Promise<DailyReport> {
  const query = date ? `?date=${encodeURIComponent(date)}` : ''
  return parsePayload(
    await request(token, `${API_BASE_URL}/reports/daily${query}`, signal),
    isDailyReport,
  )
}

export async function fetchWeeklyReport(
  token: string,
  date?: string,
  signal?: AbortSignal,
): Promise<WeeklyReport> {
  const query = date ? `?date=${encodeURIComponent(date)}` : ''
  return parsePayload(
    await request(token, `${API_BASE_URL}/reports/weekly${query}`, signal),
    isWeeklyReport,
  )
}

export async function fetchMonthlyReport(
  token: string,
  year: number,
  month: number,
  signal?: AbortSignal,
): Promise<MonthlyReport> {
  const params = new URLSearchParams({
    year: String(year),
    month: String(month),
  })
  return parsePayload(
    await request(token, `${API_BASE_URL}/reports/monthly?${params.toString()}`, signal),
    isMonthlyReport,
  )
}

export async function fetchHistory(
  token: string,
  query: HistoryQuery,
  signal?: AbortSignal,
): Promise<TaskPage> {
  const params = new URLSearchParams()

  if (query.from) {
    params.set('from', query.from)
  }

  if (query.to) {
    params.set('to', query.to)
  }

  if (query.categoryId) {
    params.set('categoryId', String(query.categoryId))
  }

  if (query.status) {
    params.set('status', query.status)
  }

  if (query.priority) {
    params.set('priority', query.priority)
  }

  if (query.search?.trim()) {
    params.set('search', query.search.trim())
  }

  params.set('page', String(query.page))
  params.set('size', String(query.size))

  return parsePayload(
    await request(token, `${API_BASE_URL}/history?${params.toString()}`, signal),
    isTaskPage,
  )
}

async function request(token: string, url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, {
    headers: authHeaders(token),
    signal,
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  return response.json()
}

function parsePayload<T>(payload: unknown, guard: (value: unknown) => value is T): T {
  if (!guard(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload
}
