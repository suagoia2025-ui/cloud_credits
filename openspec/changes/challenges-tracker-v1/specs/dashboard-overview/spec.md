## MODIFIED Requirements

### Requirement: Quick actions expose future modules
The dashboard SHALL provide navigation links to Directory (`/directory`), Deploy Advisor (`/deploy`), and Challenges (`/challenges`). The Deploy Advisor link SHALL route to a functional wizard (not a Coming Soon stub). The Challenges link SHALL route to a functional tracker (not a Coming Soon stub).

#### Scenario: User clicks deploy quick action
- **WHEN** user selects the Deploy Advisor quick-action link
- **THEN** system navigates to `/deploy` and displays the deploy advisor wizard

#### Scenario: User clicks challenges quick action
- **WHEN** user selects the Challenges quick-action link
- **THEN** system navigates to `/challenges` and displays the challenges tracker

#### Scenario: User clicks directory quick action
- **WHEN** user selects the Directory quick-action link
- **THEN** system navigates to `/directory` without full-page reload
