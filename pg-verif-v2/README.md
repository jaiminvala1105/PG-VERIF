# PG-VERIF v2

TypeScript + React + Vite + Firebase application for verified PG accommodations, roommate matching, owner management, and admin moderation.

## Architecture & Folder Structure

```text
pg-verif-v2/
├── .env.example          # Required Vite environment variables
├── src/
│   ├── app/              # App shell, router, route guards, layouts, top-level pages
│   │   ├── layout/       # RootLayout, Navbar, Footer
│   │   ├── pages/        # HomePage, ExplorePage, NotFoundPage, RouteErrorPage
│   │   └── routes/       # Lazy-loaded router config & role guards
│   ├── components/       # Shared reusable UI components & ErrorBoundary
│   │   └── ui/           # Button, Input, Badge, Skeleton
│   ├── features/         # Domain-sliced modules (logic, services, hooks, components, tests)
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── complaints/
│   │   ├── leads/
│   │   ├── owner/
│   │   ├── pgs/
│   │   ├── reviews/
│   │   └── roommates/
│   ├── lib/              # Core infrastructure
│   │   ├── api/          # Firestore client wrappers & error normalization (withApiError)
│   │   ├── env.ts        # Zod-validated runtime environment configuration
│   │   ├── errors.ts     # AppError & unified getErrorMessage()
│   │   ├── firebase.ts   # Singleton Firebase App, Auth, Firestore, Storage
│   │   └── queryClient.ts# Configured TanStack QueryClient
│   └── types/            # Shared TypeScript interfaces & barrel re-exports
```

## Key Conventions

- **Business Logic vs UI**: Firestore access and domain rules live in `*Service.ts` / `*Workflow.ts`; React Query hooks live in `use*.ts`; UI components stay presentational.
- **API & Error Handling**: Services wrap async calls with `withApiError` / `fetchCollection` / `fetchDocById` from `@/lib/api`. Errors normalize to `AppError` and extract safely via `getErrorMessage()`. React render/route errors are caught by `ErrorBoundary` and `RouteErrorPage`.
- **State Management**: Server state uses `@tanstack/react-query` with hierarchical key factories (`pgKeys`, `roommateKeys`, `adminKeys`, `ownerPGKeys`, `complaintKeys`, `reviewKeys`). Auth state uses `AuthProvider`. Cross-tab comparison state uses `usePGComparison`.
- **Environment Config**: All `VITE_*` variables are validated at startup in `src/lib/env.ts` using Zod. Copy `.env.example` to `.env` before running locally.

## Scripts

```bash
npm run dev        # Start Vite dev server
npm run typecheck  # Run TypeScript compiler check
npm run lint       # Run ESLint
npm test           # Run Vitest unit tests
npm run build      # Typecheck and build production bundle to dist/
```

> Legacy v1 source is archived in `../archive/legacy-v1/src`.
