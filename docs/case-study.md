# Case Study — Intelligent Invoice Processing Automation

## Project Overview

An intelligent invoice processing automation system designed to reduce repetitive administrative work, improve financial data consistency, and provide reliable operational recovery mechanisms.

**Project type:** Independent portfolio project inspired by professional experience

**Role:** Workflow Automation, Software Engineering, and Business Process Analysis

**Tools:** n8n, JavaScript, Node.js, Google Gemini, Google Drive, Google Sheets, Gmail

## Background

During my experience as a Front of House Manager at a private members' club, I worked closely with daily operational and administrative processes, including supplier management, invoice organization, and financial reporting.

One of the recurring challenges was invoice processing. The process involved approximately 50 invoices per month, requiring repetitive document organization and manual data entry.

My previous experience in software engineering allowed me to identify this workflow as an opportunity for automation.

Inspired by that operational challenge, I developed an independent portfolio project exploring how workflow automation, AI-assisted document extraction, and software engineering principles could be combined to create a more structured and reliable invoice processing system.

## The Problem

The manual invoice processing workflow required several repetitive steps:

1. Receiving invoice documents.
2. Organizing files in Google Drive.
3. Reviewing invoice information.
4. Manually entering financial data into spreadsheets.
5. Identifying outstanding payments.
6. Investigating duplicate records and processing issues.

This approach created several operational challenges:

- Repetitive administrative workload.
- Risk of manual data entry errors.
- Potential duplicate invoice registrations.
- Limited visibility into processing failures.
- Dependence on manual follow-up.
- Difficulty maintaining consistent document organization.

## The Objective

The objective was to design a system that could automate routine invoice processing while maintaining data integrity, operational visibility, and human oversight.

The solution needed to:

- Process incoming documents automatically.
- Extract and validate financial information.
- Prevent unnecessary duplicate registrations.
- Identify outstanding payment actions.
- Organize documents according to processing outcomes.
- Recover from eligible technical failures.
- Escalate unresolved exceptions for human review.

## The Solution

I designed a modular automation system composed of five interconnected n8n workflows.

A PDF uploaded to Google Drive initiates the processing lifecycle. The system extracts invoice information using Google Gemini, validates the structured data, checks existing financial records, and registers eligible invoices in Google Sheets.

Documents are then organized into dedicated folders according to their processing outcomes.

Instead of treating failures as an afterthought, I implemented a persistent error logging and recovery mechanism that tracks processing states, retry attempts, and execution timestamps.

Unresolved exceptions are escalated for manual review, while unhandled workflow failures generate email notifications.

## Key Design Decisions

### Modular Architecture

I separated document ingestion, PDF processing, invoice registration, error notifications, and recovery into dedicated workflows.

This approach improves maintainability and allows the initial ingestion and recovery processes to reuse the same document processing logic.

### AI-Assisted Data Extraction

Google Gemini is used to transform unstructured invoice documents into structured financial information.

Validation rules are applied before registration to reduce the risk of accepting incomplete or incorrectly formatted data.

### Duplicate Prevention

The system checks invoice numbers and supplier names against existing records.

It also compares Google Drive file identifiers to distinguish duplicate documents from previously processed files.

This distinction is particularly important when recovering from failures that occur after financial registration.

### Controlled Error Recovery

Failed processing attempts are recorded in a centralized error log.

The recovery workflow runs every 30 minutes, tracks retry attempts, and limits automatic recovery to three attempts.

Interrupted recovery operations are detected through timestamp validation and escalated for human intervention.

### Accessible Operational Infrastructure

Google Sheets was selected as the initial operational data store because of its accessibility and familiarity to non-technical users.

This reduces infrastructure complexity while providing a practical interface for reviewing invoice records and processing exceptions.

## Technical Challenges

### Handling Partial Processing Failures

One of the main challenges was ensuring that a recovery attempt would not create a duplicate financial record if the original invoice had already been registered.

The solution distinguishes between duplicate documents and previously processed files, allowing eligible recovery operations to complete without unnecessary registration.

### Preventing Uncontrolled Retries

The recovery mechanism uses persistent processing states, retry counters, and timestamps to control the recovery lifecycle.

Records that exceed the retry limit or remain in an interrupted processing state are escalated for manual review.

### Preserving Recovery Information

During testing, an inconsistency was observed in the persisted retry counter after successful recovery.

I investigated the execution data and spreadsheet output, then updated the resolution workflow to explicitly preserve the incremented retry counter.

Subsequent testing confirmed the expected counter value and successful recovery without creating an additional financial record.

The original cause of the inconsistency was not conclusively established.

### Preparing the System for Public Distribution

The original workflow definitions contained environment-specific configuration and private resource references.

I developed Node.js utilities to inspect, sanitize, and validate the workflow exports.

The sanitized definitions preserve the workflow structure while removing known private references and replacing external resource identifiers with configurable placeholders.

## Validation and Results

The implementation includes:

- 5 modular automation workflows.
- 47 documented business and operational rules.
- 47 documented test scenarios.
- 4 detailed architecture and process diagrams.
- 3 Node.js inspection and validation utilities.
- A scheduled recovery mechanism with bounded retry attempts.
- Persistent operational records and recovery states.

All seven prioritized business and recovery test scenarios were successfully validated during development.

All five sanitized workflows passed structural validation, known private reference validation, and isolated n8n import testing.

The complete test matrix documents both validated and pending scenarios.

## Business Value

The solution is designed to reduce repetitive administrative work, improve consistency in financial records, and provide greater visibility into operational failures.

By automating routine processing, operational teams can spend less time on document organization and manual data entry and more time reviewing exceptions and making business decisions.

These benefits represent the intended business value of the system. Actual time savings, financial impact, and production performance have not been independently measured for this portfolio implementation.

## Limitations and Future Opportunities

The current implementation is designed for small-scale operational environments and demonstration purposes.

Future improvements could include:

- Migration to PostgreSQL.
- Transactional duplicate prevention.
- Improved concurrency control.
- Adaptive retry strategies.
- Automated regression testing.
- A dedicated operational dashboard.
- Containerized deployment and continuous integration.

## Key Takeaways

This project reflects the intersection of my experience in software engineering and business operations.

It demonstrates my ability to identify operational inefficiencies, translate business requirements into technical solutions, design reliable automation workflows, investigate unexpected behavior, and document systems for maintainability and reuse.

Rather than focusing exclusively on automating individual tasks, I approached the challenge as an end-to-end operational process requiring both technical reliability and business understanding.

## Supporting Documentation

- [System Architecture](architecture.md)
- [Business Rules](business-rules.md)
- [Test Matrix](../tests/test-matrix.md)
- [Project README](../README.md)