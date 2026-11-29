import { Link } from 'expo-router';
import { Pressable } from 'react-native';
import { Button, Input, Stack, Text } from '@app/ui';

export type SignUpContentProps = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  onFirstNameChange: (v: string) => void;
  onLastNameChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  message: string | null;
  busy: boolean;
  onSubmit: () => void;
};

export function SignUpContent({
  firstName,
  lastName,
  email,
  password,
  onFirstNameChange,
  onLastNameChange,
  onEmailChange,
  onPasswordChange,
  message,
  busy,
  onSubmit,
}: SignUpContentProps) {
  return (
    <Stack gap={6} className="flex-1 justify-center px-4">
      <Stack gap={2}>
        <Text variant="display" weight="bold">
          Create account
        </Text>
        <Text variant="body" tone="muted">
          We will email you a confirmation code to verify this address.
        </Text>
      </Stack>

      <Stack gap={4}>
        <Input
          label="First name"
          value={firstName}
          onChangeText={onFirstNameChange}
          placeholder="Alex"
          autoCapitalize="words"
        />
        <Input
          label="Last name"
          value={lastName}
          onChangeText={onLastNameChange}
          placeholder="Morgan"
          autoCapitalize="words"
        />
        <Input
          label="Email"
          value={email}
          onChangeText={onEmailChange}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={onPasswordChange}
          placeholder="At least 8 characters"
          secureTextEntry
          autoCapitalize="none"
        />
        {message ? (
          <Text variant="caption" className="text-destructive">
            {message}
          </Text>
        ) : null}
        <Button
          onPress={() => void onSubmit()}
          disabled={busy}
          fullWidth
          label={busy ? 'Creating…' : 'Sign up'}
        />
      </Stack>

      <Link href="/sign-in" asChild>
        <Pressable accessibilityRole="button" className="py-2 active:opacity-70">
          <Text variant="body" className="text-center text-primary">
            Already have an account? Sign in
          </Text>
        </Pressable>
      </Link>
    </Stack>
  );
}
