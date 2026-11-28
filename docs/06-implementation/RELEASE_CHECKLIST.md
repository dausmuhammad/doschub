# Release Checklist

- [ ] All phases approved and requirements traced.
- [ ] Production build, migration, regression, security and concurrency gates pass.
- [ ] No real secrets in repository; TLS, cookie, ACL, storage config verified.
- [ ] Backup DB and assets; restore drill records RPO/RTO.
- [ ] Worker retry, readiness, logging and retention verified.
- [ ] Admin bootstrap and reset documented; no default credentials.
- [ ] Performance and accessibility results documented.
- [ ] Rollback plan, known limitations, operator runbook and release notes approved.
- [ ] Deploy only with explicit environment approval.
