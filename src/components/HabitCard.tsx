import type { CSSProperties } from 'react'
import { ActionIcon, Checkbox, Menu, Paper, Text } from '@mantine/core'
import { pluralDays } from '../lib/text'
import type { Habit } from '../lib/types'

interface HabitCardProps {
  habit: Habit
  done: boolean
  current: number
  best: number
  hasHistory: boolean
  onToggle: () => void
  onDelete: () => void
}

export default function HabitCard({
  habit,
  done,
  current,
  best,
  hasHistory,
  onToggle,
  onDelete,
}: HabitCardProps) {
  // Три разных состояния серии: не начата, прервана, идёт.
  const streakText =
    current > 0
      ? `${pluralDays(current)} подряд${done ? '' : ' · отметьте сегодня'}`
      : hasHistory
        ? 'серия прервана'
        : 'серия не начата'

  return (
    <Paper className={`habit habit--${habit.color}`} radius="md">
      <Checkbox
        className="habit__check"
        checked={done}
        onChange={onToggle}
        color="var(--habit-soft)"
        iconColor="var(--habit-ink)"
        aria-label={done ? `Снять отметку «${habit.name}»` : `Отметить «${habit.name}»`}
        style={
          {
            '--checkbox-size': '40px',
          } as CSSProperties
        }
        styles={{ input: { borderColor: 'var(--habit-ink)' } }}
      />

      <div className="habit__body">
        <Text className="habit__name" fw={600}>
          {habit.name}
        </Text>
        <Text className="habit__streak" size="sm" c="dimmed">
          {streakText}
        </Text>
        {best > current && (
          <Text className="habit__best" size="xs" c="dimmed">
            Лучший результат: {pluralDays(best)}
          </Text>
        )}
      </div>

      <div className="habit__menu">
        <Menu position="bottom-end" withinPortal>
          <Menu.Target>
            <ActionIcon
              variant="subtle"
              color="gray"
              size={36}
              radius="xl"
              aria-label={`Действия с привычкой «${habit.name}»`}
            >
              ⋯
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item color="danger" onClick={onDelete}>
              Удалить
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </div>
    </Paper>
  )
}
