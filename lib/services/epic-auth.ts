import axios, { AxiosInstance } from "axios";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { getEpicConfig } from "../config/epic";

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

export class EpicAuthService {
  private config: ReturnType<typeof getEpicConfig>;
  private tokenCache: {
    token: string;
    expiresAt: number;
  } | null = null;

  constructor() {
    this.config = getEpicConfig();
  }

  /**
   * Construct the OAuth2 token endpoint URL from the FHIR base URL
   * Epic FHIR token endpoint is at: {domain}/interconnect-fhir-oauth/oauth2/token
   * Not at: {domain}/interconnect-fhir-oauth/api/FHIR/R4/oauth2/token
   */
  private getTokenUrl(): string {
    // If explicit token URL is provided, use it
    if (this.config.tokenUrl) {
      return this.config.tokenUrl;
    }

    try {
      const url = new URL(this.config.baseUrl);

      // Extract the base domain and path up to interconnect-fhir-oauth
      // Example: https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4
      // Should become: https://fhir.epic.com/interconnect-fhir-oauth/oauth2/token

      const pathParts = url.pathname.split("/").filter((p) => p);
      const interconnectIndex = pathParts.findIndex((p) =>
        p.includes("interconnect-fhir-oauth")
      );

      if (interconnectIndex !== -1) {
        // Build URL with interconnect-fhir-oauth base
        const basePath =
          "/" + pathParts.slice(0, interconnectIndex + 1).join("/");
        return `${url.protocol}//${url.host}${basePath}/oauth2/token`;
      }

      // Fallback: try common Epic patterns
      // If baseUrl contains interconnect-fhir-oauth, extract it
      if (url.pathname.includes("interconnect-fhir-oauth")) {
        const match = url.pathname.match(/^(\/.*?interconnect-fhir-oauth)/);
        if (match) {
          return `${url.protocol}//${url.host}${match[1]}/oauth2/token`;
        }
      }

      // Last resort: try removing /api/FHIR/R4 and adding /oauth2/token
      const cleanedPath = url.pathname.replace(/\/api\/FHIR\/R4.*$/, "");
      if (cleanedPath && !cleanedPath.endsWith("/")) {
        return `${url.protocol}//${url.host}${cleanedPath}/oauth2/token`;
      }
      return `${url.protocol}//${url.host}${cleanedPath}oauth2/token`;
    } catch (error) {
      // If URL parsing fails, try a simple replacement
      const cleaned = this.config.baseUrl.replace(/\/api\/FHIR\/R4.*$/, "");
      return cleaned.endsWith("/")
        ? cleaned + "oauth2/token"
        : cleaned + "/oauth2/token";
    }
  }

  /**
   * Get OAuth2 access token using client credentials flow
   * Supports multiple authentication methods:
   * 1. JWT-based (client assertion) - for Epic Backend Services (preferred)
   * 2. Basic Auth (client_id:client_secret in Authorization header)
   * 3. Form data (client_id and client_secret in body)
   */
  async getAccessToken(): Promise<string> {
    // Check if we have a valid cached token
    if (this.tokenCache && this.tokenCache.expiresAt > Date.now()) {
      return this.tokenCache.token;
    }

    if (!this.config.baseUrl || !this.config.clientId) {
      throw new Error(
        "Epic FHIR configuration is missing. Please set EPIC_FHIR_BASE_URL and EPIC_CLIENT_ID environment variables."
      );
    }

    const tokenUrl = this.getTokenUrl();
    console.log("Attempting to authenticate with Epic FHIR at:", tokenUrl);
    console.log("Using Client ID:", this.config.clientId);
    console.log("Auth Method:", this.config.authMethod || "auto");

    // Try JWT-based authentication first (Epic Backend Services method)
    if (this.config.privateKey || this.config.authMethod === "jwt") {
      try {
        return await this.authenticateWithJWT(tokenUrl);
      } catch (error: any) {
        console.log("JWT authentication failed, trying other methods...");
        if (this.config.authMethod === "jwt") {
          throw error; // If JWT is explicitly requested, don't fall back
        }
      }
    }

    // Try Basic Authentication (if client secret is provided)
    if (
      this.config.clientSecret &&
      (this.config.authMethod === "basic" || this.config.authMethod === "auto")
    ) {
      try {
        return await this.authenticateWithBasicAuth(tokenUrl);
      } catch (error: any) {
        console.log("Basic Auth failed, trying form data method...");
        if (this.config.authMethod === "basic") {
          throw error; // If Basic Auth is explicitly requested, don't fall back
        }
      }
    }

    // Try form data method (fallback)
    if (
      this.config.authMethod === "form" ||
      this.config.authMethod === "auto"
    ) {
      try {
        return await this.authenticateWithFormData(tokenUrl);
      } catch (error: any) {
        // If all methods fail, throw the last error with helpful message
        if (axios.isAxiosError(error)) {
          let errorMessage = "Unknown error";

          if (error.response) {
            const data = error.response.data;
            if (typeof data === "object" && data.error) {
              errorMessage = data.error_description || data.error;

              // Provide specific guidance for invalid_client
              if (data.error === "invalid_client") {
                errorMessage +=
                  ". For Epic Backend Services, you may need to use JWT-based authentication. Set EPIC_PRIVATE_KEY with your RSA private key.";
              }
            } else if (typeof data === "object") {
              errorMessage = JSON.stringify(data);
            } else {
              errorMessage = String(data);
            }
          } else if (error.request) {
            errorMessage =
              "No response from Epic FHIR server. Check your network connection and EPIC_FHIR_BASE_URL.";
          } else {
            errorMessage = error.message;
          }

          throw new Error(
            `Failed to authenticate with Epic FHIR (${
              error.response?.status || "Network Error"
            }): ${errorMessage}`
          );
        }
        throw error;
      }
    }

    throw new Error(
      "No valid authentication method available. Please configure EPIC_PRIVATE_KEY for JWT auth or EPIC_CLIENT_SECRET for Basic Auth."
    );
  }

  /**
   * Authenticate using JWT-based client assertion (Epic Backend Services method)
   * This is the preferred method for Epic Backend Services when you only have a Client ID
   */
  private async authenticateWithJWT(tokenUrl: string): Promise<string> {
    if (!this.config.privateKey) {
      throw new Error(
        "Private key is required for JWT authentication. Set EPIC_PRIVATE_KEY environment variable."
      );
    }

    // Read private key (can be from env var or file path)
    let privateKey: string;
    try {
      // Try to read as file path first
      const fs = require("fs");
      if (fs.existsSync(this.config.privateKey)) {
        privateKey = fs.readFileSync(this.config.privateKey, "utf8");
      } else {
        // Assume it's the key content itself
        privateKey = this.config.privateKey;
        // If it doesn't start with -----BEGIN, it might be base64 encoded
        if (!privateKey.includes("BEGIN")) {
          privateKey = Buffer.from(privateKey, "base64").toString("utf8");
        }
      }
    } catch (error) {
      // If file read fails, assume it's the key content
      privateKey = this.config.privateKey;
    }

    // Build JWT payload according to Epic's requirements
    // const now = Math.floor(Date.now() / 1000);
    // const payload = {
    //   iss: this.config.clientId, // Issuer: Your client ID
    //   sub: this.config.clientId, // Subject: Your client ID
    //   aud: tokenUrl, // Audience: Token endpoint URL (must match exactly)
    //   jti: randomUUID(), // JWT ID: Unique identifier
    //   exp: now + 300, // Expiration: 5 minutes from now
    // };

    // console.log("JWT Payload:", JSON.stringify(payload, null, 2));
    // console.log("Token URL (aud):", tokenUrl);

    // // Sign JWT with RS384 algorithm (Epic's requirement)
    // let signedJWT: string;
    // try {
    //   signedJWT = jwt.sign(payload, privateKey, {
    //     algorithm: "RS384",
    //     header: {
    //       kid: "epic-key-1", // MUST MATCH JWKS
    //     },
    //   });
    //   console.log("JWT created successfully (length:", signedJWT.length, ")");
    // } catch (jwtError: any) {
    //   console.error("JWT signing error:", jwtError.message);
    //   throw new Error(
    //     `Failed to sign JWT: ${jwtError.message}. Please verify your private key is valid and in PEM format.`
    //   );
    // }

    const now = Math.floor(Date.now() / 1000);

    const payload = {
      iss: this.config.clientId, // Your Client ID
      sub: this.config.clientId, // Same as iss
      aud: tokenUrl, // MUST match Epic Token URL exactly
      jti: randomUUID(), // Unique ID
      exp: now + 300, // 5 minutes
    };

    console.log("JWT Payload:", JSON.stringify(payload, null, 2));
    console.log("Token URL (aud):", tokenUrl);

    // Sign JWT with RS384 + kid (kid MUST match JWKS)
    let signedJWT: string;
    try {
      const kid = this.config.jwtKid || "epic-key-1";
      signedJWT = jwt.sign(payload, privateKey, {
        algorithm: "RS384",
        header: {
          alg: "RS384",
          kid,
        },
      });

      console.log(
        "JWT created successfully (length:",
        signedJWT.length,
        ") with kid:",
        kid
      );
    } catch (jwtError: any) {
      console.error("JWT signing error:", jwtError.message);
      throw new Error(
        `Failed to sign JWT: ${jwtError.message}. Please verify your private key is valid and in PEM format.`
      );
    }

    // Exchange JWT for access token
    const params = new URLSearchParams();
    params.append("grant_type", "client_credentials");
    params.append(
      "client_assertion_type",
      "urn:ietf:params:oauth:client-assertion-type:jwt-bearer"
    );
    params.append("client_assertion", signedJWT);
    params.append("scope", this.config.scope || "patient/*.read user/*.read");

    console.log("Requesting token with params:", {
      grant_type: "client_credentials",
      client_assertion_type:
        "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
      scope: this.config.scope || "patient/*.read user/*.read",
      client_assertion_length: signedJWT.length,
    });

    let response;
    try {
      response = await axios.post<TokenResponse>(tokenUrl, params, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        console.error("Token request failed:", {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
        });

        // Decode JWT to help debug
        try {
          const decoded = jwt.decode(signedJWT, { complete: true });
          console.error("JWT Decoded:", JSON.stringify(decoded, null, 2));
        } catch (e) {
          // Ignore decode errors
        }
      }
      throw error;
    }
console.log(response, "response----")
    const tokenData = response.data;
    console.log("Token response received:", {
      hasAccessToken: !!tokenData.access_token,
      tokenType: tokenData.token_type,
      expiresIn: tokenData.expires_in,
      scope: tokenData.scope,
    });

    if (!tokenData.access_token) {
      throw new Error("No access token received from Epic FHIR");
    }

    // Cache the token
    this.tokenCache = {
      token: tokenData.access_token,
      expiresAt: Date.now() + (tokenData.expires_in - 300) * 1000,
    };

    console.log("Successfully authenticated with Epic FHIR using JWT");
    return tokenData.access_token;
  }

  /**
   * Authenticate using Basic Authentication (client_id:client_secret in Authorization header)
   */
  private async authenticateWithBasicAuth(tokenUrl: string): Promise<string> {
    if (!this.config.clientSecret) {
      throw new Error("Client secret required for Basic Authentication");
    }

    // Create Basic Auth header: base64(client_id:client_secret)
    const credentials = Buffer.from(
      `${this.config.clientId}:${this.config.clientSecret}`
    ).toString("base64");

    const params = new URLSearchParams();
    params.append("grant_type", "client_credentials");
    params.append("scope", this.config.scope || "patient/*.read user/*.read");

    const response = await axios.post<TokenResponse>(tokenUrl, params, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${credentials}`,
      },
    });

    const tokenData = response.data;

    if (!tokenData.access_token) {
      throw new Error("No access token received from Epic FHIR");
    }

    // Cache the token
    this.tokenCache = {
      token: tokenData.access_token,
      expiresAt: Date.now() + (tokenData.expires_in - 300) * 1000,
    };

    console.log("Successfully authenticated with Epic FHIR using Basic Auth");
    return tokenData.access_token;
  }

  /**
   * Authenticate using form data (client_id and client_secret in request body)
   * Fallback method for public clients or when Basic Auth doesn't work
   */
  private async authenticateWithFormData(tokenUrl: string): Promise<string> {
    const params = new URLSearchParams();
    params.append("grant_type", "client_credentials");
    params.append("client_id", this.config.clientId);

    // Only include client_secret if provided (for confidential clients)
    if (this.config.clientSecret) {
      params.append("client_secret", this.config.clientSecret);
    }

    params.append("scope", this.config.scope || "patient/*.read user/*.read");

    const response = await axios.post<TokenResponse>(tokenUrl, params, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    const tokenData = response.data;

    if (!tokenData.access_token) {
      throw new Error("No access token received from Epic FHIR");
    }

    // Cache the token
    this.tokenCache = {
      token: tokenData.access_token,
      expiresAt: Date.now() + (tokenData.expires_in - 300) * 1000,
    };

    console.log("Successfully authenticated with Epic FHIR using Form Data");
    return tokenData.access_token;
  }

  /**
   * Create an authenticated axios instance
   */
  async getAuthenticatedClient(): Promise<AxiosInstance> {
    const token = await this.getAccessToken();

    return axios.create({
      baseURL: this.config.baseUrl,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/fhir+json",
        "Content-Type": "application/fhir+json",
      },
    });
  }

  /**
   * Clear the token cache (useful for testing or forced refresh)
   */
  clearTokenCache(): void {
    this.tokenCache = null;
  }
}

// Singleton instance
let authServiceInstance: EpicAuthService | null = null;

export const getEpicAuthService = (): EpicAuthService => {
  if (!authServiceInstance) {
    authServiceInstance = new EpicAuthService();
  }
  return authServiceInstance;
};
