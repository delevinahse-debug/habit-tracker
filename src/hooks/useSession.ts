import { useCallback, useEffect, useMemo, useState } from 'react'
import { todayISO } from '../lib/dates'
import { hashPassword } from '../lib/password'
import type { PasswordRecord } from '../lib/types'
import { adoptLegacyData, hasLegacyData } from '../lib/storage'
import {
  clearCurrentUserId,
  createUserId,
  findUserByName,
  isLegacyUser,
  loadCurrentUserId,
  loadUsers,
  migrateLegacyUser,
  resetCorruptedRegistry,
  saveCurrentUserId,
  saveUsers,
  verifyUserPassword,
} from '../lib/users'
import type { StoredUser, User, UserProfile } from '../lib/types'

interface SessionState {
  user: UserProfile | null
  users: StoredUser[]
  registryCorrupted: boolean
}

function initSession(): SessionState {
  const { registry, corrupted } = loadUsers()
  const currentId = loadCurrentUserId()

  if (currentId === null) {
    return { user: null, users: registry.users, registryCorrupted: corrupted }
  }

  const user = registry.users.find((candidate) => candidate.id === currentId) ?? null
  if (user === null) {
    // Сессия указывает на отсутствующий профиль — сбрасываем её.
    clearCurrentUserId()
    return { user: null, users: registry.users, registryCorrupted: corrupted }
  }

  // Повторная попытка переноса, если запись при входе не удалась.
  adoptLegacyData(user.id)
  return { user, users: registry.users, registryCorrupted: corrupted }
}

export function useSession() {
  const [initial] = useState(initSession)
  const [user, setUser] = useState<UserProfile | null>(initial.user)
  const [users, setUsers] = useState<StoredUser[]>(initial.users)
  const [registryCorrupted, setRegistryCorrupted] = useState(initial.registryCorrupted)
  const [legacyExists, setLegacyExists] = useState(hasLegacyData)
  const [error, setError] = useState<string | null>(null)

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const enter = useCallback((nextUser: UserProfile) => {
    adoptLegacyData(nextUser.id)
    if (!saveCurrentUserId(nextUser.id)) {
      setError('Не удалось сохранить профиль в браузере.')
      return
    }

    setError(null)
    setLegacyExists(hasLegacyData())
    setUser(nextUser)
  }, [])

  // Если после обновления осталась активная сессия старого формата, переводим
  // её пароль на хеш в фоне. Открытый пароль исчезнет только после успешной записи.
  useEffect(() => {
    if (user === null) return

    const stored = users.find((candidate) => candidate.id === user.id)
    if (stored === undefined || !isLegacyUser(stored)) return

    let cancelled = false

    void (async () => {
      let migrated: User
      try {
        migrated = await migrateLegacyUser(stored)
      } catch {
        return
      }
      if (cancelled) return

      const nextUsers = users.map((candidate) =>
        candidate.id === stored.id ? migrated : candidate,
      )
      if (!saveUsers({ version: 1, users: nextUsers })) return

      setUsers(nextUsers)
      setUser(migrated)
    })()

    return () => {
      cancelled = true
    }
  }, [user, users])

  const login = useCallback(
    async (name: string, password: string) => {
      if (registryCorrupted) {
        setError('Сначала сбросьте повреждённый список профилей.')
        return
      }
      if (name.trim().length === 0) {
        setError('Введите имя.')
        return
      }
      if (password.length === 0) {
        setError('Введите пароль.')
        return
      }

      const found = findUserByName(users, name)
      if (found === undefined) {
        setError('Профиль не найден. Создайте новый.')
        return
      }

      let passwordMatches = false
      try {
        passwordMatches = await verifyUserPassword(found, password)
      } catch {
        setError('Не удалось проверить пароль в этом браузере.')
        return
      }
      if (!passwordMatches) {
        setError('Неверный пароль.')
        return
      }

      if (isLegacyUser(found)) {
        let migrated: User
        try {
          migrated = await migrateLegacyUser(found)
        } catch {
          setError('Не удалось защитить пароль в этом браузере.')
          return
        }

        const nextUsers = users.map((candidate) =>
          candidate.id === found.id ? migrated : candidate,
        )
        if (!saveUsers({ version: 1, users: nextUsers })) {
          setError('Не удалось сохранить профиль в браузере. Открытый пароль не удалён.')
          return
        }

        setUsers(nextUsers)
        enter(migrated)
        return
      }

      enter(found)
    },
    [users, registryCorrupted, enter],
  )

  const register = useCallback(
    async (name: string, password: string, passwordRepeat: string) => {
      if (registryCorrupted) {
        setError('Сначала сбросьте повреждённый список профилей.')
        return
      }

      const trimmedName = name.trim()

      if (trimmedName.length === 0) {
        setError('Введите имя.')
        return
      }
      if (password.length === 0) {
        setError('Введите пароль.')
        return
      }
      if (password.length < 4) {
        setError('Пароль должен быть не короче 4 символов.')
        return
      }
      if (password !== passwordRepeat) {
        setError('Пароли не совпадают.')
        return
      }
      if (findUserByName(users, trimmedName) !== undefined) {
        setError('Имя занято. Войдите или выберите другое.')
        return
      }

      let passwordHash: PasswordRecord
      try {
        passwordHash = await hashPassword(password)
      } catch {
        setError('Не удалось защитить пароль в этом браузере.')
        return
      }

      const nextUser: User = {
        id: createUserId(),
        name: trimmedName,
        createdAt: todayISO(),
        passwordHash,
      }
      const nextUsers = [...users, nextUser]

      if (!saveUsers({ version: 1, users: nextUsers })) {
        setError('Не удалось сохранить профиль в браузере.')
        return
      }

      setUsers(nextUsers)
      setRegistryCorrupted(false)
      enter(nextUser)
    },
    [users, registryCorrupted, enter],
  )

  const logout = useCallback(() => {
    clearCurrentUserId()
    setError(null)
    setLegacyExists(hasLegacyData())
    setUser(null)
  }, [])

  const resetRegistry = useCallback((): boolean => {
    if (!resetCorruptedRegistry()) return false

    setUsers([])
    setRegistryCorrupted(false)
    setError(null)
    return true
  }, [])

  return useMemo(
    () => ({
      user,
      error,
      legacyExists,
      registryCorrupted,
      login,
      register,
      logout,
      resetRegistry,
      clearError,
    }),
    [
      user,
      error,
      legacyExists,
      registryCorrupted,
      login,
      register,
      logout,
      resetRegistry,
      clearError,
    ],
  )
}
