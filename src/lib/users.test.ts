import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createLocalStorageMock } from '../test/localStorageMock'
import type { LocalStorageMock } from '../test/localStorageMock'
import { EMPTY_USERS } from './types'
import type { User } from './types'
import { findUserByName, loadUsers, normalizeName, saveUsers } from './users'

const anna: User = {
  id: 'user-anna',
  name: 'Анна',
  password: '1234',
  createdAt: '2026-11-21',
}

const boris: User = {
  id: 'user-boris',
  name: 'Борис',
  password: '1234',
  createdAt: '2026-11-21',
}

const USERS_KEY = 'habit-tracker:v1:users'
const PROFILE_KEY = 'habit-tracker:v1:user-1'

let storage: LocalStorageMock

beforeEach(() => {
  storage = createLocalStorageMock()
  vi.stubGlobal('localStorage', storage)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('normalizeName', () => {
  it('обрезает пробелы и приводит к нижнему регистру', () => {
    expect(normalizeName('  Анна  ')).toBe('анна')
  })

  it('оставляет пустую строку пустой', () => {
    expect(normalizeName('   ')).toBe('')
  })
})

describe('findUserByName', () => {
  it('находит профиль без учёта регистра', () => {
    expect(findUserByName([anna, boris], 'анна')).toBe(anna)
  })

  it('находит профиль с пробелами по краям', () => {
    expect(findUserByName([anna, boris], '  АННА ')).toBe(anna)
  })

  it('возвращает undefined для неизвестного имени', () => {
    expect(findUserByName([anna, boris], 'Гоша')).toBeUndefined()
  })
})

describe('saveUsers и loadUsers', () => {
  it('сохраняет и восстанавливает реестр профилей', () => {
    expect(saveUsers({ version: 1, users: [anna, boris] })).toBe(true)
    expect(loadUsers()).toEqual({ registry: { version: 1, users: [anna, boris] }, corrupted: false })
  })

  it('возвращает пустой реестр, если данных ещё нет', () => {
    expect(loadUsers()).toEqual({ registry: EMPTY_USERS, corrupted: false })
  })

  it('возвращает пустой реестр и флаг для битого JSON', () => {
    storage.setItem(USERS_KEY, '{не json')

    expect(loadUsers()).toEqual({ registry: EMPTY_USERS, corrupted: true })
  })

  it('считает повреждением неверную версию схемы', () => {
    storage.setItem(USERS_KEY, JSON.stringify({ version: 2, users: [anna] }))

    expect(loadUsers()).toEqual({ registry: EMPTY_USERS, corrupted: true })
  })

  it('считает повреждением users не-массив', () => {
    storage.setItem(USERS_KEY, JSON.stringify({ version: 1, users: {} }))

    expect(loadUsers()).toEqual({ registry: EMPTY_USERS, corrupted: true })
  })

  it('отбрасывает невалидные записи и дубликаты id', () => {
    storage.setItem(
      USERS_KEY,
      JSON.stringify({
        version: 1,
        users: [
          anna,
          { id: 'user-anna', name: 'Другая Анна', password: '1', createdAt: '2026-11-21' },
          { id: '', name: 'Пустой id', password: '1', createdAt: '2026-11-21' },
          { id: 'no-name', name: '   ', password: '1', createdAt: '2026-11-21' },
          { id: 'no-password', name: 'Без пароля', createdAt: '2026-11-21' },
          'не объект',
          boris,
        ],
      }),
    )

    expect(loadUsers()).toEqual({ registry: { version: 1, users: [anna, boris] }, corrupted: false })
  })

  it('не перезаписывает повреждённый реестр при чтении', () => {
    const raw = '{не json'
    storage.setItem(USERS_KEY, raw)

    loadUsers()

    expect(storage.getItem(USERS_KEY)).toBe(raw)
  })

  it('не трогает ключи профилей при чтении реестра', () => {
    storage.setItem(USERS_KEY, '{не json')
    storage.setItem(PROFILE_KEY, '{"version":1,"habits":[],"completions":{}}')

    expect(loadUsers().corrupted).toBe(true)
    expect(storage.getItem(PROFILE_KEY)).not.toBeNull()
  })
})

describe('loadUsers при недоступном хранилище', () => {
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

  it('возвращает пустой реестр и флаг', () => {
    expect(loadUsers()).toEqual({ registry: EMPTY_USERS, corrupted: true })
  })

  it('saveUsers возвращает false', () => {
    expect(saveUsers({ version: 1, users: [anna] })).toBe(false)
  })
})
