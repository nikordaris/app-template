import { AuthRequestError } from '@app/auth';
import { Screen } from '@app/ui';
import { router } from 'expo-router';
import * as React from 'react';
import { SignUpContent } from '@/components/auth/SignUpContent';
import { useAuth } from '@/services/auth/AuthContext';

const edges = ['top', 'bottom', 'left', 'right'] as const;

export default function SignUpScreen() {
  const { signUp, error, clearError } = useAuth();
  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [localError, setLocalError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const onSubmit = async () => {
    setLocalError(null);
    clearError();
    const trimmed = email.trim().toLowerCase();
    const first = firstName.trim();
    const last = lastName.trim();
    if (!first || !last || !trimmed || !password) {
      setLocalError('Enter first name, last name, email, and password.');
      return;
    }
    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      await signUp({ username: trimmed, password, firstName: first, lastName: last });
      router.push({ pathname: '/confirm', params: { email: trimmed } });
    } catch (e) {
      const msg = e instanceof AuthRequestError ? e.message : 'Could not create account.';
      setLocalError(msg);
    } finally {
      setBusy(false);
    }
  };

  const message = localError ?? error;

  return (
    <Screen edges={edges}>
      <SignUpContent
        firstName={firstName}
        lastName={lastName}
        email={email}
        password={password}
        onFirstNameChange={setFirstName}
        onLastNameChange={setLastName}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        message={message}
        busy={busy}
        onSubmit={onSubmit}
      />
    </Screen>
  );
}
