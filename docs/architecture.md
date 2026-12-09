# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep route components thin and use the shared API client for relative `/api` requests. A shared capability card will own loading, empty, error, and data rendering states so all four routes have consistent accessible behavior.
- Logic tier decision: Keep Express routes responsible only for HTTP status/body handling. Put validation, reference checks, point calculation, aggregation, and workout selection in `octofitService.ts`, with deliberate `4xx` errors for invalid input or missing records.
- Data tier decision: Make the Mongoose schemas enforce the contract's required fields and relationships. Preserve the seed's existing records and use stable upserts so repeated seeding remains idempotent.
- Activity tracking approach: Validate `userId`, `teamId`, `type`, and `minutes`; require well-formed ObjectIds and existing users/teams; reject invalid input with `400` or another deliberate `4xx`. Create an activity with the submitted references/type/minutes, computed points (`minutes` as one point per minute), and the current timestamp.
- Team management approach: Validate a non-empty `name`, preserve the submitted `mascot`, and default `members` to an empty array. Accept existing user ObjectIds as members and return the same team shape from create and list responses.
- Leaderboard approach: Aggregate activity points by team, join each result to the team name, sort by total points descending, and assign consecutive 1-based ranks. Include teams with no activities at zero points so every team has a leaderboard entry.
- Workout suggestions approach: Find the user by the decoded email, inspect their recent activity types and `fitnessGoal`, then choose the first stored workout whose focus matches that pattern. Include a human-readable reason; return a deliberate `404` when the email has no matching user.

## Test plan

Run the focused contract suite at each tier before moving to the next. The implementation order is data contract, API behavior, then presentation behavior. Re-run the build commands after the relevant code changes.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Current result: 5 passed.
  - Meaning: required schema fields and seed/idempotency behavior satisfy the data contract.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Current result: 4 passed.
  - Meaning: activity/team creation, leaderboard ranking, and workout matching satisfy the API contract.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Current result: 15 passed.
  - Meaning: all four capability routes fetch and render data with accessible loading, empty, and error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Current result: passed (`tsc --noEmit`).
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Current result: passed (`tsc --noEmit` and Vite production build).
