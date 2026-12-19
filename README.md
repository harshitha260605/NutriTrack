# NutriTrack

NutriTrack is a MERN-stack nutrition diary. Users can create an account, search a food catalogue, record meals, and review daily nutrition totals.

## Features

- Account registration and login with hashed passwords.
- JWT-protected meal endpoints.
- Search and filter a curated catalogue of 110 common foods, including Indian meals, grains, lentils, vegetables, fruits, dairy, protein foods, snacks, nuts, and drinks.
- Meal logging with meal category and serving quantity.
- Daily totals for calories, protein, carbohydrates, fat, and fiber.
- Meal history for a selected date.
- Update meal category or serving quantity and delete meals.
- Responsive React interface.

## Technology

- Frontend: React, Vite, JavaScript, CSS.
- Backend: Node.js, Express.
- Database: MongoDB with Mongoose.
- Authentication: JSON Web Tokens and bcryptjs.
- Security middleware: Helmet, CORS, and express-rate-limit.

## Screenshots

### Login
![NutriTrack login screen](client/public/screenshots/login.webp)

### Registration
![NutriTrack registration screen](client/public/screenshots/register.webp)

### Overview dashboard
![NutriTrack overview dashboard](client/public/screenshots/dashboard.webp)

### Food diary
![NutriTrack food diary](client/public/screenshots/food-diary.webp)

## Project structure

```text
NutriTrack/
  backend/
    config/          MongoDB connection
    controllers/     Authentication, food, and meal logic
    data/            Curated food catalogue
    middleware/      JWT protection and rate limiting
    models/           User and meal schemas
    routes/           API route definitions
    tests/            Date, food catalogue, and nutrition tests
    utils/            Date and nutrition helpers
    server.js          Express entry point
  client/
    public/
      screenshots/    Application screenshots
    src/
      components/      Authentication screen
      lib/              API and local-date helpers
      App.jsx           Main application and dashboard
      App.css           Application styles
      index.css         Global styles
    index.html
    vite.config.js
```

## How the application works

1. The React client sends HTTP requests to the Express API.
2. Registration validates input, hashes the password with bcryptjs, and stores the user in MongoDB.
3. Login checks the password hash and returns a signed JWT.
4. The client sends the JWT in the Authorization header for protected meal requests.
5. The authentication middleware verifies the token and attaches the user's ID to the request.
6. Meal controllers validate input, calculate nutrition from the food catalogue, and save meals with the owning user ID.
7. The client converts the selected local calendar day into explicit UTC start and end timestamps, so meal history and daily totals follow the user's timezone, including daylight-saving changes.

## API overview

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Create an account | No |
| POST | `/api/auth/login` | Sign in | No |
| GET | `/api/foods` | List foods; supports `search` and `category` | No |
| GET | `/api/meals?start=ISO&end=ISO` | List the signed-in user's meals for a date | Yes |
| GET | `/api/meals/summary?start=ISO&end=ISO` | Calculate daily nutrition totals | Yes |
| POST | `/api/meals` | Add a meal | Yes |
| PUT | `/api/meals/:id` | Update a meal | Yes |
| DELETE | `/api/meals/:id` | Delete a meal | Yes |

## Local setup

### Requirements

- Node.js
- npm
- MongoDB connection string (local MongoDB or MongoDB Atlas)

### Backend

1. Open a terminal in `backend`.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env` in the backend folder. Do not commit this file.

   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_long_random_secret
   FRONTEND_URL=http://localhost:5173
   NODE_ENV=development
   ```

4. Start the API:

   ```bash
   npm run dev
   ```

The API runs at `http://localhost:5000`.

### Frontend

1. Open another terminal in `client`.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start Vite:

   ```bash
   npm run dev
   ```

Open the local URL printed by Vite (normally `http://localhost:5173`).

For a separately hosted API, set `VITE_API_URL` in the frontend environment to the API base URL. Do not add secrets to frontend environment variables.

## Checks

Backend unit tests:

```bash
cd backend
npm test
```

Frontend lint and production build:

```bash
cd client
npm run lint
npm run build
```

## Current scope and limitations

- The food catalogue contains 110 curated entries with estimated values per serving. Recipes, brands, cooking oil, and portion sizes can change actual nutrition. It is not a live nutrition-provider integration.
- Nutrition values are estimates per listed serving and should not be treated as medical advice.
- The current daily goal is a fixed 2,000 kcal value in the frontend.
- The app currently provides daily tracking; weekly reports and user-configurable goals are not part of the current implementation.

## CodeZero AI development experience

CodeZero was used as an AI development assistant during the initial NutriTrack build and later authentication-focused work. The developer reviewed generated code and checked the application independently rather than treating AI output as automatically correct.

### Activity 1: Initial MERN project setup

- **Task:** Use CodeZero to help establish the initial NutriTrack application as a MERN-stack project.
- **How it helped:** Assisted with the starting project structure and the initial frontend/backend setup.
- **Independent verification:** The project was subsequently run and developed locally. The React client, Express API, and MongoDB connection were checked as the application took shape.
- **Outcome:** Established the starting point for the NutriTrack MERN application. This entry describes the initial setup at a high level; it does not claim that CodeZero independently completed every feature in the final application.

### Activity 2: Authentication security review

- **Task:** Ask CodeZero to review the registration and login flow for security and validation weaknesses, including password handling, JWT use, duplicate accounts, and error handling.
- **How it helped:** Helped inspect the authentication implementation and identify areas requiring attention.
- **Independent verification:** The authentication code was reviewed, and registration and login were exercised in the running application.
- **Outcome:** The authentication flow was checked for password hashing, input validation, and safe authentication responses.

### Activity 3: Authentication security hardening

- **Task:** Use CodeZero's review to guide improvements to the authentication implementation.
- **How it helped:** Assisted with reviewing password handling, token verification, and protection against repeated authentication attempts.
- **Independent verification:** The authentication controller and JWT middleware were inspected. The application was run locally, and account-specific meal data was checked using separate accounts.
- **Outcome:** The application uses bcryptjs password hashing, JWT verification for protected routes, and rate limiting on authentication endpoints.

### Additional attempt: Project-level development prompt

A larger prompt was submitted to continue NutriTrack development, but the CodeZero daily request limit was reached before the task could be completed. This is documented as an interrupted attempt, not as a completed development activity. The later application implementation and testing are not attributed to this interrupted request.

### Work continued after the CodeZero limit

After the CodeZero provider's daily request limit was reached, development continued with ChatGPT as a separate AI assistant. ChatGPT was used for further implementation guidance, debugging, code review, and testing support. The developer ran and tested the application independently. Work completed after the CodeZero limit is not attributed to CodeZero.

## Testing performed

- Backend automated tests: 8 passed, 0 failed (`npm test`).
- Frontend lint: passed (`npm run lint`).
- Frontend production build: passed (`npm run build`).
- Manual workflow checks: registration/login, food search, meal creation, serving updates and nutrition recalculation, meal deletion, date filtering, persistence after signing out and back in, and separation of meal diaries between two accounts.

## Demonstration

No hosted demonstration URL is currently configured; the application can be run locally using the instructions above.
