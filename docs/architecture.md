# System Architecture

The invoice processing system is composed of five independent n8n workflows that communicate with each other and integrate with external Google services.

## High-Level Architecture

```mermaid
flowchart TD
    DRIVE[Google Drive - Incoming] --> ING[Incoming Files]
    TIMER[Schedule - 30 min] --> RETRY[Retry Failed Invoices]

    ING --> PDF[PDF Processing]
    RETRY --> PDF

    PDF <-->|Extraction| AI[Gemini API]
    PDF <-->|Registration| INV[Invoice Automation]

    INV --> DB[(Invoices)]
    PDF --> OUT[Google Drive - Output folders]

    ING --> LOG[(Error Logs)]
    RETRY <--> LOG

    ING -.-> ERR[Error Handler]
    RETRY -.-> ERR
    ERR --> EMAIL[Gmail]
```


## Architecture Overview

The Incoming Files workflow acts as the primary entry point, while the Retry Failed Invoices workflow provides scheduled recovery.

Both workflows reuse the PDF Processing component, avoiding duplication of document processing logic.

The Invoice Automation workflow centralizes business rules, duplicate detection, and financial record registration.

Google Sheets provides persistent operational storage for invoice records and recovery states.

The Error Handler operates independently, providing email notifications for unhandled failures in the configured parent workflows.

## Design Decisions

- Modular workflow architecture.
- Shared document processing logic.
- Centralized business rules.
- Persistent recovery state management.
- Separation between business exceptions and execution failures.
- Human intervention for unresolved exceptions.

Solid arrows represent normal processing, data exchange, and recovery paths. Dashed arrows represent unhandled execution failures.

## Invoice Processing Flow

The following diagram illustrates the invoice processing lifecycle, including data extraction, validation, duplicate detection, file organization, and exception handling.

```mermaid
flowchart TD
    A([PDF uploaded to Incoming]) --> B[Detect incoming file]
    B --> C{Is PDF?}

    C -->|No| D([Ignore file])
    C -->|Yes| E[Download document]

    E --> F[Extract data using Gemini]
    F --> G[Validate extracted data]

    G --> H{Valid invoice data?}

    H -->|No| I[Move to Manual Review]
    H -->|Yes| J[Call Invoice Automation]

    J --> K{Registration outcome}

    K -->|Already processed| L[Move to Processed]
    K -->|Duplicate| M[Move to Duplicates]
    K -->|Registered| N[Move to Processed]

    E -.->|Execution failure| O[Prepare error log]
    F -.->|Execution failure| O
    J -.->|Execution failure| O

    O --> P[Save error record]
    P --> Q[Set pending_retry]
    Q --> R([Scheduled recovery])

    I --> S([Manual intervention])
    M --> T([Duplicate handled])
    L --> U([Processing completed])
    N --> U
```

### Processing Outcomes

| Outcome | System Behavior |
| --- | --- |
| Registered | Creates an invoice record and moves the document to Processed |
| Already processed | Recognizes an existing registration without creating another record |
| Duplicate | Prevents duplicate registration and moves the document to Duplicates |
| Invalid data | Routes the document to Manual Review |
| Execution failure | Records the failure for scheduled recovery |
| Unsupported file | Excludes the file from PDF processing |

### Business Exceptions vs. Technical Failures

Business exceptions, such as duplicate invoices or invalid extracted information, are handled through defined processing outcomes.

Technical failures that interrupt document processing are captured in the error log and become eligible for automated recovery.

This distinction prevents unnecessary retries for documents that require business-level decisions or human intervention.

## Recovery State Machine

The recovery mechanism uses persistent states to track failed invoice processing attempts and determine the appropriate recovery action.

Each error record transitions between defined states according to execution outcomes, retry limits, and timestamp validation.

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

### State Definitions

| State | Description |
| --- | --- |
| `pending_retry` | The record is waiting for an eligible scheduled recovery attempt |
| `retrying` | A recovery attempt has been initiated |
| `resolved` | Processing has been successfully completed or an existing registration has been recognized |
| `manual_review` | Automated recovery has ended and human intervention is required |

### State Transition Rules

| Current State | Condition | Next State |
| --- | --- | --- |
| Initial failure | Processing error captured | `pending_retry` |
| `pending_retry` | Retry count below 3 | `retrying` |
| `retrying` | Invoice successfully registered | `resolved` |
| `retrying` | Invoice already processed | `resolved` |
| `retrying` | Technical failure and retry count below 3 | `pending_retry` |
| `retrying` | Technical failure and retry count reaches 3 | `manual_review` |
| `retrying` | Duplicate or other unsuccessful business outcome | `manual_review` |
| `retrying` | Timestamp older than 60 minutes | `manual_review` |
| `retrying` | Missing or invalid retry timestamp | `manual_review` |

### Recovery Execution Flow

```mermaid
flowchart TD
    A([Schedule - Every 30 minutes])

    A --> B[Get pending retry records]
    A --> C[Get retrying records]

    B --> D{Retry count below 3?}

    D -->|No| E([Skip record])
    D -->|Yes| F[Process next record]

    F --> G[Increment retry count]
    G --> H[Update retry timestamp]
    H --> I[Mark as retrying]
    I --> J[Call PDF Processing]

    J --> K{Processing outcome}

    K -->|Registered or already processed| L[Mark as resolved]
    K -->|Business exception| M[Mark as manual review]
    K -->|Execution error| N{Retry count reached 3?}

    N -->|No| O[Return to pending retry]
    N -->|Yes| M

    L --> P{More eligible records?}
    M --> P
    O --> P

    P -->|Yes| F
    P -->|No| Q([Batch completed])

    C --> R{Stale, missing or invalid timestamp?}
    R -->|Yes| S[Mark as manual review]
    R -->|No| T([Leave record unchanged])

    S --> U([Preserve retry history])
```

### Recovery Configuration

| Parameter | Value |
| --- | --- |
| Schedule interval | 30 minutes |
| Maximum automatic retries | 3 |
| Initial retry count | 0 |
| Processing batch size | 1 |
| Workflow execution timeout | 20 minutes |
| Stale retry threshold | 60 minutes |

### Recovery Guarantees and Limitations

The recovery mechanism is designed to:

- Limit automatic retry attempts.
- Preserve execution and recovery history.
- Avoid retrying resolved records.
- Escalate unresolved business exceptions.
- Detect interrupted processing attempts.
- Reuse existing document processing logic.

These guarantees apply to the implemented state transitions under the tested execution conditions.

The current Google Sheets implementation does not provide atomic state transitions or distributed locking. Concurrent execution scenarios remain a known architectural limitation.
