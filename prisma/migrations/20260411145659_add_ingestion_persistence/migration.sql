-- CreateTable
CREATE TABLE "ConnectorCheckpointRecord" (
    "connectorId" TEXT NOT NULL,
    "cursor" TEXT NOT NULL,
    "capturedAt" TIMESTAMP(3) NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConnectorCheckpointRecord_pkey" PRIMARY KEY ("connectorId")
);

-- CreateTable
CREATE TABLE "ProcessedTransactionRecord" (
    "key" TEXT NOT NULL,
    "connectorId" TEXT NOT NULL,
    "sourceTransactionId" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "processedAt" TIMESTAMP(3) NOT NULL,
    "outcome" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProcessedTransactionRecord_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "IngestedTransactionRecord" (
    "id" TEXT NOT NULL,
    "connectorId" TEXT NOT NULL,
    "sourceTransactionId" TEXT NOT NULL,
    "sourceUpdatedAt" TIMESTAMP(3) NOT NULL,
    "locationId" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "canonicalPayload" JSONB NOT NULL,
    "validationPayload" JSONB NOT NULL,
    "isValid" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IngestedTransactionRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProcessedTransactionRecord_connectorId_sourceTransactionId_idx" ON "ProcessedTransactionRecord"("connectorId", "sourceTransactionId");

-- CreateIndex
CREATE UNIQUE INDEX "IngestedTransactionRecord_idempotencyKey_key" ON "IngestedTransactionRecord"("idempotencyKey");

-- CreateIndex
CREATE INDEX "IngestedTransactionRecord_connectorId_sourceTransactionId_idx" ON "IngestedTransactionRecord"("connectorId", "sourceTransactionId");

-- CreateIndex
CREATE INDEX "IngestedTransactionRecord_sourceUpdatedAt_idx" ON "IngestedTransactionRecord"("sourceUpdatedAt");
