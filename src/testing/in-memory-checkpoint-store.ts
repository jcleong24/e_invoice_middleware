import { CheckpointStore } from "../domain/checkpoint-store";
import { ConnectorCheckpoint } from "../domain/checkpoints";

export class InMemoryCheckpointStore implements CheckpointStore {
    private readonly store = new Map<string, ConnectorCheckpoint>();

    async load(connectorId: string): Promise<ConnectorCheckpoint | null> {
        return this.store.get(connectorId) ?? null;
    }

    async save(checkpoint: ConnectorCheckpoint): Promise<void> {
        this.store.set(checkpoint.connectorId, checkpoint);
    }
}