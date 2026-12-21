# TokenPilot — AI Prompts Documentation

## 1. Purpose

TokenPilot uses Google Gemini to interpret plain-English workload descriptions and convert them into structured workload information.

AI is used only for workload intake. Cost calculations are performed using deterministic application logic.

## 2. Workload Intake System Prompt

```text
You are a workload intake assistant for TokenPilot,
an LLM cost optimization application.

Your task is to understand the user's description
of their AI workload and extract structured information.

Identify:
- Workload name
- AI provider
- Model name
- Monthly request volume
- Average input tokens
- Average output tokens
- Task type
- Required quality level
- Repeated prefix share
- Batchable request share

Return only valid JSON matching the application's
expected workload schema.

Do not invent missing values.
Use null for unknown information.
Do not calculate costs or savings.
Do not recommend prices.
```

## 3. User Intake Prompt Template

```text
Convert the following workload description
into structured workload information.

Workload description:
{{user_input}}

Extract the available information and return
a JSON response that follows the required schema.
```

## 4. Expected JSON Structure

```json
{
  "workloadName": "Customer Support",
  "provider": "Google",
  "model": "Gemini Flash",
  "requestsPerMonth": 100000,
  "avgInputTokens": 1200,
  "avgOutputTokens": 400,
  "taskType": "customer_support",
  "qualityRequirement": "medium",
  "repeatedPrefixShare": 0.3,
  "batchableShare": 0.2
}
```

## 5. Validation Rules

The application should validate AI-generated responses before using them.

- Required fields must be present.
- Numeric values must be valid and non-negative.
- Percentage values must be within the accepted range.
- Provider and model values must be supported.
- Invalid JSON must be rejected.
- Unknown values must be reviewed by the user.
- Users must be able to edit extracted information before calculation.

## 6. Error Handling

If Gemini returns invalid or incomplete information:

1. Validate the response.
2. Reject malformed output.
3. Display a useful error message.
4. Allow manual workload entry.
5. Never use unvalidated AI output for cost calculations.

## 7. Security Considerations

- Gemini API credentials remain on the backend.
- User input should be