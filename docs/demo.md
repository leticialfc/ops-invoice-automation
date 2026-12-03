# Project Demonstration

This document provides a visual overview of the implemented automation workflows and their operational results.

All screenshots represent the development environment using demonstration data.

## 1. Incoming Files

Automated document detection, PDF filtering, processing orchestration, and error logging.

![Incoming Files Workflow](../assets/screenshots/01-incoming-files.png)

## 2. PDF Processing

AI-assisted document extraction, data validation, invoice registration, and file routing.

![PDF Processing Workflow](../assets/screenshots/02-pdf-processing.png)

## 3. Invoice Automation

Duplicate detection, financial decision rules, and invoice registration.

![Invoice Automation Workflow](../assets/screenshots/03-invoice-automation.png)

## 4. Automated Error Recovery

Scheduled retries, persistent recovery states, retry limits, and interrupted execution detection.

![Error Recovery Workflow](../assets/screenshots/04-error-recovery.png)

## 5. Invoice Records

Structured financial records generated and maintained in Google Sheets.

![Invoice Records](../assets/screenshots/05-invoice-records.png)

## 6. Error Logs

Centralized processing errors, recovery attempts, timestamps, and manual review reasons.

![Error Logs](../assets/screenshots/06-error-logs.png)

The `test_completed` status was manually assigned to selected development test records. It is not an official state of the automated recovery mechanism.

## 7. Centralized Error Handler

Email notifications for unhandled workflow execution failures.

![Error Handler Workflow](../assets/screenshots/07-error-handler.png)

---

[Back to Project README](../README.md)