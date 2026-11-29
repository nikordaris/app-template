import { TOKEN_KEYS, type TokenStorage } from './tokenStore';
import type { CognitoTokens } from './cognitoClient';

export async function persistCognitoTokens(
  storage: TokenStorage,
  tokens: CognitoTokens,
): Promise<void> {
  await storage.set(TOKEN_KEYS.AccessToken, tokens.accessToken);
  await storage.set(TOKEN_KEYS.IdToken, tokens.idToken);
  if (tokens.refreshToken) {
    await storage.set(TOKEN_KEYS.RefreshToken, tokens.refreshToken);
  }
  await storage.set(TOKEN_KEYS.ExpiresAt, String(tokens.expiresAt));
}

export async function clearCognitoTokens(storage: TokenStorage): Promise<void> {
  for (const key of Object.values(TOKEN_KEYS)) {
    await storage.delete(key);
  }
}

export async function loadStoredTokenMeta(storage: TokenStorage): Promise<{
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: number | null;
}> {
  const [accessToken, refreshToken, expRaw] = await Promise.all([
    storage.get(TOKEN_KEYS.AccessToken),
    storage.get(TOKEN_KEYS.RefreshToken),
    storage.get(TOKEN_KEYS.ExpiresAt),
  ]);
  const expiresAt = expRaw != null ? Number.parseInt(expRaw, 10) : NaN;
  return {
    accessToken,
    refreshToken,
    expiresAt: Number.isFinite(expiresAt) ? expiresAt : null,
  };
}
