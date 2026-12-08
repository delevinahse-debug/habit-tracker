import { expect, test } from '@playwright/test'
import { logout, register } from './helpers'

const ACCOUNT = { name: 'Профиль Пароля', password: 'correct-pass-1234' }

test('неверный пароль не пускает в профиль', async ({ page }) => {
  await page.goto('./')

  await register(page, ACCOUNT)
  await logout(page)

  await page.getByRole('textbox', { name: 'Имя' }).fill(ACCOUNT.name)
  await page.getByRole('textbox', { name: 'Пароль', exact: true }).fill('неверный-пароль')
  await page.getByRole('button', { name: 'Войти' }).click()

  await expect(page.getByRole('alert')).toHaveText('Неверный пароль.')
  await expect(page.getByRole('heading', { name: 'Вход' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Сегодня' })).toHaveCount(0)
})
