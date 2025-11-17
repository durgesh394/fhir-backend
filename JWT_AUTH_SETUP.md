# Epic FHIR JWT-Based Authentication Setup

Epic FHIR Backend Services uses JWT-based authentication (asymmetric authentication) when you only have a Client ID. This method requires an RSA key pair.

## Step 1: Generate RSA Key Pair

Generate a private/public key pair using OpenSSL:

```bash
# Generate private key (2048-bit RSA)
openssl genrsa -out private_key.pem 2048

# Generate public key from private key
openssl rsa -in private_key.pem -pubout -out public_key.pem
```

**Important**: 
- Keep `private_key.pem` **SECRET** - never commit it to version control
- You'll upload `public_key.pem` to Epic during app registration

## Step 2: Upload Public Key to Epic

1. Log into your Epic App Registration portal
2. Upload `public_key.pem` to your application
3. Epic will associate this public key with your Client ID

## Step 3: Configure Environment Variables

Add the following to your `.env.local` file:

```env
# Epic FHIR Base URL
EPIC_FHIR_BASE_URL=https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4

# OAuth2 Client ID (from Epic)
EPIC_CLIENT_ID=your_client_id_here

# Private Key (choose one method below)

# Method 1: Path to private key file
EPIC_PRIVATE_KEY=./private_key.pem

# OR Method 2: Private key content directly (use newlines, or base64 encoded)
EPIC_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEA...
-----END RSA PRIVATE KEY-----"

# OR Method 3: Base64 encoded private key
EPIC_PRIVATE_KEY=LS0tLS1CRUdJTi...

# Optional: Explicitly set auth method to JWT
EPIC_AUTH_METHOD=jwt

# Optional: OAuth2 Scope
EPIC_SCOPE=patient/*.read user/*.read
```

## Step 4: How It Works

The authentication service will:

1. **Read your private key** (from file path or environment variable)
2. **Create a JWT** with the following claims:
   - `iss` (Issuer): Your Client ID
   - `sub` (Subject): Your Client ID
   - `aud` (Audience): Token endpoint URL (must match exactly)
   - `jti` (JWT ID): Unique UUID
   - `exp` (Expiration): 5 minutes from now
3. **Sign the JWT** using RS384 algorithm with your private key
4. **Exchange JWT for access token** by posting to Epic's token endpoint with:
   - `grant_type=client_credentials`
   - `client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer`
   - `client_assertion=<your_signed_jwt>`
   - `scope=<your_scopes>`

## Security Best Practices

1. **Never commit private keys** to version control
2. **Add to .gitignore**:
   ```
   private_key.pem
   *.pem
   .env.local
   ```
3. **Use environment variables** or secure key management systems in production
4. **Rotate keys periodically** as per your security policy

## Troubleshooting

### Error: "Private key is required for JWT authentication"
- Make sure `EPIC_PRIVATE_KEY` is set in your `.env.local`
- Verify the path to your private key file is correct
- If using key content directly, ensure it includes the full key with headers

### Error: "invalid_client" with JWT
- Verify your public key was uploaded to Epic correctly
- Check that the Client ID matches what's registered with Epic
- Ensure the token endpoint URL (`aud` claim) matches exactly
- Verify the JWT is signed with RS384 algorithm

### Error: "JWT signature verification failed"
- Ensure your private key matches the public key uploaded to Epic
- Check that you're using RS384 algorithm (not RS256)
- Verify the key format is correct (PEM format)

## Testing

1. Start your Next.js server:
   ```bash
   npm run dev
   ```

2. Test authentication:
   ```bash
   curl http://localhost:3000/api/auth/epic
   ```

3. Check server logs for authentication method being used

## Alternative: Using Client Secret

If you have a Client Secret instead of a private key, you can use Basic Auth:

```env
EPIC_CLIENT_ID=your_client_id
EPIC_CLIENT_SECRET=your_client_secret
EPIC_AUTH_METHOD=basic
```

The service will automatically try JWT first if `EPIC_PRIVATE_KEY` is set, then fall back to Basic Auth if available.

