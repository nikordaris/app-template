import { Screen } from '@app/ui';
import Constants from 'expo-constants';
import * as React from 'react';

import { SettingsContent } from '@/components/settings/SettingsContent';
import { useAuth } from '@/services/auth/AuthContext';
import { useSettingsNavigation } from '@/services/navigation/useSettingsNavigation';

const tabEdges = ['top', 'left', 'right'] as const;

export function SettingsScreen() {
  const navigation = useSettingsNavigation();
  const { signOut, idTokenIdentity } = useAuth();
  const [signingOut, setSigningOut] = React.useState(false);

  const onSignOut = () => {
    setSigningOut(true);
    void (async () => {
      try {
        await signOut();
        navigation.onSignedOut();
      } finally {
        setSigningOut(false);
      }
    })();
  };

  return (
    <Screen edges={tabEdges}>
      <SettingsContent
        email={idTokenIdentity?.email || null}
        appVersion={Constants.expoConfig?.version ?? 'dev'}
        signingOut={signingOut}
        onSignOut={onSignOut}
      />
    </Screen>
  );
}
