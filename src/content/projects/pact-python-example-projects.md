---
name: pact-python-example-projects
tagline: "Runnable pact-python examples: a consumer contract test and provider verification for GET /orders, then the same flow through a Pact Broker."
covers: Different contract-testing strategies, with the pros and cons of each explained.
technologies: [Python, pytest, Pact, Pact Broker, Docker]
status: active
role: Author
links:
  repo: https://github.com/doston12/pact-python-example-projects
order: 1
featured: true
preview:
  kind: terminal
  bar: "~/pact-python-example-projects — zsh"
  badge: "● pact"
  tree:
    - { text: "▾ pact-python-examples", open: true }
    - { text: " ▾ simple_get_example/", open: true }
    - { text: "   consumer/" }
    - { text: "   provider/", active: true }
    - { text: " ▸ simple_get_broker_example/" }
    - { text: "  docker-compose.pact-broker.yml" }
  lines:
    - { prompt: true, text: "pytest simple_get_broker_example -q" }
    - { tag: "[consumer]", ok: true, text: "pact for GET /orders written" }
    - { tag: "[broker]  ", ok: true, text: "pact published" }
    - { tag: "[provider]", ok: true, text: "verified against provider" }
  summary: "═══ contract verified · consumer ⇄ provider ═══"
---

## Overview

A collection of separate pact-python example projects. Each example lives in its own Python package,
so it can be run on its own.

- `simple_get_example`: a consumer contract test and provider verification for `GET /orders`, using
  local pact files.
- `simple_get_broker_example`: the same flow, but the consumer publishes the pact to a Pact Broker
  and the provider verifies it from there.

## Problem

Consumer-driven contract testing is easy to describe and harder to start with. These examples show
each strategy in a small, runnable form, with the pros and cons of each one explained, so a team can
pick the right one before adding contract tests to a real service.

## How to use

1. Install an example's dependencies: `python3 -m pip install -r simple_get_example/requirements.txt`.
2. Run the consumer and provider tests: `python3 -m pytest simple_get_example/consumer simple_get_example/provider -q`.
3. For the broker flow, start a local Pact Broker with
   `docker compose -f docker-compose.pact-broker.yml up -d`, then follow the README in the repository.
