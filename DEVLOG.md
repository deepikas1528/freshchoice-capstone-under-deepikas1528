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

## Actual work log (2026-10-31)
### Database connectivity and runtime verification
- Updated backend `.env` to use MongoDB Atlas URI.
- Diagnosed startup failure from Mongoose TLS handshake error (`CERT_NOT_YET_VALID`).
- Verified Atlas node certificate validity starts on Nov 17, 2026 while local date is Oct 31, 2026.
- Added temporary local-development URI flag `tlsAllowInvalidCertificates=true` to unblock runtime testing.
- Confirmed backend startup and successful `/api/recipes` response.

### End-to-end API smoke tests completed
- Customer flow verified:
	- register (`/api/register`)
	- login (`/api/login`)
	- create order (`/api/orders`)
	- view order history (`/api/orders`)
- Admin flow verified:
	- admin login (`/api/login`)
	- recipe create/update/delete (`/api/recipes`)
	- stock update (`/api/stock`)
	- dashboard retrieval (`/api/dashboard`)

### Repository and deployment status
- Local git repository is initialized and committed on `main`.
- Push to remote succeeded after correcting the exact repository name in the remote URL.
- Render/Vercel dashboard access from this machine is currently blocked by TLS date errors (`ERR_CERT_DATE_INVALID`) on provider websites.

### Security and cleanup items before final submission
- Replace placeholder `JWT_SECRET` and `ADMIN_PASSWORD` with strong values.
- Remove `tlsAllowInvalidCertificates=true` from Mongo URI once Atlas certificate dates are valid.
- Complete browser UI walkthrough and collect required screenshots.

### Deployment completion (2026-10-31)
- Created backend web service on Render (`freshchoice-api`) from GitHub repository.
- Configured backend service with:
	- root directory: `server`
	- build command: `npm install`
	- start command: `npm start`
	- environment variables from `.env` values
- Created frontend static site on Render (`freshchoice-client`) from the same repository.
- Configured frontend static site with:
	- root directory: `client`
	- build command: `npm install && npm run build`
	- publish directory: `dist`
	- `VITE_API_URL=https://freshchoice-api.onrender.com/api`
- Triggered backend manual deploy to apply latest CORS update and verified CORS response for frontend origin.

Live URLs:
- Frontend: https://freshchoice-client.onrender.com
- Backend: https://freshchoice-api.onrender.com

Do not claim work or testing you have not performed. Starter implementation supplied with AI assistance; review and adapt it and follow course disclosure requirements.
