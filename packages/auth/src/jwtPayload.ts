/**
 * Decode JWT payload (middle segment) without verifying signature — sufficient to read `sub` from Cognito id/access tokens in the client.
 */
export function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  const parts = jwt.split('.');
  if (parts.length < 2) return null;
  const segment = parts[1]!;
  try {
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4;
    const padded = pad === 0 ? base64 : base64 + '='.repeat(4 - pad);
    if (typeof atob !== 'function') {
      return null;
    }
    const binary = atob(padded);
    const json = decodeURIComponent(
      Array.from(binary, (c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`).join(''),
    );
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function cognitoSubFromIdToken(idToken: string): string | null {
  const payload = decodeJwtPayload(idToken);
  const sub = payload?.sub;
  return typeof sub === 'string' ? sub : null;
}

/** Cognito user-pool groups from an ID or access token payload (`cognito:groups`). */
export function cognitoGroupsFromPayload(payload: Record<string, unknown> | null): string[] {
  const groups = payload?.['cognito:groups'];
  if (!Array.isArray(groups)) return [];
  return groups.filter((group): group is string => typeof group === 'string' && group.length > 0);
}

export function cognitoGroupsFromIdToken(idToken: string): string[] {
  return cognitoGroupsFromPayload(decodeJwtPayload(idToken));
}
