import { hashPassword, isPasswordRecord, verifyPassword } from './password'
import type { HashOptions } from './password'
import { EMPTY_USERS } from './types'
import type { LegacyUser, StoredUser, User, UserProfile, UsersRegistry } from './types'

const USERS_KEY = 'habit-tracker:v1:users'
const CURRENT_KEY = 'habit-tracker:v1:current'

export interface UsersLoadResult {
  registry: UsersRegistry
  corrupted: boolean
}

function isBaseUser(value: unknown): value is UserProfile {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0 &&
    typeof candidate.createdAt === 'string'
  )
}

export function isHashedUser(value: unknown): value is User {
  if (!isBaseUser(value)) return false
  return isPasswordRecord(Reflect.get(value, 'passwordHash'))
}

export function isLegacyUser(value: unknown): value is LegacyUser {
  if (!isBaseUser(value)) return false
  return typeof Reflect.get(value, 'password') === 'string'
}

function isStoredUser(value: unknown): value is StoredUser {
  // Профиль с хешем важнее открытого пароля: если в записи есть оба поля,
  // открытый пароль отбрасывается при чтении.
  return isHashedUser(value) || isLegacyUser(value)
}

/** Имена сравниваются без учёта регистра: «Анна» и «анна» — один профиль. */
export function normalizeName(name: string): string {
  return name.trim().toLowerCase()
}

export function findUserByName(users: StoredUser[], name: string): StoredUser | undefined {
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

    const users: StoredUser[] = []
    for (const item of data.users) {
      if (!isStoredUser(item)) continue
      if (users.some((user) => user.id === item.id)) continue

      if (isHashedUser(item)) {
        users.push({
          id: item.id,
          name: item.name,
          createdAt: item.createdAt,
          passwordHash: item.passwordHash,
        })
      } else {
        users.push({
          id: item.id,
          name: item.name,
          createdAt: item.createdAt,
          password: item.password,
        })
      }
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

function equalStrings(left: string, right: string): boolean {
  if (left.length !== right.length) return false

  let difference = 0
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }
  return difference === 0
}

/**
 * Проверяет пароль профиля. Для старой записи сравнивает открытый пароль,
 * для новой — PBKDF2-хеш.
 */
export async function verifyUserPassword(
  user: StoredUser,
  password: string,
): Promise<boolean> {
  if (isLegacyUser(user)) return equalStrings(user.password, password)
  return verifyPassword(password, user.passwordHash)
}

/**
 * Готовит новую запись профиля без открытого пароля. Исходная запись не
 * меняется, поэтому вызывающий код сначала сохраняет результат, и только потом
 * заменяет старую запись.
 */
export async function migrateLegacyUser(
  user: LegacyUser,
  options?: HashOptions,
): Promise<User> {
  const passwordHash = await hashPassword(user.password, options)
  return {
    id: user.id,
    name: user.name,
    createdAt: user.createdAt,
    passwordHash,
  }
}

/**
 * Сбрасывает повреждённый реестр: сначала сохраняет его сырую строку в
 * резервную копию, и только после успешной записи удаляет оригинал.
 */
export function resetCorruptedRegistry(): boolean {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (raw !== null) {
      localStorage.setItem(`${USERS_KEY}:backup-${Date.now()}`, raw)
    }
    localStorage.removeItem(USERS_KEY)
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
