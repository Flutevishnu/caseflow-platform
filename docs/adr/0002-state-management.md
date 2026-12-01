# ADR 0002: State Management

## Status

Accepted

## Context

CaseFlow has four kinds of state: server data (cases, customers), list filters, the simulated current user, and form fields. The case create, edit and status update work needs caching, optimistic updates with rollback, and refetching after a change.

## Decision

Use a different tool for each kind of state, and no global store.

- **Server state:** TanStack Query. Keys are `["cases", params]`, `["case", id]` and `["customers"]`. Mutations update the cache optimistically, roll back on failure, and invalidate the affected keys.
- **URL state:** React Router `useSearchParams` for search, filters, sort and page.
- **Current user:** React Context, for the simulated role.
- **Form state:** React Hook Form with Zod schemas, plus the server's field errors.
- **UI state:** local `useState`.

## Alternatives

- **Redux Toolkit or Zustand for everything:** duplicates server data in a store and needs hand-written loading, caching and refetching. Only the current role is global.
- **`useEffect` with `fetch` in custom hooks:** no cache, and loading, error, retry, optimistic updates and invalidation all have to be written by hand.
- **Server data in React Context:** no caching, and every consumer re-renders on each change.

## Consequences

Caching, loading and error states, retry and rollback come from one library, and filters stay shareable in the URL. The cost is a new dependency, query keys that must be kept correct (a missed invalidation shows stale data), and `QueryClientProvider` in every component test.
