---
title: Testing an LLM feature when there is no single right answer
description: How to build an evaluation set, write checks that tolerate variation, and still catch real regressions in an AI feature.
pubDate: 2026-11-20
topics: [ai-qa, sdet]
---

> PLACEHOLDER post. Replace with your own writing.

Classic assertions compare output to one expected value. An LLM feature gives a different, often
equally valid, answer each run. So the question changes from "is it equal?" to "is it acceptable?".

## Build an evaluation set first

Collect real inputs, label what a good answer must contain and must never contain, and keep the
set in version control next to the code.

## Write checks that tolerate variation

```python
def test_summary_mentions_refund_policy(llm):
    answer = llm.summarise(TICKET_1042)
    assert "refund" in answer.lower()
    assert "guarantee" not in answer.lower()  # we never promise guarantees
```

## Track the trend, not one run

Run the suite several times and watch the pass rate per case over time. A case that drops from
always passing to sometimes failing is your regression signal.
