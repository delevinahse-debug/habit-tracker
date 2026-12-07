import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { todayISO } from '../lib/dates'
import { loadState, resetState, saveState } from '../lib/storage'
import { EMPTY_STATE } from '../lib/types'
import type { AppState, HabitColor } from '../lib/types'

type Action =
  | { type: 'add'; name: string; color: HabitColor; createdAt: string }
  | { type: 'remove'; id: string }
  | { type: 'toggle'; id: string; date: string }
  | { type: 'replace'; state: AppState }

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `habit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'add': {
      const habit = {
        id: createId(),
        name: action.name,
        color: action.color,
        createdAt: action.createdAt,
      }
      return {
        ...state,
        habits: [...state.habits, habit],
        completions: { ...state.completions, [habit.id]: [] },
      }
    }

    case 'remove': {
      const completions = { ...state.completions }
      delete completions[action.id]
      return {
        ...state,
        habits: state.habits.filter((habit) => habit.id !== action.id),
        completions,
      }
    }

    case 'toggle': {
      const dates = state.completions[action.id] ?? []
      const nextDates = dates.includes(action.date)
        ? dates.filter((date) => date !== action.date)
        : [...dates, action.date].sort()

      return {
        ...state,
        completions: { ...state.completions, [action.id]: nextDates },
      }
    }

    case 'replace':
      return action.state

    default:
      return state
  }
}

export function useHabits(userId: string) {
  const [initial] = useState(() => loadState(userId))
  const [state, dispatch] = useReducer(reducer, initial.state)
  const [saveFailed, setSaveFailed] = useState(false)
  // Повреждённые данные не перезаписываем, пока пользователь сам не изменит состояние.
  const canSave = useRef(!initial.corrupted)

  const today = todayISO()

  useEffect(() => {
    if (!canSave.current) return
    setSaveFailed(!saveState(userId, state))
  }, [state, userId])

  const addHabit = useCallback((name: string, color: HabitColor) => {
    canSave.current = true
    dispatch({ type: 'add', name: name.trim(), color, createdAt: todayISO() })
  }, [])

  const removeHabit = useCallback((id: string) => {
    canSave.current = true
    dispatch({ type: 'remove', id })
  }, [])

  const toggleHabit = useCallback((id: string) => {
    canSave.current = true
    dispatch({ type: 'toggle', id, date: todayISO() })
  }, [])

  const resetAll = useCallback(() => {
    resetState(userId)
    canSave.current = true
    dispatch({ type: 'replace', state: EMPTY_STATE })
  }, [userId])

  return useMemo(
    () => ({
      state,
      today,
      corrupted: initial.corrupted,
      saveFailed,
      addHabit,
      removeHabit,
      toggleHabit,
      resetAll,
    }),
    [state, today, initial.corrupted, saveFailed, addHabit, removeHabit, toggleHabit, resetAll],
  )
}
