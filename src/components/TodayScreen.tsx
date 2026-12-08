import { useState } from 'react'
import { Alert, Button, Group, Text, Title } from '@mantine/core'
import AddHabitDialog from './AddHabitDialog'
import ConfirmDialog from './ConfirmDialog'
import EmptyState from './EmptyState'
import HabitCard from './HabitCard'
import { useHabits } from '../hooks/useHabits'
import { formatHeaderDate } from '../lib/dates'
import { bestStreak, currentStreak } from '../lib/streak'
import type { Habit, UserProfile } from '../lib/types'

interface TodayScreenProps {
  user: UserProfile
  onLogout: () => void
}

export default function TodayScreen({ user, onLogout }: TodayScreenProps) {
  const { state, today, corrupted, saveFailed, addHabit, removeHabit, toggleHabit, resetAll } =
    useHabits(user.id)

  const [isAdding, setIsAdding] = useState(false)
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null)

  const allDone =
    state.habits.length > 0 &&
    state.habits.every((habit) => (state.completions[habit.id] ?? []).includes(today))

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__topbar">
          <div className="app__account">
            <Text className="app__user" size="sm">
              {user.name}
            </Text>
            <Button
              variant="subtle"
              color="gray"
              size="sm"
              radius="xl"
              onClick={onLogout}
              aria-label="Выйти из профиля"
              styles={{ root: { paddingInline: 12 } }}
            >
              Выйти
            </Button>
          </div>
        </div>
        <Title order={1} className="app__title">
          Сегодня
        </Title>
        <Text className="app__date" size="sm">
          {formatHeaderDate(today)}
        </Text>
      </header>

      {corrupted && (
        <Alert className="app__alert" color="danger" variant="light" radius="md">
          <Group gap="sm" wrap="wrap">
            <Text size="sm">Не удалось прочитать сохранённые данные.</Text>
            <Button variant="default" size="md" radius="xl" onClick={resetAll}>
              Начать заново
            </Button>
          </Group>
        </Alert>
      )}

      {saveFailed && (
        <Alert className="app__alert" color="danger" variant="light" radius="md">
          <Text size="sm">
            Не удалось сохранить данные в браузере. После перезагрузки изменения пропадут.
          </Text>
        </Alert>
      )}

      <main className="app__main">
        {state.habits.length === 0 ? (
          <EmptyState onAdd={() => setIsAdding(true)} />
        ) : (
          <>
            <ul className="habit-list">
              {state.habits.map((habit) => {
                const dates = state.completions[habit.id] ?? []
                return (
                  <li key={habit.id}>
                    <HabitCard
                      habit={habit}
                      done={dates.includes(today)}
                      current={currentStreak(dates, today)}
                      best={bestStreak(dates)}
                      hasHistory={dates.length > 0}
                      onToggle={() => toggleHabit(habit.id)}
                      onDelete={() => setHabitToDelete(habit)}
                    />
                  </li>
                )
              })}
            </ul>

            {allDone && (
              <Text className="all-done" size="sm" ta="center">
                Всё готово на сегодня
              </Text>
            )}

            <Button
              className="app__add"
              color="brand"
              size="lg"
              radius="xl"
              fullWidth
              onClick={() => setIsAdding(true)}
            >
              + Привычка
            </Button>
          </>
        )}
      </main>

      <AddHabitDialog
        opened={isAdding}
        onSave={(name, color) => {
          addHabit(name, color)
          setIsAdding(false)
        }}
        onClose={() => setIsAdding(false)}
      />

      <ConfirmDialog
        opened={habitToDelete !== null}
        title="Удалить привычку?"
        description={
          habitToDelete
            ? `«${habitToDelete.name}» и вся её история будут удалены без возможности вернуть.`
            : ''
        }
        confirmLabel="Удалить"
        onConfirm={() => {
          if (!habitToDelete) return
          removeHabit(habitToDelete.id)
          setHabitToDelete(null)
        }}
        onCancel={() => setHabitToDelete(null)}
      />
    </div>
  )
}
