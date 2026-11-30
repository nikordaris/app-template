import { describe, expect, it, vi } from 'vitest';
import { createCognitoClient } from '../cognitoClient';
import { cognitoIdpJson } from '../cognitoIdp';
import { AuthRequestError } from '../errors';
import {
  createAuthStateStore,
  createInMemoryTokenStorage,
  initialAuthState,
  persistCognitoTokens,
  clearCognitoTokens,
  loadStoredTokenMeta,
  cognitoSubFromIdToken,
  cognitoGroupsFromIdToken,
} from '../index';

function mockFetchResponse(body: unknown, ok = true) {
  return {
    ok,
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  } as Response;
}

describe('@app/auth', () => {
  it('cognito signIn maps AuthenticationResult to tokens', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockFetchResponse({
        AuthenticationResult: {
          AccessToken: 'access',
          IdToken: 'id.jwt.here',
          RefreshToken: 'refresh',
          ExpiresIn: 3600,
          TokenType: 'Bearer',
        },
      }),
    );
    const client = createCognitoClient({
      userPoolId: 'us-east-1_TEST',
      clientId: 'abc',
      region: 'us-east-1',
      fetch: fetchMock,
    });
    const tokens = await client.signIn({ username: 'a@b.com', password: 'secret' });
    expect(tokens.accessToken).toBe('access');
    expect(tokens.idToken).toBe('id.jwt.here');
    expect(tokens.refreshToken).toBe('refresh');
    expect(tokens.expiresAt).toBeGreaterThan(Date.now());
    expect(fetchMock).toHaveBeenCalledWith(
      'https://cognito-idp.us-east-1.amazonaws.com/',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'X-Amz-Target': 'AWSCognitoIdentityProviderService.InitiateAuth',
        }),
      }),
    );
  });

  it('cognito signIn throws AuthRequestError on Cognito exception', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockFetchResponse(
        {
          __type: 'NotAuthorizedException',
          message: 'Incorrect username or password.',
        },
        false,
      ),
    );
    const client = createCognitoClient({
      userPoolId: 'us-east-1_TEST',
      clientId: 'abc',
      region: 'us-east-1',
      fetch: fetchMock,
    });
    await expect(client.signIn({ username: 'a@b.com', password: 'bad' })).rejects.toMatchObject({
      name: 'AuthRequestError',
      cognitoErrorType: 'NotAuthorizedException',
    });
  });

  it('cognitoIdpJson throws on __type in 200 body', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockFetchResponse({
        __type: 'SomeError',
        message: 'oops',
      }),
    );
    await expect(
      cognitoIdpJson(
        'us-east-1',
        'SignUp',
        { ClientId: 'x' },
        fetchMock as unknown as typeof fetch,
      ),
    ).rejects.toBeInstanceOf(AuthRequestError);
  });

  it('in-memory token storage round trips values', async () => {
    const storage = createInMemoryTokenStorage();
    await storage.set('k', 'v');
    expect(await storage.get('k')).toBe('v');
    await storage.delete('k');
    expect(await storage.get('k')).toBeNull();
  });

  it('persistCognitoTokens and loadStoredTokenMeta round trip', async () => {
    const storage = createInMemoryTokenStorage();
    await persistCognitoTokens(storage, {
      accessToken: 'a',
      idToken: 'i',
      refreshToken: 'r',
      expiresAt: 12345,
    });
    const meta = await loadStoredTokenMeta(storage);
    expect(meta.accessToken).toBe('a');
    expect(meta.refreshToken).toBe('r');
    expect(meta.expiresAt).toBe(12345);
    await clearCognitoTokens(storage);
    expect(await loadStoredTokenMeta(storage)).toEqual({
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
    });
  });

  it('auth state store notifies subscribers', () => {
    const store = createAuthStateStore();
    expect(store.get()).toEqual(initialAuthState);
    let observed = 0;
    const unsubscribe = store.subscribe(() => {
      observed += 1;
    });
    store.set({ ...initialAuthState, status: 'signed_out' });
    expect(observed).toBe(1);
    unsubscribe();
  });

  it('cognitoSubFromIdToken reads sub from jwt payload', () => {
    const payload = Buffer.from(JSON.stringify({ sub: 'user-123' })).toString('base64url');
    const jwt = `x.${payload}.z`;
    expect(cognitoSubFromIdToken(jwt)).toBe('user-123');
  });

  it('cognitoGroupsFromIdToken reads cognito:groups, empty when absent', () => {
    const jwt = (claims: object) =>
      `x.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.z`;
    expect(cognitoGroupsFromIdToken(jwt({ 'cognito:groups': ['DEVTOOLS', 7] }))).toEqual([
      'DEVTOOLS',
    ]);
    expect(cognitoGroupsFromIdToken(jwt({ sub: 'user-123' }))).toEqual([]);
    expect(cognitoGroupsFromIdToken('not-a-jwt')).toEqual([]);
  });
});
