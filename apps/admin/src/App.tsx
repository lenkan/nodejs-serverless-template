import {
  ActionIcon,
  Badge,
  Button,
  Container,
  Group,
  Paper,
  Table,
  Text,
  Title,
} from "@mantine/core";
import type { Todo } from "@repo/types";
import { useCallback, useEffect, useState } from "react";

const API_URL = "/api";

export function App() {
  const [todos, setTodos] = useState<Todo[]>([]);

  const loadTodos = useCallback(async () => {
    const res = await fetch(`${API_URL}/todos`);
    const data = (await res.json()) as Todo[];
    setTodos(data);
  }, []);

  useEffect(() => {
    loadTodos().catch(console.error);
  }, [loadTodos]);

  async function toggleTodo(id: string) {
    const todo = todos.find((t) => t.id === id);
    if (!todo) {
      return;
    }
    const res = await fetch(`${API_URL}/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    });
    const updated = (await res.json()) as Todo;
    setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }

  async function deleteTodo(id: string) {
    await fetch(`${API_URL}/todos/${id}`, { method: "DELETE" });
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  const rows = todos.map((todo) => (
    <Table.Tr key={todo.id}>
      <Table.Td>{todo.id}</Table.Td>
      <Table.Td>{todo.title}</Table.Td>
      <Table.Td>
        <Badge color={todo.completed ? "green" : "orange"}>
          {todo.completed ? "Done" : "Pending"}
        </Badge>
      </Table.Td>
      <Table.Td>{new Date(todo.createdAt).toLocaleString()}</Table.Td>
      <Table.Td>
        <Group gap="xs">
          <ActionIcon
            variant="subtle"
            color={todo.completed ? "orange" : "green"}
            onClick={() => toggleTodo(todo.id)}
            aria-label={todo.completed ? "Mark pending" : "Mark done"}
          >
            ✓
          </ActionIcon>
          <ActionIcon
            variant="subtle"
            color="red"
            onClick={() => deleteTodo(todo.id)}
            aria-label="Delete todo"
          >
            ×
          </ActionIcon>
        </Group>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <Container size="lg" py="xl">
      <Group justify="space-between" mb="lg">
        <Title>Admin Panel — Todos</Title>
        <Button variant="subtle" onClick={() => loadTodos().catch(console.error)}>
          Refresh
        </Button>
      </Group>
      <Paper withBorder>
        {todos.length === 0 ? (
          <Text c="dimmed" ta="center" p="xl">
            No todos found.
          </Text>
        ) : (
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>ID</Table.Th>
                <Table.Th>Title</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Created At</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>{rows}</Table.Tbody>
          </Table>
        )}
      </Paper>
    </Container>
  );
}
