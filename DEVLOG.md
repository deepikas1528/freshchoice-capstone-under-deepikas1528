# FreshChoice Development Log

## Week 1 - Planning and Scope
### Progress
- Finalized capstone scope: customer ordering plus admin production dashboard.
- Chose MERN-style stack: React + Vite frontend, Express + MongoDB backend.
- Defined key entities: user, recipe, order, stock.

### Challenges
- Needed clear boundary between customer features and admin features.

### Resolution
- Implemented role-based access checks to keep admin features protected.

### Key Learnings
- Defining data models early reduced rework in API design.

## Week 2 - Core App Build
### Progress
- Built recipe listing and filtering.
- Added cart with fixed serving options (2 or 4).
- Added authentication endpoints and frontend auth views.
- Added order creation and order history.

### Challenges
- Keeping frontend state in sync after login, checkout, and order fetch.

### Resolution
- Centralized API calls and reused protected data loaders.

### Key Learnings
- Small state-driven SPA flows can work without a router when transitions are controlled carefully.

## Week 3 - Admin and Production Logic
### Progress
- Added recipe CRUD for admin.
- Added completed servings update per order.
- Added stock update endpoint and dashboard summary.
- Added ingredient requirement aggregation logic in `server/calc.js`.

### Challenges
- Needed reliable shortage math across multiple orders.

### Resolution
- Added unit tests for ingredient aggregation and empty-order behavior.

### Key Learnings
- Calculations should be tested independently from API handlers.

## Week 4 - Hardening, Deployment, and UX Fixes
### Progress
- Deployed backend to Render and frontend to Vercel.
- Verified API health endpoint returns `{ "ok": true }`.
- Verified frontend deployment responds successfully.
- Added checkout auth flow improvements:
  - Clicking checkout while signed out routes user to Register.
  - Register includes full fields: first name, last name, DOB, address.
  - Post-auth redirect returns user to Cart to continue checkout.

### Challenges
- TLS certificate validity mismatch on local machine date blocked standard SSL checks.

### Resolution
- Used fallback verification (`curl -k`) to confirm deployment availability.

### Key Learnings
- Deployment validation should include both URL reachability and endpoint behavior.

## Milestone Code Snippets

### 1) Checkout redirect to Register when signed out
```js
function handleCheckoutClick() {
  if (!session) {
    setPostAuthPage('Cart');
    setPage('Register');
    show('Create an account to continue to checkout.', 'ok');
    return;
  }
  checkout();
}
```

### 2) Register endpoint requiring full profile fields
```js
const { email, password, firstName, lastName, dob, address } = q.body;
if (
  typeof firstName !== 'string' ||
  !firstName.trim() ||
  typeof lastName !== 'string' ||
  !lastName.trim() ||
  typeof dob !== 'string' ||
  !dob.trim() ||
  typeof address !== 'string' ||
  !address.trim()
) return fail(s, 'First name, last name, date of birth, and address are required');
```

## Screenshot Checklist (For Submission)
Add these screenshots before final hand-in:
- Home/menu page with recipe cards
- Register page showing full form fields
- Cart page before checkout
- Orders page after placing order
- Admin dashboard with stock and shortage table
- Recipe create/edit view in admin

Suggested folder structure:
- `docs/screenshots/menu.png`
- `docs/screenshots/register.png`
- `docs/screenshots/cart.png`
- `docs/screenshots/orders.png`
- `docs/screenshots/admin-dashboard.png`
- `docs/screenshots/admin-recipes.png`

## Verification Notes (2026-10-31)
- Backend tests: passed (2/2) using `npm test` in `server`.
- Frontend production build: passed using `npm run build` in `client`.
- Frontend live URL responded with HTTP 200.
- Backend health endpoint returned `{ "ok": true }`.

## Live Links
- Frontend: https://client-phi-eight-10.vercel.app
- Backend: https://freshchoice-api.onrender.com
- GitHub: https://github.com/deepikas1528/freshchoice-capstone-under-deepikas1528
