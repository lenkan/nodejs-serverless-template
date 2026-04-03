import { ActionIcon, Checkbox, Group, Text } from "@mantine/core";
import type { Todo } from "@repo/types";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <Group justify="space-between">
      <Checkbox
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        label={
          <Text td={todo.completed ? "line-through" : undefined} c="dimmed">
            {todo.title}
          </Text>
        }
      />
      <ActionIcon
        color="red"
        variant="subtle"
        onClick={() => onDelete(todo.id)}
        aria-label="Delete todo"
      >
        ×
      </ActionIcon>
    </Group>
  );
}
