import { API_BASE_URL, authHeaders, toApiError } from './api'
import { isCalendar, type Calendar } from '../types/calendar'

export async function fetchCalendar(token: string, month: string, signal?: AbortSignal): Promise<Calendar> {
  const params = new URLSearchParams({ month })
  const response = await fetch(`${API_BASE_URL}/calendar?${params.toString()}`, {
    headers: authHeaders(token),
    signal,
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  const payload: unknown = await response.json()
  if (!isCalendar(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload
}
