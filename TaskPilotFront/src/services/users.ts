import { API_BASE_URL, authHeaders, jsonHeaders, toApiError } from './api'
import { isRoleName, type RoleName } from '../types/role'
import { isUser, type User } from '../types/user'

export interface AdminUpdateUserInput {
  name: string
  email: string
}

export interface AdminCreateUserInput {
  name: string
  email: string
  password: string
  role: RoleName
}

function isUserList(value: unknown): value is User[] {
  return Array.isArray(value) && value.every(isUser)
}

export async function fetchUsers(token: string, signal?: AbortSignal): Promise<User[]> {
  const response = await fetch(`${API_BASE_URL}/admin/users`, {
    headers: authHeaders(token),
    signal,
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  const payload: unknown = await response.json()

  if (!isUserList(payload)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload
}

export async function adminCreateUser(
  token: string,
  input: AdminCreateUserInput,
): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/admin/users`, {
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

  return parseUser(await response.json())
}

export async function adminUpdateUser(
  token: string,
  userId: number,
  input: AdminUpdateUserInput,
): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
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

  return parseUser(await response.json())
}

export async function updateUserStatus(
  token: string,
  userId: number,
  enabled: boolean,
): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/status`, {
    method: 'PATCH',
    headers: {
      ...authHeaders(token),
      ...jsonHeaders(),
    },
    body: JSON.stringify({ enabled }),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  return parseUser(await response.json())
}

export async function assignUserRole(
  token: string,
  userId: number,
  role: RoleName,
): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/role`, {
    method: 'PATCH',
    headers: {
      ...authHeaders(token),
      ...jsonHeaders(),
    },
    body: JSON.stringify({ role }),
  })

  if (!response.ok) {
    throw await toApiError(response)
  }

  return parseUser(await response.json())
}

function parseUser(payload: unknown): User {
  if (!isUser(payload) || !isRoleName(payload.role)) {
    throw new Error('La API devolvió un formato inesperado.')
  }

  return payload
}
