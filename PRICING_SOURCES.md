# TokenPilot — LLM Pricing Sources

## 1. Overview

TokenPilot uses published LLM API pricing information to estimate model usage costs.

Pricing is expressed in USD per one million tokens unless otherwise specified.

Prices can change over time. The application should be updated whenever providers revise their pricing.

## 2. Official Provider Pricing References

| Provider | Official Pricing Documentation |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral AI | https://mistral.ai/pricing/ |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing |
| Together AI | https://www.together.ai/pricing |

## 3. Pricing Methodology

The application estimates costs using:

- Input tokens
- Output tokens
- Requests per month
- Model-specific input and output rates
- Eligible caching discounts
- Eligible batch processing discounts

## 4. Pricing Assumptions

- All estimates use USD.
- Standard API pricing is the baseline.
- Discounts are applied only when the workload qualifies.
- Committed capacity discounts are treated as an assumed 20% discount where applicable, not a verified universal provider rate.
- Actual provider billing may differ due to additional services, taxes, context length, and pricing changes.

## 5. Verification and Maintenance

Pricing information should be checked against official provider documentation before each release.

Each pricing update should record:

- Provider name
- Model name
- Input price
- Output price
- Pricing source URL
- Date verified

## 6. Disclaimer

TokenPilot provides estimated costs for planning and comparison purposes. It does not guarantee actual provider billing amounts.

Users should consult the official provider pricing pages before making purchasing decisions.
