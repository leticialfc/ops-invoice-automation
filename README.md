# Intelligent Invoice Processing & Operations Automation

**An end-to-end, AI-assisted invoice processing system with automated validation, duplicate prevention, and failure recovery.**

![n8n](https://img.shields.io/badge/n8n-Workflow_Automation-EA4B71)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E)
![Node.js](https://img.shields.io/badge/Node.js-Utilities-339933)
![Gemini](https://img.shields.io/badge/Google-Gemini_AI-4285F4)
![Google Sheets](https://img.shields.io/badge/Google-Sheets-34A853)
![Status](https://img.shields.io/badge/Status-Portfolio_Project-blue)

## Overview

Inspired by a real operational challenge encountered during my experience as a Front of House Manager, this project explores how automation, artificial intelligence, and software engineering can improve repetitive financial and administrative processes.

The system transforms incoming PDF invoices into structured financial records, applies business rules, organizes documents, and automatically recovers from eligible processing failures.

Built as an independent portfolio project, it combines my background in software engineering with hands-on experience in business operations and process improvement.

## Project at a Glance

| Metric | Result |
| --- | --- |
| Modular workflows | 5 |
| External API integrations | 4 |
| Documented business rules | 47 |
| Documented test scenarios | 47 |
| Prioritized test scenarios | 7/7 passed |
| Sanitized workflow import validation | 5/5 passed |
| Automatic recovery interval | 30 minutes |
| Maximum retry attempts | 3 |

## The Business Problem

Manual invoice processing requires repetitive document organization, financial data entry, payment status verification, and exception management.

These activities create administrative overhead and increase the risk of inconsistent records, duplicate registrations, and unresolved processing failures.

This project addresses these challenges through a structured automation system that maintains operational visibility and human oversight.

## Key Features

- **Automated ingestion:** Detects incoming PDF documents in Google Drive.
- **AI-assisted extraction:** Converts invoice documents into structured financial data using Google Gemini.
- **Data validation:** Applies strict validation rules before registration.
- **Duplicate prevention:** Distinguishes duplicate invoices from previously processed files.
- **Financial decision rules:** Identifies outstanding payment actions.
- **Document organization:** Routes files to Processed, Duplicates, or Manual Review folders.
- **Automated recovery:** Retries eligible failures with a maximum of three attempts.
- **Persistent recovery states:** Tracks retry counters, timestamps, and processing outcomes.
- **Interrupted execution detection:** Identifies stale or invalid recovery states.
- **Error notifications:** Sends email alerts for unhandled workflow failures.

## System Architecture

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

The system separates responsibilities across five interconnected workflows.

| Workflow | Responsibility |
| --- | --- |
| Incoming Files | Document ingestion and processing orchestration |
| PDF Processing | AI extraction, validation, and file routing |
| Invoice Automation | Business rules, duplicate detection, and registration |
| Retry Failed Invoices | Automated recovery and exception escalation |
| Error Handler | Centralized execution failure notifications |

See the [Architecture Documentation](docs/architecture.md) for detailed diagrams and processing flows.

## Error Recovery

The recovery mechanism uses persistent states to manage failed processing attempts.

```mermaid
stateDiagram-v2
    [*] --> pending_retry: Initial failure
    pending_retry --> retrying: Scheduled retry
    retrying --> pending_retry: Attempts remaining
    retrying --> resolved: Success
    retrying --> manual_review: Limit, exception or stale retry
    resolved --> [*]
    manual_review --> [*]
```

Previously registered invoices can be recognized during recovery without creating additional financial records.

This design combines bounded retries, persistent state management, duplicate detection, and human-in-the-loop exception handling.

## Project in Action

### Intelligent Document Processing

AI-assisted invoice extraction, validation, and automated document routing.

![PDF Processing Workflow](assets/screenshots/02-pdf-processing.png)

### Automated Error Recovery

Scheduled recovery with bounded retries, persistent states, and manual review escalation.

![Error Recovery Workflow](assets/screenshots/04-error-recovery.png)

### Operational Results

Structured invoice records with automated payment action indicators.

![Invoice Records](assets/screenshots/05-invoice-records.png)

For a complete visual walkthrough of all five workflows and their operational outputs, see the [Project Demonstration](docs/demo.md).

## Technology Stack

| Technology | Purpose |
| --- | --- |
| n8n | Workflow orchestration and scheduling |
| JavaScript | Business logic and data transformation |
| Node.js | Inspection, sanitization, and validation utilities |
| Google Gemini API | AI-assisted document extraction |
| Google Drive API | Document storage and organization |
| Google Sheets API | Operational data storage |
| Gmail API | Error notifications |

## Testing & Validation

The system was tested across invoice registration, financial decision rules, duplicate detection, error handling, and automated recovery.

The public workflow exports were also validated for:

- Structural integrity.
- Sanitization reproducibility.
- Removal of known private references.
- Successful import into an isolated n8n environment.

See the [Test Matrix](tests/test-matrix.md) for individual test results, pending scenarios, and business rule traceability.

## Getting Started

1. Set up an n8n instance.
2. Configure the required Google API credentials.
3. Create the Google Drive folders and Google Sheets structure.
4. Import the five workflow definitions from `workflows/`.
5. Configure resource identifiers and workflow dependencies.
6. Test the system with fictional invoice documents before activation.

For detailed instructions, see the [Installation & Configuration Guide](docs/setup-guide.md).

## Documentation

| Document | Description |
| --- | --- |
| [Case Study](docs/case-study.md) | Business context, design decisions, challenges, and intended impact |
| [System Architecture](docs/architecture.md) | Architecture diagrams, processing flows, and recovery states |
| [Business Rules](docs/business-rules.md) | Validation criteria, financial logic, and operational requirements |
| [Setup Guide](docs/setup-guide.md) | Installation, credentials, configuration, and initial testing |
| [Technical Documentation](docs/technical-documentation.md) | Comprehensive technical reference |
| [Test Matrix](tests/test-matrix.md) | Test scenarios, results, and requirements traceability |
| [Project Demonstration](docs/demo.md) | Workflow screenshots and operational results |
| [Sample Invoices](examples/README.md) | Fictional invoice documents and demonstration instructions |

## Repository Structure

```text
ops-invoice-automation/
├── workflows/    # Sanitized n8n workflow definitions
├── scripts/      # Inspection and validation utilities
├── docs/         # Technical and business documentation
├── tests/        # Test matrix and validation records
├── examples/     # Demonstration data
├── assets/       # Visual documentation
├── .gitignore
└── README.md
```

## Limitations & Future Improvements

The current implementation is a small-scale automation prototype, not a production-certified financial system.

Potential improvements include PostgreSQL integration, transactional duplicate prevention, stronger concurrency control, adaptive retry policies, automated regression testing, and an operational monitoring dashboard.

The sanitized workflows have been successfully imported into an isolated environment. Full end-to-end execution with newly configured credentials remains to be independently validated.

## Security & Privacy

Public workflow definitions have been sanitized to remove known private references and instance-specific configuration.

Original backups, credentials, and sensitive configuration are excluded from version control.

Only fictional or appropriately anonymized information should be used for public demonstrations.

## About This Project

This project demonstrates the intersection of software engineering, workflow automation, artificial intelligence, and business process improvement.

Its focus is not simply automating individual tasks, but designing a maintainable operational system that considers data integrity, reliability, exception handling, and business requirements.