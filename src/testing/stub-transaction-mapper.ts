import { CanonicalTransaction } from "../domain/canonical-transaction";
import { TransactionMappingFunction } from "../domain/normalization";
import { StubPayload } from "./stub-pos-connector";

export const stubTransactionMapper: TransactionMappingFunction<StubPayload> = ({
  connector,
  record,
}): CanonicalTransaction => {
  const { payload } = record;

  return {
    source: {
      connectorId: connector.id,
      connectorType: connector.type,
      systemName: connector.systemName,
      sourceTransactionId: record.sourceTransactionId,
      locationId: record.locationId,
    },
    invoice: {
      internalId: `${connector.id}-${record.sourceTransactionId}`,
      invoiceNumber: payload.receiptNumber,
      status: "posted",
      issuedAt: record.occurredAt ?? record.updatedAt,
      updatedAt: record.updatedAt,
      currency: payload.currency,
    },
    seller: {
      name: payload.sellerName,
      taxId: payload.sellerTaxId || undefined,
    },
    buyer: payload.buyerName
      ? {
          name: payload.buyerName,
        }
      : undefined,
    lineItems: payload.items.map((item) => ({
      lineId: item.id,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineSubtotal: item.lineTotal,
      lineTotal: item.lineTotal,
    })),
    taxes: [],
    totals: {
      subtotal: payload.totalAmount,
      taxExclusiveTotal: payload.totalAmount,
      taxTotal: "0.00",
      taxInclusiveTotal: payload.totalAmount,
      payableTotal: payload.totalAmount,
    },
    payments: [],
    raw: {
      payload,
      metadata: record.metadata,
    },
  };
};
