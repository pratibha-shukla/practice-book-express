# Practice Book Express

Practice Book Express is a small full-stack Express application for managing a personal book list. It includes:

- User sign up, login, and logout
- JWT-based authentication using either an HTTP-only cookie or a Bearer token
- Protected book APIs that return books only for the authenticated user
- A simple browser UI served from `public/`
- Swagger documentation at `/api-docs`
- Automated unit, integration, and Playwright end-to-end tests

## Tech Stack

- Node.js
- Express 4
- JSON Web Tokens via `jsonwebtoken`
- Password hashing via `bcryptjs`
- Cookie parsing via `cookie-parser`
- Swagger UI via `swagger-ui-express`
- Playwright for browser tests
- `node:test` for unit and integration tests

## Project Structure

```text
practice-book-express/
|-- app.js                     Express app setup
|-- bin/www                    HTTP server bootstrap
|-- controllers/               Route handlers
|   |-- authController.js
|   `-- bookController.js
|-- docs/
|   `-- swagger.js             OpenAPI definition
|-- e2e/
|   `-- library-ui.spec.js     Playwright browser tests
|-- middleware/
|   `-- authMiddleware.js      JWT auth middleware
|-- models/
|   `-- index.js               In-memory data store
|-- public/
|   |-- index.html             Static frontend UI
|   `-- stylesheets/style.css  Frontend styling
|-- routes/
|   |-- authRoutes.js
|   `-- bookRoutes.js
|-- services/
|   |-- bookService.js
|   `-- userService.js
|-- test/
|   |-- app.integration.test.js
|   |-- authMiddleware.test.js
|   |-- bookService.test.js
|   |-- userService.test.js
|   |-- run-tests.js
|   `-- helpers/
|-- booksList.postman_collection.json
`-- playwright.config.js
```

## How It Works

1. A user creates an account through `POST /auth/signup`.
2. The password is hashed with `bcryptjs` before storage.
3. The user logs in through `POST /auth/login`.
4. The server signs a JWT containing `userId` and `username`.
5. The token is returned in the response body and also stored in a `token` cookie.
6. Protected book routes use middleware to verify the token from either:
   - the `token` cookie, or
   - the `Authorization: Bearer <token>` header
7. Books are stored in memory and filtered by `ownerId`, so each user only sees their own library.

## Important Limitation

This project uses in-memory arrays in `models/index.js` for users and books. That means:

- all data is lost when the server restarts
- this is suitable for learning, demos, and small exercises
- this is not production-ready persistence

## Installation

Prerequisites:

- Node.js 18+ recommended

Install dependencies:

```bash
npm install
```

## Running the App

Start the development server:

```bash
npm start
```

Default URL:

```text
http://localhost:3006
```

Useful routes:

- `/` - main UI
- `/api-docs` - Swagger documentation
- `/auth/signup` - sign up endpoint
- `/auth/login` - login endpoint
- `/auth/logout` - logout endpoint
- `/api/books` - protected book list and create endpoints

## API Overview

### `POST /auth/signup`

Creates a user account.

Request body:

```json
{
  "username": "alice",
  "password": "password123"
}
```

Success response:

```json
{
  "message": "User created!"
}
```

Possible responses:

- `201` user created
- `400` missing username or password
- `409` username already exists

### `POST /auth/login`

Authenticates a user and returns a JWT. Also sets a `token` HTTP-only cookie.

Request body:

```json
{
  "username": "alice",
  "password": "password123"
}
```

Success response:

```json
{
  "message": "Success",
  "token": "jwt-token-value"
}
```

Possible responses:

- `200` login successful
- `401` invalid credentials

### `POST /auth/logout`

Clears the `token` cookie.

Success response:

```json
{
  "message": "Logged out successfully"
}
```

### `GET /api/books`

Returns only the books owned by the authenticated user.

Authentication:

- cookie-based session, or
- Bearer token

Example success response:

```json
[
  {
    "id": 1,
    "title": "The Hobbit",
    "author": "J.R.R. Tolkien",
    "ownerId": 1
  }
]
```

Possible responses:

- `200` success
- `401` missing or invalid token

### `POST /api/books`

Adds a book for the authenticated user.

Request body:

```json
{
  "title": "Dune",
  "author": "Frank Herbert"
}
```

Example success response:

```json
{
  "id": 2,
  "title": "Dune",
  "author": "Frank Herbert",
  "ownerId": 1
}
```

Possible responses:

- `201` book created
- `400` missing title or author
- `401` missing or invalid token

## Authentication Details

The middleware checks authentication in this order:

1. `req.cookies.token`
2. `Authorization` header with `Bearer <token>`

If a token is valid:

- the decoded payload is attached to `req.user`

If a cookie token is invalid:

- the cookie is cleared
- the request returns `401`

JWT payload includes:

```json
{
  "userId": 1,
  "username": "alice"
}
```

## Frontend Behavior

The frontend is a static HTML page with inline JavaScript.

Features:

- sign up and login forms
- status messaging for success and errors
- add-book form after login
- live refresh of the current user's book list
- logout button
- basic empty-state handling
- HTML escaping before rendering titles and authors

Because requests use `credentials: 'same-origin'`, the browser sends the login cookie automatically for UI-based usage.

## Testing

Run unit and integration tests:

```bash
npm test
```

Run Playwright end-to-end tests:

```bash
npm run test:e2e
```

Run Playwright in headed mode:

```bash
npm run test:e2e:headed
```

### Test Coverage Summary

- `test/userService.test.js`
  - registration validation
  - duplicate username handling
  - password hashing
  - login token generation
- `test/bookService.test.js`
  - book creation
  - per-user filtering
- `test/authMiddleware.test.js`
  - valid Bearer token acceptance
  - missing token rejection
  - invalid cookie cleanup
- `test/app.integration.test.js`
  - signup/login flow
  - unauthorized access rejection
  - cookie auth and Bearer auth
  - user-specific book isolation
- `e2e/library-ui.spec.js`
  - frontend validation
  - sign up, login, add book, and logout flow

## Swagger and Postman

- Swagger UI is available at `http://localhost:3006/api-docs`
- A Postman collection is included in `booksList.postman_collection.json`

## Known Design Tradeoffs

- Secrets are hard-coded for simplicity
- No database is used
- No refresh token flow
- No role-based access control
- No delete or update endpoints for books
- No server-side input schema library such as Joi or Zod

## Suggested Improvements

- move JWT secret to environment variables
- replace in-memory storage with a database
- add input validation middleware
- add book update and delete endpoints
- add persistent sessions or refresh tokens
- add structured logging
- add rate limiting for auth endpoints
- add CI automation for tests

## License / Purpose

This project appears to be a practice or learning project for Express, authentication, and testing patterns.
