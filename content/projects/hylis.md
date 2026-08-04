<!-- DRAFT: structure is real, prose is a starting point. Edit freely -
     this file is the whole modal body, no code changes needed. -->

## Overview

A hybrid index that answers structured predicates and high-dimensional vector
similarity in a single query path, instead of making the caller run two systems
and join the results themselves.

Ongoing — this is the one I am still actively building.

## The index layers

- **B+Tree** — exact and range lookups over structured columns
- **Learned index** — a model over the key distribution, predicting position
  rather than walking the tree
- **HNSW** — approximate nearest-neighbour search over the vector column

## The neural router

The piece that makes it more than three indexes in a trenchcoat: a lightweight
network that predicts which candidate regions a query lands in, and seeds
**HNSW's Layer-0 search directly**.

Standard HNSW descends a hierarchy of layers to find an entry point. If a model
can predict a good entry point outright, most of that hierarchy stops earning
its keep.

> TODO: put the actual recall/latency numbers here once benchmarks settle.
> A claim like this is worth nothing without them.

## Query planning

A cost-aware planner decides per query whether to run **filter-first** (narrow by
predicate, then search vectors within the survivors) or **vector-first** (find
neighbours, then filter). The right answer depends on selectivity, and getting it
wrong is expensive in both directions.

## Stack

C++ for the index structures, Python and PyTorch for the router.

## Open questions

TODO — what breaks first as the dataset grows? Where does the learned index stop
beating a plain B+Tree?
