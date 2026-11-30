import { Link } from 'expo-router';
import { Pressable } from 'react-native';
import { Button, Input, Stack, Text } from '@app/ui';

export type SignInContentProps = {
  email: string;
  password: string;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  message: string | null;
  busy: boolean;
  onSubmit: () => void;
};

export function SignInContent({
  email,
  password,
  onEmailChange,
  onPasswordChange,
  message,
  busy,
  onSubmit,
}: SignInContentProps) {
  return (
    <Stack gap={6} className="flex-1 justify-center px-4">
      <Stack gap={2}>
        <Text variant="display" weight="bold">
          Sign in
        </Text>
        <Text variant="body" tone="muted">
          Use the email and password for your account.
        </Text>
      </Stack>

      <Stack gap={4}>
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
          placeholder="Password"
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
          label={busy ? 'Signing in…' : 'Sign in'}
        />
      </Stack>

      <Link href="/sign-up" asChild>
        <Pressable accessibilityRole="button" className="py-2 active:opacity-70">
          <Text variant="body" className="text-center text-primary">
            Create an account
          </Text>
        </Pressable>
      </Link>
    </Stack>
  );
}
