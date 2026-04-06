# Design Document

## Overview

Practice Book Express is designed as a lightweight personal library application that demonstrates a complete request flow from browser UI to authenticated API endpoints. The design emphasizes simplicity and readability over production-grade infrastructure.

Primary goals:

- demonstrate Express routing and middleware composition
- support user registration and login
- protect library data per user
- expose both a browser UI and JSON APIs
- document the API with Swagger
- validate behavior with unit, integration, and end-to-end tests

## System Context

The application is a single Node.js server that serves:

- static frontend assets from `public/`
- JSON APIs under `/auth` and `/api/books`
- Swagger UI under `/api-docs`

There is no external database or cache. All application state is stored in memory inside the running Node.js process.

## High-Level Architecture

```text
Browser / API Client
        |
        v
     Express App
        |
        +-- Static file serving (`public/`)
        +-- Auth routes (`/auth`)
        |     |
        |     +-- authController
        |     +-- userService
        |     `-- models (users array)
        |
        +-- Book routes (`/api/books`)
        |     |
        |     +-- authMiddleware
        |     +-- bookController
        |     +-- bookService
        |     `-- models (books array)
        |
        `-- Swagger docs (`/api-docs`)
```

## Layer Responsibilities

### `app.js`

Responsible for application composition:

- enables JSON and URL-encoded parsing
- enables cookie parsing
- serves static files
- mounts Swagger UI
- mounts route modules
- serves the main HTML page
- returns a JSON 404 for unknown routes

This file intentionally stays thin and delegates business logic to controllers and services.

### Route Layer

Route files map URLs to middleware and controllers.

- `routes/authRoutes.js`
  - `POST /signup`
  - `POST /login`
  - `POST /logout`
- `routes/bookRoutes.js`
  - `GET /`
  - `POST /`
  - both routes are protected by `authMiddleware`

The route layer is intentionally small and mostly declarative.

### Controller Layer

Controllers translate HTTP requests into service calls and HTTP responses.

- `authController`
  - validates service result handling
  - maps duplicate user errors to `409`
  - sets and clears cookies
- `bookController`
  - validates required book fields
  - performs defensive checks for `req.user`
  - returns created books or filtered libraries

Controllers keep protocol concerns separate from storage and authentication logic.

### Service Layer

Services contain the main business rules.

- `userService`
  - trims usernames
  - checks for duplicates
  - hashes passwords
  - compares passwords on login
  - signs JWTs
- `bookService`
  - creates book records
  - filters books by owner

This layer is small but useful because it keeps controllers from becoming stateful or repetitive.

### Middleware Layer

`authMiddleware` centralizes token extraction and verification.

Supported auth sources:

- cookie named `token`
- `Authorization: Bearer <jwt>`

Behavior:

- rejects unauthenticated requests with `401`
- verifies JWT signature
- attaches decoded payload to `req.user`
- clears invalid cookie tokens

This design allows the same protected endpoints to support both browser-driven sessions and API clients such as Postman.

### Data Layer

`models/index.js` exports two arrays:

- `users`
- `books`

This is the simplest possible persistence layer and keeps the project easy to reason about in a classroom or practice setting.

Tradeoffs:

- no durability
- no concurrency guarantees
- no indexing
- no schema enforcement beyond application code

## Data Model

### User

```json
{
  "id": 1,
  "username": "alice",
  "password": "<bcrypt-hash>"
}
```

### Book

```json
{
  "id": 1,
  "title": "Dune",
  "author": "Frank Herbert",
  "ownerId": 1
}
```

### JWT Payload

```json
{
  "userId": 1,
  "username": "alice"
}
```

The `ownerId` to `userId` relationship is the key mechanism used for per-user data isolation.

## Request Flows

### Sign Up Flow

1. Client sends `username` and `password` to `POST /auth/signup`.
2. `authController.signup` calls `userService.registerUser`.
3. Service trims the username and validates required fields.
4. Service checks for duplicate usernames.
5. Service hashes the password with `bcryptjs`.
6. Service stores the new user in memory.
7. Controller returns `201`.

### Login Flow

1. Client sends credentials to `POST /auth/login`.
2. `authController.login` calls `userService.loginUser`.
3. Service looks up the user by normalized username.
4. Service compares the password hash.
5. Service signs a JWT with a one-hour expiry.
6. Controller returns the token and sets an HTTP-only cookie.

### Protected Book Access Flow

1. Client calls `/api/books`.
2. `authMiddleware` extracts token from cookie or Bearer header.
3. Middleware verifies the JWT.
4. Middleware stores decoded claims in `req.user`.
5. Controller calls `bookService` with `req.user.userId`.
6. Service returns only matching books.

## Frontend Design

The frontend is intentionally minimal:

- one HTML page
- one CSS file
- inline JavaScript for interaction

Reasons for this choice:

- zero frontend build step
- easy inspection for learners
- direct alignment between UI actions and API calls

UI states:

- unauthenticated state showing login and signup controls
- authenticated state showing add-book form and personal library
- shared status message area for feedback

Notable frontend implementation details:

- requests use `fetch`
- requests include `credentials: 'same-origin'`
- titles and authors are escaped before rendering to reduce XSS risk
- the page attempts to load books on startup to restore a logged-in session from cookie state

## Security Considerations

Current strengths:

- passwords are hashed before storage
- JWT cookie is marked `httpOnly`
- invalid cookie tokens are cleared
- protected routes require valid authentication
- rendered book data is HTML-escaped in the browser

Current limitations:

- JWT secret is hard-coded
- no HTTPS enforcement
- cookie does not specify `secure`
- no CSRF protection
- no rate limiting on login/signup
- no account lockout or audit logging

For a production-ready version, the first step should be moving secrets and runtime configuration into environment variables.

## API Design Choices

### Why both cookie and Bearer token auth?

Supporting both modes makes the project more flexible:

- browser UI works naturally with cookies
- API tools and tests work well with Bearer tokens

This is especially helpful for a learning project because it demonstrates both common auth styles with a shared backend.

### Why keep controllers and services separate?

Even in a small project, separating HTTP handling from business logic:

- improves readability
- makes testing easier
- supports future migration to a real database
- reduces duplication

### Why use in-memory storage?

Because the project is optimized for practice:

- no database setup is required
- tests stay fast
- the entire app is easy to understand

The downside is that data resets on every restart and cannot scale beyond a single process.

## Testing Strategy

The test suite is layered to catch issues at multiple levels.

### Unit Tests

Focused on isolated business logic and middleware:

- `userService.test.js`
- `bookService.test.js`
- `authMiddleware.test.js`

### Integration Tests

`app.integration.test.js` starts the app and exercises real HTTP flows, including:

- sign up
- duplicate registration
- login
- unauthorized book creation
- authenticated creation
- cookie auth
- Bearer auth
- cross-user isolation

### End-to-End Tests

`e2e/library-ui.spec.js` verifies the actual browser behavior with Playwright:

- empty-field validation
- sign up
- login
- add book
- logout

This combination gives confidence in the logic layer, server layer, and user-facing experience.

## Operational Characteristics

- default port: `3006`
- process model: single Node.js process
- state lifetime: until process restarts
- API documentation: built from a hand-written OpenAPI object in `docs/swagger.js`

## Known Constraints

- IDs are generated from array length, which is acceptable for ephemeral in-memory storage but not robust for deletions or distributed systems
- console logging is used in services rather than a dedicated logger
- no environment-specific config abstraction
- no persistent storage migration path is implemented yet
- no versioned API namespace beyond current route structure

## Evolution Path

The current structure is a good base for extension. A practical upgrade path would be:

1. Move secrets and port configuration to environment variables.
2. Introduce a database and repository/data-access layer.
3. Add schema validation for request payloads.
4. Add update/delete book endpoints.
5. Add better auth hardening such as rate limiting and CSRF strategy.
6. Add CI to run unit, integration, and Playwright tests automatically.

## Summary

The design favors clarity, low setup cost, and testability. It is well suited for learning Express fundamentals, authentication patterns, and layered application structure, while leaving clear room for growth into a more production-ready service.
