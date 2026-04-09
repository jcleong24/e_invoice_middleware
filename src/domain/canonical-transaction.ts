import type { ConnectorType } from "./connectors";

// created the middleware’s internal transaction language
// separated raw source shape from normalized business shape
// made it usable later by validation, invoicing, and AI review
export type DecimalString = string;

export type InvoiceStatus = "draft" | "posted" | "cancelled" | "refunded";

export interface PartyAddress {
  line1: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  countryCode: string;
}

export interface PartyIdentity {
  name: string;
  taxId?: string;
  registrationNumber?: string;
  email?: string;
  phone?: string;
  address?: PartyAddress;
}

export interface CanonicalLineItem {
  lineId: string;
  description: string;
  sku?: string;
  quantity: DecimalString;
  unitPrice: DecimalString;
  taxCode?: string;
  taxRate?: DecimalString;
  taxAmount?: DecimalString;
  discountAmount?: DecimalString;
  lineSubtotal: DecimalString;
  lineTotal: DecimalString;
  metadata?: Record<string, unknown>;
}

export interface CanonicalTaxBreakdown {
  taxCode: string;
  taxRate?: DecimalString;
  taxableAmount: DecimalString;
  taxAmount: DecimalString;
}

export interface PaymentRecord {
  method: string;
  amount: DecimalString;
  reference?: string;
  paidAt?: string;
}

export interface CanonicalTotals {
  subtotal: DecimalString;
  discountTotal?: DecimalString;
  taxExclusiveTotal: DecimalString;
  taxTotal: DecimalString;
  roundingAdjustment?: DecimalString;
  taxInclusiveTotal: DecimalString;
  payableTotal: DecimalString;
}

export interface CanonicalTransaction {
  source: {
    connectorId: string;
    connectorType: ConnectorType;
    systemName: string;
    sourceTransactionId: string;
    locationId?: string;
  };
  invoice: {
    internalId: string;
    invoiceNumber?: string;
    orderNumber?: string;
    status: InvoiceStatus;
    issuedAt: string;
    updatedAt: string;
    currency: string;
  };
  seller: PartyIdentity;
  buyer?: PartyIdentity;
  lineItems: CanonicalLineItem[];
  taxes: CanonicalTaxBreakdown[];
  totals: CanonicalTotals;
  payments: PaymentRecord[];
  notes?: string;
  raw: {
    payload: unknown;
    metadata?: Record<string, unknown>;
  };
}
