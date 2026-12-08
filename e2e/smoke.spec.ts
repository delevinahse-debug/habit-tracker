import { expect, test } from '@playwright/test'
import { addHabit, register, trackConsoleErrors } from './helpers'

const ACCOUNT = { name: 'Смоук Тестов', password: 'test-pass-1234' }
const HABIT = 'Утренняя прогулка'

test('главный сценарий: открытие, регистрация, привычка, отметка, перезагрузка', async ({
  page,
}) => {
  const errors = trackConsoleErrors(page)

  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Вход' })).toBeVisible()

  await register(page, ACCOUNT)
  await expect(page.getByText(ACCOUNT.name, { exact: true })).toBeVisible()

  await addHabit(page, HABIT)

  // Подпись меняется после отметки, поэтому ищем по названию привычки.
  const checkbox = page.getByRole('checkbox', { name: new RegExp(HABIT) })
  await checkbox.click()
  await expect(checkbox).toBeChecked()
  await expect(page.getByText('1 день подряд', { exact: true })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Сегодня' })).toBeVisible()
  await expect(page.getByText(HABIT, { exact: true })).toBeVisible()
  await expect(page.getByText('1 день подряд', { exact: true })).toBeVisible()
  await expect(page.getByRole('checkbox', { name: `Снять отметку «${HABIT}»` })).toBeChecked()

  expect(errors).toEqual([])
})
