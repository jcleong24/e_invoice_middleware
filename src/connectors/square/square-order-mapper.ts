import { CanonicalTransaction } from "../../domain/canonical-transaction";
import { TransactionMappingFunction } from "../../domain/normalization";
import { CanonicalTransactionValidator } from "../../domain/validation";
import { SquareConfig } from "./square.config";
import { SquareOrder } from "./square.types";

function moneyToDecimal(amount?: number): string {
  return ((amount ?? 0) / 100).toFixed(2);
}

export function createSquareOrderMapper(
  config: SquareConfig,
): TransactionMappingFunction<SquareOrder> {
  return ({ connector, record }): CanonicalTransaction => {
    const order = record.payload;
    const lineItems = (order.line_items ?? []).map((item, index) => ({
      lineId: item.uid ?? `line-${index + 1}`,
      description: item.name ?? `Square line ${index + 1}`,
      quantity: String(item.quantity ?? "1"),
      unitPrice: moneyToDecimal(item.base_price_money?.amount),
      lineSubtotal: moneyToDecimal(item.total_money?.amount),
      lineTotal: moneyToDecimal(item.total_money?.amount),
    }));

    const totalAmount = moneyToDecimal(order.total_money?.amount);
    const currency = order.total_money?.currency ?? "MYR";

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
        invoiceNumber: record.sourceTransactionId,
        status: order.state === "CANCELED" ? "canceled" : "posted",
        issuedAt: record.occurredAt ?? record.updatedAt,
        updatedAt: record.updatedAt,
        currency,
      },
      seller: {
        name: config.sellerName,
        taxId: config.sellerTaxId,
      },
      lineItems,
      taxes: [],
      totals: {
        subtotal: totalAmount,
        taxExclusiveTotal: totalAmount,
        taxTotal: "0.00",
        taxInclusiveTotal: totalAmount,
        payableTotal: totalAmount,
      },
      payments: [],
      raw: {
        payload: order,
        metadata: record.metadata,
      },
    };
  };
}
