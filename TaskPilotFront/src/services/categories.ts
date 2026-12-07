import { API_BASE_URL, authHeaders, jsonHeaders, toApiError } from './api'
import {
  isCategory,
  isCategoryList,
  type Category,
  type CategoryInput,
} from '../types/category'

export async function fetchCategories(
  token: string,
  includeInactive = false,
  signal?: AbortSignal,
): Promise<Category[]> {
  const params = new URLSearchParams()

  if (includeInactive) {
    params.set('includeInactive', 'true')
  }

  const query = params.toString()
  const response = await fetch(`${API_BASE_URL}/categories${query ? `?${query}` : ''}`, {
    headers: authHeaders(token),
    signal,
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  const payload: unknown = await response.json()

  if (!isCategoryList(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload
}

export async function createCategory(token: string, input: CategoryInput): Promise<Category> {
  return requestCategory(token, `${API_BASE_URL}/categories`, 'POST', input)
}

export async function updateCategory(
  token: string,
  categoryId: number,
  input: CategoryInput,
): Promise<Category> {
  return requestCategory(token, `${API_BASE_URL}/categories/${categoryId}`, 'PUT', input)
}

export async function deleteCategory(token: string, categoryId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }
}

export async function createGlobalCategory(
  token: string,
  input: CategoryInput,
): Promise<Category> {
  return requestCategory(token, `${API_BASE_URL}/admin/categories`, 'POST', input)
}

export async function updateGlobalCategory(
  token: string,
  categoryId: number,
  input: CategoryInput,
): Promise<Category> {
  return requestCategory(token, `${API_BASE_URL}/admin/categories/${categoryId}`, 'PUT', input)
}

export async function deactivateGlobalCategory(
  token: string,
  categoryId: number,
): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/admin/categories/${categoryId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  return parseCategory(await response.json())
}

async function requestCategory(
  token: string,
  url: string,
  method: 'POST' | 'PUT',
  input: CategoryInput,
): Promise<Category> {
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

  return parseCategory(await response.json())
}

function parseCategory(payload: unknown): Category {
  if (!isCategory(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload
}
