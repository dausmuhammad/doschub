# Acceptance Criteria

| ID                        | Given                    | When                             | Then                                         |
|---------------------------|--------------------------|----------------------------------|----------------------------------------------|
| AC-001 Authentication     | Active account           | Valid login                      | Session and authorized access                |
| AC-002 Create document    | Author permission        | Create in collection             | Identity and draft persist                   |
| AC-003 Publishing         | Single approval policy   | Submit, approve, publish         | Exact revision visible                       |
| AC-004 Revision isolation | Revision 3 published     | Edit revision 4                  | Viewer still reads 3                         |
| AC-005 Optimistic lock    | Two same-version editors | Concurrent save                  | One success and one 409; local text retained |
| AC-006 Search ACL         | Restricted document      | Unauthorized search              | No title/snippet/count leakage               |
| AC-007 Navigation         | Valid draft tree         | Publish navigation               | New tree visible without deploy              |
| AC-008 OpenAPI            | Valid local spec         | Import                           | Draft only; manual notes preserved           |
| AC-009 Rollback           | Revision 4 active        | Index write fails during publish | Revision 4 remains; no audit/outbox commit   |
| AC-010 Freshness          | Due date reached         | Evaluate                         | Overdue, still published                     |
| AC-011 Export             | Authorized collection    | Export ZIP                       | Manifest and allowed files only              |
| AC-012 Responsive         | 320px viewport           | Read API/article                 | Usable drawer and contained code scroll      |
| AC-013 Archive            | Active document          | Archive                          | Search and portal exclude; history retained  |
| AC-014 Recovery           | Backup exists            | Restore into clean environment   | DB and assets consistent                     |
