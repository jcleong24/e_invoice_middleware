import "dotenv/config";
import { CanonicalTransactionValidator } from "../../domain/validation";
import { ConfiguredTransactionNormalizer } from "../../domain/normalization";
import { TransactionIngestionService } from "../../domain/ingestion";

import { readSquareConfig } from "./square.config";
import { SquareHttpClient } from "./square-http-client";
import { SquareOrdersConnector } from "./square-orders-connector";
import { createSquareOrderMapper } from "./square-order-mapper";
import { InMemoryCheckpointStore } from "../../testing/in-memory-checkpoint-store";
import { InMemoryIdempotencyStore } from "../../testing/in-memory-idempotency-store";
import { InMemoryTransactionRepository } from "../../testing/in-memory-transaction-repository";

async function run() {
  const config = readSquareConfig();

  console.log("Square config at runtime:", {
    environment: config.environment,
    apiVersion: config.apiVersion,
    locationIds: config.locationIds,
    accessTokenPrefix: config.accessToken.slice(0, 12),
  });

  const client = new SquareHttpClient(config);
  const connector = new SquareOrdersConnector(client, config);
  const normalizer = new ConfiguredTransactionNormalizer(
    createSquareOrderMapper(config),
  );
  const validator = new CanonicalTransactionValidator();

  const ingestion = new TransactionIngestionService(
    new InMemoryCheckpointStore(),
    new InMemoryIdempotencyStore(),

    // receive normalized transactions and validation results here, for testing purposes
    new InMemoryTransactionRepository(),
    normalizer,
    validator,
  );

  const result = await ingestion.ingest(connector);
  console.dir(result, { depth: null });
}

void run();
