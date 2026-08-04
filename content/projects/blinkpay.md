<!-- DRAFT: structure is real, prose is a starting point. Edit freely -
     this file is the whole modal body, no code changes needed. -->

## Overview

A payments platform built to behave like infrastructure rather than a demo — the
interesting problem was never "move money from A to B", it was what happens when
the third step of a five-step transfer fails and the first two have already
committed.

Simulated throughput sits at **10,000+ transactions per minute** across the
wallet and settlement paths.

## Architecture

Turborepo monorepo, split into services that can fail independently:

- **API gateway** — Next.js, handles auth and request shaping
- **Ledger service** — Go, owns the double-entry ledger and is the only writer to
  the balances tables
- **Worker pool** — Go, drains a Redis queue and performs the actual transfers
- **Inter-service transport** — gRPC, so the contract is generated rather than
  described in a wiki

PostgreSQL is the system of record. Nothing outside the ledger service writes to
it directly.

## Handling failure

Payments are queued rather than executed inline. A worker claims a job, attempts
the transfer, and on failure re-queues it with **exponential backoff**. A
transfer is idempotent on its request ID, so a retry that races a slow success
cannot double-spend.

> TODO: add the reconciliation pass — how orphaned intents get swept up, and how
> often it runs.

## Auth

Next-Auth issuing JWTs, chosen so the ledger service can verify a request
without a round trip back to the gateway.

## What I would do differently

TODO — a paragraph here on what you'd change with hindsight reads better to
anyone technical than another list of features.
