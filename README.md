# Rwanda Explorer Trips

A multi-day trip-planning web application built with **React 19**, **Vite**, **Tailwind CSS v4**, **Redux Toolkit + React Redux**, **React Context**, and **TanStack Query**. Users browse curated Rwanda destinations and activities, assemble and reorder a multi-day itinerary with undo/redo support, manage an RWF/USD budget with over-budget warnings, and complete a simulated booking checkout flow.

- **Author:** `Josephine Niyompano`
- **Course:** Advanced Frontend Web Development — Week 10 Global State Management Project
- **Live Demo:** `https://rwanda-explorer-trip-week10-assigme.vercel.app/`
- **Video Walkthrough:** `https://drive.google.com/drive/u/0/home`

---

## State Plan

Every piece of state is classified by scope and lifetime and matched to the appropriate state management tool. **Server data is never copied into Redux slices or Context.**

| Piece of State | State Kind | Tool Chosen | Justification |
| :--- | :--- | :--- | :--- |
| Curated Rwanda destinations catalog (`destinations.json`) | Server state | **TanStack Query** (`useDestinationsQuery`) | Asynchronous external/static data requiring caching, loading/error states, and refetching; kept strictly outside Redux and Context. |
| Destination search query (`searchTerm`) | Local UI state | **React `useState`** in `TripWorkspace` (rendered in `Sidebar`) | Only needed for filtering the destinations grid; keeping it local outside `Header` and `ToastRegion` prevents unrelated components from re-rendering while typing. |
| Region, activity type filters & active page (`?region=...&type=...&page=...`) | URL state | **Custom `useUrlFilters` & `useAppRoute` hooks** (`URLSearchParams` + History API) | Makes filtered views and page navigation (`Explore`, `Itinerary & Budget`, `Checkout`, `Sign in`) shareable and preserves them across refreshes and back/forward navigation. |
| Selected destination modal item, day picker & note draft | Local UI state | **React `useState`** in `BrowseDestinations` & `DestinationDetailModal` | Keeps the home page uncluttered by revealing full destination details only when clicked, with ephemeral selection state kept local. |
| Itinerary days, scheduled activities, notes, and undo/redo history (`past`/`future`) | Global client state | **Redux Toolkit** (`itinerarySlice`) | Shared across `BrowseDestinations`, `ItineraryBuilder`, `BudgetPanel`, and `CheckoutFlow`; benefits from pure reducers, `prepare` ID generation, cross-slice `extraReducers`, and Redux DevTools time-travel. |
| Total trip budget limit (`totalBudgetRwf`) & derived spend/remaining/over-budget status | Global client + derived state | **Redux Toolkit** (`budgetSlice` + `createSelector`) | Budget limit is shared across panels; spent, remaining, utilization %, and over-budget flags are derived via memoised `createSelector` instead of being stored redundantly. |
| Over-budget toast notifications | Global event-driven UI state | **Redux Toolkit** (`notificationsSlice` + `createListenerMiddleware`) | Triggered cleanly outside components and reducers whenever the trip transitions from within-budget to over-budget. |
| Checkout wizard step, traveller form, async status (`idle \| submitting \| succeeded \| failed`), reference & error | Global async client flow | **Redux Toolkit** (`bookingSlice` + `createAsyncThunk`) | Models a predictable async state machine with `pending`/`fulfilled`/`rejected` transitions and triggers itinerary clearing on success via `extraReducers`. |
| Theme (`light \| dark`) and display currency (`RWF \| USD`) | Global client preferences | **Redux Toolkit** (`preferencesSlice`) | Persisted automatically alongside `itinerary` and `budget` via a single throttled `store.subscribe` listener; affects currency formatting across multiple features. |
| Authenticated traveller session (`user: { name, email }`) | App-wide session state | **React Context** (`AuthProvider` + `useAuth`) | Low-frequency session identity that should not survive page refresh; `logout()` dispatches `session/ended` so Redux resets `itinerary` and `booking` slices cleanly. |

---

## Redux Data Flow: "Add Activity to Day"

```mermaid
flowchart LR
  User["User clicks 'Add to trip' in DestinationCard"] --> Dispatch["dispatch(activityAdded({ destination, dayId }))"]
  Dispatch --> Prepare["prepare() generates nanoid() & ISO timestamp"]
  Prepare --> Middleware["listenerMiddleware checks selectIsOverBudget"]
  Prepare --> Reducer["itinerarySlice.activityAdded appends activity & pushes past snapshot"]
  Reducer --> Store["Redux Store updates state"]
  Middleware -->|"Crossed over budget"| ToastAction["dispatch(toastAdded(...))"]
  Store --> Selectors["Memoised createSelector reads: selectActivitiesGroupedByDay, selectBudgetSummary"]
  Store --> Persist["Throttled store.subscribe saves itinerary, budget & preferences to localStorage"]
  Selectors --> UI["ItineraryBuilder, BudgetPanel & CheckoutFlow re-render"]
```

---

## Redux Slices, Actions & Selectors

### 1. `itinerary` (`src/features/itinerary/itinerarySlice.js`)
- **Actions:** `activityAdded` (uses `prepare` for `id` and `addedAt`), `activityRemoved`, `dayReordered`, `activityMovedToDay`, `activityNoteUpdated`, `dayAdded`, `itineraryUndone`, `itineraryRedone`.
- **Cross-slice `extraReducers`:**
  - `bookingSubmitted.fulfilled` → resets itinerary to default 3 empty days and clears undo/redo stacks.
  - `sessionEnded` (`session/ended`) → resets itinerary on user logout.
- **Selectors:** `selectItineraryDays`, `selectAllActivities`, `selectCanUndoItinerary`, `selectCanRedoItinerary`, `selectActivitiesForDay` (`createSelector`), `selectActivitiesGroupedByDay` (`createSelector`), `selectTotalActivitiesCount` (`createSelector`), `selectTotalDurationHours` (`createSelector`), `selectItineraryDaySummaries` (`createSelector`).

### 2. `budget` (`src/features/budget/budgetSlice.js`)
- **Actions:** `budgetLimitUpdated`, `budgetReset`.
- **Selectors:** `selectTotalBudgetRwf`, `selectTotalSpentRwf` (`createSelector`), `selectRemainingBudgetRwf` (`createSelector`), `selectIsOverBudget` (`createSelector`), `selectBudgetUtilizationPercent` (`createSelector`), `selectBudgetSummary` (`createSelector`).

### 3. `booking` (`src/features/booking/bookingSlice.js` & `bookingThunks.js`)
- **Actions & Thunk:** `travellerDetailsUpdated`, `checkoutStepChanged`, `bookingReset`, `bookingSubmitted` (`createAsyncThunk`).
- **Cross-slice `extraReducers`:** `bookingSubmitted.pending`, `bookingSubmitted.fulfilled`, `bookingSubmitted.rejected`, `sessionEnded`.
- **Selectors:** `selectBookingStep`, `selectBookingStatus`, `selectBookingTraveller`, `selectBookingReference`, `selectBookingTimestamp`, `selectBookingError`, `selectIsTravellerFormValid` (`createSelector`).

### 4. `preferences` (`src/features/preferences/preferencesSlice.js`)
- **Actions:** `themeToggled`, `themeSelected`, `currencyChanged`.
- **Selectors:** `selectTheme`, `selectCurrency`.

### 5. `notifications` (`src/features/notifications/notificationsSlice.js`)
- **Actions:** `toastAdded` (uses `prepare` for `id` and `createdAt`), `toastDismissed`, `toastsCleared`.
- **Cross-slice `extraReducers`:** `sessionEnded` clears active toasts.
- **Selectors:** `selectToasts`.

---

## Checkout State Machine

The checkout flow in `bookingSlice` follows a strict 4-state status machine across three wizard steps (`traveller` → `review` → `confirm`):

1. **`idle`**: Initial state while the user enters traveller details and reviews the day-by-day summary.
2. **`submitting`** (`bookingSubmitted.pending`): Triggered when clicking **Confirm Booking**. Clears any previous error, moves to the `confirm` step, and invokes `submitBooking()` (500–1500 ms simulated latency, 20% random failure rate).
3. **`succeeded`** (`bookingSubmitted.fulfilled`): Stores the generated `RWX-XXXXXX` booking reference and timestamp; simultaneously, `itinerarySlice` listens via `extraReducers` and clears the booked itinerary.
4. **`failed`** (`bookingSubmitted.rejected`): Stores the error message and keeps the itinerary intact so the user can immediately click **Retry Booking** or **Edit Details**.

Status updates are rendered inside an `aria-live="polite"` region for screen-reader accessibility.

---

## Bonus Feature Implemented

- **Listener Middleware (`src/app/listenerMiddleware.js`)** *(primary bonus)*: Uses Redux Toolkit's `createListenerMiddleware` to compare `selectIsOverBudget(getOriginalState())` vs `selectIsOverBudget(getState())` whenever activities or budget limits change, dispatching a warning toast outside both components and reducers when the trip crosses over budget.
- **Itinerary Undo / Redo (`past` / `future` stacks)**: `itinerarySlice` also records snapshots so users can undo and redo itinerary additions, removals, day moves, reorders, and notes.

---

## Context vs Redux: What I Learned

Using React Context alongside Redux Toolkit clarified that not every piece of shared state belongs in the Redux store. Context (`AuthProvider`) worked best for fake authentication because user identity is simple, changes infrequently, and does not benefit from time-travel debugging or `localStorage` persistence. Meanwhile, Redux Toolkit excelled for interconnected domain state—such as the itinerary, budget, and checkout flow—where cross-slice reactions (`extraReducers`), memoised derived totals (`createSelector`), and listener middleware kept business logic clean and testable outside React components. Dispatching a single `session/ended` action from Context on logout bridged the two tools cleanly without coupling components directly to slice internals. Keeping search terms in local `useState` and filters in the URL also reinforced that minimizing global state prevents unnecessary re-renders across unrelated parts of the UI.

---

## Screenshots

> Add your screenshots to `docs/screenshots/` before final submission.

| Desktop (1280px) | Mobile (360px) |
| :---: | :---: |
| `![Desktop View](docs/screenshots/desktop.png)` | `![Mobile View](docs/screenshots/mobile.png)` |

| Over Budget & Toast | Booking Failure & Retry |
| :---: | :---: |
| `![Over Budget](docs/screenshots/over-budget.png)` | `![Booking Failure](docs/screenshots/booking-failed.png)` |

| Booking Confirmation | Redux DevTools (Diff & Time Travel) |
| :---: | :---: |
| `![Booking Success](docs/screenshots/booking-success.png)` | `![Redux DevTools](docs/screenshots/redux-devtools.png)` |

---

## Running Locally & Running Tests

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run unit tests (Vitest)
npm test

# 4. Build for production
npm run build
```
