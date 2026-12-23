---
title: "One Context per Ractor: Omnizip's runtime-state architecture"
date: 2026-12-23
excerpt: "Omnizip 0.4.38 replaces per-purpose Ractor storage with a single Omnizip::Context per Ractor. Global read-only data stays shared, every mutable registry, cache and configuration moves through Omnizip.context, and no class-level state remains in the Ruby gem."
stats:
  - value: "1"
    label: "Context per Ractor — global read-only data shared, mutable state isolated"
  - value: "0"
    label: "class instance variables left in lib (Galois16 tables are frozen constants now)"
  - value: "60+"
    label: "call sites migrated from RactorState to Omnizip.context"
  - value: "0.4.38"
    label: "Ruby gem release — ruby plus 11 platform gems"
---

Runtime data falls into two categories, and Omnizip 0.4.38 makes that
split explicit across the Ruby gem:

- **Global read-only data** — constants, frozen lookup tables and class
  definitions. Shared by every Ractor and crossing Ractor boundaries
  freely when deeply frozen (`Ractor.shareable?`).
- **Context** — everything mutable: registries, lazy caches,
  configuration, native probe results, FFI handles. It lives on the
  current Ractor's `Omnizip::Context` and is never shared across
  Ractors.

## The Context architecture

`Omnizip::Context` (`lib/omnizip/context.rb`) replaces the earlier
per-purpose store. `Omnizip.context` returns the current Ractor's
Context; `Context.current`, `Context.main?` and `Context.preload!`
complete the class surface. Each Context carries per-owner state:

```ruby
Omnizip.context.memo(self, :handlers) { {} }
Omnizip.context.write(self, :verbose, true)
Omnizip.context.read(self, :verbose)
Omnizip.context.delete(self, :registry)
Omnizip.context.clear!
```

- **Isolated by default.** Each Ractor gets its own Context; threads
  within a Ractor share it. `Ractor.shareable?(Omnizip.context)` is
  false — a value crosses a Ractor boundary only when the value itself
  is shareable, such as a frozen constant.
- **One place for mutable state.** 60+ call sites across 31 files now go
  through `Omnizip.context`; the legacy `RactorState` constant is gone,
  and a spec guards that only `Context` touches Ractor-local storage.
- **No class instance variables left.** The Galois16 log and antilog
  tables moved from frozen class ivars to frozen `LOG_TABLE` and
  `ANTILOG_TABLE` constants — global read-only data, shared by every
  Ractor, built once at load.
- **lutaml-model shim follows the architecture.** The legacy
  `Lutaml::Model::Config.instance` compatibility shim now stores its
  per-Ractor configuration on the Context rather than a private Ractor
  slot.
- **Engines without Ractor** (JRuby) share one process-wide Context
  across threads: the process is the single execution context there.

## Specs and docs

`spec/omnizip/context_spec.rb` covers Context lookup, memoization,
read/write/delete, `clear!`, thread sharing and two architecture guards.
The Ractor suite adds an example proving a worker Ractor sees a different,
non-shareable Context while still reading the frozen global tables.
`README.adoc` and `CONTEXT.md` describe the two-category model.
