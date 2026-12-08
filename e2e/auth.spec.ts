import { expect, test } from '@playwright/test'
import { login, logout, register } from './helpers'

const ACCOUNT = { name: 'Профиль Пароля', password: 'correct-pass-1234' }
const USERS_KEY = 'habit-tracker:v1:users'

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

test('старый открытый пароль заменяется хешем при входе', async ({ page }) => {
  await page.goto('./')
  await page.evaluate((key) => {
    localStorage.clear()
    localStorage.setItem(
      key,
      JSON.stringify({
        version: 1,
        users: [
          {
            id: 'legacy-user',
            name: 'Старый Профиль',
            password: 'legacy-pass-1234',
            createdAt: '2026-11-21',
          },
        ],
      }),
    )
  }, USERS_KEY)
  await page.reload()

  await login(page, { name: 'Старый Профиль', password: 'legacy-pass-1234' })
  await expect(page.getByRole('heading', { name: 'Сегодня' })).toBeVisible()

  const registry = await page.evaluate((key) => {
    const raw = localStorage.getItem(key)
    return raw === null ? null : JSON.parse(raw)
  }, USERS_KEY)

  expect(registry.users[0].password).toBeUndefined()
  expect(registry.users[0].passwordHash.algorithm).toBe('PBKDF2-SHA256')
  expect(registry.users[0].passwordHash.hash).not.toContain('legacy-pass-1234')
})

test('активная старая сессия переводит пароль на хеш в фоне', async ({ page }) => {
  await page.goto('./')
  await page.evaluate((key) => {
    localStorage.clear()
    localStorage.setItem(
      key,
      JSON.stringify({
        version: 1,
        users: [
          {
            id: 'legacy-active',
            name: 'Активный Профиль',
            password: 'legacy-pass-1234',
            createdAt: '2026-11-21',
          },
        ],
      }),
    )
    localStorage.setItem('habit-tracker:v1:current', 'legacy-active')
  }, USERS_KEY)
  await page.reload()

  await expect(page.getByRole('heading', { name: 'Сегодня' })).toBeVisible()
  await expect
    .poll(async () =>
      page.evaluate((key) => {
        const raw = localStorage.getItem(key)
        const registry = raw === null ? null : JSON.parse(raw)
        const user = registry?.users?.[0]
        return user?.password === undefined && user?.passwordHash?.algorithm === 'PBKDF2-SHA256'
      }, USERS_KEY),
    )
    .toBe(true)
})

test('повреждённый реестр не затирается, сброс сохраняет копию', async ({ page }) => {
  await page.goto('./')
  await page.evaluate((key) => localStorage.setItem(key, '{битый'), USERS_KEY)
  await page.reload()

  await expect(page.getByText(/Список профилей повреждён/)).toBeVisible()

  // Пока реестр не сброшен, регистрация не должна перезаписывать повреждённые данные.
  await page.getByRole('tab', { name: 'Создать профиль' }).click()
  await page.getByRole('textbox', { name: 'Имя' }).fill('Новый Профиль')
  await page.getByRole('textbox', { name: 'Пароль', exact: true }).fill('test-pass-1234')
  await page.getByRole('textbox', { name: 'Пароль ещё раз' }).fill('test-pass-1234')
  await page.getByRole('button', { name: 'Создать профиль' }).click()

  await expect(
    page.getByText('Сначала сбросьте повреждённый список профилей.'),
  ).toBeVisible()
  expect(await page.evaluate((key) => localStorage.getItem(key), USERS_KEY)).toBe('{битый')

  await page.getByRole('button', { name: 'Сбросить список' }).click()
  await page.getByRole('button', { name: 'Сбросить', exact: true }).click()

  await expect(page.getByText(/Список профилей повреждён/)).toHaveCount(0)

  const afterReset = await page.evaluate((key) => {
    const backupKey = Object.keys(localStorage).find((name) =>
      name.startsWith(`${key}:backup-`),
    )
    return {
      registry: localStorage.getItem(key),
      backup: backupKey === undefined ? null : localStorage.getItem(backupKey),
    }
  }, USERS_KEY)

  expect(afterReset.registry).toBeNull()
  expect(afterReset.backup).toBe('{битый')

  await register(page, { name: 'Новый Профиль', password: 'test-pass-1234' })
})
