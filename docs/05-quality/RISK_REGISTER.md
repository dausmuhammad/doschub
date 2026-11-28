# Risk Register

| Risk                | Severity | Mitigation                            |
|---------------------|----------|---------------------------------------|
| Scope creep         | High     | Phase approval and deferred inventory |
| ACL leakage         | Critical | Central ACL, negative tests           |
| Lost update         | High     | Optimistic lock                       |
| Duplicate publish   | High     | Transaction/idempotency               |
| Stale docs          | High     | Ownership and verification            |
| Markdown XSS        | Critical | Sanitized renderer                    |
| Asset loss          | High     | Private immutable references, backup  |
| Import overwrite    | High     | Preview and source mapping            |
| Dependency conflict | Medium   | Phase 00 compatibility                |
| Schema drift        | High     | Versioned migration                   |
| Index inconsistency | High     | Atomic publish                        |
| Recovery failure    | Critical | Restore drill                         |
| UI drift            | Medium   | Shared design system                  |

Track owner, status and evidence in phase report; unresolved critical risks block release.
