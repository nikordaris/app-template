import { cognitoIdpJson } from './cognitoIdp';
import { AuthRequestError } from './errors';

export interface CognitoClientConfig {
  userPoolId: string;
  clientId: string;
  region: string;
  fetch?: typeof globalThis.fetch;
}

export interface CognitoTokens {
  accessToken: string;
  idToken: string;
  refreshToken?: string;
  expiresAt: number;
}

export interface SignInInput {
  username: string;
  password: string;
}

export interface SignUpInput {
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface ConfirmSignUpInput {
  username: string;
  confirmationCode: string;
}

export interface RespondToNewPasswordInput {
  username: string;
  newPassword: string;
  session: string;
}

export interface UpdateIdentityInput {
  accessToken: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

type AuthResult = {
  AccessToken?: string;
  ExpiresIn?: number;
  IdToken?: string;
  RefreshToken?: string;
  TokenType?: string;
};

type InitiateAuthResponse = {
  AuthenticationResult?: AuthResult;
  ChallengeName?: string;
  Session?: string;
};

function mapAuthResult(result: AuthResult): CognitoTokens {
  const access = result.AccessToken;
  const id = result.IdToken;
  const expSec = result.ExpiresIn;
  if (typeof access !== 'string' || typeof id !== 'string' || typeof expSec !== 'number') {
    throw new AuthRequestError('Cognito returned an incomplete AuthenticationResult.');
  }
  return {
    accessToken: access,
    idToken: id,
    refreshToken: typeof result.RefreshToken === 'string' ? result.RefreshToken : undefined,
    expiresAt: Date.now() + expSec * 1000,
  };
}

export interface CognitoClient {
  signUp(input: SignUpInput): Promise<void>;
  confirmSignUp(input: ConfirmSignUpInput): Promise<void>;
  signIn(input: SignInInput): Promise<CognitoTokens>;
  respondToNewPasswordChallenge(input: RespondToNewPasswordInput): Promise<CognitoTokens>;
  refresh(refreshToken: string): Promise<CognitoTokens>;
  signOut(accessToken: string): Promise<void>;
  updateIdentity(input: UpdateIdentityInput): Promise<void>;
}

export const createCognitoClient = (config: CognitoClientConfig): CognitoClient => {
  const fetchImpl = config.fetch ?? globalThis.fetch;
  const { clientId, region } = config;
  void config.userPoolId;

  return {
    async signUp(input) {
      const email = input.username.trim().toLowerCase();
      const attrs = [{ Name: 'email', Value: email }];
      if (input.firstName && input.firstName.trim() !== '') {
        attrs.push({ Name: 'given_name', Value: input.firstName.trim() });
      }
      if (input.lastName && input.lastName.trim() !== '') {
        attrs.push({ Name: 'family_name', Value: input.lastName.trim() });
      }
      const fullName = `${input.firstName ?? ''} ${input.lastName ?? ''}`.trim();
      if (fullName) {
        attrs.push({ Name: 'name', Value: fullName });
      }
      await cognitoIdpJson(
        region,
        'SignUp',
        {
          ClientId: clientId,
          Username: email,
          Password: input.password,
          UserAttributes: attrs,
        },
        fetchImpl,
      );
    },

    async confirmSignUp(input) {
      await cognitoIdpJson(
        region,
        'ConfirmSignUp',
        {
          ClientId: clientId,
          Username: input.username,
          ConfirmationCode: input.confirmationCode,
        },
        fetchImpl,
      );
    },

    async signIn(input) {
      const data = await cognitoIdpJson<InitiateAuthResponse>(
        region,
        'InitiateAuth',
        {
          AuthFlow: 'USER_PASSWORD_AUTH',
          ClientId: clientId,
          AuthParameters: {
            USERNAME: input.username,
            PASSWORD: input.password,
          },
        },
        fetchImpl,
      );

      if (data.AuthenticationResult) {
        return mapAuthResult(data.AuthenticationResult);
      }

      if (data.ChallengeName === 'NEW_PASSWORD_REQUIRED' && data.Session) {
        throw new AuthRequestError(
          'New password required. Complete the password change challenge before signing in.',
          { cognitoErrorType: 'NewPasswordRequired' },
        );
      }

      if (data.ChallengeName) {
        throw new AuthRequestError(`Unsupported auth challenge: ${data.ChallengeName}.`, {
          cognitoErrorType: data.ChallengeName,
        });
      }

      throw new AuthRequestError('Sign-in did not return tokens or a handled challenge.');
    },

    async respondToNewPasswordChallenge(input) {
      const data = await cognitoIdpJson<InitiateAuthResponse>(
        region,
        'RespondToAuthChallenge',
        {
          ClientId: clientId,
          ChallengeName: 'NEW_PASSWORD_REQUIRED',
          Session: input.session,
          ChallengeResponses: {
            USERNAME: input.username,
            NEW_PASSWORD: input.newPassword,
          },
        },
        fetchImpl,
      );

      if (!data.AuthenticationResult) {
        throw new AuthRequestError('Password change did not return tokens.');
      }
      return mapAuthResult(data.AuthenticationResult);
    },

    async refresh(refreshToken) {
      const data = await cognitoIdpJson<InitiateAuthResponse>(
        region,
        'InitiateAuth',
        {
          AuthFlow: 'REFRESH_TOKEN_AUTH',
          ClientId: clientId,
          AuthParameters: {
            REFRESH_TOKEN: refreshToken,
          },
        },
        fetchImpl,
      );

      if (!data.AuthenticationResult) {
        throw new AuthRequestError('Token refresh did not return an AuthenticationResult.');
      }
      const mapped = mapAuthResult(data.AuthenticationResult);
      return { ...mapped, refreshToken };
    },

    async signOut(accessToken) {
      await cognitoIdpJson(
        region,
        'GlobalSignOut',
        {
          AccessToken: accessToken,
        },
        fetchImpl,
      );
    },
    async updateIdentity(input) {
      const attrs: Array<{ Name: string; Value: string }> = [];
      const email = input.email?.trim();
      const firstName = input.firstName?.trim();
      const lastName = input.lastName?.trim();
      if (email) attrs.push({ Name: 'email', Value: email });
      if (firstName) attrs.push({ Name: 'given_name', Value: firstName });
      if (lastName) attrs.push({ Name: 'family_name', Value: lastName });
      const fullName = `${firstName ?? ''} ${lastName ?? ''}`.trim();
      if (fullName) attrs.push({ Name: 'name', Value: fullName });
      if (attrs.length === 0) return;
      await cognitoIdpJson(
        region,
        'UpdateUserAttributes',
        {
          AccessToken: input.accessToken,
          UserAttributes: attrs,
        },
        fetchImpl,
      );
    },
  };
};
