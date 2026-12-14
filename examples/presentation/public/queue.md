<!-- audience: public -->

---
type: project
title: Orchard Queue
featured: true
summary: A durable local queue for offline imports.
categories: [Backend, Open source]
technologies: [Python, SQLite]
status: Maintained
contribution: Author
start: 2023-01-10
links:
  - {label: GitHub, url: https://github.example.org/jo/queue}
  - {label: GitLab, url: https://gitlab.example.org/jo/queue}
  - {label: PyPI, url: https://pypi.example.org/project/queue}
  - {label: Documentation, url: https://docs.example.org/queue}
---

## Recovery after interruption

An offline importer must resume after a restart. The worker stores the
input identifier and the checkpoint in a single SQLite transaction.

## Tradeoff

One writer keeps recovery simple but limits parallel imports. A restart
test interrupts the worker between batches and checks for duplicate rows.
