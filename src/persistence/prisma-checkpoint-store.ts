import type { CheckpointStore } from "../domain/checkpoint-store";
import type { ConnectorCheckpoint } from "../domain/checkpoints";
import { PrismaService } from "../prisma/prisma.service";
import { Prisma } from "../generated/prisma/client";

function toPrismaJson(
  value?: Record<string, unknown>,
): Prisma.InputJsonValue | typeof Prisma.DbNull {
  return value === undefined ? Prisma.DbNull : (value as Prisma.InputJsonValue);
}

export class PrismaCheckpointStore implements CheckpointStore {
  constructor(private readonly prisma: PrismaService) {}

  async load(connectorId: string): Promise<ConnectorCheckpoint | null> {
    const record = await this.prisma.connectorCheckpointRecord.findUnique({
      where: { connectorId },
    });

    if (!record) {
      return null;
    }

    return {
      connectorId: record.connectorId,
      cursor: record.cursor,
      capturedAt: record.capturedAt.toISOString(),
      metadata:
        (record.metadata as Record<string, unknown> | null) ?? undefined,
    };
  }

  async save(checkpoint: ConnectorCheckpoint): Promise<void> {
    await this.prisma.connectorCheckpointRecord.upsert({
      where: { connectorId: checkpoint.connectorId },
      update: {
        cursor: checkpoint.cursor,
        capturedAt: new Date(checkpoint.capturedAt),
        metadata: toPrismaJson(checkpoint.metadata),
      },
      create: {
        connectorId: checkpoint.connectorId,
        cursor: checkpoint.cursor,
        capturedAt: new Date(checkpoint.capturedAt),
        metadata: toPrismaJson(checkpoint.metadata),
      },
    });
  }
}
