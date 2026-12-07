import { Button, Paper, Stack, Text, Title } from '@mantine/core'

interface EmptyStateProps {
  onAdd: () => void
}

export default function EmptyState({ onAdd }: EmptyStateProps) {
  return (
    <Paper className="empty" radius={24}>
      <Stack align="center" gap="md">
        <Title order={2} className="empty__title">
          Пока нет привычек
        </Title>
        <Text className="empty__text">Добавьте первую — например, «Зарядка» или «Чтение».</Text>
        <Button color="brand" size="lg" radius="xl" onClick={onAdd}>
          Добавить первую
        </Button>
      </Stack>
    </Paper>
  )
}
