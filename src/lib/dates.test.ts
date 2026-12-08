import { describe, expect, it } from 'vitest'
import { formatHeaderDate, previousDay, todayISO } from './dates'

describe('todayISO', () => {
  it('берёт локальную дату ранним утром, а не UTC', () => {
    expect(todayISO(new Date(2026, 10, 10, 0, 30))).toBe('2026-11-10')
  })

  it('берёт локальную дату поздним вечером, а не UTC', () => {
    expect(todayISO(new Date(2026, 10, 10, 23, 59))).toBe('2026-11-10')
  })

  it('дополняет месяц и день нулями', () => {
    expect(todayISO(new Date(2026, 0, 5, 12, 0))).toBe('2026-01-05')
  })
})

describe('previousDay', () => {
  it('переходит через границу месяца', () => {
    expect(previousDay('2026-03-01')).toBe('2026-02-28')
  })

  it('переходит через границу года', () => {
    expect(previousDay('2026-01-01')).toBe('2025-12-31')
  })

  it('учитывает високосный год', () => {
    expect(previousDay('2024-03-01')).toBe('2024-02-29')
  })
})

describe('formatHeaderDate', () => {
  it('форматирует дату по-русски', () => {
    expect(formatHeaderDate('2026-11-10')).toBe('10 ноября, вторник')
  })
})
