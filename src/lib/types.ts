export const HABIT_COLORS = ['coral', 'amber', 'mint', 'sky', 'lavender', 'slate'] as const

export type HabitColor = (typeof HABIT_COLORS)[number]

export const HABIT_COLOR_LABELS: Record<HabitColor, string> = {
  coral: 'Коралловый',
  amber: 'Янтарный',
  mint: 'Мятный',
  sky: 'Небесный',
  lavender: 'Лавандовый',
  slate: 'Графитовый',
}

export interface Habit {
  id: string
  name: string
  color: HabitColor
  createdAt: string
}

export type Completions = Record<string, string[]>

export interface AppState {
  version: 1
  habits: Habit[]
  completions: Completions
}

export const EMPTY_STATE: AppState = {
  version: 1,
  habits: [],
  completions: {},
}

/** Параметры PBKDF2-хеша пароля. Соль и хеш хранятся в base64. */
export interface PasswordRecord {
  algorithm: 'PBKDF2-SHA256'
  iterations: number
  salt: string
  hash: string
}

export interface UserProfile {
  id: string
  name: string
  createdAt: string
}

/** Профиль с защищённым паролем. */
export interface User extends UserProfile {
  passwordHash: PasswordRecord
}

/**
 * Профиль старого формата с открытым паролем. Читается только для входа
 * и сразу переписывается в `User` с хешем.
 */
export interface LegacyUser extends UserProfile {
  password: string
}

export type StoredUser = User | LegacyUser

export interface UsersRegistry {
  version: 1
  users: StoredUser[]
}

export const EMPTY_USERS: UsersRegistry = {
  version: 1,
  users: [],
}
