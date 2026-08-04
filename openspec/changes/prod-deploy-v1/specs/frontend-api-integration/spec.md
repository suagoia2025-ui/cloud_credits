## MODIFIED Requirements

### Requirement: Frontend CSP allows Supabase and API connections
The Next.js security headers SHALL include a `connect-src` directive that allows connections to the configured Supabase project URL and API URL from environment variables, including **production** Vercel/Railway/Supabase origins.

#### Scenario: Production login reaches Supabase Auth
- **WHEN** user submits credentials on production Vercel URL
- **THEN** browser connects to Supabase Auth without CSP violation

#### Scenario: Production dashboard reaches Railway API
- **WHEN** server fetches dashboard from production `NEXT_PUBLIC_API_URL`
- **THEN** request succeeds without CSP violation
