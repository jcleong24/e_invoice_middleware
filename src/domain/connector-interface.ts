import type { ConnectorCheckpoint } from "./checkpoints";
import type { PosConnectorDefinition, SourceTransactionRecord } from "./connectors";

// This is where we defined the contract for all connectors to pull transactions
// - what a connector must expose
// - how a connector receives sync input
// - how a connector returns source records
// - how checkpoints participate in connector pulls

// common adapter interface for
// - API connectors
// - DB connectors
// - file/CSV connectors
export interface PullTransactionsInput {
  checkpoint: ConnectorCheckpoint | null;
  batchSize?: number;
  pageCursor?: string;
  signal?: AbortSignal;
}

// pull transactions result shape
export interface PullTransactionsResult<TPayload = unknown> {
  records: SourceTransactionRecord<TPayload>[];
  hasMore: boolean;
  nextPageCursor?: string;
}

// every future connector must implement this interface
export interface PosConnector<TPayload = unknown> {
  readonly definition: PosConnectorDefinition;

  pullTransactions(
    input: PullTransactionsInput,
  ): Promise<PullTransactionsResult<TPayload>>;
}



