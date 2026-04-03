import { randomUUID } from "node:crypto";
import type { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import type { CreateTodoInput, Todo, UpdateTodoInput } from "@repo/types";
import { Hono } from "hono";

interface TodoRouterDeps {
  db: DynamoDBDocumentClient;
  tableName: string;
}

export function createTodoRouter({ db, tableName }: TodoRouterDeps): Hono {
  const router = new Hono();

  router.get("/", async (c) => {
    const result = await db.send(new ScanCommand({ TableName: tableName }));
    return c.json((result.Items ?? []) as Todo[]);
  });

  router.post("/", async (c) => {
    const body = await c.req.json<CreateTodoInput>();
    const todo: Todo = {
      id: randomUUID(),
      title: body.title,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    await db.send(new PutCommand({ TableName: tableName, Item: todo }));
    return c.json(todo, 201);
  });

  router.patch("/:id", async (c) => {
    const id = c.req.param("id");
    const existing = await db.send(new GetCommand({ TableName: tableName, Key: { id } }));
    if (!existing.Item) {
      return c.json({ error: "Not found" }, 404);
    }

    const body = await c.req.json<UpdateTodoInput>();
    const expressions: string[] = [];
    const names: Record<string, string> = {};
    const values: Record<string, unknown> = {};
    if (body.title !== undefined) {
      expressions.push("#title = :title");
      names["#title"] = "title";
      values[":title"] = body.title;
    }
    if (body.completed !== undefined) {
      expressions.push("#completed = :completed");
      names["#completed"] = "completed";
      values[":completed"] = body.completed;
    }

    const result = await db.send(
      new UpdateCommand({
        TableName: tableName,
        Key: { id },
        UpdateExpression: `SET ${expressions.join(", ")}`,
        ExpressionAttributeNames: names,
        ExpressionAttributeValues: values,
        ReturnValues: "ALL_NEW",
      }),
    );
    return c.json(result.Attributes as Todo);
  });

  router.delete("/:id", async (c) => {
    const id = c.req.param("id");
    const existing = await db.send(new GetCommand({ TableName: tableName, Key: { id } }));
    if (!existing.Item) {
      return c.json({ error: "Not found" }, 404);
    }
    await db.send(new DeleteCommand({ TableName: tableName, Key: { id } }));
    return c.body(null, 204);
  });

  return router;
}
