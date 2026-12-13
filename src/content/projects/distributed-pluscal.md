---
name: DistributedPlusCal2
tagline: A translator for Distributed PlusCal, an extension of the PlusCal language for distributed algorithms, built during my research internship at INRIA.
covers: Writing distributed algorithms in PlusCal and translating them to TLA+ for formal verification.
technologies: [Java, TLA+, PlusCal, Ant]
status: archived
role: Contributor (research internship)
links:
  repo: https://github.com/doston12/DistributedPlusCal2
order: 3
featured: true
preview:
  kind: terminal
  bar: "~/DistributedPlusCal2 — zsh"
  badge: "TLA+"
  tree:
    - { text: "▾ DistributedPlusCal2", open: true }
    - { text: " ▸ src/" }
    - { text: " ▸ dist/" }
    - { text: " ▾ examples/", open: true }
    - { text: "   2PhaseCommit.tla", active: true }
    - { text: "  customBuild.xml" }
  lines:
    - { prompt: true, text: "ant -f customBuild.xml dist" }
    - { prompt: true, text: "java -cp dist/tla2tools.jar \\" }
    - { text: "    distpcal.trans -label \\" }
    - { text: "    examples/2PhaseCommit.tla" }
  summary: "═══ Distributed PlusCal → TLA+ ═══"
---

## Overview

Distributed PlusCal extends the PlusCal algorithm language with constructs for distributed systems.
This repository contains the translator that turns a Distributed PlusCal specification into TLA+, so
it can be checked with the TLC model checker.

## Problem

Distributed algorithms are hard to test: failures depend on timing and message ordering. Formal
specification and model checking find those bugs before any code is written, and a PlusCal-style
language makes the specifications readable for engineers.

## How to use

1. Build the tools with Java 11: `ant -f customBuild.xml compile`, then `ant -f customBuild.xml dist`.
2. Translate a specification: `java -cp dist/tla2tools.jar distpcal.trans -label examples/2PhaseCommit.tla`.
3. Check the generated TLA+ with TLC.
