import {
  PosConnector,
  PullTransactionsInput,
  PullTransactionsResult,
} from "../domain/connector-interface";
import {
  PosConnectorDefinition,
  SourceTransactionRecord,
} from "../domain/connectors";

export interface StubPayload {
  receiptNumber: string;
  transactionTime: string;
  outletCode?: string;
  sellerName: string;
  sellerTaxId?: string;
  buyerName?: string;
  currency: string;
  items: Array<{
    id: string;
    description: string;
    quantity: string;
    unitPrice: string;
    lineTotal: string;
  }>;
  totalAmount: string;
}

export class StubPosConnector implements PosConnector<StubPayload> {
  readonly definition: PosConnectorDefinition = {
    id: "stub-pos",
    type: "api",
    systemName: "Stub POS Sandbox",
    syncMode: "polling",
    description: "Stub Connector for end-to-end ingestion testing",
  };

  async pullTransactions(
    _input: PullTransactionsInput,
  ): Promise<PullTransactionsResult<StubPayload>> {
    const records: SourceTransactionRecord<StubPayload>[] = [
      {
        sourceTransactionId: "TXN-1001",
        updatedAt: "2026-04-01T12:00:00Z",
        occurredAt: "2026-04-10T10:00:00.000Z",
        locationId: "OUTLET-01",
        payload: {
          receiptNumber: "R-1001",
          transactionTime: "2026-04-10T10:00:00.000Z",
          outletCode: "OUTLET-01",
          sellerName: "Demo Retail Sdn Bhd",
          sellerTaxId: "TAX-123456",
          buyerName: "Walk-in Customer",
          currency: "MYR",
          items: [
            {
              id: "ITEM-1",
              description: "Coffee Beans",
              quantity: "1",
              unitPrice: "25.00",
              lineTotal: "25.00",
            },
          ],
          totalAmount: "25.00",
        },
      },
      {
        sourceTransactionId: "TXN-1002",
        updatedAt: "2026-04-10T11:00:00.000Z",
        occurredAt: "2026-04-10T11:00:00.000Z",
        locationId: "OUTLET-01",
        payload: {
          receiptNumber: "R-1002",
          transactionTime: "2026-04-10T11:00:00.000Z",
          outletCode: "OUTLET-01",
          sellerName: "Demo Retail Sdn Bhd",
          sellerTaxId: "",
          currency: "MYR",
          items: [
            {
              id: "ITEM-2",
              description: "Tea Box",
              quantity: "2",
              unitPrice: "10.00",
              lineTotal: "20.00",
            },
          ],
          totalAmount: "20.00",
        },
      },
    ];

    return {
      records,
      hasMore: false,
    };
  }
}
