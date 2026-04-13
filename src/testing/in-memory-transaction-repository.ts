import type { CanonicalTransaction } from "../domain/canonical-transaction";
import type { ValidationResult } from "../domain/validation";
import type { TransactionRepository } from "../persistence/prisma-transaction-repository";

interface StoredTransactionRecord {
  connectorId: string;
  sourceTransactionId: string;
  sourceUpdatedAt: string;
  locationId?: string;
  idempotencyKey: string;
  canonicalTransaction: CanonicalTransaction;
  validation: ValidationResult;
}

export class InMemoryTransactionRepository implements TransactionRepository {
  private readonly records = new Map<string, StoredTransactionRecord>();

  async save(input: {
    connectorId: string;
    sourceTransactionId: string;
    sourceUpdatedAt: string;
    locationId?: string;
    idempotencyKey: string;
    canonicalTransaction: CanonicalTransaction;
    validation: ValidationResult;
  }): Promise<void> {
    this.records.set(input.idempotencyKey, input);
  }

  getAll(): StoredTransactionRecord[] {
    return Array.from(this.records.values());
  }
}
