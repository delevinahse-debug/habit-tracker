import { Button, Group, Modal, Text } from '@mantine/core'

interface ConfirmDialogProps {
  opened: boolean
  title: string
  description: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  opened,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      opened={opened}
      onClose={onCancel}
      title={title}
      size={420}
      overlayProps={{ backgroundOpacity: 0.45 }}
      styles={{ title: { fontSize: '22px', fontWeight: 600 } }}
    >
      <Text c="dimmed" mb="lg" style={{ lineHeight: 1.5 }}>
        {description}
      </Text>
      <Group justify="flex-end" gap="xs">
        <Button variant="default" size="lg" radius="xl" onClick={onCancel}>
          Отмена
        </Button>
        <Button color="danger" size="lg" radius="xl" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </Group>
    </Modal>
  )
}
