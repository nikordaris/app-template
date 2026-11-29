import type {
  PreTokenGenerationTriggerEvent,
  PreTokenGenerationTriggerHandler,
  PreTokenGenerationV2TriggerEvent,
} from 'aws-lambda';

function normalizeEmail(value: string | undefined): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim().toLowerCase();
  return trimmed.includes('@') ? trimmed : '';
}

function emailClaims(attrs: PreTokenGenerationTriggerEvent['request']['userAttributes']) {
  const email = normalizeEmail(attrs.email);
  if (!email) return null;

  const claimsToAddOrOverride: Record<string, string> = { email };
  const givenName = attrs.given_name?.trim();
  const familyName = attrs.family_name?.trim();
  if (givenName) claimsToAddOrOverride.given_name = givenName;
  if (familyName) claimsToAddOrOverride.family_name = familyName;
  return claimsToAddOrOverride;
}

/**
 * V2_0: customize access + ID tokens. V1_0 fallback: ID token only (access token unchanged).
 */
export const handler: PreTokenGenerationTriggerHandler = async (event) => {
  const claims = emailClaims(event.request.userAttributes);
  if (!claims) {
    return event;
  }

  if (event.version === '2' || event.version === '3') {
    return {
      ...event,
      response: {
        claimsAndScopeOverrideDetails: {
          accessTokenGeneration: {
            claimsToAddOrOverride: claims,
          },
          idTokenGeneration: {
            claimsToAddOrOverride: claims,
          },
        },
      },
    } as PreTokenGenerationV2TriggerEvent;
  }

  event.response = {
    claimsOverrideDetails: {
      claimsToAddOrOverride: claims,
    },
  };
  return event;
};
