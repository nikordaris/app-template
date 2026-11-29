import * as React from 'react';
import { Screen } from '@app/ui';
import { SignInContent } from '@/components/auth/SignInContent';
import { useAuth } from '@/services/auth/AuthContext';

const edges = ['top', 'bottom', 'left', 'right'] as const;

export default function SignInScreen() {
  const { signIn, error, clearError, signingIn, status } = useAuth();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [localError, setLocalError] = React.useState<string | null>(null);
  const busy = signingIn || status === 'refreshing';

  const onSubmit = async () => {
    setLocalError(null);
    clearError();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !password) {
      setLocalError('Enter email and password.');
      return;
    }
    try {
      await signIn({ username: trimmed, password });
    } catch {
      /* error surfaced via context */
    }
  };

  const message = localError ?? error;

  return (
    <Screen edges={edges}>
      <SignInContent
        email={email}
        password={password}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        message={message}
        busy={busy}
        onSubmit={onSubmit}
      />
    </Screen>
  );
}
