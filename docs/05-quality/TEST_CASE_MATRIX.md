# Test Case Matrix

Traceability: every business rule requires positive/negative tests where applicable. IDs below are minimum release scenarios; phase reports extend mapping to exact test files.

| Test  | Requirement | Level           | Assertion                                    |
|-------|-------------|-----------------|----------------------------------------------|
| T-001 | AC-001      | Integration/E2E | Session and authorized access                |
| T-002 | AC-002      | Integration/E2E | Identity and draft persist                   |
| T-003 | AC-003      | Integration/E2E | Exact revision visible                       |
| T-004 | AC-004      | Integration/E2E | Viewer still reads 3                         |
| T-005 | AC-005      | Integration/E2E | One success and one 409; local text retained |
| T-006 | AC-006      | Integration/E2E | No title/snippet/count leakage               |
| T-007 | AC-007      | Integration/E2E | New tree visible without deploy              |
| T-008 | AC-008      | Integration/E2E | Draft only; manual notes preserved           |
| T-009 | AC-009      | Integration/E2E | Revision 4 remains; no audit/outbox commit   |
| T-010 | AC-010      | Integration/E2E | Overdue, still published                     |
| T-011 | AC-011      | Integration/E2E | Manifest and allowed files only              |
| T-012 | AC-012      | E2E             | Usable drawer and contained code scroll      |
| T-013 | AC-013      | Integration/E2E | Search and portal exclude; history retained  |
| T-014 | AC-014      | Integration/E2E | DB and assets consistent                     |

All SEC and CON cases in companion files mandatory. Additional unit tests: policy inheritance, lifecycle transitions, tree cycles, freshness boundary, schema validation, source checksum, notification dedupe. Migration test fresh install and upgrade; restore drill required.
