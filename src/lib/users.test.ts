import { describe, expect, it } from 'vitest'
import type { User } from './types'
import { findUserByName, normalizeName } from './users'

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
