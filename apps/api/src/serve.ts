import process from "node:process";
import { serve } from "@hono/node-server";
import { pinoLogger } from "hono-pino";
import pino from "pino";
import { createApp } from "./app.ts";
import { connect } from "./connect.ts";

const logger = pino();
const { db, tableName } = await connect(process.env);

const app = createApp({ db, tableName });
app.use("*", pinoLogger({ pino: logger }));

const port = Number(process.env.PORT ?? 3001);

const server = serve({ fetch: app.fetch, port });

logger.info(`API server running at http://localhost:${port}`);

process.on("SIGINT", () => server.close(() => process.exit(0)));
process.on("SIGTERM", () => server.close(() => process.exit(0)));
