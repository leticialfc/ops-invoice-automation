# Invoice Processing & Operations Automation

A modular invoice processing automation system built with n8n, Google Drive, Google Sheets, and JavaScript.

Designed to streamline financial and operational workflows, reduce repetitive administrative tasks, prevent duplicate records, and improve the reliability of invoice processing through automated error handling and recovery mechanisms.

## Business Problem

Manual invoice processing often involves repetitive tasks such as downloading documents, extracting financial information, organizing files, updating spreadsheets, and investigating processing failures.

These manual steps increase operational workload, introduce opportunities for human error, and make it difficult to maintain consistent and traceable financial records.

This project addresses these challenges by automating the invoice processing lifecycle while maintaining visibility into exceptions and providing a structured recovery process.

## Key Features

- Automated PDF ingestion from Google Drive.
- Invoice data extraction and validation.
- Duplicate invoice detection.
- Automated financial record creation in Google Sheets.
- File routing based on processing outcomes.
- Centralized error logging.
- Scheduled retry mechanism with a maximum of three attempts.
- Detection of interrupted or stale processing attempts.
- Manual review escalation for unresolved exceptions.
- Modular and reusable workflow architecture.
- Sanitized workflow exports with structural, privacy, reproducibility, and import validation.

## System Architecture

The system follows a modular architecture in which each workflow is responsible for a specific part of the invoice processing lifecycle.

Rather than implementing the entire process within a single workflow, the system separates file ingestion, document processing, business logic, error handling, and recovery into independent components.

This approach improves maintainability, reusability, testability, and separation of concerns.

For a visual overview of the system, see the [Architecture Diagrams](architecture.md).

```mermaid
flowchart TD
    A[Incoming Files] --> C[PDF Processing]
    B[Retry Failed Invoices] --> C
    C --> D[Invoice Automation]
    D --> E[(Invoice Records)]
    A --> F[(Error Logs)]
    B <--> F
    A -.-> G[Error Handler]
    B -.-> G
```


### Workflow Components

#### 1. Incoming Files

`workflows/incoming-files.json`

Acts as the entry point of the automation.

- Monitors the incoming Google Drive folder.
- Filters incoming files to accept PDF documents.
- Processes files individually.
- Delegates document processing to the PDF Processing workflow.
- Captures processing failures and registers them in the error log.

#### 2. PDF Processing

`workflows/pdf-processing.json`

Handles document processing and file organization.

- Downloads PDF documents from Google Drive.
- Extracts and validates invoice information.
- Delegates invoice registration to the Invoice Automation workflow.
- Routes files to the appropriate Google Drive folder based on processing outcomes.
- Returns processing results to the calling workflow.

#### 3. Invoice Automation

`workflows/invoice-automation.json`

Contains the core invoice registration and business logic.

- Receives structured invoice data.
- Checks for existing invoice records.
- Prevents duplicate registrations.
- Applies business rules to incoming invoice data.
- Registers invoice information in Google Sheets.
- Returns the registration outcome.

#### 4. Error Handler

`workflows/error-handler.json`

Provides centralized handling of unhandled workflow execution failures.

- Captures execution error information.
- Prepares error notification details.
- Sends email notifications to the configured recipient.

#### 5. Retry Failed Invoices

`workflows/retry-failed-invoices.json`

Provides automated failure recovery and exception management.

- Runs on a 30-minute schedule.
- Retrieves invoices marked as pending retry.
- Tracks retry attempts and timestamps.
- Reuses the PDF Processing workflow.
- Limits automatic recovery to three attempts.
- Detects interrupted retries and invalid or missing retry timestamps.
- Escalates unresolved exceptions to manual review.
- Prevents completed recovery records from being retried unnecessarily.

### Architectural Principles

- **Separation of concerns:** Each workflow has a clearly defined responsibility.
- **Reusability:** Document processing logic is shared between initial ingestion and retry operations.
- **Fault tolerance:** Processing failures are captured and handled through controlled recovery mechanisms.
- **Data integrity:** Duplicate detection reduces the risk of inconsistent financial records.
- **Traceability:** Error messages, processing states, execution identifiers, and timestamps provide operational visibility.
- **Human-in-the-loop:** Exceptions that cannot be safely resolved automatically are escalated for manual review.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| n8n | Workflow orchestration, automation, scheduling, and error handling |
| Google Drive | Document ingestion, storage, and file organization |
| Google Sheets | Invoice records, error logs, and retry state management |
| JavaScript | Data transformation, business logic, validation, and conditional processing |
| Node.js | Workflow sanitization and automated validation scripts |
| JSON | Portable workflow definitions and configuration exports |
| Git | Version control and project distribution |
| Google Gemini API | AI-powered invoice data extraction
| Gmail API | Automated email notifications for unhandled workflow failures

The technology stack was selected to provide a lightweight automation solution using accessible tools and existing business infrastructure, without requiring a dedicated backend application.

## Processing Lifecycle

For detailed validation criteria, financial decision rules, and operational requirements, see the [Business Rules](business-rules.md) documentation.

### 1. Document Ingestion

A new PDF is uploaded to the designated incoming Google Drive folder. The ingestion workflow detects the file, verifies its format, and forwards its identifier to the document processing workflow.

### 2. Data Extraction

The PDF Processing workflow downloads the document and extracts the relevant invoice information, transforming unstructured document content into structured data.

### 3. Data Validation

Extracted information is validated before being submitted for registration. Documents containing invalid or incomplete information are routed for manual review.

### 4. Duplicate Detection

The Invoice Automation workflow checks existing records before registering a new invoice, reducing the risk of duplicate financial entries.

The system also recognizes previously processed files to avoid unnecessary reprocessing during recovery operations.

### 5. Invoice Registration

Valid, non-duplicate invoice data is registered in Google Sheets. Business rules are applied before the final record is created.

### 6. File Organization

Documents are moved to the appropriate Google Drive folder according to their processing outcome:

| Folder | Purpose |
| --- | --- |
| Incoming | Documents awaiting initial processing |
| Processed | Successfully processed documents |
| Duplicates | Documents identified as duplicates |
| Manual Review | Documents requiring human intervention |

### 7. Exception Handling and Recovery

When a processing failure occurs, the system records the error and makes eligible failures available for scheduled recovery.

The retry workflow attempts to process failed documents again, tracks recovery attempts, and escalates unresolved or interrupted operations for manual review.

This approach allows routine processing to remain automated while preserving human oversight for exceptional cases.

## Error Handling & Recovery

The system implements a multi-layered error handling strategy designed to recover from processing failures, maintain operational visibility, and prevent uncontrolled retry loops.

### Error Classification

The automation distinguishes between three types of exceptions:

| Exception Type | Handling Strategy |
| --- | --- |
| Business exceptions | Route invalid or duplicate invoices for appropriate handling or manual review |
| Processing failures | Log the error and schedule an automatic retry |
| Unhandled workflow failures | Trigger the centralized Error Handler and send an email notification |

### Centralized Error Logging

Processing failures are recorded in a dedicated `Error Logs` sheet in Google Sheets.

Each error record contains:

| Field | Description |
| --- | --- |
| `timestamp` | Time of the original failure |
| `drive_file_id` | Google Drive file identifier |
| `file_name` | Original document name |
| `error_message` | Original error description |
| `execution_id` | n8n execution identifier |
| `status` | Current recovery state |
| `retry_count` | Number of retry attempts |
| `last_retry_at` | Timestamp of the most recent retry |
| `resolved_at` | Timestamp of successful recovery |
| `last_error_message` | Most recent error or escalation reason |

### Automated Retry Mechanism

The Retry Failed Invoices workflow runs every 30 minutes and retrieves records with a `pending_retry` status.

For each eligible record, the system:

1. Increments the retry counter.
2. Records the current retry timestamp.
3. Changes the status to `retrying`.
4. Calls the shared PDF Processing workflow.
5. Evaluates the processing outcome.
6. Updates the error record accordingly.

Automatic recovery is limited to three retry attempts. Records that exceed the recovery threshold are escalated for manual review.

Previously processed files can be recognized and marked as resolved without creating additional invoice records.

### Recovery States

| Status | Description |
| --- | --- |
| `pending_retry` | Processing failed and the record is eligible for another attempt |
| `retrying` | A recovery attempt is in progress |
| `resolved` | The failure has been successfully resolved |
| `manual_review` | The exception requires human intervention |

Records marked as `resolved` or `manual_review` are excluded from subsequent automatic retry attempts.

### Stale Retry Detection

An interrupted execution may leave an error record permanently marked as `retrying`.

To address this scenario, the system includes a separate recovery branch that identifies records with:

- A retry timestamp older than 60 minutes.
- A missing retry timestamp.
- An invalid retry timestamp.

These records are escalated to manual review without incrementing the retry counter, preserving the original retry history.

### Centralized Error Notifications

Unhandled execution failures are managed by a dedicated Error Handler workflow, which captures execution information and sends an email notification to the configured recipient.

Handled processing failures do not necessarily cause the parent workflow execution to fail, since they are captured and managed through the recovery process.

### Recovery Design Principles

- Bounded retries to prevent infinite recovery loops.
- Shared processing logic between initial ingestion and recovery.
- Persistent recovery states and timestamps.
- Traceable error information.
- Duplicate detection during recovery.
- Human intervention when automated recovery is inappropriate or exhausted.

The recovery mechanism is designed to improve operational reliability while maintaining visibility and control over exceptional cases.

## Repository Structure

```text
ops-invoice-automation/
├── workflows/
│   ├── error-handler.json
│   ├── incoming-files.json
│   ├── invoice-automation.json
│   ├── pdf-processing.json
│   └── retry-failed-invoices.json
├── scripts/
│   ├── inspect-workflows.cjs
│   ├── sanitize-workflows.cjs
│   └── validate-workflows.cjs
├── docs/
├── examples/
├── tests/
├── assets/
│   └── screenshots/
├── .gitignore
└── README.md
```

| Directory | Purpose |
| --- | --- |
| `workflows/` | Sanitized and importable n8n workflow definitions |
| `scripts/` | Workflow inspection, sanitization, and structural validation utilities |
| `docs/` | Technical documentation, architecture diagrams, and configuration guides |
| `examples/` | Sample invoice documents and demonstration data |
| `tests/` | Test scenarios, expected outcomes, and validation evidence |
| `assets/screenshots/` | Visual documentation of workflows and processing results |

Original workflow backups are maintained locally in a private `backups/` directory and excluded from version control.

The public workflow definitions do not include the original credential references, personal email address, or known private resource identifiers.

The structural validation script requires the original private backups to compare workflow definitions before and after sanitization. These backups are not distributed with the public repository.

The repository is organized to separate executable workflow definitions, development utilities, technical documentation, and testing resources.

## Installation & Configuration

For prerequisites, API credentials, workflow import, resource configuration, and initial testing, see the [Setup Guide](setup-guide.md).

### 1. Prerequisites

- A running n8n instance, preferably using a compatible 2.x version.
- A Google account with access to Google Drive, Google Sheets, and Gmail.
- A Google Cloud project for API configuration and OAuth2 authentication.
- A Google Gemini API key.
- Node.js, if running the repository's utility scripts.
- Git, if cloning the repository locally.

### 2. Google API Configuration

Enable or configure access to the following Google APIs:

| API | Purpose |
| --- | --- |
| Google Drive API | File monitoring, downloading, and organization |
| Google Sheets API | Invoice registration and recovery state management |
| Gmail API | Automated error notifications |
| Gemini API | AI-powered invoice data extraction |

Create the corresponding credentials within n8n and associate them with the relevant workflow nodes.

For self-hosted installations using OAuth2, configure the OAuth consent screen, authorized users, and redirect URI according to the n8n credential configuration.

Credentials and API keys must not be stored directly in the workflow JSON files or committed to version control.

### 3. Google Drive Setup

Create a dedicated directory for invoice processing with the following folder structure:

```
Invoice Automation/
├── Incoming/
├── Processed/
├── Duplicates/
└── Manual Review/
```

| Folder | Description |
| --- | --- |
| Incoming | Receives new PDF documents |
| Processed | Stores successfully processed invoices |
| Duplicates | Stores documents identified as duplicates |
| Manual Review | Stores documents requiring human intervention |

Retrieve the identifier of each folder from its Google Drive URL.

### 4. Google Sheets Setup

Create a spreadsheet named `Ops Database` containing two sheets: `Invoices` and `Error Logs`.

#### Invoices

Create the following column headers in the first row, maintaining the specified order and spelling:

| Column | Field |
| --- | --- |
| A | `invoice_number` |
| B | `supplier_name` |
| C | `amount` |
| D | `currency` |
| E | `payment_status` |
| F | `action_required` |
| G | `message` |
| H | `drive_file_id` |

#### Error Logs

Create the following column headers in the first row:

| Column | Field |
| --- | --- |
| A | `timestamp` |
| B | `drive_file_id` |
| C | `file_name` |
| D | `error_message` |
| E | `execution_id` |
| F | `status` |
| G | `retry_count` |
| H | `last_retry_at` |
| I | `resolved_at` |
| J | `last_error_message` |

The `row_number` field used by the recovery workflow is provided internally by the Google Sheets node and should not be created as a spreadsheet column.

Keep column headers consistent with the workflow definitions. Avoid sorting or deleting rows while recovery executions are running, as the recovery workflow uses row numbers to identify records.

### 5. Workflow Import

Import the JSON files from the `workflows/` directory into your n8n instance.

The recommended import and configuration order is:

1. `error-handler.json`
2. `invoice-automation.json`
3. `pdf-processing.json`
4. `incoming-files.json`
5. `retry-failed-invoices.json`

This order allows dependent workflows to be configured after their referenced workflows are available.

Keep the workflows inactive until all credentials, resource identifiers, and dependencies have been configured.

### 6. Resource Configuration

Replace the following placeholders by configuring the corresponding resource fields in the imported n8n nodes:

| Placeholder | Required Value |
| --- | --- |
| `YOUR_SPREADSHEET_ID` | Google Sheets document identifier |
| `YOUR_INCOMING_FOLDER_ID` | Incoming folder identifier |
| `YOUR_PROCESSED_FOLDER_ID` | Processed folder identifier |
| `YOUR_DUPLICATES_FOLDER_ID` | Duplicates folder identifier |
| `YOUR_MANUAL_REVIEW_FOLDER_ID` | Manual Review folder identifier |
| `YOUR_PDF_PROCESSING_WORKFLOW_ID` | Imported PDF Processing workflow |
| `YOUR_INVOICE_AUTOMATION_WORKFLOW_ID` | Imported Invoice Automation workflow |
| `YOUR_TEST_DRIVE_FILE_ID` | Optional test PDF identifier for manual testing |

The workflow placeholders must be replaced with references to the corresponding workflows in the new n8n instance.

The test file identifier is only required when using the manual testing paths. These paths should not be executed with placeholder values.

### 7. Workflow Dependencies

Reconfigure the Execute Sub-workflow nodes according to the following dependency mapping:

| Parent Workflow | Target Workflow |
| --- | --- |
| OPS - Incoming Files | OPS - PDF Processing |
| OPS - Retry Failed Invoices | OPS - PDF Processing |
| OPS - PDF Processing | Ops Invoice Automation |

Verify that the workflow input mappings remain correct after selecting the target workflows.

Ensure that the document processing calls wait for sub-workflow completion so that processing results and failures can be handled by the parent workflows.

### 8. Error Handler Configuration

Open `OPS - Error Handler` and configure the Gmail credential.

Replace the demonstration recipient, `operations@example.com`, with the email address responsible for monitoring operational failures.

In the workflow settings of the following workflows, select `OPS - Error Handler` as the designated error workflow:

- OPS - Incoming Files
- OPS - Retry Failed Invoices

These references were intentionally removed during sanitization because workflow identifiers are specific to each n8n instance.

### 9. Recovery Configuration

Verify the following settings in the Retry Failed Invoices workflow:

| Setting | Default Value |
| --- | --- |
| Scheduled execution interval | 30 minutes |
| Maximum scheduled retry attempts | 3 |
| Workflow execution timeout | 20 minutes |
| Stale retry threshold | 60 minutes |
| Initial retry count | 0 |
| Batch size | 1 |

Configure the workflow timezone and review the timezone used in timestamp expressions. The demonstration environment uses Brazilian local time.

These settings are appropriate for the demonstration environment and should be reviewed according to expected workload and execution duration.

### 10. Workflow Activation

Before publishing the workflows, verify that:

- All required credentials are connected.
- Google Drive folder references are correct.
- Google Sheets document and sheet references are correct.
- Spreadsheet column mappings are up to date.
- Sub-workflow dependencies are configured.
- The Error Handler is assigned to the parent workflows.
- The notification email recipient is configured.
- No test data is pinned to workflow nodes.
- The retry queue contains no unintended test records.

Publish the workflows in dependency order, with the Incoming Files and Retry Failed Invoices workflows activated last.

For self-hosted installations, the n8n instance must remain running for scheduled executions and automatic file monitoring to operate.

### 11. Initial Smoke Test

Use a fictional invoice document to verify the initial configuration.

1. Upload a valid PDF invoice to the Incoming folder.
2. Confirm that the Incoming Files workflow detects the document.
3. Verify that the extracted invoice data appears in the Invoices sheet.
4. Confirm that the PDF is moved to the Processed folder.
5. Upload another copy of the same invoice and verify duplicate handling.
6. Review the n8n execution history for unexpected failures.

Use a separate demonstration environment when testing failure recovery or intentionally triggering errors.

### Installation Validation

All five sanitized workflow definitions were successfully imported into an isolated n8n environment during development.

The original configured environment was also used to validate document processing, duplicate detection, error handling, and scheduled recovery.

Full end-to-end execution of the sanitized exports with newly configured credentials has not yet been independently validated.

### Configuration References

- [n8n Documentation](https://docs.n8n.io/)
- [Google OAuth2 Credentials](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/)
- [Google Gemini Credentials](https://docs.n8n.io/integrations/builtin/credentials/googleai/)
- [Workflow Import and Export](https://docs.n8n.io/workflows/export-import/)
- [Sub-workflows](https://docs.n8n.io/flow-logic/subworkflows/)
- [Error Handling](https://docs.n8n.io/flow-logic/error-handling/)
- [Schedule Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.scheduletrigger/)

## Testing & Validation

The system was validated through functional, integration, recovery, and workflow distribution testing.

Testing focused on data integrity, exception handling, recovery behavior, and the portability of the workflow definitions.

For detailed test scenarios, validation results, and business rule traceability, see the [Test Matrix](../tests/test-matrix.md).

### Functional Testing

| Test Scenario | Expected Behavior | Result |
| --- | --- | --- |
| Valid PDF invoice | Invoice is registered and moved to the Processed folder | Passed |
| Duplicate invoice | Duplicate registration is prevented | Passed |
| Previously processed file | Existing registration is recognized | Passed |
| Processing failure | Error is recorded for subsequent recovery | Passed |

### Recovery Testing

| Test Scenario | Expected Behavior | Result |
| --- | --- | --- |
| Successful retry | Error record is marked as resolved | Passed |
| Failed retry below the limit | Record returns to pending_retry | Passed |
| Third failed retry | Record is escalated to manual_review | Passed |
| Duplicate detected during retry | Record is escalated to manual_review | Passed |
| Multiple pending records | Records are processed individually | Passed |
| Stale retry timestamp | Record is escalated to manual_review | Passed |
| Recent retry timestamp | Record remains unchanged | Passed |
| Missing retry timestamp | Record is escalated to manual_review | Passed |
| Invalid retry timestamp | Record is escalated to manual_review | Passed |
| Scheduled execution | Recovery workflow executes automatically | Passed |

### Workflow Distribution Testing

The exported workflow definitions were sanitized and validated before publication.

| Validation | Result |
| --- | --- |
| Structural integrity | 5/5 workflows passed |
| Sanitization reproducibility | 5/5 workflows passed |
| Known private reference validation | 5/5 workflows passed |
| Isolated n8n import | 5/5 workflows passed |

The privacy validation compared the sanitized exports against 23 known private references extracted from the original workflow backups. None of these references were found in the sanitized definitions.

### Validation Utilities

The repository includes three Node.js utilities:

- `inspect-workflows.cjs`: Inspects workflow configuration and resource reference locations.
- `sanitize-workflows.cjs`: Removes or replaces sensitive and instance-specific configuration.
- `validate-workflows.cjs`: Compares sanitized workflow definitions against the original backups to verify structural integrity.

The structural validation utility requires access to the original private workflow backups, which are intentionally excluded from the public repository.

### Testing Scope

Functional and recovery tests were conducted in the original configured development environment.

Distribution tests were conducted against the sanitized workflow definitions, including an isolated import into n8n.

These tests demonstrate the implemented behavior under the tested conditions. They do not constitute comprehensive automated regression testing, load testing, or production readiness certification.

Detailed test scenarios and expected outcomes are documented separately in the `tests/` directory.

## Security & Privacy

The public repository was prepared with privacy and safe distribution in mind.

Workflow exports were sanitized to prevent the exposure of personal credentials, private resource identifiers, and instance-specific configuration.

### Sanitization Measures

- Removed credential references from workflow nodes.
- Replaced Google Sheets document identifiers with configuration placeholders.
- Replaced private Google Drive folder identifiers.
- Replaced instance-specific sub-workflow identifiers.
- Replaced the personal notification email address with a demonstration address.
- Removed cached resource URLs.
- Removed instance-specific workflow metadata.
- Removed pinned execution data.
- Replaced private test file identifiers.
- Removed instance-specific error workflow references.
- Exported workflows in an inactive state.

### Credential Management

All API credentials must be configured through n8n's credential management system.

API keys, OAuth2 credentials, access tokens, and personal authentication information must not be stored directly in public workflow definitions or committed to version control.

### Version Control Exclusions

The repository includes a `.gitignore` file that excludes:

- Original private workflow backups.
- Environment configuration files.
- Credential and secret files.
- Local editor configuration.
- Log files.
- Operating system metadata.

### Privacy Validation

The sanitization process was validated through structural comparison, reproducibility testing, known private reference detection, and manual inspection of test configuration.

All five sanitized workflow definitions were also successfully imported into an isolated n8n environment.

These measures reduce the risk of exposing private configuration but do not replace a comprehensive security audit.

### Financial Document Privacy

Invoice documents may contain confidential financial information, supplier details, and personal data.

The system uses an external AI service for invoice data extraction. Organizations deploying this solution should evaluate the applicable data processing terms, access permissions, retention policies, and regulatory requirements before processing real financial documents.

Public demonstration documents and screenshots should contain fictional or appropriately anonymized information.

### Deployment Responsibility

Users deploying this project are responsible for configuring appropriate access controls, protecting credentials, reviewing third-party data processing policies, and securing their n8n environment.