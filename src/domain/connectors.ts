/* 
Connectors
Why it matters
Every future connector must fit the same mental model 
- REST API
- legacy DB
- CSV export
- webhook
- local bridge agent
*/
export type ConnectorType = "api" | "database" | "file";

export type SyncMode = "polling" | "webhook" | "local-agent";

// defined the connector categories

export interface PosConnectorDefinition {
  id: string;
  type: ConnectorType;
  systemName: string;
  syncMode: SyncMode;
  description?: string;
}

// defined the sync strategy vocabulary
// defined the raw record shape that future connectors must return
export interface SourceTransactionRecord<TPayload = unknown> {
  sourceTransactionId: string;
  updatedAt: string;
  occurredAt?: string;
  locationId?: string;
  payload: TPayload;
  metadata?: Record<string, unknown>;
}
