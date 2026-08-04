<!-- DRAFT: structure is real, prose is a starting point. Edit freely -
     this file is the whole modal body, no code changes needed. -->

## Overview

Watches flight routes and notifies you when a fare drops below a threshold you
set. Free to run, because the whole thing is built to fit inside free tiers.

## Architecture

- **App** — Next.js, for setting up watches and thresholds
- **Scraper** — Puppeteer driving a minimal headless Chromium against Google
  Flights
- **Storage** — PostgreSQL via Prisma
- **Scheduling** — GitHub Actions cron, which is the trick that keeps hosting
  costs at zero
- **Packaging** — Docker

## The scheduling decision

A price watcher wants a always-on background worker, which wants a server, which
wants a bill. Instead a **GitHub Actions cron job** wakes on a schedule, finds
rows whose data has gone stale, re-scrapes just those, and exits.

No idle process. No idle cost. The tradeoff is scheduling granularity — Actions
cron is not precise, and for fare alerts that is an acceptable trade.

## Scraping honestly

Google Flights is a heavy client-rendered app, so there is no API to hit and no
static HTML to parse — hence a real browser.

> TODO: worth a line on rate limiting and how you avoid hammering the source.

## What would break at scale

TODO — the obvious answer is that per-route scraping is linear and cron windows
are finite. Worth saying what you would do about it.
