import type { ConnectorCheckpoint } from "./checkpoints";

export interface CheckpointStore {
  load(connectorId: string): Promise<ConnectorCheckpoint | null>;
  save(checkpoint: ConnectorCheckpoint): Promise<void>;
}
