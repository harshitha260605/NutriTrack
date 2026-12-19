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

## Project structure

```text
NutriTrack/
  backend/
    config/          MongoDB connection
    controllers/     Request handlers and business logic
    data/            Curated food catalogue
    middleware/      JWT authentication and rate limiting
    models/           Mongoose schemas
    routes/           API route definitions
    tests/            Node.js unit tests
    utils/            Date and nutrition utilities
    server.js          Express application entry point
  client/
    src/
      components/      Reusable page components
      lib/              API and date helpers
      App.jsx           Frontend state and page composition
      components/AuthScreen.jsx  Registration and login UI
      lib/api.js         Shared API request helper
      lib/date.js        Local calendar date helper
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

## CodeZero AI development notes

Document only CodeZero tasks actually completed during development. For each task, include the prompt or activity, what CodeZero suggested or changed, what you independently reviewed or tested, and the outcome. Do not describe work completed by another tool as CodeZero work.

## Screenshots

Add current screenshots of the registration/login screen, overview dashboard, and food diary here before final submission.
