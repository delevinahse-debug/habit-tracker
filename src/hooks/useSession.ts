import { useCallback, useMemo, useState } from 'react'
import { todayISO } from '../lib/dates'
import { adoptLegacyData, hasLegacyData } from '../lib/storage'
import {
  clearCurrentUserId,
  createUserId,
  findUserByName,
  loadCurrentUserId,
  loadUsers,
  saveCurrentUserId,
  saveUsers,
} from '../lib/users'
import type { User } from '../lib/types'

interface SessionState {
  user: User | null
  users: User[]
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
  const [user, setUser] = useState<User | null>(initial.user)
  const [users, setUsers] = useState<User[]>(initial.users)
  const [registryCorrupted, setRegistryCorrupted] = useState(initial.registryCorrupted)
  const [legacyExists, setLegacyExists] = useState(hasLegacyData)
  const [error, setError] = useState<string | null>(null)

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const enter = useCallback((nextUser: User) => {
    adoptLegacyData(nextUser.id)
    if (!saveCurrentUserId(nextUser.id)) {
      setError('Не удалось сохранить профиль в браузере.')
      return
    }

    setError(null)
    setLegacyExists(hasLegacyData())
    setUser(nextUser)
  }, [])

  const login = useCallback(
    (name: string, password: string) => {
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
      if (found.password !== password) {
        setError('Неверный пароль.')
        return
      }

      enter(found)
    },
    [users, enter],
  )

  const register = useCallback(
    (name: string, password: string, passwordRepeat: string) => {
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

      const nextUser: User = {
        id: createUserId(),
        name: trimmedName,
        password,
        createdAt: todayISO(),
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
    [users, enter],
  )

  const logout = useCallback(() => {
    clearCurrentUserId()
    setError(null)
    setLegacyExists(hasLegacyData())
    setUser(null)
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
      clearError,
    }),
    [user, error, legacyExists, registryCorrupted, login, register, logout, clearError],
  )
}
