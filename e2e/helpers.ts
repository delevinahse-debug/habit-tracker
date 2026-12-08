import { expect } from '@playwright/test'
import type { Page } from '@playwright/test'

export interface Account {
  name: string
  password: string
}

/** Собирает ошибки консоли и необработанные исключения страницы. */
export function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = []

  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))

  return errors
}

export async function register(page: Page, account: Account): Promise<void> {
  await page.getByRole('tab', { name: 'Создать профиль' }).click()
  // Роль textbox исключает скрытую панель входа: обе формы остаются в DOM.
  await page.getByRole('textbox', { name: 'Имя' }).fill(account.name)
  await page.getByRole('textbox', { name: 'Пароль', exact: true }).fill(account.password)
  await page.getByRole('textbox', { name: 'Пароль ещё раз' }).fill(account.password)
  await page.getByRole('button', { name: 'Создать профиль' }).click()
  await expect(page.getByRole('heading', { name: 'Сегодня' })).toBeVisible()
}

export async function login(page: Page, account: Account): Promise<void> {
  await page.getByRole('textbox', { name: 'Имя' }).fill(account.name)
  await page.getByRole('textbox', { name: 'Пароль', exact: true }).fill(account.password)
  await page.getByRole('button', { name: 'Войти' }).click()
}

export async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Выйти из профиля' }).click()
  await expect(page.getByRole('heading', { name: 'Вход' })).toBeVisible()
}

export async function addHabit(page: Page, name: string): Promise<void> {
  const firstHabitButton = page.getByRole('button', { name: 'Добавить первую' })
  if ((await firstHabitButton.count()) > 0) {
    await firstHabitButton.click()
  } else {
    await page.getByRole('button', { name: '+ Привычка' }).click()
  }

  await page.getByRole('textbox', { name: 'Название' }).fill(name)
  await page.getByRole('button', { name: 'Сохранить' }).click()
  await expect(page.getByText(name, { exact: true })).toBeVisible()
}
