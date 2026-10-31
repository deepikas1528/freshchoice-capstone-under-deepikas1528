# Development log — complete with your actual work
## Week 1 — Planning
Record proposal approval, requirements, architecture decisions and wireframes.
## Week 2 — Core development
Record setup, database and authentication tests, menu screenshots and challenges.
## Week 3 — Production features
Record order flow, recipe CRUD, ingredient calculation and stock testing; include screenshots and code snippets.
## Week 4 — Verification and deployment
Record actual test results, bugs fixed, responsive screenshots, live URL and lessons learned.

## Actual work log (2026-10-30)
### Environment and setup
- Confirmed project structure and scripts for `server` and `client`.
- Installed backend dependencies with `npm install` in `server`.
- Installed frontend dependencies with `npm install` in `client`.
- Created missing `client/.env` with `VITE_API_URL=http://localhost:4000/api`.

### Automated verification
- Ran backend tests in `server` with `npm test`.
	- Result: 2 tests passed, 0 failed.
- Ran frontend production build in `client` with `npm run build`.
	- Result: Build succeeded with Vite.
- Ran backend syntax validation in `server` with `node --check index.js`.
	- Result: No syntax errors.

### Blockers and remaining work
- Backend runtime could not be fully verified because MongoDB connection is not yet confirmed.
- `server/.env` still uses placeholder secrets:
	- `JWT_SECRET=replace-with-a-long-random-secret`
	- `ADMIN_PASSWORD=replace-with-a-strong-password`
- Manual functional testing is still pending:
	- Customer registration/login
	- Cart and order flow
	- Admin recipe CRUD
	- Production dashboard and shortage tracking
- Deployment and submission tasks are still pending:
	- Push repository to GitHub
	- Deploy backend (Render) and frontend (Vercel)
	- Capture screenshots and add final links

Do not claim work or testing you have not performed. Starter implementation supplied with AI assistance; review and adapt it and follow course disclosure requirements.
