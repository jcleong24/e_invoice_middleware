import { ProcessedTransactionRecord } from "../domain/idempotency";
import { IdempotencyStore } from "../domain/idempotency-store";

export class InMemoryIdempotencyStore implements IdempotencyStore {
  private readonly store = new Map<string, ProcessedTransactionRecord>();

  async has(key: string): Promise<boolean> {
    return this.store.has(key);
  }

  async record(entry: ProcessedTransactionRecord): Promise<void> {
    this.store.set(entry.key, entry);
  }
}
