export interface Category {
  id: number
  name: string
  description: string | null
  color: string
  active: boolean
  global: boolean
  createdAt: string
}

export interface CategorySummary {
  id: number
  name: string
  color: string
  global: boolean
}

export interface CategoryInput {
  name: string
  description: string
  color: string
}

export const CATEGORY_COLORS = [
  '#1f6f6b',
  '#3f6fb5',
  '#8a5fb0',
  '#b4452f',
  '#2f8f5b',
  '#c98a1b',
  '#5f6b7a',
  '#7b8f8c',
] as const

export function isCategorySummary(value: unknown): value is CategorySummary {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'number' &&
    typeof candidate.name === 'string' &&
    typeof candidate.color === 'string' &&
    typeof candidate.global === 'boolean'
  )
}

export function isCategory(value: unknown): value is Category {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'number' &&
    typeof candidate.name === 'string' &&
    (candidate.description === null || typeof candidate.description === 'string') &&
    typeof candidate.color === 'string' &&
    typeof candidate.active === 'boolean' &&
    typeof candidate.global === 'boolean' &&
    typeof candidate.createdAt === 'string'
  )
}

export function isCategoryList(value: unknown): value is Category[] {
  return Array.isArray(value) && value.every(isCategory)
}
