import type { CSSProperties } from 'react'
import { useState } from 'react'
import { Button, Group, Modal, Radio, TextInput } from '@mantine/core'
import { HABIT_COLORS, HABIT_COLOR_LABELS } from '../lib/types'
import type { HabitColor } from '../lib/types'

interface AddHabitDialogProps {
  opened: boolean
  onSave: (name: string, color: HabitColor) => void
  onClose: () => void
}

export default function AddHabitDialog({ opened, onSave, onClose }: AddHabitDialogProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Новая привычка"
      size={420}
      overlayProps={{ backgroundOpacity: 0.45 }}
      styles={{ title: { fontSize: '22px', fontWeight: 600 } }}
    >
      <AddHabitForm onSave={onSave} onClose={onClose} />
    </Modal>
  )
}

interface AddHabitFormProps {
  onSave: (name: string, color: HabitColor) => void
  onClose: () => void
}

// Форма живёт внутри модального окна: при закрытии она размонтируется,
// поэтому каждое открытие начинается с чистого названия и первого цвета.
function AddHabitForm({ onSave, onClose }: AddHabitFormProps) {
  const [name, setName] = useState('')
  const [color, setColor] = useState<HabitColor>('coral')

  const trimmedName = name.trim()
  const canSave = trimmedName.length > 0 && trimmedName.length <= 60

  return (
    <form
      className="form"
      onSubmit={(event) => {
        event.preventDefault()
        if (canSave) onSave(trimmedName, color)
      }}
    >
      <TextInput
        label="Название"
        placeholder="Например, «Зарядка»"
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
        maxLength={60}
        data-autofocus
      />

      <Radio.Group label="Цвет" value={color} onChange={(value) => setColor(value as HabitColor)}>
        <Group gap="sm" mt="xs">
          {HABIT_COLORS.map((option) => (
            <Radio
              key={option}
              value={option}
              color={`var(--color-${option}-soft)`}
              iconColor={`var(--color-${option}-ink)`}
              aria-label={HABIT_COLOR_LABELS[option]}
              style={
                {
                  '--radio-size': '32px',
                  '--radio-icon-size': '12px',
                } as CSSProperties
              }
              styles={{
                radio: {
                  borderWidth: '2px',
                  borderColor: `var(--color-${option}-ink)`,
                },
              }}
            />
          ))}
        </Group>
      </Radio.Group>

      <Group justify="flex-end" gap="xs">
        <Button variant="default" size="lg" radius="xl" onClick={onClose}>
          Отмена
        </Button>
        <Button type="submit" color="brand" size="lg" radius="xl" disabled={!canSave}>
          Сохранить
        </Button>
      </Group>
    </form>
  )
}
