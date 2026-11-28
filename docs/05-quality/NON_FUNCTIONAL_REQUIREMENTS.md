# Non Functional Requirements

Proposed targets: p95 page server response ≤800ms, search/save ≤500ms, publish ≤2s for standard docs; 50 active concurrent users; 10k docs/100k revisions; 99.5% availability; RPO 24h, RTO 4h; WCAG 2.2 AA; supported Chrome/Edge/Firefox/Safari; 320px minimum. Benchmark with synthetic dataset, documented hardware, warm/cold runs, 80% read/search, 15% authoring, 5% publishing/admin; imports separately. Record throughput, p95, errors and DB utilization. These are targets, not measured results; phase 00/11 confirm workload and environment.
