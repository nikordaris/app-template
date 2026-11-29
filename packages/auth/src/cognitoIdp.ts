import { AuthRequestError } from './errors';

type CognitoErrorBody = {
  __type?: string;
  message?: string;
  Message?: string;
};

function isCognitoErrorBody(v: unknown): v is CognitoErrorBody {
  return typeof v === 'object' && v !== null && ('__type' in v || 'message' in v || 'Message' in v);
}

/**
 * JSON POST to Cognito IdP (SigV4 not required for unauthenticated user pool APIs).
 */
export async function cognitoIdpJson<TResponse>(
  region: string,
  operation: string,
  body: Record<string, unknown>,
  fetchImpl: typeof fetch,
): Promise<TResponse> {
  const url = `https://cognito-idp.${region}.amazonaws.com/`;
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-amz-json-1.1',
      'X-Amz-Target': `AWSCognitoIdentityProviderService.${operation}`,
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  let json: unknown;
  try {
    json = text ? JSON.parse(text) : {};
  } catch (cause) {
    throw new AuthRequestError(`Cognito returned non-JSON (HTTP ${res.status}).`, { cause });
  }

  if (!res.ok && isCognitoErrorBody(json)) {
    throw new AuthRequestError(
      json.message ?? json.Message ?? `Cognito error (HTTP ${res.status}).`,
      {
        cognitoErrorType: json.__type,
      },
    );
  }

  if (!res.ok) {
    throw new AuthRequestError(`Cognito HTTP ${res.status}.`, { cause: json });
  }

  if (isCognitoErrorBody(json) && json.__type) {
    throw new AuthRequestError(json.message ?? json.Message ?? 'Cognito request failed.', {
      cognitoErrorType: json.__type,
    });
  }

  return json as TResponse;
}
