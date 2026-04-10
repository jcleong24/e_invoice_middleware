import type { ProcessedTransactionRecord } from "./idempotency";

export interface IdempotencyStore {
  has(key: string): Promise<boolean>;
  record(entry: ProcessedTransactionRecord): Promise<void>;
}
