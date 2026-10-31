# FreshChoice — Meal Kit and Production Management
Educational MERN capstone connecting a weekly recipe menu and simulated customer orders to production planning. All recipes and prices are fictional; no real payments or food safety claims.

## Features
12 sample recipes, search and category filters, recipe details, 2/4 serving cart, registration/login, order history, role-protected admin recipe CRUD, production progress, stock updates and ingredient shortage calculations. Responsive React UI.

## Installation
Install Node.js 20+ and MongoDB locally or create an Atlas database. In `server`, copy `.env.example` to `.env`, set the Mongo URI, strong JWT secret and admin credentials. Run `npm install` and `npm start`. In a second terminal enter `client`, copy `.env.example` to `.env`, run `npm install` and `npm run dev`. Open http://localhost:5173. The server seeds recipes when the collection is empty and creates the configured admin if absent. Never commit secrets.

## Usage
Register a customer, log in, browse recipes, add servings and place a demo order. Log out and sign in using the configured admin account. Open Admin to update recipes, stock (kg) and completed servings. Ingredient totals cover all recorded orders, not a selected production week. Stock is manually entered, not automatically deducted.

## Architecture
React state and fetch → Express REST API → Mongoose/MongoDB. JWT authentication, bcrypt password hashes, server-side role checks and order price calculation. Orders snapshot ingredients and prices. `server/calc.js` aggregates grams across order lines.

## Testing
In server run `npm test` for ingredient calculation tests. Manually verify registration, login, invalid login, cart totals, order persistence, admin access, CRUD, stock shortage and mobile layout. Record actual results in DEVLOG.md.

## Current status (2026-10-31)
- Completed in this workspace:
	- Backend dependencies installed (`server/npm install`).
	- Frontend dependencies installed (`client/npm install`).
	- Backend unit tests passed (`npm test`): 2 passed, 0 failed.
	- Frontend production build passed (`npm run build`).
	- Backend syntax check passed (`node --check index.js`).
	- `client/.env` created from `.env.example`.
	- Backend started successfully with MongoDB Atlas and returned seeded recipes from `/api/recipes`.
	- Customer flow smoke-tested via API: register, login, create order and view order history.
	- Admin flow smoke-tested via API: admin login, recipe create/update/delete, stock update, dashboard retrieval.
- Still required before final submission:
	- Replace placeholder secrets in `server/.env` (`JWT_SECRET`, `ADMIN_PASSWORD`) with strong custom values.
	- Perform browser-based UI walkthrough and capture required screenshots.
	- Take screenshots, complete DEVLOG with those screenshots/results, and submit final links.
	- Remove temporary TLS workaround (`tlsAllowInvalidCertificates=true`) after Atlas certificate validity issue is resolved.

## Submission checklist status
1. Project proposal submitted: In progress (proposal file present).
2. Project extracted and opened in VS Code: Completed.
3. MongoDB configured: Completed for local run (Atlas URI connected with temporary TLS workaround).
4. Backend and frontend run locally: Completed.
5. Customer portal tested: In progress (API flow verified; UI walkthrough pending screenshots).
6. Admin dashboard tested: In progress (API flow verified; UI walkthrough pending screenshots).
7. Application screenshots captured: Not completed.
8. Development log completed: In progress.
9. Project uploaded to GitHub: Completed.
10. Live deployment completed: Completed.
11. GitHub and live links submitted: In progress.

## Live links
- Source code: https://github.com/deepikas1528/freshchoice-capstone-under-deepikas1528.
- Backend API: https://freshchoice-api.onrender.com
- Frontend app: https://freshchoice-client.onrender.com

## Deployment
Create MongoDB Atlas database and database user. Deploy server on Render with root directory `server`, build `npm install`, start `npm start`, and environment variables from server example (use Atlas URI, strong secrets and deployed client origin). Deploy client on Vercel with root `client`, build `npm run build`, output `dist`, and `VITE_API_URL=https://YOUR-RENDER-HOST/api`. Set server CLIENT_ORIGIN to exact Vercel URL. Configure Atlas network access appropriately. Verify both URLs and flows before submission. No live deployment has been performed.

Deployment completed on Render for both backend and frontend. If you choose Vercel for frontend later, set `VITE_API_URL` to your backend URL and update backend `CLIENT_ORIGIN` accordingly.

## Future improvements
Weekly menu scheduling, inventory reservations, production batches, allergens and nutrition validation, real recipe photography, automated integration tests, accessibility audit, rate limiting, password reset and secure production session handling.
