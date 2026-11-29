const fs = require('fs');
const path = require('path');

const DEFAULTS = {
  apiEndpoint: 'https://placeholder.appsync-api.us-east-1.amazonaws.com/graphql',
  apiRegion: 'us-east-1',
  cognitoUserPoolId: 'us-east-1_PLACEHOLDER',
  cognitoClientId: 'PLACEHOLDER',
  authMode: 'password_api',
};

/**
 * Load Amplify Gen 2 `amplify_outputs.json` when present.
 *
 * Order: `apps/mobile` (EAS / `generate:outputs --out-dir`), then
 * `packages/backend` (typical `ampx sandbox` cwd). Shape may evolve; parse
 * defensively.
 *
 * @returns {{ parsed: object, source: 'apps/mobile' | 'packages/backend' } | null}
 */
function readAmplifyOutputs() {
  const candidates = [
    { source: 'apps/mobile', abs: path.join(__dirname, 'amplify_outputs.json') },
    {
      source: 'packages/backend',
      abs: path.join(__dirname, '..', '..', 'packages', 'backend', 'amplify_outputs.json'),
    },
  ];
  for (const { source, abs: outputsPath } of candidates) {
    if (!fs.existsSync(outputsPath)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(outputsPath, 'utf8'));
      return { parsed, source };
    } catch {
      continue;
    }
  }
  return null;
}

function fromAmplifyOutputs(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const data = raw.data;
  const auth = raw.auth;
  return {
    apiEndpoint: typeof data?.url === 'string' ? data.url : undefined,
    apiRegion: typeof data?.aws_region === 'string' ? data.aws_region : undefined,
    cognitoUserPoolId:
      typeof auth?.user_pool_id === 'string'
        ? auth.user_pool_id
        : typeof auth?.userPoolId === 'string'
          ? auth.userPoolId
          : undefined,
    cognitoClientId:
      typeof auth?.user_pool_client_id === 'string'
        ? auth.user_pool_client_id
        : typeof auth?.userPoolClientId === 'string'
          ? auth.userPoolClientId
          : undefined,
  };
}

function fromEnv() {
  return {
    apiEndpoint: process.env.EXPO_PUBLIC_APP_API_ENDPOINT,
    apiRegion: process.env.EXPO_PUBLIC_APP_API_REGION,
    cognitoUserPoolId: process.env.EXPO_PUBLIC_APP_COGNITO_USER_POOL_ID,
    cognitoClientId: process.env.EXPO_PUBLIC_APP_COGNITO_CLIENT_ID,
    authMode: process.env.EXPO_PUBLIC_APP_AUTH_MODE,
  };
}

const APP_KEYS = ['apiEndpoint', 'apiRegion', 'cognitoUserPoolId', 'cognitoClientId', 'authMode'];

/**
 * Non-empty env wins per key (EAS / CI). Otherwise use values from
 * `amplify_outputs.json`. Otherwise defaults (Expo Go without backend).
 */
function resolveAppRuntime() {
  const read = readAmplifyOutputs();
  const rawOutputs = read?.parsed ?? null;
  const file = fromAmplifyOutputs(rawOutputs);
  const env = fromEnv();
  /** @type {Record<string, 'env' | 'file' | 'default'>} */
  const byKey = {};
  const pick = (key) => {
    const e = env[key];
    if (typeof e === 'string' && e.trim() !== '') {
      byKey[key] = 'env';
      return e;
    }
    const f = file[key];
    if (typeof f === 'string' && f.trim() !== '') {
      byKey[key] = 'file';
      return f;
    }
    byKey[key] = 'default';
    return DEFAULTS[key];
  };
  const apiEndpoint = pick('apiEndpoint');
  const apiRegion = pick('apiRegion');
  const cognitoUserPoolId = pick('cognitoUserPoolId');
  const cognitoClientId = pick('cognitoClientId');
  const authMode = pick('authMode');
  const amplifyOutputsFilePresent = rawOutputs != null;
  const valuesResolvedFromAmplifyOutputs = APP_KEYS.some((k) => byKey[k] === 'file');
  return {
    apiEndpoint,
    apiRegion,
    cognitoUserPoolId,
    cognitoClientId,
    authMode: authMode === 'oidc_pkce' ? 'oidc_pkce' : 'password_api',
    meta: {
      amplifyOutputsFilePresent,
      valuesResolvedFromAmplifyOutputs,
      amplifyOutputsSource: read?.source ?? null,
      byKey,
    },
  };
}

module.exports = ({ config }) => ({
  ...config,
  // PR previews (.github/workflows/app-preview.yml) set e.g. "MyApp #15 · add-login" so
  // Expo Go can tell them apart. Only the display name changes; slug and scheme stay.
  name: process.env.APP_NAME || config.name,
  extra: {
    ...config.extra,
    app: resolveAppRuntime(),
  },
});
