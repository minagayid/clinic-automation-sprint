# Project TODO

- [x] Define lead, deal, transaction, and analytics domain models with an explicit no-patient-data boundary.
- [x] Add database schema and migration for leads and deal/transaction records.
- [x] Implement built-in owner notification fallback for new public lead submissions.
- [ ] Configure external owner email delivery after the required Resend credential and destination inbox are supplied; built-in owner notification is implemented as the development fallback.
- [x] Implement owner-only server procedures and route protection for CRM, profit data, analytics, and playbook content.
- [x] Build the polished public landing page with the exact three offer names, prices, comparison, and one primary CTA.
- [x] Build the lead capture experience for business name, contact email, phone number, and operational bottleneck only.
- [x] Build owner dashboard CRUD for leads, statuses, deals, and transactions.
- [x] Build revenue metrics and monthly trend visualization from persisted transaction data.
- [x] Build owner-only sales playbook with outreach templates, qualification questions, and tier-specific fulfillment checklists.
- [x] Add Vitest coverage for validation, role gating, CRUD calculations, and no-patient-data constraints.
- [x] Verify desktop and mobile presentation, TypeScript, tests, database migration, complete owner CRUD, role-gated server flows, and built-in owner notification fallback.
- [x] Save a completed checkpoint and deliver the implementation with verified limitations.
- [x] Audit the current full-stack application for GitHub Pages compatibility and document the backend feature boundary.
- [x] Create a GitHub Pages-compatible static marketing build with no nonfunctional dashboard, database, auth, or notification claims.
- [x] Add a GitHub Actions Pages workflow and validate the static build locally.
- [ ] Create and publish the user-approved GitHub repository and GitHub Pages deployment.
