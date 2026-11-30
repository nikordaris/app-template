import Constants from 'expo-constants';

/**
 * Backend-facing runtime values for AppSync and Cognito.
 *
 * The app reads a single surface: `expo.extra.app`, populated at Expo
 * config evaluation time by `app.config.js`. That file merges
 * `amplify_outputs.json` (after `generate:outputs`) with optional
 * `EXPO_PUBLIC_APP_*` overrides. Do not read `process.env` here — env is
 * folded into `extra` so local sandbox and EAS builds stay aligned.
 */
export type AppConfigKeyOrigin = 'env' | 'file' | 'default';

export type AppRuntimeSecretKey =
  'apiEndpoint' | 'apiRegion' | 'cognitoUserPoolId' | 'cognitoClientId' | 'authMode';

export type AppAuthMode = 'password_api' | 'oidc_pkce';

export type AppRuntimeMeta = {
  amplifyOutputsFilePresent: boolean;
  valuesResolvedFromAmplifyOutputs: boolean;
  /** Repo-relative group that supplied the JSON file, if any. */
  amplifyOutputsSource: 'apps/mobile' | 'packages/backend' | null;
  byKey: Partial<Record<AppRuntimeSecretKey, AppConfigKeyOrigin>>;
};

export type AppRuntimeExtra = {
  apiEndpoint: string;
  apiRegion: string;
  cognitoUserPoolId: string;
  cognitoClientId: string;
  authMode: AppAuthMode;
  meta?: AppRuntimeMeta;
};

const appExtra = Constants.expoConfig?.extra?.app;

function asKeyOrigin(v: unknown): AppConfigKeyOrigin | undefined {
  if (v === 'env' || v === 'file' || v === 'default') return v;
  return undefined;
}

function asAmplifyOutputsSource(v: unknown): AppRuntimeMeta['amplifyOutputsSource'] {
  if (v === 'apps/mobile' || v === 'packages/backend') return v;
  return null;
}

function asAppRuntimeMeta(raw: unknown): AppRuntimeMeta | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;
  const amplifyOutputsFilePresent = o.amplifyOutputsFilePresent;
  const valuesResolvedFromAmplifyOutputs = o.valuesResolvedFromAmplifyOutputs;
  const amplifyOutputsSource = asAmplifyOutputsSource(o.amplifyOutputsSource);
  const byKeyRaw = o.byKey;
  if (
    typeof amplifyOutputsFilePresent !== 'boolean' ||
    typeof valuesResolvedFromAmplifyOutputs !== 'boolean' ||
    !byKeyRaw ||
    typeof byKeyRaw !== 'object'
  ) {
    return undefined;
  }
  const bk = byKeyRaw as Record<string, unknown>;
  const byKey: AppRuntimeMeta['byKey'] = {};
  for (const k of [
    'apiEndpoint',
    'apiRegion',
    'cognitoUserPoolId',
    'cognitoClientId',
    'authMode',
  ] as const satisfies readonly AppRuntimeSecretKey[]) {
    const origin = asKeyOrigin(bk[k]);
    if (origin) byKey[k] = origin;
  }
  return {
    amplifyOutputsFilePresent,
    valuesResolvedFromAmplifyOutputs,
    amplifyOutputsSource,
    byKey,
  };
}

function asAppRuntime(value: unknown): AppRuntimeExtra | null {
  if (!value || typeof value !== 'object') return null;
  const o = value as Record<string, unknown>;
  const apiEndpoint = o.apiEndpoint;
  const apiRegion = o.apiRegion;
  const cognitoUserPoolId = o.cognitoUserPoolId;
  const cognitoClientId = o.cognitoClientId;
  const authMode = o.authMode;
  if (
    typeof apiEndpoint === 'string' &&
    typeof apiRegion === 'string' &&
    typeof cognitoUserPoolId === 'string' &&
    typeof cognitoClientId === 'string' &&
    (authMode === 'password_api' || authMode === 'oidc_pkce')
  ) {
    const meta = asAppRuntimeMeta(o.meta);
    return {
      apiEndpoint,
      apiRegion,
      cognitoUserPoolId,
      cognitoClientId,
      authMode,
      meta,
    };
  }
  return null;
}

const DEFAULTS: AppRuntimeExtra = {
  apiEndpoint: 'https://placeholder.appsync-api.us-east-1.amazonaws.com/graphql',
  apiRegion: 'us-east-1',
  cognitoUserPoolId: 'us-east-1_PLACEHOLDER',
  cognitoClientId: 'PLACEHOLDER',
  authMode: 'password_api',
};

const parsed = asAppRuntime(appExtra);

export const runtimeConfig: AppRuntimeExtra = parsed ?? DEFAULTS;

/** Provenance for backend URL / Cognito values (set in app.config.js when the bundle was configured). */
export const appRuntimeMeta: AppRuntimeMeta | undefined = parsed?.meta;
