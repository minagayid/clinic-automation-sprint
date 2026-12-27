# Clinic Automation Sprint

[Check the dashboard](#local-checks) · [Run a fictional inquiry](#acceptance-run)

A single-owner business inquiry and follow-up dashboard. Use fictional operational requests during evaluation. Do not collect patient details, medical history or clinical records.

![Clinic Automation Sprint public landing page showing the service overview and workflow inquiry entry point](docs/previews/overview.jpg)

*Public landing page captured locally. Open the workflow inquiry form to review its fields. Use fictional operational details only.*

## Test a follow-up without patient data

```mermaid
flowchart LR
    A["Sample inquiry"] --> B["Owner review"] --> C["Contacted"]
    C --> D["Count and time"]
    style A fill:#16324f,stroke:#16324f,color:#fff
    style C fill:#d1fae5,stroke:#0f766e,color:#134e4a
```

In the sandbox below, enter “Do you offer Saturday appointments?” Mark it contacted, reload and look for exactly one record. Repeat with nine different inquiries before comparing the median time with a manual run.

## Local checks

Use Node 22 and pnpm 10.4.1. Run these checks from a clean checkout with no production credentials.

    pnpm install --frozen-lockfile
    pnpm test
    pnpm check
    pnpm build

For a local sandbox, provision a disposable MySQL database. Configure DATABASE_URL only for that database and review the migrations in drizzle before applying them. Configure JWT_SECRET, VITE_APP_ID, OAUTH_SERVER_URL and OWNER_OPEN_ID for a separate test identity. Keep secrets outside version control. Start the development server with pnpm dev.

## Acceptance run

Use ten distinct fictional inquiries. Record the number saved, number reviewed once, and median time to mark each contacted against a manual run. Test a second non-owner login separately. The target is no lost inquiries, no duplicates and a 25% reduction in median time.

The automated tests use mock persistence and notifications. They cannot demonstrate live database isolation, timing or exactly-once delivery across browser retries. The owner alert is generic. A missing notification provider after a successful save returns notified=false. Check the dashboard instead of submitting again. A database failure must still fail the submission.
