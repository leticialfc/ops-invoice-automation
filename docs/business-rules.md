# Business Rules

## Overview

This document defines the business and operational rules governing the automated invoice processing system.

Each rule has a unique identifier to support requirements traceability, testing, maintenance, and future improvements.

## 1. Document Ingestion

| Rule ID | Rule | Expected Behavior |
| --- | --- | --- |
| BR-001 | Incoming folder monitoring | New documents uploaded to the designated Incoming folder are detected by the automation. |
| BR-002 | Supported file format | Only PDF documents are eligible for processing. |
| BR-003 | Individual file processing | Eligible documents are processed individually within each ingestion batch. |

## 2. Data Extraction and Validation

| Rule ID | Rule | Expected Behavior |
| --- | --- | --- |
| BR-004 | Structured data extraction | Invoice information is extracted from PDF documents using the configured AI service. |
| BR-005 | Invoice validation | Extracted information must satisfy the implemented validation conditions before registration. |
| BR-006 | Invalid invoice data | Documents that fail business-level validation are routed to Manual Review. |

## 3. Invoice Registration and Data Integrity

| Rule ID | Rule | Expected Behavior |
| --- | --- | --- |
| BR-007 | Duplicate detection | Existing invoice records are checked before a new registration is created. |
| BR-008 | Duplicate prevention | Documents identified as duplicate invoices must not create additional financial records. |
| BR-009 | Previously processed files | Previously registered files are recognized without creating another invoice record. |
| BR-010 | Invoice registration | Valid, non-duplicate invoice information is registered in the Invoices sheet. |

## 4. Document Organization

| Rule ID | Rule | Expected Behavior |
| --- | --- | --- |
| BR-011 | Successful processing | Successfully processed documents are moved to the Processed folder. |
| BR-012 | Duplicate documents | Documents identified as duplicates are moved to the Duplicates folder. |
| BR-013 | Invalid documents | Documents requiring business-level intervention are moved to the Manual Review folder. |

## 5. Error Logging

| Rule ID | Rule | Expected Behavior |
| --- | --- | --- |
| BR-014 | Processing failure logging | Captured processing failures are recorded in the Error Logs sheet. |
| BR-015 | Error traceability | Error records retain document identifiers, execution information, timestamps, and error descriptions. |
| BR-016 | Initial recovery state | Newly logged processing failures receive a pending_retry status and an initial retry count of zero. |

## 6. Automated Recovery

| Rule ID | Rule | Expected Behavior |
| --- | --- | --- |
| BR-017 | Scheduled recovery | The recovery workflow runs every 30 minutes. |
| BR-018 | Retry eligibility | Only records with pending_retry status and a retry count below three are eligible for automatic retries. |
| BR-019 | Retry tracking | Each initiated retry increments the retry counter and records a retry timestamp. |
| BR-020 | In-progress state | Eligible records are marked as retrying before document processing begins. |
| BR-021 | Successful recovery | Registered or already processed outcomes transition the error record to resolved. |
| BR-022 | Recoverable failure | Technical failures below the retry limit return the record to pending_retry. |
| BR-023 | Exhausted retries | A failed third retry transitions the record to manual_review. |
| BR-024 | Business exception during recovery | Duplicate or other unsuccessful business outcomes transition the error record to manual_review. |
| BR-025 | Terminal state exclusion | Records marked as resolved or manual_review are excluded from automatic retries. |
| BR-026 | Sequential recovery | Eligible recovery records are processed individually within each batch. |

## 7. Interrupted Recovery Detection

| Rule ID | Rule | Expected Behavior |
| --- | --- | --- |
| BR-027 | Stale retry detection | Records remaining in retrying with a retry timestamp older than 60 minutes are escalated to manual_review. |
| BR-028 | Missing retry timestamp | Records in retrying without a retry timestamp are escalated to manual_review. |
| BR-029 | Invalid retry timestamp | Records in retrying with an invalid timestamp are escalated to manual_review. |
| BR-030 | Recent retry preservation | Records with valid retry timestamps within the configured threshold remain unchanged by stale retry detection. |
| BR-031 | Recovery history preservation | Stale retry escalation does not increment the retry counter or replace the previous retry timestamp. |

## 8. Notifications

| Rule ID | Rule | Expected Behavior |
| --- | --- | --- |
| BR-032 | Centralized error notification | Unhandled execution failures in the configured parent workflows trigger the centralized Error Handler. |
| BR-033 | Operational visibility | The Error Handler sends an email notification to the configured recipient. |

## Operational Parameters

| Parameter | Default Value |
| --- | --- |
| Supported document format | PDF |
| Recovery schedule | Every 30 minutes |
| Maximum automatic retries | 3 |
| Initial retry count | 0 |
| Recovery batch size | 1 |
| Recovery workflow timeout | 20 minutes |
| Stale retry threshold | 60 minutes |

## Manual Review Distinction

The system uses manual review in two related but distinct contexts:

- **Google Drive Manual Review folder:** Stores documents

## Detailed Invoice Validation Criteria

Invoice data is validated before being submitted to the Invoice Automation workflow.

All validation conditions must be satisfied simultaneously. The validation node uses strict type validation and case-sensitive string comparisons.

| Rule ID | Field | Validation Criteria |
| --- | --- | --- |
| BR-034 | `invoice_number` | Must be a non-empty string. |
| BR-035 | `supplier_name` | Must be a non-empty string. |
| BR-036 | `amount` | Must be a number greater than zero. |
| BR-037 | `currency` | Must match the regular expression `^[A-Z]{3}$`. |
| BR-038 | `payment_status` | Must match the regular expression `^(Paid\|Pending)$`. |
| BR-039 | Combined validation | All five validation conditions must be satisfied before proceeding with invoice registration. |

### Validation Limitations

- Currency validation checks the three-letter uppercase format but does not verify membership in the ISO 4217 currency code list.
- Invoice amounts must be strictly positive. Zero-value and negative-value invoices are not supported by the current validation rules.
- Payment status validation supports only Paid and Pending.
- Structural validation does not independently verify the accuracy of financial information extracted by the AI service.

## Processing Status Contract

The PDF Processing workflow handles the following processing outcomes:

| Status | Description |
| --- | --- |
| `registered` | A new invoice record has been created. |
| `already_processed` | The file has previously been registered. |
| `duplicate` | The invoice has been identified as a duplicate. |
| `manual_review` | The document requires human intervention. |

Processing results returned to the calling workflow contain the document identifier (`drive_file_id`) and its processing outcome (`processing_status`).

This contract allows the ingestion and recovery workflows to reuse the same document processing component while handling its outcomes according to their respective responsibilities.

## Duplicate Detection Logic

Before creating a new invoice record, the Invoice Automation workflow queries the Invoices sheet using two configured lookup fields:

- `invoice_number`
- `supplier_name`

When an existing record is identified, the system compares its stored Google Drive file identifier with the incoming file identifier.

| Rule ID | Condition | Outcome |
| --- | --- | --- |
| BR-040 | No matching invoice record is found | Continue to payment evaluation and registration |
| BR-041 | Existing record and matching file identifiers | Return `already_processed` |
| BR-042 | Existing record and different file identifiers | Return `duplicate` |
| BR-043 | Existing record with either file identifier missing or empty | Return `manual_review` |

### Duplicate Detection Limitations

- Duplicate detection depends on the accuracy and consistency of extracted invoice numbers and supplier names.
- Different representations of the same supplier may affect matching behavior.
- The system does not implement document content hashing or fuzzy supplier matching.
- The lookup and registration operations are not atomic.
- Concurrent executions may introduce race conditions.
- Google Sheets does not enforce database-level uniqueness constraints.

## Financial Decision Rules

After confirming that no existing invoice record prevents registration, the Invoice Automation workflow evaluates the invoice payment status.

| Rule ID | Payment Status | Action Required | Message |
| --- | --- | --- | --- |
| BR-044 | Pending | true | Payment required |
| BR-045 | Paid | false | No pending payment |

Both payment evaluation branches continue to invoice registration.

| Rule ID | Condition | Expected Behavior |
| --- | --- | --- |
| BR-046 | Invoice registration succeeds | Return `registered` |
| BR-047 | Existing invoice record is identified | Bypass payment evaluation and prevent additional registration |

The payment evaluation logic assumes that incoming data has already been validated by the PDF Processing workflow.

The Invoice Automation workflow specifically checks whether the payment status equals Pending. Other values follow the alternative branch. In the standard processing lifecycle, upstream validation restricts accepted payment statuses to Paid and Pending.

### Financial Scope

The automation identifies whether an invoice requires payment based on its extracted payment status.

It does not:

- Execute financial transactions.
- Initiate bank transfers.
- Automatically approve payments.
- Reconcile invoices against bank statements.
- Independently verify whether a payment has occurred.

The system supports operational decision-making rather than replacing financial approval and reconciliation procedures.

## Invoice Record Schema

| Field | Description | Example |
| --- | --- | --- |
| `invoice_number` | Invoice reference number | INV-001 |
| `supplier_name` | Supplier name | Example Supplier |
| `amount` | Invoice amount | 343.00 |
| `currency` | Three-letter currency representation | EUR |
| `payment_status` | Extracted payment status | Pending |
| `action_required` | Whether payment requires attention | true |
| `message` | Operational guidance | Payment required |
| `drive_file_id` | Associated Google Drive file identifier | YOUR_TEST_DRIVE_FILE_ID |

The combination of extracted invoice information, financial decision fields, and document identifiers supports operational visibility and traceability.