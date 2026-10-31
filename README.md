# FreshChoice

FreshChoice is an educational full-stack meal-kit platform with customer ordering and an admin production dashboard. The customer side supports browsing recipes, adding servings to cart, registration/sign-in, and checkout simulation. The admin side supports recipe management, production completion tracking, ingredient stock updates, and shortage calculation.

## Live Application
- Frontend (Vercel): https://client-phi-eight-10.vercel.app
- Backend API (Render): https://freshchoice-api.onrender.com
- Health check: https://freshchoice-api.onrender.com/api/health

## GitHub Repository
- Public repository: https://github.com/deepikas1528/freshchoice-capstone-under-deepikas1528

## Project Overview
FreshChoice connects a customer recipe ordering flow with production planning. Customer orders store serving quantities and recipe snapshots. Admin tools then aggregate ingredient demand and compare against available stock to highlight shortages.

## Features
- Customer registration and sign-in with JWT authentication
- Register form includes first name, last name, DOB, and address
- Recipe browsing with search and category filters
- Cart with 2 or 4 serving options
- Checkout simulation that creates orders
- Redirect-to-register behavior when checkout is clicked while signed out
- Order history for signed-in users
- Admin dashboard for:
  - Recipe create, edit, delete
  - Completed servings update per order
  - Ingredient stock updates
  - Ingredient shortage calculations

## Installation Instructions
### Prerequisites
- Node.js 20+
- npm
- MongoDB Atlas (recommended) or local MongoDB

### 1) Clone repository
```bash
git clone https://github.com/deepikas1528/freshchoice-capstone-under-deepikas1528.git
cd freshchoice-capstone-under-deepikas1528
```

### 2) Configure backend
```bash
cd server
cp .env.example .env
```
Set these required values in `.env`:
- `MONGO_URI`
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `CLIENT_ORIGIN` (your frontend URL)

Install and run backend:
```bash
npm install
npm start
```

### 3) Configure frontend
Open a second terminal:
```bash
cd client
cp .env.example .env
```
Set:
- `VITE_API_URL=http://localhost:4000/api` (local)

Install and run frontend:
```bash
npm install
npm run dev
```

Open: http://localhost:5173

## Usage
1. Register a customer account.
2. Sign in.
3. Browse recipes and add 2 or 4 servings to cart.
4. Open cart and complete simulated checkout.
5. View order history in Orders.
6. Sign in as admin to access Admin dashboard.
7. Manage recipes, update completed servings, and update stock levels.

## Technologies Used
- Frontend: React, Vite, CSS
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Authentication: JWT, bcryptjs
- Deployment: Vercel (frontend), Render (backend)
- Version control: Git and GitHub

## Development Log (Devlog)
The detailed weekly development record is in [DEVLOG.md](DEVLOG.md). It includes:
- Weekly progress updates
- Challenges and resolutions
- Key learnings
- Screenshot checklist and code milestone snippets

## Future Improvements
- Password reset and email verification
- Better form validation and error UX
- Automated integration and end-to-end tests
- Weekly menu scheduling and production batches
- Inventory reservation/deduction logic
- Accessibility improvements (keyboard flow, contrast, screen-reader labels)
