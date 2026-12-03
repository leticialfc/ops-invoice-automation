# Sample Invoices

This directory contains fictional invoice documents for demonstrating the invoice processing automation system.

All documents are intended exclusively for testing and demonstration purposes.

## Available Documents

| Document | Scenario | Expected Outcome |
| --- | --- | --- |
| [Pending Invoice](01-pending-invoice.pdf) | Valid unpaid invoice | Processed |
| [Paid Invoice](02-paid-invoice.pdf) | Valid paid invoice | Processed |
| [Duplicate Invoice](03-duplicate-invoice.pdf) | Duplicate of the first invoice | Duplicates |
| [Invalid Invoice](04-invalid-invoice.pdf) | Invoice with a zero amount | Manual Review |

## Testing Instructions

1. Ensure all workflows and credentials are correctly configured.
2. Use a dedicated demonstration environment.
3. Upload the documents to the Incoming folder in numerical order.
4. Allow each document to finish processing before uploading the next.
5. Verify the invoice records and document destinations.

Upload the duplicate document as a separate Google Drive file to test duplicate detection.

The expected outcomes assume that no matching demonstration records exist before the first upload.

These documents have been prepared for demonstration purposes. Their end-to-end processing outcomes have not yet been independently validated.

## Related Documentation

- [Setup Guide](../docs/setup-guide.md)
- [Business Rules](../docs/business-rules.md)
- [Test Matrix](../tests/test-matrix.md)
- [Project README](../README.md)