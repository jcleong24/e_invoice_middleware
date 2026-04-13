import { CanonicalTransaction } from "./canonical-transaction";
import { CheckpointStore } from "./checkpoint-store";
import { ConnectorCheckpoint } from "./checkpoints";
import { PosConnector } from "./connector-interface";
import { SourceTransactionRecord } from "./connectors";
import { buildIdempotencyKey, ProcessedTransactionRecord } from "./idempotency";
import { IdempotencyStore } from "./idempotency-store";
import { TransactionNormalizer } from "./normalization";
import { TransactionValidator, ValidationResult } from "./validation";

import type { TransactionRepository } from "../persistence/prisma-transaction-repository";

export interface ProcessedTransactionResult<TPayload = unknown> {
  sourceRecord: SourceTransactionRecord<TPayload>;
  canonicalTransaction: CanonicalTransaction;
  validation: ValidationResult;
  idempotencyKey: string;
  skippedAsDuplicate: boolean;
}

export interface IngestionRunResult<TPayload = unknown> {
  connectorId: string;
  checkpointBefore: ConnectorCheckpoint | null;
  checkpointAfter: ConnectorCheckpoint | null;
  processed: ProcessedTransactionResult<TPayload>[];
  totalFetched: number;
  totalProcessed: number;
  totalSkipped: number;
}

// a function that contains all the ingestion logic
export class TransactionIngestionService<TPayload = unknown> {
  constructor(
    private readonly checkpointStore: CheckpointStore,
    private readonly idempotencyStore: IdempotencyStore,
    private readonly transactionRepository: TransactionRepository,
    private readonly normalizer: TransactionNormalizer<TPayload>,
    private readonly validator: TransactionValidator,
  ) {}

  // the main ingestion function
  async ingest(
    connector: PosConnector<TPayload>,
  ): Promise<IngestionRunResult<TPayload>> {
    // loading the checkpoint from the connector checkpoint store
    const checkpointBefore = await this.checkpointStore.load(
      connector.definition.id,
    );

    const processed: ProcessedTransactionResult<TPayload>[] = [];
    let checkpointAfter = checkpointBefore;
    let totalSkipped = 0;
    let totalFetched = 0;
    let nextPageCursor: string | undefined;
    let hasMore = true;

    // pulling transactions from the connector
    do {
      const pullResult = await connector.pullTransactions({
        checkpoint: checkpointBefore,
        pageCursor: nextPageCursor,
      });

      totalFetched += pullResult.records.length;

      // normalizing the transactions
      for (const record of pullResult.records) {
        // updating the checkpoint after processing the transaction
        checkpointAfter = {
          connectorId: connector.definition.id,
          cursor: record.updatedAt,
          capturedAt: new Date().toISOString(),
        };

        const canonicalTransaction = this.normalizer.normalize(
          connector.definition,
          record,
        );

        // validating the transaction
        const validation = this.validator.validate(canonicalTransaction);

        // checking duplicates with idempotency
        const idempotencyKey = buildIdempotencyKey({
          connectorId: connector.definition.id,
          sourceTransactionId: record.sourceTransactionId,
          updatedAt: record.updatedAt,
        });

        const alreadyProcessed =
          await this.idempotencyStore.has(idempotencyKey);

        if (alreadyProcessed) {
          totalSkipped += 1;

          processed.push({
            sourceRecord: record,
            canonicalTransaction,
            validation,
            idempotencyKey,
            skippedAsDuplicate: true,
          });

          continue;
        }

        // recording the processed transaction in the idempotency store
        const processedRecord: ProcessedTransactionRecord = {
          key: idempotencyKey,
          connectorId: connector.definition.id,
          sourceTransactionId: record.sourceTransactionId,
          updatedAt: record.updatedAt,
          processedAt: new Date().toISOString(),
          outcome: validation.isValid ? "processed" : "failed",
        };

        await this.idempotencyStore.record(processedRecord);

        // Stores the normalized and validated transaction snapshot in PostgreSQL.
        await this.transactionRepository.save({
          connectorId: connector.definition.id,
          sourceTransactionId: record.sourceTransactionId,
          sourceUpdatedAt: record.updatedAt,
          locationId: record.locationId,
          idempotencyKey,
          canonicalTransaction,
          validation,
        });

        processed.push({
          sourceRecord: record,
          canonicalTransaction,
          validation,
          idempotencyKey,
          skippedAsDuplicate: false,
        });
      }

      hasMore = pullResult.hasMore;
      nextPageCursor = pullResult.nextPageCursor;
    } while (hasMore);

    if (checkpointAfter && checkpointAfter !== checkpointBefore) {
      await this.checkpointStore.save(checkpointAfter);
    }

    return {
      connectorId: connector.definition.id,
      checkpointBefore,
      checkpointAfter,
      processed,
      totalFetched,
      totalProcessed: processed.filter((item) => !item.skippedAsDuplicate)
        .length,
      totalSkipped,
    };
  }
}
