import { expect, test } from '@playwright/test'
import { addHabit, login, logout, register } from './helpers'

const FIRST = { name: 'Первый Профиль', password: 'first-pass-1234' }
const SECOND = { name: 'Второй Профиль', password: 'second-pass-1234' }
const FIRST_HABIT = 'Привычка Первого'

test('данные двух профилей не смешиваются', async ({ page }) => {
  await page.goto('./')

  await register(page, FIRST)
  await addHabit(page, FIRST_HABIT)
  await logout(page)

  await register(page, SECOND)
  await expect(page.getByText('Пока нет привычек', { exact: true })).toBeVisible()
  await expect(page.getByText(FIRST_HABIT, { exact: true })).toHaveCount(0)
  await logout(page)

  await login(page, FIRST)
  await expect(page.getByRole('heading', { name: 'Сегодня' })).toBeVisible()
  await expect(page.getByText(FIRST_HABIT, { exact: true })).toBeVisible()
})
