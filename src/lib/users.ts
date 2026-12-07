import { EMPTY_USERS } from './types'
import type { User, UsersRegistry } from './types'

const USERS_KEY = 'habit-tracker:v1:users'
const CURRENT_KEY = 'habit-tracker:v1:current'

export interface UsersLoadResult {
  registry: UsersRegistry
  corrupted: boolean
}

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0 &&
    typeof candidate.password === 'string' &&
    typeof candidate.createdAt === 'string'
  )
}

/** Имена сравниваются без учёта регистра: «Анна» и «анна» — один профиль. */
export function normalizeName(name: string): string {
  return name.trim().toLowerCase()
}

export function findUserByName(users: User[], name: string): User | undefined {
  const normalized = normalizeName(name)
  return users.find((user) => normalizeName(user.name) === normalized)
}

export function createUserId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function loadUsers(): UsersLoadResult {
  try {
    const stored = localStorage.getItem(USERS_KEY)
    if (stored === null) return { registry: EMPTY_USERS, corrupted: false }

    const parsed: unknown = JSON.parse(stored)
    if (typeof parsed !== 'object' || parsed === null) {
      return { registry: EMPTY_USERS, corrupted: true }
    }

    const data = parsed as Record<string, unknown>
    if (data.version !== 1 || !Array.isArray(data.users)) {
      return { registry: EMPTY_USERS, corrupted: true }
    }

    const users: User[] = []
    for (const item of data.users) {
      if (!isUser(item)) continue
      if (users.some((user) => user.id === item.id)) continue
      users.push({
        id: item.id,
        name: item.name,
        password: item.password,
        createdAt: item.createdAt,
      })
    }

    return { registry: { version: 1, users }, corrupted: false }
  } catch {
    return { registry: EMPTY_USERS, corrupted: true }
  }
}

export function saveUsers(registry: UsersRegistry): boolean {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(registry))
    return true
  } catch {
    return false
  }
}

export function loadCurrentUserId(): string | null {
  try {
    const stored = localStorage.getItem(CURRENT_KEY)
    return stored && stored.length > 0 ? stored : null
  } catch {
    return null
  }
}

export function saveCurrentUserId(userId: string): boolean {
  try {
    localStorage.setItem(CURRENT_KEY, userId)
    return true
  } catch {
    return false
  }
}

export function clearCurrentUserId(): void {
  try {
    localStorage.removeItem(CURRENT_KEY)
  } catch {
    // хранилище недоступно — сессия останется только в памяти
  }
}
