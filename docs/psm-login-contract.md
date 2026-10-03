# Shared Login Contract

Updated 3 October 2026 for Day 5 preparation. PSM1 physical PDF 24 and 244-245 requires
the shared JWT/REST backend. Web still posts email/password to `/auth/login` and consumes
`{ user, token }`; this change does not alter successful login, routing or persistence.

The login page now displays predictable messages for rejected credentials, inactive
accounts, validation errors, network failures, timeouts and rate limiting. Unexpected
responses and server failures use a generic message; internal server text and HTML are
not displayed. No request is automatically retried and no dependencies were added.

```powershell
node --test test/loginError.test.js
npm run build
```

The test suite covers error formatting, not complete browser login/logout or authorization.
Role checks, expired-session cleanup and cross-company restrictions remain P03 work.
