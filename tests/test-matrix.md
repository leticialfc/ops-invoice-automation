# Test Matrix

## Overview

This document defines the test scenarios used to validate the invoice processing automation system.

Each test case references the relevant business rules defined in [Business Rules](../docs/business-rules.md), providing traceability between system requirements and validation activities.

## Test Status Definitions

| Status | Description |
| --- | --- |
| Passed | Expected behavior was confirmed during development testing. |
| Pending | A dedicated test has not yet been confirmed or documented. |
| Failed | Actual behavior differs from the expected outcome. |

Functional and recovery tests are performed manually within n8n. Workflow distribution validation uses a combination of automated scripts and manual verification.

## 1. Document Ingestion

| Test ID | Business Rules | Scenario | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-001 | BR-001, BR-002 | Upload a valid PDF to Incoming | File is detected and submitted for processing | Passed |
| TC-002 | BR-002 | Upload a non-PDF file | File is excluded from processing | Pending |
| TC-003 | BR-003 | Upload multiple PDF documents | Documents are processed individually | Pending |

## 2. Data Extraction and Validation

| Test ID | Business Rules | Scenario | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-004 | BR-004, BR-005, BR-039 | Process a valid invoice | Structured data is extracted and passes validation | Passed |
| TC-005 | BR-006, BR-013, BR-034 | Empty invoice number | Document does not proceed to registration | Pending |
| TC-006 | BR-006, BR-035 | Empty supplier name | Document does not proceed to registration | Pending |
| TC-007 | BR-006, BR-036 | Invoice amount equals zero | Validation rejects the invoice | Pending |
| TC-008 | BR-036 | Negative invoice amount | Validation rejects the invoice | Pending |
| TC-009 | BR-037 | Lowercase currency code | Validation rejects the currency format | Pending |
| TC-010 | BR-037 | Currency code with fewer or more than three letters | Validation rejects the currency format | Pending |
| TC-011 | BR-038 | Unsupported payment status | Validation rejects the payment status | Pending |
| TC-012 | BR-038 | Lowercase payment status | Validation rejects the payment status | Pending |

## 3. Invoice Registration and Duplicate Detection

| Test ID | Business Rules | Scenario | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-013 | BR-007, BR-010, BR-040, BR-046 | Register a new invoice | One invoice record is created and registered is returned | Passed |
| TC-014 | BR-008, BR-042, BR-047 | Process a matching invoice with a different file ID | Duplicate is returned without additional registration | Passed |
| TC-015 | BR-009, BR-041, BR-047 | Reprocess an already registered invoice with the same file ID | Already processed is returned without additional registration | Passed |
| TC-016 | BR-007, BR-040 | Same invoice number from a different supplier | Invoice is treated as a separate record | Passed |
| TC-017 | BR-007, BR-040 | Different invoice number from the same supplier | Invoice is treated as a separate record | Passed |
| TC-018 | BR-043 | Matching invoice record with a missing file identifier | Manual review is returned | Passed |

## 4. Financial Decision Rules

| Test ID | Business Rules | Scenario | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-019 | BR-044 | Register a Pending invoice | action_required is true and message is Payment required | Passed |
| TC-020 | BR-045 | Register a Paid invoice | action_required is false and message is No pending payment | Passed |

## 5. Document Organization

| Test ID | Business Rules | Scenario | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-021 | BR-011 | Successful registration | Document is moved to Processed | Passed |
| TC-022 | BR-012 | Duplicate invoice detected | Document is moved to Duplicates | Passed |
| TC-023 | BR-006, BR-013 | Invalid extracted invoice data | Document is moved to Manual Review | Pending |

## 6. Error Logging

| Test ID | Business Rules | Scenario | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-024 | BR-014, BR-015, BR-016 | Trigger a document processing failure | Error record is created with execution details, pending_retry status, and retry count of zero | Passed |

## 7. Automated Recovery

| Test ID | Business Rules | Scenario | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-025 | BR-018, BR-019, BR-020, BR-021 | Retry a recoverable failure | Retry count increases, timestamp is recorded, and record becomes resolved | Passed |
| TC-026 | BR-022 | Retry fails below the maximum attempt count | Record returns to pending_retry | Passed |
| TC-027 | BR-023 | Third retry fails | Record becomes manual_review | Passed |
| TC-028 | BR-024 | Duplicate detected during recovery | Error record becomes manual_review | Passed |
| TC-029 | BR-025 | Run recovery after retry exhaustion | Manual review record is not retried | Passed |
| TC-030 | BR-025 | Run recovery with resolved records present | Resolved records are not retried | Passed |
| TC-031 | BR-026 | Recover multiple pending records | Eligible records are processed individually | Passed |
| TC-032 | BR-017 | Execute recovery using the Schedule Trigger | Workflow executes automatically | Passed |
| TC-033 | BR-021 | Retry an already processed invoice | Error record becomes resolved without additional registration | Passed |
| TC-034 | BR-018 | Pending record already has a retry count of three | Record is excluded from automatic retries | Passed |

## 8. Interrupted Recovery Detection

| Test ID | Business Rules | Scenario | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-035 | BR-027, BR-031 | Retrying record with timestamp older than 60 minutes | Record becomes manual_review while preserving retry history | Passed |
| TC-036 | BR-030 | Retrying record with recent valid timestamp | Record remains unchanged | Passed |
| TC-037 | BR-028, BR-031 | Retrying record with missing timestamp | Record becomes manual_review | Passed |
| TC-038 | BR-029, BR-031 | Retrying record with invalid timestamp | Record becomes manual_review | Passed |

## 9. Centralized Error Notifications

| Test ID | Business Rules | Scenario | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-039 | BR-032 | Trigger an unhandled parent workflow failure | Centralized Error Handler is invoked | Passed |
| TC-040 | BR-033 | Execute the centralized Error Handler | Email notification is sent to the configured recipient | Passed |

## 10. Workflow Distribution Validation

These tests verify the integrity and portability of the workflow definitions rather than individual business requirements.

| Test ID | Validation | Expected Result | Status |
| --- | --- | --- | --- |
| TC-041 | Structural comparison | All five workflow definitions preserve their original node structure and connections | Passed |
| TC-042 | Credential reference inspection | Original credential references are absent from public exports | Passed |
| TC-043 | Sanitization reproducibility | Sanitizing original backups produces identical public workflow definitions | Passed |
| TC-044 | Known private reference validation | None of the 23 identified private references appear in the public exports | Passed |
| TC-045 | Isolated n8n import | All five sanitized workflow definitions are imported successfully | Passed |
| TC-046 | Manual test data inspection | Public demonstration values contain no known private test data | Passed |
| TC-047 | Clean-environment execution | Sanitized workflows execute end to end after configuring new credentials and dependencies | Pending |

## Testing Limitations

- Functional tests were conducted in the original development environment.
- Some validation conditions have been verified through configuration inspection but have not yet been independently tested.
- Successful isolated import does not demonstrate successful end-to-end execution.
- Concurrency, performance, and load testing have not been performed.
- Privacy validation covers known private references and does not constitute a comprehensive security audit.
- The test matrix is a living document and should be updated as additional scenarios are executed.

## Test Evidence

Test evidence may include anonymized execution screenshots, fictional invoice documents, spreadsheet output, and workflow validation results.

Only fictional or appropriately anonymized data should be included in public test evidence.

## Improvements During Testing

During recovery testing, an inconsistency was observed in the persisted retry counter after successful invoice recovery.

The Mark as Resolved node was updated to explicitly preserve the retry counter calculated by the Prepare Retry node.

Subsequent testing confirmed successful recovery, preservation of the retry count, generation of resolution timestamps, and prevention of additional invoice registration.

The original cause of the counter inconsistency was not conclusively established.

Following the update, the workflow was exported, sanitized, and successfully revalidated through structural comparison, known private reference validation, and isolated n8n import.