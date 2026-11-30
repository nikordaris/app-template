import { Button, Card, Stack, Text } from '@app/ui';

export type SettingsContentProps = {
  email: string | null;
  appVersion: string;
  signingOut: boolean;
  onSignOut: () => void;
};

export function SettingsContent({
  email,
  appVersion,
  signingOut,
  onSignOut,
}: SettingsContentProps) {
  return (
    <Stack gap={6} className="px-4 py-6">
      <Text variant="display" weight="bold">
        Settings
      </Text>

      <Card>
        <Stack gap={3}>
          <Text variant="title" weight="semibold">
            Account
          </Text>
          {email ? (
            <Text variant="body" tone="muted">
              Signed in as {email}
            </Text>
          ) : null}
          <Text variant="label" tone="muted">
            Signing out clears your session on this device.
          </Text>
          <Button
            variant="secondary"
            label={signingOut ? 'Signing out…' : 'Sign out'}
            onPress={onSignOut}
            disabled={signingOut}
            fullWidth
          />
        </Stack>
      </Card>

      <Text variant="caption" tone="muted" className="text-center">
        Version {appVersion}
      </Text>
    </Stack>
  );
}
