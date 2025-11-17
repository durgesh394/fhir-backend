// Epic FHIR Configuration
export interface EpicConfig {
  baseUrl: string;
  clientId: string;
  clientSecret?: string; // Optional - not required for public clients
  tokenUrl?: string; // Optional - explicit token endpoint URL
  redirectUri?: string;
  scope?: string;
  privateKey?: string; // Optional - for JWT-based authentication
  authMethod?: 'basic' | 'form' | 'jwt' | 'auto'; // Optional - authentication method
  jwtKid?: string; // Optional - key id for JWT / JWKS
}

export const getEpicConfig = (): EpicConfig => {
  return {
    baseUrl: process.env.EPIC_FHIR_BASE_URL || '',
    clientId: process.env.EPIC_CLIENT_ID || '',
    clientSecret: process.env.EPIC_CLIENT_SECRET, // Optional
    tokenUrl: process.env.EPIC_TOKEN_URL, // Optional - explicit token URL
    redirectUri: process.env.EPIC_REDIRECT_URI || '',
    scope: process.env.EPIC_SCOPE || 'patient/*.read user/*.read',
    privateKey: process.env.EPIC_PRIVATE_KEY, // Optional - for JWT auth
    authMethod: (process.env.EPIC_AUTH_METHOD as any) || 'auto', // Optional - auth method preference
    jwtKid: process.env.EPIC_JWT_KID || process.env.JWKS_KID || 'epic-key-1',
  };
};

