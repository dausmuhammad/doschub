# Concurrency Testing

Use independent pg connections, barrier to overlap requests, assert committed DB state and response. Repeat races with both winner orders. Inject failure before commit and verify pointer/index/audit/outbox unchanged. Test worker crash after claim and retry.

| ID      | Scenario                         | Expected                |
|---------|----------------------------------|-------------------------|
| CON-001 | Concurrent draft save            | One success, one 409    |
| CON-002 | Revision number allocation       | Unique numbers          |
| CON-003 | Concurrent submission            | One active submission   |
| CON-004 | Concurrent approval              | One decision            |
| CON-005 | Same revision publish            | One event               |
| CON-006 | Different revision publish       | Stale base rejected     |
| CON-007 | Navigation reorder               | One version wins        |
| CON-008 | Duplicate import                 | No duplicate source     |
| CON-009 | Duplicate slug                   | One slug wins           |
| CON-010 | Concurrent worker claim          | One logical delivery    |
| CON-011 | Policy change during publish     | Current policy enforced |
| CON-012 | Archive vs publish               | Serialized lifecycle    |
| CON-013 | Permission revocation vs publish | Revocation serialized   |
| CON-014 | Reviewer disabled before publish | Eligibility rechecked   |
