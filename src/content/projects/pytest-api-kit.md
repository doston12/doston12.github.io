---
name: pytest-api-kit
tagline: A starter framework for API tests with parallel runs, typed clients and readable failures.
technologies: [Python, pytest, pytest-xdist, httpx, pydantic]
status: maintained
role: Author
links:
  repo: https://github.com/samcarter/pytest-api-kit
order: 2
---

> PLACEHOLDER project.

## Overview

A small, opinionated template for API test suites.

## Problem

Most API suites start as a folder of scripts and become slow, flaky and order-dependent.

## How to use

```bash
pip install pytest-api-kit
pytest-api-kit init my-tests
cd my-tests && pytest -n auto
```
