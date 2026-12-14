<!-- audience: public -->

---
type: article
title: Retrying batches
published: 2024-01-09
summary: When can a batch be replayed?
---

## Idempotence

Use a stable identifier across retries.

```sql
SELECT count(*) FROM jobs;
```
