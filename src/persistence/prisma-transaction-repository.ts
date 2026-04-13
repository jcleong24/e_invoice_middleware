import type { CanonicalTransaction } from "../domain/canonical-transaction";
import type { ValidationResult } from "../domain/validation";
import { Prisma } from "../generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";

export interface TransactionRepository {
  save(input: {
    connectorId: string;
    sourceTransactionId: string;
    sourceUpdatedAt: string;
    locationId?: string;
    idempotencyKey: string;
    canonicalTransaction: CanonicalTransaction;
    validation: ValidationResult;
  }): Promise<void>;
}

// This stores the actual canonical transaction payload and the validation result
// the validation result is stored as a JSON object
export class PrismaTransactionRepository implements TransactionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(input: {
    connectorId: string;
    sourceTransactionId: string;
    sourceUpdatedAt: string;
    locationId?: string;
    idempotencyKey: string;
    canonicalTransaction: CanonicalTransaction;
    validation: ValidationResult;
  }): Promise<void> {
    await this.prisma.ingestedTransactionRecord.upsert({
      where: { idempotencyKey: input.idempotencyKey },
      update: {
        canonicalPayload: input.canonicalTransaction as unknown as Prisma.InputJsonValue,
        validationPayload: input.validation as unknown as Prisma.InputJsonValue,
        isValid: input.validation.isValid,
        sourceUpdatedAt: new Date(input.sourceUpdatedAt),
        locationId: input.locationId ?? null,
      },
      create: {
        connectorId: input.connectorId,
        sourceTransactionId: input.sourceTransactionId,
        sourceUpdatedAt: new Date(input.sourceUpdatedAt),
        locationId: input.locationId ?? null,
        idempotencyKey: input.idempotencyKey,
        canonicalPayload: input.canonicalTransaction as unknown as Prisma.InputJsonValue,
        validationPayload: input.validation as unknown as Prisma.InputJsonValue,
        isValid: input.validation.isValid,
      },
    });
  }
}
