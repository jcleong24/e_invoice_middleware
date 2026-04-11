import { TransactionIngestionService } from "../domain/ingestion";
import { ConfiguredTransactionNormalizer } from "../domain/normalization";
import { CanonicalTransactionValidator } from "../domain/validation";
import { InMemoryCheckpointStore } from "./in-memory-checkpoint-store";
import { InMemoryIdempotencyStore } from "./in-memory-idempotency-store";
import { StubPosConnector } from "./stub-pos-connector";
import { stubTransactionMapper } from "./stub-transaction-mapper";

async function runDemo() {
    const checkpointStore = new InMemoryCheckpointStore();
    const idempotencyStore = new InMemoryIdempotencyStore();
    const normalizer = new ConfiguredTransactionNormalizer(stubTransactionMapper);
    const validator = new CanonicalTransactionValidator();
    const connector = new StubPosConnector();

    const ingestionService = new TransactionIngestionService(
        checkpointStore,
        idempotencyStore,
        normalizer,
        validator,
    );

    const firstRun = await ingestionService.ingest(connector);
    console.log("FIRST RUN");
    console.dir(firstRun, { depth: null });

    const secondRun = await ingestionService.ingest(connector);
    console.log("SECOND RUN");
    console.dir(secondRun, { depth: null });
}

void runDemo();