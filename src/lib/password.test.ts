import { describe, expect, it } from 'vitest'
import {
  hashPassword,
  isPasswordRecord,
  PBKDF2_ALGORITHM,
  PBKDF2_ITERATIONS,
  verifyPassword,
} from './password'
import type { PasswordRecord } from './types'

const FAST = { iterations: 1_000 }

describe('hashPassword', () => {
  it('возвращает PBKDF2-запись с солью и хешем', async () => {
    const record = await hashPassword('пароль-1234', FAST)

    expect(record.algorithm).toBe(PBKDF2_ALGORITHM)
    expect(record.iterations).toBe(1_000)
    expect(record.salt).not.toBe('')
    expect(record.hash).not.toBe('')
    expect(record.hash).not.toContain('пароль-1234')
    expect(isPasswordRecord(record)).toBe(true)
  })

  it('использует разные соли для одинаковых паролей', async () => {
    const first = await hashPassword('пароль-1234', FAST)
    const second = await hashPassword('пароль-1234', FAST)

    expect(first.salt).not.toBe(second.salt)
    expect(first.hash).not.toBe(second.hash)
  })

  it('по умолчанию использует 600 000 итераций', async () => {
    const record = await hashPassword('пароль-1234')

    expect(record.iterations).toBe(PBKDF2_ITERATIONS)
  })
})

describe('verifyPassword', () => {
  it('принимает верный пароль', async () => {
    const record = await hashPassword('пароль-1234', FAST)

    await expect(verifyPassword('пароль-1234', record)).resolves.toBe(true)
  })

  it('отклоняет неверный пароль', async () => {
    const record = await hashPassword('пароль-1234', FAST)

    await expect(verifyPassword('другой-пароль', record)).resolves.toBe(false)
  })

  it('отклоняет запись с невалидным хешем', async () => {
    const record: PasswordRecord = {
      algorithm: PBKDF2_ALGORITHM,
      iterations: 1_000,
      salt: 'c2FsdA==',
      hash: 'не-base64',
    }

    await expect(verifyPassword('пароль-1234', record)).resolves.toBe(false)
  })

  it('отклоняет запись с недопустимым числом итераций', async () => {
    const record: PasswordRecord = {
      algorithm: PBKDF2_ALGORITHM,
      iterations: 0,
      salt: 'c2FsdA==',
      hash: 'aGFzaA==',
    }

    await expect(verifyPassword('пароль-1234', record)).resolves.toBe(false)
  })
})

describe('isPasswordRecord', () => {
  it('отклоняет открытый пароль и неизвестный алгоритм', () => {
    expect(isPasswordRecord({ password: '1234' })).toBe(false)
    expect(
      isPasswordRecord({
        algorithm: 'PBKDF2-SHA1',
        iterations: 1_000,
        salt: 'c2FsdA==',
        hash: 'aGFzaA==',
      }),
    ).toBe(false)
  })
})
