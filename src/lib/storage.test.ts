import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createLocalStorageMock } from '../test/localStorageMock'
import type { LocalStorageMock } from '../test/localStorageMock'
import {
  adoptLegacyData,
  hasLegacyData,
  loadState,
  resetState,
  saveState,
  stateKey,
} from './storage'
import { EMPTY_STATE } from './types'
import type { AppState } from './types'

const LEGACY_KEY = 'habit-tracker:v1'
const USER_A = 'user-a'
const USER_B = 'user-b'

const validState: AppState = {
  version: 1,
  habits: [{ id: 'habit-1', name: 'Зарядка', color: 'coral', createdAt: '2026-11-10' }],
  completions: { 'habit-1': ['2026-11-10', '2026-11-11'] },
}

let storage: LocalStorageMock

beforeEach(() => {
  storage = createLocalStorageMock()
  vi.stubGlobal('localStorage', storage)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('saveState и loadState', () => {
  it('сохраняет и восстанавливает состояние без потерь', () => {
    expect(saveState(USER_A, validState)).toBe(true)
    expect(loadState(USER_A)).toEqual({ state: validState, corrupted: false })
  })

  it('возвращает пустое состояние, если данных ещё нет', () => {
    expect(loadState(USER_A)).toEqual({ state: EMPTY_STATE, corrupted: false })
  })

  it('изолирует данные разных профилей', () => {
    const other: AppState = {
      version: 1,
      habits: [{ id: 'habit-2', name: 'Чтение', color: 'sky', createdAt: '2026-11-11' }],
      completions: { 'habit-2': ['2026-11-11'] },
    }

    saveState(USER_A, validState)
    saveState(USER_B, other)

    expect(loadState(USER_A).state).toEqual(validState)
    expect(loadState(USER_B).state).toEqual(other)
    expect(stateKey(USER_A)).not.toBe(stateKey(USER_B))
  })

  it('сбрасывает только данные выбранного профиля', () => {
    saveState(USER_A, validState)
    saveState(USER_B, validState)

    resetState(USER_A)

    expect(loadState(USER_A)).toEqual({ state: EMPTY_STATE, corrupted: false })
    expect(loadState(USER_B).state).toEqual(validState)
  })
})

describe('loadState: повреждённые данные', () => {
  it('возвращает пустое состояние и флаг для битого JSON', () => {
    storage.setItem(stateKey(USER_A), '{не json')

    expect(loadState(USER_A)).toEqual({ state: EMPTY_STATE, corrupted: true })
  })

  it('считает повреждением неверную версию схемы', () => {
    storage.setItem(stateKey(USER_A), JSON.stringify({ version: 2, habits: [], completions: {} }))

    expect(loadState(USER_A)).toEqual({ state: EMPTY_STATE, corrupted: true })
  })

  it('считает повреждением habits не-массив', () => {
    storage.setItem(stateKey(USER_A), JSON.stringify({ version: 1, habits: {}, completions: {} }))

    expect(loadState(USER_A)).toEqual({ state: EMPTY_STATE, corrupted: true })
  })

  it('не перезаписывает повреждённый ключ при чтении', () => {
    const raw = '{не json'
    storage.setItem(stateKey(USER_A), raw)

    loadState(USER_A)

    expect(storage.getItem(stateKey(USER_A))).toBe(raw)
  })

  it('чинит привычки и отметки, не роняя приложение', () => {
    storage.setItem(
      stateKey(USER_A),
      JSON.stringify({
        version: 1,
        habits: [
          { id: 'habit-1', name: 'Зарядка', color: 'unknown', createdAt: 42 },
          { id: 'habit-2', name: 'Чтение', color: 'sky', createdAt: '2026-11-11' },
          { id: 'habit-3', color: 'mint' },
          { name: 'Без id', color: 'coral' },
          'не объект',
        ],
        completions: {
          'habit-1': ['2026-11-12', '2026-11-10', '2026-11-12', 'not-a-date'],
          'habit-2': ['2026-11-11'],
          'habit-3': ['2026-11-11'],
          'unknown-habit': ['2026-11-11'],
        },
      }),
    )

    expect(loadState(USER_A)).toEqual({
      state: {
        version: 1,
        habits: [
          { id: 'habit-1', name: 'Зарядка', color: 'coral', createdAt: '' },
          { id: 'habit-2', name: 'Чтение', color: 'sky', createdAt: '2026-11-11' },
        ],
        completions: {
          'habit-1': ['2026-11-10', '2026-11-12'],
          'habit-2': ['2026-11-11'],
        },
      },
      corrupted: false,
    })
  })
})

describe('перенос старых данных', () => {
  it('переносит старый ключ в профиль и удаляет его после записи', () => {
    storage.setItem(LEGACY_KEY, JSON.stringify(validState))

    expect(hasLegacyData()).toBe(true)
    expect(adoptLegacyData(USER_A)).toBe(true)

    expect(loadState(USER_A)).toEqual({ state: validState, corrupted: false })
    expect(storage.getItem(LEGACY_KEY)).toBeNull()
  })

  it('не удаляет старый ключ, если запись в профиль не удалась', () => {
    storage.setItem(LEGACY_KEY, JSON.stringify(validState))
    const original = storage

    vi.stubGlobal('localStorage', {
      ...original,
      setItem(key: string, value: string) {
        if (key === stateKey(USER_A)) throw new Error('quota')
        original.setItem(key, value)
      },
    })

    expect(adoptLegacyData(USER_A)).toBe(false)
    expect(original.getItem(LEGACY_KEY)).not.toBeNull()
    expect(original.getItem(stateKey(USER_A))).toBeNull()
  })

  it('не переносит и не удаляет битый старый ключ', () => {
    storage.setItem(LEGACY_KEY, '{битый')

    expect(adoptLegacyData(USER_A)).toBe(false)
    expect(storage.getItem(LEGACY_KEY)).toBe('{битый')
    expect(storage.getItem(stateKey(USER_A))).toBeNull()
  })

  it('не перезаписывает профиль, у которого уже есть данные', () => {
    const own: AppState = {
      version: 1,
      habits: [{ id: 'own', name: 'Своя', color: 'mint', createdAt: '2026-11-12' }],
      completions: { own: ['2026-11-12'] },
    }

    storage.setItem(LEGACY_KEY, JSON.stringify(validState))
    storage.setItem(stateKey(USER_A), JSON.stringify(own))

    expect(adoptLegacyData(USER_A)).toBe(false)
    expect(loadState(USER_A).state).toEqual(own)
    expect(storage.getItem(LEGACY_KEY)).not.toBeNull()
  })

  it('возвращает false, если старого ключа нет', () => {
    expect(hasLegacyData()).toBe(false)
    expect(adoptLegacyData(USER_A)).toBe(false)
  })
})

describe('недоступное хранилище', () => {
  beforeEach(() => {
    const fail = () => {
      throw new Error('storage unavailable')
    }

    vi.stubGlobal('localStorage', {
      getItem: fail,
      setItem: fail,
      removeItem: fail,
      clear: fail,
      key: fail,
      length: 0,
    })
  })

  it('loadState возвращает пустое состояние и флаг', () => {
    expect(loadState(USER_A)).toEqual({ state: EMPTY_STATE, corrupted: true })
  })

  it('saveState возвращает false', () => {
    expect(saveState(USER_A, validState)).toBe(false)
  })

  it('resetState не бросает исключение', () => {
    expect(() => resetState(USER_A)).not.toThrow()
  })

  it('hasLegacyData и adoptLegacyData безопасно возвращают false', () => {
    expect(hasLegacyData()).toBe(false)
    expect(adoptLegacyData(USER_A)).toBe(false)
  })
})
