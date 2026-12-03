# Installation & Configuration

This guide describes how to configure and run the invoice processing automation system in a separate n8n environment.

## 1. Prerequisites

- A running n8n instance.
- n8n version 2.50.6 was used for isolated import validation.
- A Google account with access to Drive, Sheets, and Gmail.
- Google Cloud OAuth2 credentials, where required.
- A Google Gemini API key.
- Node.js for running the repository utilities.
- Git for cloning the repository.

## 2. Google API Configuration

Enable and configure access to the following APIs:

| API | Purpose |
| --- | --- |
| Google Drive API | File monitoring, downloading, and organization |
| Google Sheets API | Invoice registration and recovery state management |
| Gmail API | Error notifications |
| Gemini API | AI-assisted invoice extraction |

Create the corresponding credentials within n8n.

For self-hosted installations, configure the OAuth consent screen, authorized users, and redirect URI according to the n8n credential instructions.

Never commit credentials, API keys, or access tokens to version control.

## 3. Google Drive Setup

Create a parent folder named `Invoice Automation` containing four subfolders:

| Folder | Purpose |
| --- | --- |
| Incoming | Receives new PDF documents |
| Processed | Stores successfully processed invoices |
| Duplicates | Stores duplicate documents |
| Manual Review | Stores documents requiring human intervention |

Retrieve each folder identifier from its Google Drive URL.

## 4. Google Sheets Setup

Create a spreadsheet named `Ops Database` containing two sheets: `Invoices` and `Error Logs`.

### Invoices

Create the following column headers in the first row:

| Column | Field |
| --- | --- |
| A | invoice_number |
| B | supplier_name |
| C | amount |
| D | currency |
| E | payment_status |
| F | action_required |
| G | message |
| H | drive_file_id |

### Error Logs

Create the following column headers in the first row:

| Column | Field |
| --- | --- |
| A | timestamp |
| B | drive_file_id |
| C | file_name |
| D | error_message |
| E | execution_id |
| F | status |
| G | retry_count |
| H | last_retry_at |
| I | resolved_at |
| J | last_error_message |

Keep the column names and order consistent with the workflow definitions.

The `row_number` field is provided internally by the Google Sheets node and should not be created as a spreadsheet column.

Avoid sorting or deleting rows while recovery executions are running.

## 5. Workflow Import

Import the JSON files from the `workflows/` directory into n8n.

Recommended import order:

1. error-handler.json
2. invoice-automation.json
3. pdf-processing.json
4. incoming-files.json
5. retry-failed-invoices.json

Keep the scheduled and event-triggered workflows inactive until configuration is complete.

## 6. Resource Configuration

Replace the placeholders by configuring the corresponding fields in the imported workflow nodes.

| Placeholder | Required Value |
| --- | --- |
| YOUR_SPREADSHEET_ID | Google Sheets document identifier |
| YOUR_INCOMING_FOLDER_ID | Incoming folder identifier |
| YOUR_PROCESSED_FOLDER_ID | Processed folder identifier |
| YOUR_DUPLICATES_FOLDER_ID | Duplicates folder identifier |
| YOUR_MANUAL_REVIEW_FOLDER_ID | Manual Review folder identifier |
| YOUR_PDF_PROCESSING_WORKFLOW_ID | Imported PDF Processing workflow |
| YOUR_INVOICE_AUTOMATION_WORKFLOW_ID | Imported Invoice Automation workflow |
| YOUR_TEST_DRIVE_FILE_ID | Optional test PDF identifier |

Assign the appropriate credentials to all integration nodes.

The test file identifier is only required when executing the manual testing paths.

## 7. Workflow Dependencies

Configure the Execute Sub-workflow nodes according to the following mapping:

| Parent Workflow | Target Workflow |
| --- | --- |
| OPS - Incoming Files | OPS - PDF Processing |
| OPS - Retry Failed Invoices | OPS - PDF Processing |
| OPS - PDF Processing | Ops Invoice Automation |

Verify the workflow input mappings after selecting each target workflow.

Ensure that the calling nodes wait for sub-workflow completion so that processing outcomes and failures can be handled correctly.

## 8. Error Handler Configuration

Open `OPS - Error Handler`.

Configure the Gmail credential and replace `operations@example.com` with the intended notification recipient.

In the workflow settings of the following workflows, select `OPS - Error Handler` as the designated error workflow:

- OPS - Incoming Files
- OPS - Retry Failed Invoices

These references were removed during sanitization because workflow identifiers are instance-specific.

## 9. Recovery Configuration

| Setting | Default Value |
| --- | --- |
| Scheduled execution interval | 30 minutes |
| Maximum automatic retries | 3 |
| Workflow execution timeout | 20 minutes |
| Stale retry threshold | 60 minutes |
| Initial retry count | 0 |
| Processing batch size | 1 |
| Timestamp timezone | America/Fortaleza |

Review the workflow timezone and timestamp expressions before deployment.

These settings were selected for the development environment and should be adjusted according to operational requirements.

## 10. Workflow Activation

Before publishing the workflows, verify that:

- [ ] All required credentials are connected.
- [ ] Google Drive folder references are correct.
- [ ] Google Sheets document and sheet references are correct.
- [ ] Spreadsheet column mappings are correct.
- [ ] Sub-workflow dependencies are configured.
- [ ] The Error Handler is assigned to the parent workflows.
- [ ] The notification recipient is configured.
- [ ] No unintended test data is pinned.
- [ ] The recovery queue contains no unintended test records.

Publish the workflows in dependency order, activating Incoming Files and Retry Failed Invoices last.

For self-hosted installations, n8n must remain running for automatic monitoring and scheduled recovery to operate.

## 11. Initial Smoke Test

Use the fictional documents provided in the [Sample Invoices](../examples/README.md) directory.

1. Upload a valid PDF to the Incoming folder.
2. Verify that the Incoming Files workflow detects the document.
3. Confirm that invoice information appears in Google Sheets.
4. Verify that the PDF moves to the Processed folder.
5. Upload the duplicate example as a separate Google Drive file.
6. Confirm that duplicate registration is prevented.
7. Upload the invalid invoice and verify Manual Review routing.
8. Review the n8n execution history for unexpected failures.

Allow each document to finish processing before uploading the next.

Use a dedicated demonstration environment when intentionally triggering processing failures.

## 12. Installation Validation

All five sanitized workflow definitions were successfully imported into an isolated n8n environment.

Functional, financial, and recovery tests were conducted in the original configured development environment.

Following the retry counter mapping improvement, the workflow definitions were sanitized and successfully revalidated.

Full end-to-end execution of the sanitized exports with newly configured credentials has not yet been independently validated.

## 13. Configuration References

- [n8n Documentation](https://docs.n8n.io/)
- [Workflow Import and Export](https://docs.n8n.io/workflows/export-import/)
- [Google OAuth2 Credentials](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/)
- [Sub-workflows](https://docs.n8n.io/flow-logic/subworkflows/)
- [Error Handling](https://docs.n8n.io/flow-logic/error-handling/)

## Related Documentation

- [System Architecture](architecture.md)
- [Business Rules](business-rules.md)
- [Technical Documentation](technical-documentation.md)
- [Test Matrix](../tests/test-matrix.md)
- [Project README](../README.md)