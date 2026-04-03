import {
  CreateTableCommand,
  DynamoDBClient,
  ResourceInUseException,
} from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

interface Connection {
  db: DynamoDBDocumentClient;
  tableName: string;
}

export async function connect(env: Record<string, string | undefined>): Promise<Connection> {
  const { DYNAMODB_ENDPOINT: endpoint, TABLE_NAME: tableName = "todos" } = env;
  const client = new DynamoDBClient(
    endpoint !== undefined
      ? {
          endpoint,
          region: "local",
          credentials: { accessKeyId: "local", secretAccessKey: "local" },
        }
      : {},
  );

  try {
    await client.send(
      new CreateTableCommand({
        TableName: tableName,
        KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
        AttributeDefinitions: [{ AttributeName: "id", AttributeType: "S" }],
        BillingMode: "PAY_PER_REQUEST",
      }),
    );
  } catch (err) {
    if (!(err instanceof ResourceInUseException)) {
      throw err;
    }
  }

  return { db: DynamoDBDocumentClient.from(client), tableName };
}
