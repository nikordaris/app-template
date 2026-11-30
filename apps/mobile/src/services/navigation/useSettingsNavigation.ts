import type { ImperativeRouter as Router } from 'expo-router';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';

export type SettingsNavigation = {
  onSignedOut: () => void;
};

export function useSettingsNavigation(router?: Pick<Router, 'replace'>): SettingsNavigation {
  const defaultRouter = useRouter();
  const activeRouter = router ?? defaultRouter;

  return useMemo(
    (): SettingsNavigation => ({
      onSignedOut: () => {
        activeRouter.replace('/sign-in' as never);
      },
    }),
    [activeRouter],
  );
}
