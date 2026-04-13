import type { IdempotencyStore } from "../domain/idempotency-store";
import type { ProcessedTransactionRecord as DomainProcessedTransactionRecord } from "../domain/idempotency";
import { PrismaService } from "../prisma/prisma.service";

export class PrismaIdempotencyStore implements IdempotencyStore {
  constructor(private readonly prisma: PrismaService) {}

  async has(key: string): Promise<boolean> {
    const record = await this.prisma.processedTransactionRecord.findUnique({
      where: { key },
      select: { key: true },
    });

    return Boolean(record);
  }

  async record(entry: DomainProcessedTransactionRecord): Promise<void> {
    await this.prisma.processedTransactionRecord.upsert({
      where: { key: entry.key },
      update: {
        connectorId: entry.connectorId,
        sourceTransactionId: entry.sourceTransactionId,
        updatedAt: new Date(entry.updatedAt),
        processedAt: new Date(entry.processedAt),
        outcome: entry.outcome,
      },
      create: {
        key: entry.key,
        connectorId: entry.connectorId,
        sourceTransactionId: entry.sourceTransactionId,
        updatedAt: new Date(entry.updatedAt),
        processedAt: new Date(entry.processedAt),
        outcome: entry.outcome,
      },
    });
  }
}
