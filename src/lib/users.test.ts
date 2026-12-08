import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createLocalStorageMock } from '../test/localStorageMock'
import type { LocalStorageMock } from '../test/localStorageMock'
import { hashPassword, isPasswordRecord, verifyPassword } from './password'
import { EMPTY_USERS } from './types'
import type { LegacyUser, PasswordRecord, User } from './types'
import {
  findUserByName,
  isHashedUser,
  isLegacyUser,
  loadUsers,
  migrateLegacyUser,
  normalizeName,
  resetCorruptedRegistry,
  saveUsers,
  verifyUserPassword,
} from './users'

const hashRecord: PasswordRecord = {
  algorithm: 'PBKDF2-SHA256',
  iterations: 1_000,
  salt: 'c2FsdA==',
  hash: 'aGFzaA==',
}

const anna: User = {
  id: 'user-anna',
  name: 'Анна',
  passwordHash: hashRecord,
  createdAt: '2026-11-21',
}

const boris: LegacyUser = {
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
          { ...anna, name: 'Другая Анна' },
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

  it('отбрасывает открытый пароль, если рядом есть хеш', () => {
    storage.setItem(
      USERS_KEY,
      JSON.stringify({ version: 1, users: [{ ...anna, password: 'открытый' }] }),
    )

    const loaded = loadUsers()

    expect(loaded.registry.users).toEqual([anna])
    expect('password' in loaded.registry.users[0]).toBe(false)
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

describe('проверка пароля профиля', () => {
  it('принимает верный пароль хешированного профиля', async () => {
    const passwordHash = await hashPassword('пароль-1234', { iterations: 1_000 })
    const user: User = { ...anna, passwordHash }

    await expect(verifyUserPassword(user, 'пароль-1234')).resolves.toBe(true)
    await expect(verifyUserPassword(user, 'неверный')).resolves.toBe(false)
  })

  it('проверяет старый открытый пароль', async () => {
    await expect(verifyUserPassword(boris, '1234')).resolves.toBe(true)
    await expect(verifyUserPassword(boris, '4321')).resolves.toBe(false)
  })
})

describe('migrateLegacyUser', () => {
  it('заменяет открытый пароль на хеш и сохраняет остальные поля', async () => {
    const migrated = await migrateLegacyUser(boris, { iterations: 1_000 })

    expect(migrated).toMatchObject({
      id: boris.id,
      name: boris.name,
      createdAt: boris.createdAt,
    })
    expect(migrated).not.toHaveProperty('password')
    expect(isPasswordRecord(migrated.passwordHash)).toBe(true)
    await expect(verifyPassword('1234', migrated.passwordHash)).resolves.toBe(true)
    await expect(verifyPassword('4321', migrated.passwordHash)).resolves.toBe(false)
  })

  it('не меняет исходную запись', async () => {
    const originalPassword = boris.password

    await migrateLegacyUser(boris, { iterations: 1_000 })

    expect(boris.password).toBe(originalPassword)
    expect(isLegacyUser(boris)).toBe(true)
  })
})

describe('resetCorruptedRegistry', () => {
  it('сохраняет резервную копию и только потом удаляет реестр', () => {
    storage.setItem(USERS_KEY, '{битый')

    expect(resetCorruptedRegistry()).toBe(true)

    const backupKey = Array.from(storage.store.keys()).find((key) =>
      key.startsWith(`${USERS_KEY}:backup-`),
    )
    expect(backupKey).toBeDefined()
    expect(storage.getItem(backupKey ?? '')).toBe('{битый')
    expect(storage.getItem(USERS_KEY)).toBeNull()
  })

  it('не удаляет реестр, если резервную копию сохранить не удалось', () => {
    storage.setItem(USERS_KEY, '{битый')
    const original = storage

    vi.stubGlobal('localStorage', {
      ...original,
      setItem(key: string, value: string) {
        if (key.startsWith(`${USERS_KEY}:backup-`)) throw new Error('quota')
        original.setItem(key, value)
      },
    })

    expect(resetCorruptedRegistry()).toBe(false)
    expect(original.getItem(USERS_KEY)).toBe('{битый')
  })

  it('возвращает true, если реестра уже нет', () => {
    expect(resetCorruptedRegistry()).toBe(true)
    expect(storage.getItem(USERS_KEY)).toBeNull()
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

  it('resetCorruptedRegistry возвращает false и не бросает исключение', () => {
    expect(resetCorruptedRegistry()).toBe(false)
  })
})

describe('определение формата профиля', () => {
  it('различает хешированный и старый профиль', () => {
    expect(isHashedUser(anna)).toBe(true)
    expect(isLegacyUser(anna)).toBe(false)
    expect(isLegacyUser(boris)).toBe(true)
    expect(isHashedUser(boris)).toBe(false)
  })
})
