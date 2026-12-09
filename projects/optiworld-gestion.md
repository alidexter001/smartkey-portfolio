# Optiworld Gestion

Business software · Full-stack engineer

Payments & cash reconciliation.

A register can balance at closing and still hide a correction. I modeled credits, payments, adjustments, and cash counts separately, so staff can trace a change back to the client account.

Cloudflare Workers serve the application. D1 stores the ledger and indexes client and credit lookups. Staff sessions use multifactor authentication, and the app generates PDF statements.

Technologies: Cloudflare Workers, D1, SQL

[Case study by Ali Alaoui](https://alialaoui.is-a.dev/projects/optiworld-gestion.html)
