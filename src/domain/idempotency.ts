// define how to recognize duplicate processing attempts

export type ProcessingOutcome = "processed" | "skipped" | "failed";

export interface IdempotencyKeyInput {
  connectorId: string;
  sourceTransactionId: string;
  updatedAt: string;
}

export interface ProcessedTransactionRecord {
  key: string;
  connectorId: string;
  sourceTransactionId: string;
  updatedAt: string;
  processedAt: string;
  outcome: ProcessingOutcome;
}

// created a stable way to identify the same source record version
// made later retries safe to reason about
export function buildIdempotencyKey(input: IdempotencyKeyInput): string {
  return `${input.connectorId}:${input.sourceTransactionId}:${input.updatedAt}`;
}
