import type { AuthState, ConfirmSignUpInput, SignInInput, SignUpInput } from '@app/auth';

export type AdapterSession = Pick<AuthState, 'status' | 'userId' | 'accessToken' | 'expiresAt'>;

export interface AuthAdapter {
  hydrateSession(): Promise<AdapterSession>;
  refreshSession(): Promise<AdapterSession>;
  signIn(input: SignInInput): Promise<AdapterSession>;
  signUp(input: SignUpInput): Promise<void>;
  confirmSignUp(input: ConfirmSignUpInput): Promise<void>;
  signOut(): Promise<void>;
}
