export interface ConnectorCheckpoint {
    connectorId: string;
    cursor: string;
    capturedAt: string;
    metadata?: Record<string, unknown>;
}

// created a generic checkpoint model
// kept cursor flexible enough for timestamps, IDs, page tokens, or file offsets
export function createCheckpoint(
    connectorId: string,
    cursor: string,
    metadata?: Record<string, unknown>,
): ConnectorCheckpoint {
    return {
        connectorId,
        cursor,
        capturedAt: new Date().toISOString(),
        metadata,
    };
}