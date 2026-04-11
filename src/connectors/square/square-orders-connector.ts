import {
  PosConnector,
  PullTransactionsInput,
  PullTransactionsResult,
} from "../../domain/connector-interface";
import {
  PosConnectorDefinition,
  SourceTransactionRecord,
} from "../../domain/connectors";
import { SquareHttpClient } from "./square-http-client";
import { SquareConfig } from "./square.config";
import { SquareOrder } from "./square.types";

function subtractMinutes(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() - minutes * 60_000).toISOString();
}

export class SquareOrdersConnector implements PosConnector<SquareOrder> {
  readonly definition: PosConnectorDefinition = {
    id: "square-orders",
    type: "api",
    systemName: "Square",
    syncMode: "polling",
    description: "Square Orders API connector",
  };

  constructor(
    private readonly client: SquareHttpClient,
    private readonly config: SquareConfig,
  ) {}

  async pullTransactions(
    input: PullTransactionsInput,
  ): Promise<PullTransactionsResult<SquareOrder>> {
    const startAt = input.checkpoint?.cursor
      ? subtractMinutes(input.checkpoint.cursor, this.config.lookbackMinutes)
      : undefined;

    const body: Record<string, unknown> = {
      location_ids: this.config.locationIds,
      limit: input.batchSize ?? 100,
      cursor: input.pageCursor,
      query: {
        sort: {
          sort_field: "UPDATED_AT",
          sort_order: "ASC",
        },
        filter: {
          state_filter: {
            states: ["OPEN", "COMPLETED", "CANCELED"],
          },
          ...(startAt
            ? {
                date_time_filter: {
                  updated_at: {
                    start_at: startAt,
                  },
                },
              }
            : {}),
        },
      },
    };

    const response = await this.client.searchOrders(body, input.signal);

    if (response.errors?.length) {
      throw new Error(`Square returned ${response.errors.length} API error(s)`);
    }

    const records: SourceTransactionRecord<SquareOrder>[] = (
      response.orders ?? []
    ).map((order) => ({
      sourceTransactionId: order.id,
      updatedAt: order.updated_at,
      occurredAt: order.closed_at ?? order.created_at,
      locationId: order.location_id,
      payload: order,
    }));

    return {
      records,
      hasMore: Boolean(response.cursor),
      nextPageCursor: response.cursor,
    };
  }
}
