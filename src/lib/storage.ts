import { EMPTY_STATE, HABIT_COLORS } from './types'
import type { AppState, Habit, HabitColor } from './types'

/**
 * Старый ключ версии без входа. Читается только для переноса данных
 * первому профилю, после успешного переноса удаляется.
 */
const LEGACY_KEY = 'habit-tracker:v1'
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export interface LoadResult {
  state: AppState
  corrupted: boolean
}

function isISODate(value: unknown): value is string {
  return typeof value === 'string' && ISO_DATE.test(value)
}

function isColor(value: unknown): value is HabitColor {
  return typeof value === 'string' && (HABIT_COLORS as readonly string[]).includes(value)
}

/** Ключ данных профиля: habit-tracker:v1:<userId>. */
export function stateKey(userId: string): string {
  return `${LEGACY_KEY}:${userId}`
}

/**
 * Приводит прочитанные данные к безопасной форме: неизвестные поля отбрасываются,
 * испорченные отметки не ломают приложение.
 */
function sanitize(raw: unknown): AppState | null {
  if (typeof raw !== 'object' || raw === null) return null

  const data = raw as Record<string, unknown>
  if (data.version !== 1 || !Array.isArray(data.habits)) return null

  const habits: Habit[] = []
  for (const item of data.habits) {
    if (typeof item !== 'object' || item === null) continue
    const candidate = item as Record<string, unknown>
    if (typeof candidate.id !== 'string' || typeof candidate.name !== 'string') continue

    habits.push({
      id: candidate.id,
      name: candidate.name,
      color: isColor(candidate.color) ? candidate.color : 'coral',
      createdAt: typeof candidate.createdAt === 'string' ? candidate.createdAt : '',
    })
  }

  const rawCompletions =
    typeof data.completions === 'object' && data.completions !== null
      ? (data.completions as Record<string, unknown>)
      : {}

  const completions: Record<string, string[]> = {}
  for (const habit of habits) {
    const dates = rawCompletions[habit.id]
    completions[habit.id] = Array.isArray(dates)
      ? [...new Set(dates.filter(isISODate))].sort()
      : []
  }

  return { version: 1, habits, completions }
}

export function loadState(userId: string): LoadResult {
  try {
    const stored = localStorage.getItem(stateKey(userId))
    if (stored === null) return { state: EMPTY_STATE, corrupted: false }

    const parsed = sanitize(JSON.parse(stored))
    if (parsed === null) return { state: EMPTY_STATE, corrupted: true }

    return { state: parsed, corrupted: false }
  } catch {
    return { state: EMPTY_STATE, corrupted: true }
  }
}

export function saveState(userId: string, state: AppState): boolean {
  try {
    localStorage.setItem(stateKey(userId), JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function resetState(userId: string): void {
  try {
    localStorage.removeItem(stateKey(userId))
  } catch {
    // хранилище недоступно — приложение продолжит работать в памяти
  }
}

/** Есть ли данные, созданные до появления входа. */
export function hasLegacyData(): boolean {
  try {
    return localStorage.getItem(LEGACY_KEY) !== null
  } catch {
    return false
  }
}

/**
 * Переносит старые данные в профиль один раз: только если у профиля ещё нет
 * своего ключа. Старый ключ удаляется после успешной записи. Битые данные
 * не удаляются и не переносятся.
 */
export function adoptLegacyData(userId: string): boolean {
  try {
    const raw = localStorage.getItem(LEGACY_KEY)
    if (raw === null) return false
    if (localStorage.getItem(stateKey(userId)) !== null) return false

    const parsed = sanitize(JSON.parse(raw))
    if (parsed === null) return false

    localStorage.setItem(stateKey(userId), JSON.stringify(parsed))
    localStorage.removeItem(LEGACY_KEY)
    return true
  } catch {
    return false
  }
}
