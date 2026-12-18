# What would a cheaper public demo save?

On 18 December 2026, [OpenRouter’s model catalog](https://openrouter.ai/api/v1/models) priced GPT-5.6 Luna at twice the rates in [Veritrace’s model picker](../../lib/run-config.ts). Switching to GPT-6 Luna cuts the sample token workload below from $4.40 to $2.00 per 1,000 workloads, and GPT-OSS-20B drops it to $0.56. Search is billed separately – default Exa Auto search costs $0.21 before follow-ups for five claims with two questions each.

## Token costs

Prices are from OpenRouter’s catalog in USD per million tokens. The last column prices 1,000 workloads of 10,000 uncached input tokens and 2,000 billed output tokens. This isolates model pricing only – a full check can make multiple model calls and adds separate search charges.

| OpenRouter model                | Input | Output | Per 1k (USD) |
| ------------------------------- | ----: | -----: | -----------: |
| inclusionai/ling-3.0-flash      | 0.021 |  0.063 |        0.336 |
| openai/gpt-oss-20b              | 0.030 |  0.130 |        0.560 |
| qwen/qwen3.7-flash              | 0.030 |  0.130 |        0.560 |
| mistralai/mistral-5-nano        | 0.042 |  0.120 |        0.660 |
| deepseek/deepseek-v4-flash-0731 | 0.060 |  0.180 |        0.960 |
| openai/gpt-5-nano               | 0.050 |  0.400 |        1.300 |
| google/gemini-2.5-flash-lite    | 0.100 |  0.400 |        1.800 |
| openai/gpt-6-luna               | 0.100 |  0.500 |        2.000 |
| openai/gpt-6-luna-pro           | 0.100 |  0.500 |        2.000 |
| openai/gpt-5.6-luna             | 0.200 |  1.200 |        4.400 |

## Models to test

Run GPT-6 Luna, GPT-OSS-20B and Ling 3.0 Flash against the GPT-5.6 Luna baseline on the [same claims](../../evals/README.md) and evidence. Compare verdict accuracy, citation support, malformed responses and total billed cost per completed check, including retries.

## Search and spending controls

[Exa Starter](https://exa.ai/pricing/) includes $10 in monthly credits without a payment method. Default [Auto search](../../lib/exa.ts) costs $7 per 1,000 requests at the base rate: with [five claims and two questions each](../../lib/run-config.ts), [three initial searches per question](../../lib/pipeline/resolve.ts) cost $0.21 before follow-ups.

For a public demo, keep Exa on Starter with no payment method and use a dedicated [OpenRouter key with a credit limit](https://openrouter.ai/blog/llm-api-key-leaked/) that [allows only GPT-6 Luna](https://openrouter.ai/docs/guides/features/guardrails/overview). [Direct OpenAI keys](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform) also support monthly hard limits where available, though switching providers requires changing [model IDs](../../lib/run-config.ts) and leaves Exa spending unchanged.
