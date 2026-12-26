# UBT SQUAD — Cost-Efficient AI Architecture & Unit Economics

## 1. Core Architectural Principle

**One unified, configurable AI Teacher service** (`server/aiTeacherService.ts`) — NOT five separate agents or continuously running loops.
Every request passes through a single cost-controlled pipeline:

```text
Student Request
  → 1. Auth & Plan Check (Free vs PRO) + Daily Per-User Quota + Monthly Global Budget Guard
  → 2. Deterministic Short-Circuit (objective quiz grading & definition lookup = $0 API cost)
  → 3. Semantic/Hash Response Cache (Firebase + In-Memory LRU; normalized prompt + mode + topic/bookId)
  → 4. Compact Retrieval Context (only selected paragraph + current topic summary, max 1,200 input tokens; NEVER whole textbook or raw 50-turn history)
  → 5. Tiered Model Router:
        - Fast/Simple (Free & basic Teacher/Explain Again) → gemini-2.5-flash-lite
        - Standard Academic (Book Assistant / Socratic / Exam Coach) → gemini-2.5-flash
        - Complex Deep Diagnosis (PRO complex proofs only) → gemini-2.5-pro (capped output)
  → 6. Usage & Cost Logger (user, model, feature, inputTokens, outputTokens, estimatedUsd)
```

---

## 2. Free vs PRO Tier Matrix

| Feature / AI Mode | Free Plan (Базовый) | PRO Plan (2 490 ₸ / мес) | Model Tier |
|---|---|---|---|
| **Teacher Mode** (Объяснение темы) | ✅ 8 запросов / день | ✅ 100 запросов / день | Flash-Lite (Free) / Flash (PRO) |
| **Explain Again — Simple & Examples** | ✅ Включено в лимит | ✅ Безлимитно (в пределах Fair Use) | Flash-Lite |
| **Explain Again — Detailed / Step-by-step / Analogy / Exam** | 🔒 PRO | ✅ Полный доступ | Flash |
| **Socratic Mode** (Наводящие вопросы без спойлера ответа) | 🔒 PRO | ✅ Полный доступ | Flash |
| **Exam Coach Mode** (Разбор ошибок ҰБТ + адаптивные задания) | 🔒 PRO | ✅ Полный доступ | Flash |
| **Book Assistant Mode** (Объяснение выделенного фрагмента PDF) | ✅ 3 фрагмента / день | ✅ 80 фрагментов / день | Flash-Lite / Flash |
| **AI Visual Teacher** (Структурные схемы, таймлайны, графики) | 🔒 PRO | ✅ Полный доступ | Flash |
| **AI Knowledge Diagnosis & Personal Learning Memory** | 🔒 PRO | ✅ Полный доступ | Flash |

---

## 3. Token Consumption & Model Comparison

### Typical Request Profile (Strictly Capped)
- **System prompt + mode instructions:** ~320 tokens
- **Retrieved context (selected textbook passage or topic excerpt, truncated to 1,800 chars):** ~450 tokens
- **Rolling chat history (last 4 turns max, summarized):** ~350 tokens
- **User question:** ~80 tokens
- **Total Input:** **~1,200 tokens** (hard cap: 2,500 input tokens)
- **Total Output:** **~400 tokens** (hard cap: 700 tokens Free / 1,200 tokens PRO)

### Model Pricing Comparison (Standard Public API Rates, USD per 1M tokens)

| Model | Input ($ / 1M) | Output ($ / 1M) | Cost per 1,000 Requests (1.2k in / 0.4k out) | Recommended Role |
|---|---:|---:|---:|---|
| **Gemini 2.5 Flash-Lite** *(Primary Default)* | $0.10 | $0.40 | **$0.28 / 1,000 req** | Free Teacher, Simple Explain Again, Quick Book Glossary (75% of traffic) |
| **Gemini 2.5 Flash** *(PRO Reasoning)* | $0.30 | $2.50 | **$1.36 / 1,000 req** | Socratic, Exam Coach, Book Assistant Deep, Visual Teacher (23% of traffic) |
| **Gemini 2.5 Pro** *(Escalation Only)* | $1.25 | $10.00 | **$5.50 / 1,000 req** | Hard Olympiad / Complex Math Proofs only (<2% of traffic, PRO only) |

### Blended Cost per 1,000 Requests (Before & After Caching)
- **Blended uncached (75% Flash-Lite, 23% Flash, 2% Pro):** `$0.63 / 1,000 requests`
- **With 35% Cache Hit Rate** (popular ҰБТ topics, textbook paragraphs, definition lookups cached in Firestore/LRU): **`~$0.41 / 1,000 requests`**

---

## 4. Monthly Cost Estimates (100 / 1,000 / 10,000 MAU)

Assumptions: Average active student sends **45 AI requests/month** (free students ~25/mo, PRO students ~120/mo; blended 45 req/MAU).

| Scale (MAU) | Monthly Requests | Cache Hits (35%) | Billable Requests | Estimated AI API Cost / mo | Firebase + Hosting Infra / mo | Total Est. Operating Cost / mo |
|---:|---:|---:|---:|---:|---:|---:|
| **100 MAU** | 4,500 | 1,575 | 2,925 | **~$1.85** | $0–$5 (Free/Blaze minimal) | **~$2–$7 / mo** |
| **1,000 MAU** | 45,000 | 15,750 | 29,250 | **~$18.50** | ~$15–$35 (Firestore + Cloud Run) | **~$34–$54 / mo** |
| **10,000 MAU** | 450,000 | 157,500 | 292,500 | **~$185.00** | ~$120–$220 (Cloud Run + Firestore + Storage CDN) | **~$305–$405 / mo** |

> **Unit Economics Check:** At 2 490 ₸ (~$5 USD/month) per PRO subscription, even a **5% PRO conversion rate** at 1,000 MAU yields **$250/month revenue** vs **~$54/month total cost** — profitable from under 15 paying students!

---

## 5. Caching, Safety & Emergency Spending Controls

1. **Two-Level Cache:** In-memory LRU (`500` entries, 6-hour TTL) + Firestore `aiTeacherCache/{hash}` for non-personal textbook/topic explanations (`Teacher`, `Explain Again`, `Book Assistant`).
2. **Deterministic Grading:** Objective multiple-choice and numeric checks execute in TypeScript (`$0` API cost).
3. **Hard Token Limits:** `maxOutputTokens` enforced per mode (`650` Free / `1100` PRO); context trimmed before calling Gemini.
4. **Budget Guard & Emergency Kill-Switch:** Configurable `AI_MONTHLY_BUDGET_USD` (default `$50`) and `AI_TEACHER_EMERGENCY_STOP` env/admin toggle. When monthly tracked spend exceeds 100%, the service automatically serves cached responses or degrades gracefully with a clear message instead of accruing runaway bills.
5. **No Hallucinated Citations:** System prompt strictly forbids inventing page numbers, textbook quotes, or dates outside the supplied verified context; responses explicitly separate verified textbook facts from general guidance.
