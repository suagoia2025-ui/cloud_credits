# credit-tracking Specification

## Purpose
Define credit account modeling, runway projection, and billing alerts — scoped per authenticated user's workspace with editable balances via API.

## Requirements

### Requirement: Credit accounts track balance and consumption
The system SHALL model each credit account with provider, balance, currency, consumed amount, alert thresholds (70% and 90%), optional expiration date, and **workspace_id** for tenant isolation. Users SHALL create and edit accounts via API.

#### Scenario: Credit usage calculated
- **WHEN** a credit account has balance 300 and consumed 210
- **THEN** system displays 70% usage and triggers warning-level alert status

#### Scenario: Credit expiration displayed
- **WHEN** a credit account has an expiration date within 30 days
- **THEN** dashboard shows expiration warning in alerts panel

#### Scenario: User edits credit balance
- **WHEN** authenticated user updates account balance via PATCH
- **THEN** dashboard reflects new balance and recalculated usage percentage

### Requirement: Dashboard projects credit runway
The system SHALL estimate days-until-depletion based on average daily burn rate across **active credit accounts and projects in the user's workspace**.

#### Scenario: Runway projection
- **WHEN** total remaining credits are $150 and average daily burn is $10
- **THEN** dashboard displays approximately 15 days of runway

### Requirement: Alert panel surfaces billing risks
The system SHALL show alerts sorted by severity: critical (≥90% usage or ≤7 days runway), warning (≥70% usage or expiring credits), info (general tips), computed from **workspace-scoped** accounts and projects.

#### Scenario: Critical alert visible
- **WHEN** any provider credit usage reaches 90% or more in user's workspace
- **THEN** alerts panel shows a critical alert for that provider
