import { useQueryClient } from '@tanstack/react-query';
import * as React from 'react';
import { useAuth } from './AuthContext';

/**
 * Clears the React Query cache on the `signed_out` transition so per-account caches do not leak
 * into the next sign-in. Lives inside `AppQueryProvider` (so `useQueryClient()` is valid) and
 * inside `AuthProvider` (so `useAuth()` is valid). Renders nothing.
 */
export function SignedOutCacheReset(): null {
  const { status } = useAuth();
  const queryClient = useQueryClient();
  const prevStatusRef = React.useRef(status);

  React.useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;
    if (status === 'signed_out' && prev !== 'signed_out') {
      queryClient.clear();
    }
  }, [status, queryClient]);

  return null;
}
