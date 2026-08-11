## MODIFIED Requirements

### Requirement: Dashboard supports five cloud providers
The dashboard SHALL support credit cards for GCP, AWS, Vercel, Railway, and Supabase when the user has accounts for those providers. Each card SHALL expose edit and delete controls. **The AWS card SHALL expose billing connect and sync controls when the billing API is available.**

#### Scenario: Provider grid renders user accounts
- **WHEN** user has credit accounts for multiple providers
- **THEN** each account appears as a card with name, balance, usage percentage, status badge, and edit/delete actions

#### Scenario: AWS card shows billing sync
- **WHEN** user has an AWS credit account and billing API is configured
- **THEN** AWS card displays Sync billing control and last sync indicator when connected
