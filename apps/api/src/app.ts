import type { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { createTodoRouter } from "./todo-router.ts";

export interface AppDeps {
  db: DynamoDBDocumentClient;
  tableName: string;
}

export function createApp({ db, tableName }: AppDeps): Hono {
  const app = new Hono();

  app.use("*", cors());
  app.route("/todos", createTodoRouter({ db, tableName }));

  return app;
}
