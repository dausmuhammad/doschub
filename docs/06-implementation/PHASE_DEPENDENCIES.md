# Phase Dependencies

00 → 01 and 02; 02 → 03; 01+03 → 04 → 05; 05 → 06/07/08; 06+07+08 → 09 → 10 → 11 → 12. Execute sequentially by default. Phase 05 creates search index and outbox transaction foundation before full search/worker UI. Phase 02 creates audit foundation. Review workflow in 05, refinements in 09. Phase 04 implements optimistic locking before revision engine. Do not defer critical dependencies until hardening.
