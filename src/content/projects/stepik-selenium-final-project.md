---
name: stepik_selenium_course_final_project
tagline: "UI tests built with the Page Object Model: pytest parametrization, setup and teardown, custom markers and a --language option for the browser."
covers: A clean page-object layout for Selenium suites, run from a GitHub Actions workflow.
technologies: [Python, Selenium, pytest, GitHub Actions]
status: archived
role: Author
links:
  repo: https://github.com/doston12/stepik_selenium_course_final_project
order: 2
featured: true
preview:
  kind: checks
  bar: "pytest -v --language=en -m need_review"
  badge: POM
  rows:
    - { name: "test_main_page::test_guest_can_go_to_login_page", status: PASS }
    - { name: "test_main_page::test_guest_cant_see_product_in_basket", status: PASS }
    - { name: "test_basket::[promo=offer0]", status: PASS }
    - { name: "test_negative_waiting", status: PASS }
    - { name: "pages/ base · main · login · basket · item", status: POM, tone: eq }
---

## Overview

The final project of a Stepik course on test automation with Python and Selenium. The suite uses the
Page Object Model, with one page class per screen (`base`, `main`, `login`, `basket`, `item`) and the
tests kept free of locators.

## Problem

UI suites quickly become hard to maintain when tests talk to the page directly. This project shows a
clean structure for Selenium tests: page objects, pytest parametrization, setup and teardown, custom
markers, and a `--language` command-line option that starts the browser in a chosen language.

## How to use

1. Install the dependencies: `pip install -r requirements.txt`.
2. Run the reviewed tests: `pytest -v --tb=line --language=en -m need_review`.
