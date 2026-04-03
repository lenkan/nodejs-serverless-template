import { Button, Container, Group, Paper, Stack, Text, TextInput, Title } from "@mantine/core";
import type { Todo } from "@repo/types";
import { TodoItem } from "@repo/ui";
import { useEffect, useState } from "react";

const API_URL = "/api";

export function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/todos`)
      .then((r) => r.json() as Promise<Todo[]>)
      .then(setTodos)
      .catch(console.error);
  }, []);

  async function addTodo() {
    if (!title.trim()) {
      return;
    }
    const res = await fetch(`${API_URL}/todos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const todo = (await res.json()) as Todo;
    setTodos((prev) => [...prev, todo]);
    setTitle("");
  }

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

  return (
    <Container size="sm" py="xl">
      <Title mb="lg">My Todos</Title>
      <Paper p="md" withBorder mb="lg">
        <Group>
          <TextInput
            flex={1}
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
          />
          <Button onClick={addTodo}>Add</Button>
        </Group>
      </Paper>
      <Stack>
        {todos.length === 0 && (
          <Text c="dimmed" ta="center">
            No todos yet. Add one above!
          </Text>
        )}
        {todos.map((todo) => (
          <Paper key={todo.id} p="sm" withBorder>
            <TodoItem todo={todo} onToggle={toggleTodo} onDelete={deleteTodo} />
          </Paper>
        ))}
      </Stack>
    </Container>
  );
}
