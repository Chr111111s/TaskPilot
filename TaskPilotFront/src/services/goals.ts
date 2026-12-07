import { API_BASE_URL, authHeaders, jsonHeaders, toApiError } from './api'
import { isGoal, isGoalList, type Goal, type GoalInput, type GoalPeriod, type GoalStatus } from '../types/goal'

export interface GoalQuery {
  periodType?: GoalPeriod
  status?: GoalStatus
}

export async function fetchGoals(
  token: string,
  query: GoalQuery = {},
  signal?: AbortSignal,
): Promise<Goal[]> {
  const params = new URLSearchParams()

  if (query.periodType) {
    params.set('periodType', query.periodType)
  }

  if (query.status) {
    params.set('status', query.status)
  }

  const suffix = params.toString()
  const response = await fetch(`${API_BASE_URL}/goals${suffix ? `?${suffix}` : ''}`, {
    headers: authHeaders(token),
    signal,
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  const payload: unknown = await response.json()

  if (!isGoalList(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload
}

export async function createGoal(token: string, input: GoalInput): Promise<Goal> {
  return requestGoal(token, `${API_BASE_URL}/goals`, 'POST', input)
}

export async function updateGoal(token: string, goalId: number, input: GoalInput): Promise<Goal> {
  return requestGoal(token, `${API_BASE_URL}/goals/${goalId}`, 'PUT', input)
}

export async function changeGoalStatus(
  token: string,
  goalId: number,
  status: GoalStatus,
): Promise<Goal> {
  const response = await fetch(`${API_BASE_URL}/goals/${goalId}/status`, {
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

  return parseGoal(await response.json())
}

export async function associateTask(token: string, goalId: number, taskId: number): Promise<Goal> {
  const response = await fetch(`${API_BASE_URL}/goals/${goalId}/tasks/${taskId}`, {
    method: 'POST',
    headers: authHeaders(token),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  return parseGoal(await response.json())
}

export async function dissociateTask(token: string, goalId: number, taskId: number): Promise<Goal> {
  const response = await fetch(`${API_BASE_URL}/goals/${goalId}/tasks/${taskId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  return parseGoal(await response.json())
}

export async function deleteGoal(token: string, goalId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/goals/${goalId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }
}

async function requestGoal(
  token: string,
  url: string,
  method: 'POST' | 'PUT',
  input: GoalInput,
): Promise<Goal> {
  const response = await fetch(url, {
    method,
    headers: {
      ...authHeaders(token),
      ...jsonHeaders(),
    },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  return parseGoal(await response.json())
}

function parseGoal(payload: unknown): Goal {
  if (!isGoal(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload
}
