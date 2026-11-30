import {
  cognitoGroupsFromPayload,
  decodeJwtPayload,
  TOKEN_KEYS,
  type IdTokenIdentity,
} from '@app/auth';
import { secureTokenStorage } from './secureTokenStorage';

export type { IdTokenIdentity } from '@app/auth';

/**
 * Thrown when the ID token is missing from secure storage or cannot be
 * decoded. A user reaching this state cannot continue as `signed_in`, so the
 * `AuthContext` identity effect signs out on this error.
 *
 * Empty or unset name / email claims are NOT errors — those are valid
 * signed-in-but-blank cases and return empty strings.
 */
export class IdTokenIdentityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IdTokenIdentityError';
  }
}

/** Reads the current ID token from secure storage and maps Cognito / OIDC name claims. */
export async function fetchIdTokenIdentity(): Promise<IdTokenIdentity> {
  const idToken = await secureTokenStorage.get(TOKEN_KEYS.IdToken);
  if (!idToken) {
    throw new IdTokenIdentityError('ID token missing from secure storage.');
  }
  const payload = decodeJwtPayload(idToken);
  if (!payload) {
    throw new IdTokenIdentityError('ID token payload could not be decoded.');
  }
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const groups = cognitoGroupsFromPayload(payload);

  const given = typeof payload.given_name === 'string' ? payload.given_name.trim() : '';
  const family = typeof payload.family_name === 'string' ? payload.family_name.trim() : '';
  if (given || family) return { email, firstName: given, lastName: family, groups };

  const fullName = typeof payload.name === 'string' ? payload.name.trim() : '';
  if (!fullName) return { email, firstName: '', lastName: '', groups };
  const parts = fullName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { email, firstName: '', lastName: '', groups };
  if (parts.length === 1) return { email, firstName: parts[0]!, lastName: '', groups };
  return { email, firstName: parts[0]!, lastName: parts.slice(1).join(' '), groups };
}
