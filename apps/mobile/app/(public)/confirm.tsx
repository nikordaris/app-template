import { AuthRequestError } from '@app/auth';
import { Screen } from '@app/ui';
import { router, useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { ConfirmSignUpContent } from '@/components/auth/ConfirmSignUpContent';
import { useAuth } from '@/services/auth/AuthContext';

const edges = ['top', 'bottom', 'left', 'right'] as const;

export default function ConfirmSignUpScreen() {
  const { email: emailParam } = useLocalSearchParams<{ email?: string }>();
  const { confirmSignUp, error, clearError } = useAuth();
  const [code, setCode] = React.useState('');
  const [localError, setLocalError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const email = typeof emailParam === 'string' ? emailParam : '';

  const onSubmit = async () => {
    setLocalError(null);
    clearError();
    if (!email) {
      setLocalError('Missing email. Go back to sign up.');
      return;
    }
    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setLocalError('Enter the verification code from your email.');
      return;
    }
    setBusy(true);
    try {
      await confirmSignUp({ username: email, confirmationCode: trimmedCode });
      router.replace('/sign-in');
    } catch (e) {
      const msg = e instanceof AuthRequestError ? e.message : 'Verification failed.';
      setLocalError(msg);
    } finally {
      setBusy(false);
    }
  };

  const message = localError ?? error;

  return (
    <Screen edges={edges}>
      <ConfirmSignUpContent
        email={email}
        code={code}
        onCodeChange={setCode}
        message={message}
        busy={busy}
        onSubmit={onSubmit}
      />
    </Screen>
  );
}
