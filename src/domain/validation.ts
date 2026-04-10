import type { CanonicalTransaction } from "./canonical-transaction";

export type ValidationSeverity = "error" | "warning";

// check only the must-have structural fields for now
export interface ValidationIssue {
  code: string;
  message: string;
  severity: ValidationSeverity;
  field?: string;
}

export interface ValidationResult {
  isValid: boolean;
  issues: ValidationIssue[];
}

export interface TransactionValidator {
  validate(transaction: CanonicalTransaction): ValidationResult;
}

// first-pass structural validator for canonical transactions
export class CanonicalTransactionValidator implements TransactionValidator {
  validate(transaction: CanonicalTransaction): ValidationResult {
    const issues: ValidationIssue[] = [];

    if (!transaction.invoice.internalId) {
      issues.push({
        code: "INVOICE_INTERNAL_ID_MISSING",
        message: "Invoice internal ID is missing",
        severity: "error",
        field: "invoice.internalId",
      });
    }

    if (!transaction.invoice.issuedAt) {
      issues.push({
        code: "INVOICE_ISSUED_AT_MISSING",
        message: "Invoice issue date is missing",
        severity: "error",
        field: "invoice.issuedAt",
      });
    }

    if (!transaction.invoice.updatedAt) {
      issues.push({
        code: "INVOICE_UPDATED_AT_MISSING",
        message: "Invoice update date is missing",
        severity: "error",
        field: "invoice.updatedAt",
      });
    }

    if (!transaction.invoice.currency) {
      issues.push({
        code: "INVOICE_CURRENCY_MISSING",
        message: "Invoice currency is required.",
        severity: "error",
        field: "invoice.currency",
      });
    }

    if (!transaction.seller.name) {
      issues.push({
        code: "SELLER_NAME_MISSING",
        message: "Seller name is required.",
        severity: "error",
        field: "seller.name",
      });
    }

    if (!transaction.seller.taxId) {
      issues.push({
        code: "SELLER_TAX_ID_MISSING",
        message: "Seller tax ID is required for e-Invoice processing.",
        severity: "error",
        field: "seller.taxId",
      });
    }

    if (!transaction.lineItems.length) {
      issues.push({
        code: "LINE_ITEMS_MISSING",
        message: "At least one line item is required.",
        severity: "error",
        field: "lineItems",
      });
    }

    if (transaction.lineItems.length > 0) {
      transaction.lineItems.forEach((item, index) => {
        if (!item.description) {
          issues.push({
            code: "LINE_ITEM_DESCRIPTION_MISSING",
            message: `Line item ${index} is missing a description.`,
            severity: "error",
            field: `lineItems.${index}.description`,
          });
        }

        if (!item.quantity) {
          issues.push({
            code: "LINE_ITEM_QUANTITY_MISSING",
            message: `Line item ${index} is missing quantity.`,
            severity: "error",
            field: `lineItems.${index}.quantity`,
          });
        }

        if (!item.unitPrice) {
          issues.push({
            code: "LINE_ITEM_UNIT_PRICE_MISSING",
            message: `Line item ${index} is missing unit price.`,
            severity: "error",
            field: `lineItems.${index}.unitPrice`,
          });
        }

        if (!item.lineTotal) {
          issues.push({
            code: "LINE_ITEM_TOTAL_MISSING",
            message: `Line item ${index} is missing line total.`,
            severity: "error",
            field: `lineItems.${index}.lineTotal`,
          });
        }
      });
    }

    if (!transaction.totals.payableTotal) {
      issues.push({
        code: "TOTAL_PAYABLE_MISSING",
        message: "Payable total is required.",
        severity: "error",
        field: "totals.payableTotal",
      });
    }

    if (!transaction.source.sourceTransactionId) {
      issues.push({
        code: "SOURCE_TRANSACTION_ID_MISSING",
        message: "Source transaction ID is required.",
        severity: "error",
        field: "source.sourceTransactionId",
      });
    }

    if (!transaction.buyer) {
      issues.push({
        code: "BUYER_MISSING",
        message:
          "Buyer information is missing. This may be acceptable for some transactions.",
        severity: "warning",
        field: "buyer",
      });
    }

    return {
      isValid: issues.every((issue) => issue.severity !== "error"),
      issues,
    };
  }
}
