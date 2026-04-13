import "dotenv/config";
import { CanonicalTransactionValidator } from "../../domain/validation";
import { ConfiguredTransactionNormalizer } from "../../domain/normalization";
import { TransactionIngestionService } from "../../domain/ingestion";
import { PrismaCheckpointStore } from "../../persistence/prisma-checkpoint-store";
import { PrismaIdempotencyStore } from "../../persistence/prisma-idempotency-store";
import { PrismaTransactionRepository } from "../../persistence/prisma-transaction-repository";

import { readSquareConfig } from "./square.config";
import { SquareHttpClient } from "./square-http-client";
import { SquareOrdersConnector } from "./square-orders-connector";
import { createSquareOrderMapper } from "./square-order-mapper";

import { PrismaService } from "../../prisma/prisma.service";

// DB-backed Square ingestion demo simulation
async function run() {
    const config = readSquareConfig();
    const client = new SquareHttpClient(config);
    const connector = new SquareOrdersConnector(client, config);
    const normalizer = new ConfiguredTransactionNormalizer(createSquareOrderMapper(config));
    const validator = new CanonicalTransactionValidator();

    const prisma = new PrismaService();
    await prisma.onModuleInit();

    try {
        const ingestion = new TransactionIngestionService(
            new PrismaCheckpointStore(prisma),
            new PrismaIdempotencyStore(prisma),
            new PrismaTransactionRepository(prisma),
            normalizer,
            validator,
        );

        const result = await ingestion.ingest(connector);
        console.dir(result, { depth: null});
    } finally {
        await prisma.onModuleDestroy();
    }
}

void run();