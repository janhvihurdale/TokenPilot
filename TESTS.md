# TokenPilot — Test Documentation

## 1. Overview

This document describes the test scenarios used to verify TokenPilot's cost calculation logic and application behavior.

## 2. Cost Engine Tests

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| CE-01 | Calculate input token cost | Correct input cost is returned. |
| CE-02 | Calculate output token cost | Correct output cost is returned. |
| CE-03 | Calculate total monthly cost | Input and output costs are combined correctly. |
| CE-04 | Apply caching optimization | Eligible cached tokens receive the configured discount. |
| CE-05 | Apply batch optimization | Eligible batch requests use the configured batch pricing. |
| CE-06 | No optimization applied | Original cost remains unchanged. |

## 3. AI Intake Validation Tests

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| AI-01 | Valid structured AI response | Response passes schema validation. |
| AI-02 | Invalid or incomplete AI response | Validation rejects the response and requests correction or manual input. |

## 4. API Tests

| Test ID | Test Scenario | Expected Result |
|---|---|---|
| API-01 | Backend health endpoint | Returns a successful health response. |
| API-02 | Save usage record | Usage record is stored in Supabase. |
| API-03 | Retrieve usage records | Previously saved records are returned. |
| API-04 | Submit demo request | Lead information is processed by the backend. |

## 5. Manual Testing

The following areas should also be checked manually:

- Navigation between application pages.
- Workload form input and validation.
- Cost analyzer calculations.
- Model comparison display.
- Dashboard data display.
- Usage history.
- Demo request form validation.
- Responsive layout on mobile and desktop.

## 6. Test Execution Status

Test cases should be executed and their actual results recorded before submission.

| Status | Meaning |
|---|---|
| PASS | Test executed successfully. |
| FAIL | Test executed but