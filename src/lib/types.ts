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

/**
 * Профиль локального пользователя. Пароль хранится в открытом виде:
 * это учебная заглушка без сервера, а не защита данных.
 */
export interface User {
  id: string
  name: string
  password: string
  createdAt: string
}

export interface UsersRegistry {
  version: 1
  users: User[]
}

export const EMPTY_USERS: UsersRegistry = {
  version: 1,
  users: [],
}
