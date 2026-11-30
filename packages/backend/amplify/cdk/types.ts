/** Concrete backend instance from `amplify/backend.ts` (type-only import avoids cycles). */
export type AppBackend = typeof import('../backend.js').backend;
