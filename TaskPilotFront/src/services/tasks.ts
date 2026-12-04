import { API_BASE_URL, authHeaders, jsonHeaders, toApiError } from './api'
import { isTask, isTaskPage, type Task, type TaskPage, type TaskPriority, type TaskStatus } from '../types/task'

export interface TaskInput {
  title: string
  description: string
  dueDate: string
  priority: TaskPriority
  categoryId: number | null
}

export interface TaskQuery {
  status?: TaskStatus
  priority?: TaskPriority
  categoryId?: number
  search?: string
  page: number
  size: number
  sort: string
}

export async function fetchTasks(
  token: string,
  query: TaskQuery,
  signal?: AbortSignal,
): Promise<TaskPage> {
  const params = new URLSearchParams()

  if (query.status) {
    params.set('status', query.status)
  }

  if (query.priority) {
    params.set('priority', query.priority)
  }

  if (query.categoryId) {
    params.set('categoryId', String(query.categoryId))
  }

  if (query.search?.trim()) {
    params.set('search', query.search.trim())
  }

  params.set('page', String(query.page))
  params.set('size', String(query.size))
  params.set('sort', query.sort)

  const response = await fetch(`${API_BASE_URL}/tasks?${params.toString()}`, {
    headers: authHeaders(token),
    signal,
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  const payload: unknown = await response.json()

  if (!isTaskPage(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload
}

export async function createTask(token: string, input: TaskInput): Promise<Task> {
  const response = await fetch(`${API_BASE_URL}/tasks`, {
    method: 'POST',
    headers: {
      ...authHeaders(token),
      ...jsonHeaders(),
    },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  return parseTask(await response.json())
}

export async function updateTask(token: string, taskId: number, input: TaskInput): Promise<Task> {
  const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
    method: 'PUT',
    headers: {
      ...authHeaders(token),
      ...jsonHeaders(),
    },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  return parseTask(await response.json())
}

export async function changeTaskStatus(
  token: string,
  taskId: number,
  status: TaskStatus,
): Promise<Task> {
  const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/status`, {
    method: 'PATCH',
    headers: {
      ...authHeaders(token),
      ...jsonHeaders(),
    },
    body: JSON.stringify({ status }),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  return parseTask(await response.json())
}

export async function deleteTask(token: string, taskId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }
}

function parseTask(payload: unknown): Task {
  if (!isTask(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload
}
