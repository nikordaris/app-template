import { Link } from 'expo-router';
import { Pressable } from 'react-native';
import { Button, Input, Stack, Text } from '@app/ui';

export type ConfirmSignUpContentProps = {
  email: string;
  code: string;
  onCodeChange: (v: string) => void;
  message: string | null;
  busy: boolean;
  onSubmit: () => void;
};

export function ConfirmSignUpContent({
  email,
  code,
  onCodeChange,
  message,
  busy,
  onSubmit,
}: ConfirmSignUpContentProps) {
  return (
    <Stack gap={6} className="flex-1 justify-center px-4">
      <Stack gap={2}>
        <Text variant="display" weight="bold">
          Verify email
        </Text>
        <Text variant="body" tone="muted">
          Enter the code we sent to {email || 'your email'}.
        </Text>
      </Stack>

      <Stack gap={4}>
        <Input
          label="Verification code"
          value={code}
          onChangeText={onCodeChange}
          placeholder="123456"
          keyboardType="numeric"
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
          label={busy ? 'Verifying…' : 'Confirm and continue'}
        />
      </Stack>

      <Link href="/sign-in" asChild>
        <Pressable accessibilityRole="button" className="py-2 active:opacity-70">
          <Text variant="body" className="text-center text-primary">
            Back to sign in
          </Text>
        </Pressable>
      </Link>
    </Stack>
  );
}
