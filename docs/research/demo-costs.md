# What would a cheaper public demo save?

On 18 December 2026, [OpenRouter’s model catalog](https://openrouter.ai/api/v1/models) priced GPT-5.6 Luna at twice the rates in [the previous picker](https://github.com/noah-art3mis/veritrace/blob/2ada67561da068d372cfd52756d78758755c1ff0/lib/run-config.ts). At those rates, 1,000 sample token workloads cost $4.40 on GPT-5.6 Luna, compared with $2.00 on GPT-6 Luna, $0.96 on DeepSeek V4 Flash 0731 and $0.66 on Mistral 5 Nano (the three models now funded in the public demo), or $0.56 on GPT-OSS-20B. Search is billed separately – default Exa Auto search costs $0.21 per check before follow-ups.

## Token costs

Rates are from OpenRouter’s catalog in USD per million tokens. The last column prices 1,000 workloads of 10,000 uncached input tokens and 2,000 billed output tokens, isolating model cost only – a full check can make multiple model calls and adds search charges.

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

[Exa Starter](https://exa.ai/pricing/) includes $10 in monthly credits. Default [Auto search](../../lib/exa.ts) costs $7 per 1,000 requests at the base rate: [five claims with two questions each](../../lib/run-config.ts) and [three initial searches per question](../../lib/pipeline/resolve.ts) cost $0.21 per check before follow-ups.

To cap public demo spend, keep Exa on Starter with no payment method and use a dedicated [OpenRouter key with a credit limit](https://openrouter.ai/blog/llm-api-key-leaked/) [restricted to GPT-6 Luna, Mistral 5 Nano and DeepSeek V4 Flash 0731](https://openrouter.ai/docs/guides/features/guardrails/overview). [Direct OpenAI keys](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform) also support monthly hard limits where available, though switching providers requires changing [model IDs](../../lib/run-config.ts) and leaves Exa spend unchanged.
