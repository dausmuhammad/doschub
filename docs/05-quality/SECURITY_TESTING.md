# Security Testing

Run isolated test environment only. OWASP ZAP, npm audit, Gitleaks, Trivy, optional enterprise SAST. Verify no secret in logs/artifacts. Test every role and visibility combination across routes/API/search/assets/export. Release blocked by unresolved critical/high findings unless formally classified non-blocking with evidence and owner approval.

| ID      | Scenario                 | Expected               |
|---------|--------------------------|------------------------|
| SEC-001 | Unauthenticated access   | 401/redirect           |
| SEC-002 | Viewer admin endpoint    | 403/404                |
| SEC-003 | Unauthorized publish     | 403                    |
| SEC-004 | Restricted collection    | 404/no leakage         |
| SEC-005 | Cross-workspace IDOR     | 404/no leakage         |
| SEC-006 | SQL injection            | No SQL execution       |
| SEC-007 | Markdown XSS             | No script execution    |
| SEC-008 | SVG/Mermaid injection    | Blocked/sanitized      |
| SEC-009 | CSRF                     | Rejected               |
| SEC-010 | Login throttling         | 429                    |
| SEC-011 | Expired session          | 401                    |
| SEC-012 | Disabled user            | 401                    |
| SEC-013 | Executable upload        | Rejected               |
| SEC-014 | ZIP traversal            | No escape              |
| SEC-015 | ZIP bomb                 | Bounded/rejected       |
| SEC-016 | Search metadata leakage  | No title/snippet/count |
| SEC-017 | Direct asset access      | ACL checked            |
| SEC-018 | Audit mutation           | Denied                 |
| SEC-019 | Prohibited self approval | Denied                 |
| SEC-020 | Unauthorized export      | Denied                 |
| SEC-021 | Role escalation          | Denied                 |
| SEC-022 | Cache after revocation   | No subsequent access   |
| SEC-023 | External OpenAPI refs    | Rejected               |
| SEC-024 | Session fixation         | New session token      |
