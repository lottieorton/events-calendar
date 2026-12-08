# Full-Stack Events Calendar Application

[![Java CI with Maven](https://github.com/lottieorton/events-calendar/actions/workflows/maven.yml/badge.svg)](https://github.com/lottieorton/events-calendar/actions/workflows/maven.yml)
[![Node.js CI](https://github.com/lottieorton/events-calendar/actions/workflows/node.js.yml/badge.svg)](https://github.com/lottieorton/events-calendar/actions/workflows/node.js.yml)

## Snippets

- **App Preview:**

<p align="center">
<img src="./docs/images/EventCalendar.png" alt="Event Calendar App" width="500px" />
</p>

---

## Requirements / Purpose

### MVP & Purpose

This application is a full-stack event calendar planner designed to help users easily manage their personal schedules. Users can register an account, sign in securely, and manage their own personal calendars and associated events through full CRUD (Create, Read, Update, and Delete) operations with strict per-user data isolation.

### Tech Stack

- **Frontend:** React, TypeScript, React Router, TanStack Query (React Query), React Hook Form, Zod, React Testing Library, Storybook, Tailwind.
- **Backend:** Java, Spring Boot, Spring Security, JWT (JJWT), Spring Data JPA, MySQL, OpenAPI/Swagger.
- **Testing & Tools:** Vitest, REST Assured, H2, Maven, Git, GitHub Actions.

**Why this stack?**

- **TypeScript & Java:** Provides strong end-to-end type safety, reducing runtime errors across the stack.
- **Spring Boot:** Offers a robust, scalable backend framework with seamless database integration via JPA.
- **Spring Security & Stateless JWT (`HttpOnly` Cookies):** Provides secure, stateless session management using BCrypt password hashing and signed HS256 JWTs stored in `HttpOnly` cookies (with Bearer token support for API tooling), protecting user-scoped resources.
- **React Query:** Simplifies asynchronous state management by handling cache invalidation, automatic refetching upon database mutations, and clean session cache clearing on logout.

### Database Schema

<p align="center">
<img
src="./docs/images/ERD.png"
alt="Database Entity Relationship Diagram"
width="1000px"
/>
</p>

---

## Build Steps

### Prerequisites

- Java JDK 21+
- Node.js (v18+) & npm
- MySQL Server running locally

### Backend Setup

1. Navigate to the root directory:

   ```bash
   cd events-calendar
   ```

2. Build and run the Spring Boot application:

   ```bash
   mvn spring-boot:run
   ```

3. Once the server is running, access the interactive Swagger API documentation and endpoint testing interface (configured with `bearerAuth` support for protected routes) at: [http://localhost:8080/swagger-ui/index.html#/](http://localhost:8080/swagger-ui/index.html#/).

> **Dev Seed Data:** Running with `SPRING_PROFILE=dev` automatically seeds a demo user (`demo@example.com` / `Password123!`) along with sample calendars and events.

### Frontend Setup

1. Open a new terminal window and navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

---

### Environment Variables

To run this application locally, you will need to set up the following environment variables. You can export them in your terminal, define them in your IDE run configuration, or store them in a `.env` file in the root directory.

| Variable            | Description                                                       | Example / Default                       |
| :------------------ | :---------------------------------------------------------------- | :-------------------------------------- |
| `DB_HOST`           | Database host address                                             | `localhost`                             |
| `DB_PORT`           | Database port number                                              | `3306` (MySQL)                          |
| `DB_USER`           | Database connection username                                      | `root`                                  |
| `DB_PASSWORD`       | Database connection password                                      | `your_secure_password`                  |
| `DB_NAME`           | Name of the database                                              | `event_db`                              |
| `SPRING_PROFILE`    | Active Spring profile                                             | `dev` / `prod` / `test`                 |
| `JWT_SECRET`        | Secret key (min 32 chars / 256-bit) used to sign HS256 JWT tokens | `your_32_plus_character_jwt_secret_key` |
| `JWT_EXPIRATION_MS` | JWT and auth cookie expiration duration in milliseconds           | `86400000` (24 hours)                   |
| `JWT_COOKIE_SECURE` | Sets the `Secure` attribute on the `HttpOnly` auth cookie         | `false` (local HTTP) / `true` (HTTPS)   |

### Example `.env` file

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=secret
DB_NAME=event_db
SPRING_PROFILE=dev
JWT_SECRET=replace_with_a_32_plus_character_random_secret_key
JWT_EXPIRATION_MS=86400000
JWT_COOKIE_SECURE=false
```

### Frontend Environment Variables

Additionally inside the `frontend` directory an additional `.env` file is needed to connect to the backend:

| Variable       | Description          | Example / Default       |
| :------------- | :------------------- | :---------------------- |
| `VITE_API_URL` | Backend host address | `http://localhost:8080` |

#### Example `.env` file

```env
VITE_API_URL=http://localhost:8080
```

---

## Design Goals / Approach

- **Mobile-First Responsive Design:** Styled to prioritise clean layout and user experience on smaller screens before expanding to desktop views.
- **Component-Driven Architecture:** Built small, modular, reusable UI components (e.g. form fields, alerts, buttons) to keep page containers clean and readable.
- **Clear State Visualisation:** Clear state messaging so users are clear of the status of any requests to the backend.
- **Stateless Authentication & Protected Routing:** Authenticates users via signed HS256 JWTs delivered in `HttpOnly`, `SameSite=Lax` cookies (`credentials: "include"`), paired with React Router `<ProtectedRoute>` guards and automatic query cache clearing on logout.
- **Server-Side Per-User Data Isolation:** Ownership flows from `User` -> `Calendar` -> `Event`; the backend resolves the authenticated user from the security context (`@AuthenticationPrincipal`) rather than client payloads, returning non-enumerating `404`/`422` responses on cross-user access attempts.
- **RESTful Endpoint Design:** Structured resources (`/auth`, `/users`, `/calendars`, `/events`) following REST conventions.

---

## Features

- **User Authentication:** Account registration (automatically provisioning a default `"Personal"` calendar), login, persistent session restoration, protected client routes, and logout.
- **Calendar Navigation:** Clear monthly calendar period navigation, with week view and daily view upon date selection for full daily event visibility.
- **Calendar Management:** Create, view, update, and delete user-scoped custom calendars with colour coding and protection against deleting calendars with associated events.
- **Event Management:** Create, view, update, and delete user-scoped timed and all-day events associated with owned calendars.

## Future Goals

- **Playwright Tests:** Add end-to-end browser test suites covering full user authentication, calendar, and event workflows.
- **Calendar / Event Sharing:** Enable sharing or collaborative access to calendars and events between multiple authenticated users.
- **Recurring Events:** Support repeating event schedules (daily, weekly, monthly).
- **Account Profile & Password Management:** Allow logged-in users to update their profile details, change passwords, or reset forgotten passwords.

---

## Change Logs

**14/10/2026:** Frontend initial configuration

- Initial React/TypeScript frontend repository configuration.
- Added base `Header` UI component.

**16/10/2026:** Added core components with mocked data

- Added core `Calendar`, `DateCard` and `Button` components with mocked data.

**20/10/2026:** Dynamic calendar date fetching

- Utilised `date-fns` library and implemented dynamic date fetching for the calendar grid.

**22/10/2026:** Font Awesome, media query styling and additional calendar components

- Refactored existing component Tailwind styling including the addition of mobile-first media queries.
- Integrated Font Awesome for scalable UI icons.
- Reconfigured some of the Calendar JSX into new `CalendarControls` and `CalendarView` components.

**30/10/2026:** Restructured component architecture

- Created additional ui components.
- Extracted date calculation logic out of components and into `date-utils`.

**02/11/2026:** Error handling and Storybook

- Created `Alert` component.
- Added error handling to the date selection input.
- Configured Storybook and created initial ui component stories.

**03/11/2026:** Additional Storybook Stories

- Added additional Storybook stories for components and styling variations.

**05/11/2026:** Vitest testing configuration

- Added comprehensive unit testing for date utilities and core calendar components.

**07/11/2026:** Events and custom calendars in frontend

- Added event and calendars components to the frontend with dummy data

**12/11/2026:** Backend set up and both event and calendar features initial set up and endpoints

- Configured backend set up
- Implemented calendar feature API and getAllCalendars endpoint
- Implemented event feature API and getAllEvents endpoint

**13/11/2026:** Consume getAllCalendars endpoint

- Consumed getAllCalendars endpoint in frontend with state handling and tests

**16/11/2026:** Consume getAllEvents endpoint, Swagger configuration

- Consumed getAllEvents endpoint in frontend with state handling and tests
- Configured Swagger documentation
- Added `created_at` column to events entity, to enable easier future reporting, database updates and debugging
- Configured GitHub Actions CI/CD pipelines for automated frontend (Vitest) and backend (Maven) testing

**17/11/2026:** Test Factory implementation

- Added Test Factories for both Calendar and Events for improved end-to-end testing configuration

**20/11/2026:** Create Events

- Implemented create events functionality across the full stack with tests

**23/11/2026:** Additional create event and form features

- Implemented isAllDay checked logic for the date fields in event form, additionally updating schema logic
- Added default values functionality and logic to create event form

**24/11/2026:** Day and week calendar views

- Added calendar week view with selected day event card list
- Implemented functionality to switch between month and week calendar views

**26/11/2026:** Update and delete events

- Implemented update event full-stack functionality with testing
- Implemented delete event full-stack functionality with testing

**30/11/2026:** Create custom calendars

- Implemented create custom calendar functionality across the full stack with tests
- Added additional calendar colour option

**01/12/2026 - 02/12/2026:** Update and delete custom calendars

- Implemented update custom calendar full-stack functionality with testing
- Implemented delete custom calendar full-stack functionality (with associated-events guard) and testing

**07/12/2026:** Backend JWT authentication

- Added `User` entity, dev user seeder, BCrypt password hashing, and HS256 `JwtService` (`HttpOnly` cookie and Bearer token support)
- Configured Spring Security (`SecurityConfiguration`, `JwtAuthenticationFilter`, `RestAuthenticationEntryPoint`, Swagger `bearerAuth`)
- Implemented `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, and `GET /users/current` endpoints with unit and REST Assured E2E tests

**08/12/2026:** Frontend authentication and user-scoped calendars & events

- Added React Router `<ProtectedRoute>`, shared `AuthLayout`, `Login` and `Register` pages with React Hook Form + Zod validation, and `Header` `UserMenu` logout flow
- Updated frontend API requests to send `HttpOnly` auth cookies (`credentials: "include"`) and clear TanStack Query cache on logout
- Added non-nullable `user_id` relationship to `Calendar`, scoped all `/calendars` and `/events` CRUD operations to the authenticated user, automatically provisioned a default `"Personal"` calendar upon registration, and added cross-user isolation tests

---

## Further details, related projects, reimplementations

- **Backend API:** Spring Boot REST API serving endpoints at `/auth`, `/users`, `/calendars`, and `/events`.
- **Frontend Application:** React single-page application with protected client-side routing and cookie-authenticated API integration.
