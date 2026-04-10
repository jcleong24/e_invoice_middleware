import type { CanonicalTransaction } from "./canonical-transaction";
import type { PosConnectorDefinition, SourceTransactionRecord } from "./connectors";

// define configurable mapping function
export interface TransactionMappingContext<TPayload = unknown> {
  connector: PosConnectorDefinition;
  record: SourceTransactionRecord<TPayload>;
}

export type TransactionMappingFunction<TPayload = unknown> = (
  context: TransactionMappingContext<TPayload>,
) => CanonicalTransaction;

// defined the normalization contract
export interface TransactionNormalizer<TPayload = unknown> {
  normalize(
    connector: PosConnectorDefinition,
    record: SourceTransactionRecord<TPayload>,
  ): CanonicalTransaction;
}

// normalization result contract
export interface NormalizationResult {
  transaction: CanonicalTransaction;
  warnings?: string[];
}

// This creates a transaction normalizer with a specific mapping function
export class ConfiguredTransactionNormalizer<
  TPayload = unknown,
> implements TransactionNormalizer<TPayload> {
  constructor(
    private readonly mappingFunction: TransactionMappingFunction<TPayload>,
  ) {}
  normalize(
    connector: PosConnectorDefinition,
    record: SourceTransactionRecord<TPayload>,
  ): CanonicalTransaction {
    return this.mappingFunction({ connector, record });
  }
}
